import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { foodLogs } from '@/db/schema';
import { foodLogSchema } from '@/lib/validations';
import { eq, and } from 'drizzle-orm';
import { users } from '@/db/schema';

async function getDbUser(clerkId: string) {
  const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  return user ?? null;
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const dbUser = await getDbUser(userId);
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const body = await req.json();
    const validated = foodLogSchema.parse(body);

    const [updated] = await db
      .update(foodLogs)
      .set({
        date: validated.date,
        foodItem: validated.foodItem,
        preparedQuantity: String(validated.preparedQuantity),
        soldQuantity: String(validated.soldQuantity),
        wasteQuantity: String(validated.wasteQuantity),
      })
      .where(and(eq(foodLogs.id, parseInt(params.id)), eq(foodLogs.userId, dbUser.id)))
      .returning();

    if (!updated) return NextResponse.json({ error: 'Not found or forbidden' }, { status: 404 });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const dbUser = await getDbUser(userId);
    if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    await db.delete(foodLogs).where(and(eq(foodLogs.id, parseInt(params.id)), eq(foodLogs.userId, dbUser.id)));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
