import { ProcessedProperty, AIAnalysisResult } from '@/types/property';

// Calculate composite score for pre-sorting (before AI analysis)
export function calculateCompositeScore(property: ProcessedProperty): number {
  let score = 0;
  
  // Factor 1: High DOM = Negotiation Leverage (+3 points)
  if (property.dom >= 90) score += 3;
  else if (property.dom >= 60) score += 2;
  else if (property.dom >= 30) score += 1;
  
  // Factor 2: Price Discount = Seller Distress (+5 points max)
  if (property.originalPrice > 0 && property.currentPrice < property.originalPrice) {
    const discountPct = ((property.originalPrice - property.currentPrice) / property.originalPrice) * 100;
    if (discountPct >= 10) score += 5;
    else if (discountPct >= 5) score += 4;
    else if (discountPct >= 3) score += 3;
  }
  
  // Factor 3: Vacant = Quick Close (+2 points)
  if (property.isVacant) score += 2;
  
  // Factor 4: Distress Keywords (+5 points)
  if (property.isEstateSale || property.isForeclosure || property.isProbate || property.isBankOwned) {
    score += 5;
  }
  
  // Factor 5: Price below area average (bonus - estimate based on price per sqft)
  // Properties under $350/sqft in most communities = likely underpriced
  if (property.pricePerSqft > 0 && property.pricePerSqft < 350) {
    score += 2;
  }
  
  return score;
}

export async function analyzeProperty(property: ProcessedProperty): Promise<AIAnalysisResult> {
  const prompt = `You are a CONSERVATIVE Calgary real estate investor analyzing flip opportunities. Most properties are NOT great deals. Be realistic and critical.

PROPERTY DETAILS:
Address: ${property.address}
Community: ${property.community} (${property.quadrant})
Price: $${property.currentPrice.toLocaleString()}
Original Price: $${property.originalPrice.toLocaleString()}
Year Built: ${property.yearBuilt}
Size: ${property.sqft} sqft
Lot: ${property.lotSizeSqft} sqft
Beds/Baths: ${property.bedrooms}/${property.bathrooms}
DOM: ${property.dom} days
Style: ${property.style}
Price/sqft: $${property.pricePerSqft.toFixed(0)}

OPPORTUNITY FLAGS:
${property.isEstateSale ? '✓ Estate Sale' : ''}
${property.isForeclosure ? '✓ Foreclosure' : ''}
${property.isProbate ? '✓ Probate' : ''}
${property.isBankOwned ? '✓ Bank Owned' : ''}
${property.isVacant ? '✓ Vacant' : ''}
${property.longDOM ? '✓ Long DOM (60+ days)' : ''}
${property.priceReduction ? `✓ Price Reduced ${((property.originalPrice - property.currentPrice)/property.originalPrice * 100).toFixed(1)}%` : ''}

DESCRIPTION:
${property.publicRemarks.substring(0, 500)}...

CRITICAL: BE CONSERVATIVE. Most properties should score C or lower. Only give A or B if there's clear, exceptional value.

Respond with ONLY valid JSON (no markdown):
{
  "score": "A|B|C|D|F",
  "renoScope": "Cosmetic|Moderate|Heavy|Structural",
  "renoCostMin": number,
  "renoCostMax": number,
  "quickTake": "2-3 sentences explaining the grade",
  "riskFlags": ["specific risks"],
  "opportunityType": "Estate Sale|Foreclosure|Value Play|Standard|Pass"
}

CONSERVATIVE Scoring (most properties are C or D):
- A: $100K+ profit, multiple strong signals, exceptional deal (<5% of properties)
- B: $60K-$100K profit, good opportunity, motivated seller (~10% of properties)
- C: $40K-$60K profit, marginal deal (~30% of properties)
- D: $20K-$40K profit, likely pass (~40% of properties)
- F: <$20K or major red flags (~15% of properties)

Reno costs (Calgary):
- Cosmetic: $40K-$70K
- Moderate: $70K-$110K  
- Heavy: $110K-$180K
- Structural: $150K+

RED FLAGS that lower score:
- DOM < 30 days = competitive (harder to negotiate)
- Price/sqft > $400 = tight margins
- Year < 1970 = likely electrical/plumbing ($$$)
- No distress signals = harder to negotiate discount

Be realistic. Calgary market is competitive. Most properties are fairly priced.`;

  try {
    // Use Google Gemini API (free)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GOOGLE_AI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    // Clean up markdown if present
    const cleanedText = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    // Parse JSON response
    const analysis = JSON.parse(cleanedText);
    
    return {
      score: analysis.score,
      renoScope: analysis.renoScope,
      renoCostMin: analysis.renoCostMin,
      renoCostMax: analysis.renoCostMax,
      quickTake: analysis.quickTake,
      riskFlags: analysis.riskFlags || [],
      opportunityType: analysis.opportunityType
    };
  } catch (error) {
    console.error('AI analysis error:', error);
    
    // Fallback simple analysis
    return {
      score: 'C',
      renoScope: 'Moderate',
      renoCostMin: 70000,
      renoCostMax: 100000,
      quickTake: 'Analysis pending - manual review required.',
      riskFlags: ['AI analysis failed'],
      opportunityType: 'Standard'
    };
  }
}

export async function analyzeBatch(properties: ProcessedProperty[]): Promise<Map<string, AIAnalysisResult>> {
  const results = new Map<string, AIAnalysisResult>();
  
  // First, calculate composite scores for ALL properties
  const scoredProperties = properties.map(prop => ({
    property: prop,
    compositeScore: calculateCompositeScore(prop)
  }));
  
  // Sort by composite score (highest first)
  scoredProperties.sort((a, b) => b.compositeScore - a.compositeScore);
  
  // Take top 50 for AI analysis (balance between thoroughness and speed)
  const topProperties = scoredProperties.slice(0, 50);
  
  console.log(`Analyzing top 50 properties out of ${properties.length} total`);
  console.log(`Top 5 composite scores: ${topProperties.slice(0, 5).map(p => p.compositeScore).join(', ')}`);
  
  // Process in batches of 10 to avoid rate limits (Gemini is generous but still has limits)
  const batchSize = 10;
  for (let i = 0; i < topProperties.length; i += batchSize) {
    const batch = topProperties.slice(i, i + batchSize);
    const promises = batch.map(async ({ property }) => {
      const analysis = await analyzeProperty(property);
      return { id: property.id, analysis };
    });
    
    const batchResults = await Promise.all(promises);
    batchResults.forEach(({ id, analysis }) => {
      results.set(id, analysis);
    });
    
    // Small delay between batches
    if (i + batchSize < topProperties.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  return results;
}
