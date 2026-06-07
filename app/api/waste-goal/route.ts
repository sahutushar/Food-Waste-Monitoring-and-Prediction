import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { users, wasteGoals } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, userId));
    if (!user) return NextResponse.json({ targetWastePct: '15' });

    let [goal] = await db.select().from(wasteGoals).where(eq(wasteGoals.userId, user.id));
    
    if (!goal) {
      [goal] = await db.insert(wasteGoals).values({ userId: user.id, targetWastePct: '15' }).returning();
    }

    return NextResponse.json(goal);
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    if (!body.targetWastePct) return NextResponse.json({ error: 'Missing target' }, { status: 400 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, userId));
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const [goal] = await db.insert(wasteGoals)
      .values({ userId: user.id, targetWastePct: String(body.targetWastePct) })
      .onConflictDoUpdate({
        target: wasteGoals.userId,
        set: { targetWastePct: String(body.targetWastePct), updatedAt: new Date() }
      }).returning();

    return NextResponse.json(goal);
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
