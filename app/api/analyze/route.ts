import { NextRequest, NextResponse } from 'next/server';
import { ProcessedProperty } from '@/types/property';
import { analyzeBatch } from '@/lib/aiAnalysis';

export async function POST(request: NextRequest) {
  try {
    const { properties } = await request.json();
    
    if (!Array.isArray(properties)) {
      return NextResponse.json({ error: 'Invalid properties data' }, { status: 400 });
    }

    console.log(`Received ${properties.length} properties for analysis`);

    // analyzeBatch will:
    // 1. Calculate composite scores
    // 2. Sort by composite score
    // 3. Analyze top 50 with AI
    const analysisMap = await analyzeBatch(properties);

    // Convert map to array for response
    const analyzed = Array.from(analysisMap.entries()).map(([id, analysis]) => ({
      id,
      aiScore: analysis.score,
      estimatedRenoScope: analysis.renoScope,
      estimatedRenoCost: {
        min: analysis.renoCostMin,
        max: analysis.renoCostMax
      },
      quickTake: analysis.quickTake,
      riskFlags: analysis.riskFlags,
    }));

    console.log(`Successfully analyzed ${analyzed.length} properties`);

    return NextResponse.json({ analyzed });
  } catch (error) {
    console.error('Analysis API error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze properties', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
