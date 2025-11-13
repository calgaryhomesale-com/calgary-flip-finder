import { RawProperty, ProcessedProperty } from '@/types/property';

// Parse price strings like "$339,900" or "$339,900.00"
export function parsePrice(priceStr: string): number {
  if (!priceStr) return 0;
  const cleaned = priceStr.replace(/[$,]/g, '');
  return parseFloat(cleaned) || 0;
}

// Parse numeric strings
export function parseNumber(numStr: string): number {
  if (!numStr) return 0;
  const cleaned = numStr.replace(/[,]/g, '');
  return parseFloat(cleaned) || 0;
}

// Determine quadrant from community name or address
export function determineQuadrant(address: string, community: string): 'NE' | 'SE' | 'SW' | 'NW' | 'Unknown' {
  const text = `${address} ${community}`.toUpperCase();
  
  if (text.includes(' NE')) return 'NE';
  if (text.includes(' SE')) return 'SE';
  if (text.includes(' SW')) return 'SW';
  if (text.includes(' NW')) return 'NW';
  
  return 'Unknown';
}

// Renovation detection keywords
const RENOVATION_KEYWORDS = [
  'renovated',
  'fully updated',
  'remodel',
  'new kitchen',
  'quartz',
  'granite counters',
  'new flooring',
  'lvp',
  'luxury vinyl',
  'stainless steel',
  'modern',
  'upgraded',
  'beautifully updated',
  'completely renovated',
  'professionally renovated'
];

// Check if property is renovated based on description
export function detectRenovation(publicRemarks: string): { isRenovated: boolean; keywords: string[] } {
  const lowerRemarks = publicRemarks.toLowerCase();
  const foundKeywords: string[] = [];
  
  for (const keyword of RENOVATION_KEYWORDS) {
    if (lowerRemarks.includes(keyword.toLowerCase())) {
      foundKeywords.push(keyword);
    }
  }
  
  return {
    isRenovated: foundKeywords.length >= 2, // Need at least 2 keywords to mark as renovated
    keywords: foundKeywords
  };
}

// Opportunity detection
export function detectOpportunities(publicRemarks: string, occupantType: string, dom: number, originalPrice: number, currentPrice: number) {
  const lowerRemarks = publicRemarks.toLowerCase();
  
  return {
    isEstateSale: lowerRemarks.includes('estate sale') || lowerRemarks.includes('estate') && lowerRemarks.includes('passed'),
    isForeclosure: lowerRemarks.includes('foreclosure') || lowerRemarks.includes('foreclosed'),
    isProbate: lowerRemarks.includes('probate'),
    isBankOwned: lowerRemarks.includes('bank owned') || lowerRemarks.includes('bank-owned') || lowerRemarks.includes('reo'),
    isVacant: occupantType?.toLowerCase() === 'vacant',
    longDOM: dom >= 60,
    priceReduction: originalPrice > 0 && currentPrice < originalPrice && ((originalPrice - currentPrice) / originalPrice) >= 0.03 // 3%+ reduction
  };
}

// Process raw CSV row into structured property data
export function processProperty(raw: RawProperty): ProcessedProperty {
  const currentPrice = parsePrice(raw['Current Price']);
  const originalPrice = parsePrice(raw['Original List Price']);
  const sqft = parseNumber(raw['RMS Total']);
  const dom = parseNumber(raw['DOM']);
  
  const renovation = detectRenovation(raw['Public Remarks']);
  const opportunities = detectOpportunities(
    raw['Public Remarks'],
    raw['Occupant Type'],
    dom,
    originalPrice,
    currentPrice
  );
  
  return {
    id: raw['MLS® #'],
    mlsNumber: raw['MLS® #'],
    status: raw['Status'] as any,
    
    // Location
    address: raw['Address'],
    community: raw['Subdivision Name'],
    quadrant: determineQuadrant(raw['Address'], raw['Subdivision Name']),
    zoning: raw['Zoning'],
    
    // Property Details
    propertyType: raw['Property Sub Type'],
    style: raw['Style'],
    yearBuilt: parseInt(raw['Year Built']) || 0,
    sqft: sqft,
    lotSizeSqft: parseNumber(raw['Lot Size SF']),
    frontage: parseNumber(raw['Frontage Ft']) || undefined,
    depth: parseNumber(raw['Depth Ft']) || undefined,
    bedrooms: parseNumber(raw['Beds']),
    bathrooms: parseNumber(raw['Total Baths']),
    basement: raw['Basement'],
    
    // Pricing
    originalPrice: originalPrice,
    currentPrice: currentPrice,
    closePrice: raw['Close Price'] ? parsePrice(raw['Close Price']) : undefined,
    pricePerSqft: sqft > 0 ? currentPrice / sqft : 0,
    
    // Market Data
    dom: dom,
    cdom: parseNumber(raw['CDOM']),
    listingDate: raw['Listing Contract Date'],
    
    // Condo Info
    condoFee: raw['Condo Fee'] ? parseNumber(raw['Condo Fee']) : undefined,
    condoType: raw['Condo Type'] !== 'Not a Condo' ? raw['Condo Type'] : undefined,
    
    // Opportunity Flags
    ...opportunities,
    
    // Renovation Detection
    isRenovated: renovation.isRenovated,
    renovationKeywords: renovation.keywords,
    
    // Description
    publicRemarks: raw['Public Remarks'],
  };
}

// Filter properties for flip potential
export function filterForFlipPotential(property: ProcessedProperty): boolean {
  // Must be in target price range
  if (property.currentPrice < 300000 || property.currentPrice > 600000) return false;
  
  // Must be in age range (1960-1995)
  if (property.yearBuilt < 1960 || property.yearBuilt > 1995) return false;
  
  // Include ALL property types - we'll rank them appropriately with ARV logic
  // Townhouses, duplexes, detached - all can be deals
  
  // Renovated properties: Include IF priced significantly below estimated market
  // This catches mispriced listings or motivated sellers
  if (property.isRenovated) {
    const estimatedMarketValue = property.sqft * 500; // Rough renovated value
    const discount = (estimatedMarketValue - property.currentPrice) / estimatedMarketValue;
    
    // Only include renovated if 15%+ below market (significant deal)
    if (discount < 0.15) {
      return false; // Renovated and fairly priced = not a flip
    }
    // Otherwise, include it - could be mispriced or motivated
  }
  
  return true;
}

// Community classifications for C-class ceiling logic
export const C_CLASS_COMMUNITIES = [
  'penbrooke',
  'dover',
  'erin woods',
  'forest lawn',
  'ogden',
  'temple',
  'pineridge',
  'falconridge',
  'marlborough'
];

export function isCClassCommunity(community: string): boolean {
  const lower = community.toLowerCase();
  return C_CLASS_COMMUNITIES.some(cClass => lower.includes(cClass));
}

// Estimate ARV based on property type and community
export function estimateARV(property: ProcessedProperty): number {
  // This is a rough estimate until we integrate full ARV Engine V6
  
  const propertyTypeLower = (property.propertyType + ' ' + property.style).toLowerCase();
  const isCClass = isCClassCommunity(property.community);
  
  // Determine property type multiplier
  let basePerSqft = 500; // Default for detached
  let maxARV = 700000;
  
  // DETACHED HOUSES (highest ARV potential)
  if (propertyTypeLower.includes('detached')) {
    basePerSqft = isCClass ? 450 : 520;
    maxARV = isCClass ? 600000 : 750000;
  }
  // DUPLEXES / HALF DUPLEX
  else if (propertyTypeLower.includes('duplex')) {
    basePerSqft = isCClass ? 400 : 460;
    maxARV = isCClass ? 550000 : 650000;
  }
  // TOWNHOUSES / ROW HOMES (lower ARV ceiling)
  else if (propertyTypeLower.includes('townhouse') || propertyTypeLower.includes('row')) {
    basePerSqft = isCClass ? 350 : 400;
    maxARV = isCClass ? 450000 : 550000;
  }
  // CONDOS (lowest ceiling, but can still be deals)
  else if (propertyTypeLower.includes('condo') || propertyTypeLower.includes('apartment')) {
    basePerSqft = isCClass ? 300 : 350;
    maxARV = isCClass ? 400000 : 500000;
  }
  // DEFAULT (catches bi-levels, bungalows, splits, etc)
  else {
    basePerSqft = isCClass ? 450 : 500;
    maxARV = isCClass ? 600000 : 700000;
  }
  
  const estimatedARV = property.sqft * basePerSqft;
  
  return Math.min(estimatedARV, maxARV);
}

// Calculate expected profit potential
export function calculateProfitPotential(property: ProcessedProperty): { 
  estimatedARV: number;
  acquisitionCost: number;
  estimatedRenoCost: number;
  estimatedProfit: number;
  profitMargin: number;
} {
  const estimatedARV = estimateARV(property);
  const acquisitionCost = property.currentPrice;
  
  // Rough reno cost estimate (will be refined by AI analysis)
  let estimatedRenoCost = 80000; // Default moderate reno
  
  if (property.isRenovated) {
    estimatedRenoCost = 20000; // Cosmetic touch-ups only
  } else if (property.yearBuilt < 1970) {
    estimatedRenoCost = 110000; // Likely needs electrical/plumbing
  }
  
  const estimatedProfit = estimatedARV - acquisitionCost - estimatedRenoCost;
  const profitMargin = estimatedProfit / estimatedARV;
  
  return {
    estimatedARV,
    acquisitionCost,
    estimatedRenoCost,
    estimatedProfit,
    profitMargin
  };
}
