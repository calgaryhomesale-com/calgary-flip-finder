export interface RawProperty {
  '#': string;
  'MLS® #': string;
  'Status': string;
  'CDOM': string;
  'DOM': string;
  'Listing Contract Date': string;
  'Subdivision Name': string;
  'Zoning': string;
  'Original List Price': string;
  'Current Price': string;
  'Close Price'?: string;
  'RMS Total': string;
  'Address': string;
  'Style': string;
  'Property Sub Type': string;
  'SP/SF'?: string;
  'LP/SF': string;
  'Condo Type': string;
  'Condo Fee': string;
  'Frontage Ft': string;
  'Depth Ft': string;
  'Lot Size SF': string;
  'Bedrms Above Grade': string;
  'Beds': string;
  'Total Baths': string;
  'City': string;
  'Basement': string;
  'Parking ': string;
  'Year Built': string;
  'Ownership Interest': string;
  'Occupant Type': string;
  'Public Remarks': string;
  'Suite': string;
}

export interface ProcessedProperty {
  id: string;
  mlsNumber: string;
  status: 'Active' | 'Pending' | 'Sold';
  
  // Location
  address: string;
  community: string;
  quadrant: 'NE' | 'SE' | 'SW' | 'NW' | 'Unknown';
  zoning: string;
  
  // Property Details
  propertyType: string;
  style: string;
  yearBuilt: number;
  sqft: number;
  lotSizeSqft: number;
  frontage?: number;
  depth?: number;
  bedrooms: number;
  bathrooms: number;
  basement: string;
  
  // Pricing
  originalPrice: number;
  currentPrice: number;
  closePrice?: number;
  pricePerSqft: number;
  
  // Market Data
  dom: number;
  cdom: number;
  listingDate: string;
  
  // Condo Info
  condoFee?: number;
  condoType?: string;
  
  // Opportunity Flags
  isEstateSale: boolean;
  isForeclosure: boolean;
  isProbate: boolean;
  isBankOwned: boolean;
  isVacant: boolean;
  longDOM: boolean; // 60+ days
  priceReduction: boolean;
  
  // Renovation Detection
  isRenovated: boolean;
  renovationKeywords: string[];
  
  // Description
  publicRemarks: string;
  
  // AI Analysis (added after processing)
  aiScore?: string; // A, B, C, D, F
  compositeScore?: number; // Pre-AI scoring for sorting
  estimatedRenoScope?: 'Cosmetic' | 'Moderate' | 'Heavy' | 'Structural';
  estimatedRenoCost?: { min: number; max: number };
  profitPotential?: { min: number; max: number };
  quickTake?: string;
  riskFlags?: string[];
  
  // Manual inputs (Drew's expertise)
  manualARV?: number;
  drewNotes?: string;
  lotQuality?: string;
  includeInEmail?: boolean;
}

export interface AIAnalysisResult {
  score: string;
  renoScope: 'Cosmetic' | 'Moderate' | 'Heavy' | 'Structural';
  renoCostMin: number;
  renoCostMax: number;
  quickTake: string;
  riskFlags: string[];
  opportunityType: string;
}
