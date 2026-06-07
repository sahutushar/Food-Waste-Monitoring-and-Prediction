import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { predictions } from '@/db/schema';
import { mlFetch } from '@/lib/ml-client';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { historicalData } = await req.json();

    let response: Response;
    try {
      response = await mlFetch('/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: historicalData }),
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      return NextResponse.json(
        { error: 'ML service is offline. Run: cd ml-service && python -m uvicorn main:app --reload --port 8000' },
        { status: 503 }
      );
    }

    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: detail?.detail ?? 'ML service error' },
        { status: response.status }
      );
    }

    const ml = await response.json();

    const [prediction] = await db.insert(predictions).values({
      date: ml.date,
      foodItem: ml.foodItem,
      predictedDemand: String(ml.predictedDemand),
      predictedWaste: String(ml.predictedWaste),
    }).returning();

    return NextResponse.json({
      ...prediction,
      wastePercentage: ml.wastePercentage,
      confidence: ml.confidence,
      recommendation: ml.recommendation,
      modelUsed: ml.modelUsed,
    });
  } catch (err) {
    console.error('[predict]', err);
    return NextResponse.json({ error: 'Prediction failed' }, { status: 500 });
  }
}
