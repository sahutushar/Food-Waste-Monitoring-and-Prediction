import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { cvScans, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { mlFetch } from '@/lib/ml-client';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const { image } = await req.json();
  if (!image) return NextResponse.json({ error: 'No image provided' }, { status: 400 });

  let mlRes: Response;
  try {
    mlRes = await mlFetch('/detect-waste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image }),
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    return NextResponse.json({ error: 'ML service offline. Start it on port 8000.' }, { status: 503 });
  }

  if (!mlRes.ok) {
    const d = await mlRes.json().catch(() => ({}));
    return NextResponse.json({ error: d?.detail ?? 'ML error' }, { status: mlRes.status });
  }

  const result = await mlRes.json();

  // Save to DB if user is authenticated
  try {
    const { userId } = await auth();
    if (userId) {
      const [dbUser] = await db.select().from(users).where(eq(users.clerkId, userId));
      if (dbUser) {
        await db.insert(cvScans).values({
          userId: dbUser.id,
          foodType: result.foodType,
          wasteLevel: result.wasteLevel,
          confidence: String(result.confidence),
          avgWastePct: result.avgWastePct,
          recommendation: result.recommendation,
        });
      }
    }
  } catch (e) {
    console.error('[vision] DB save error:', e);
  }

  return NextResponse.json(result);
}
