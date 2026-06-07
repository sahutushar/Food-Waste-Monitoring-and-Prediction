import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getRole } from '@/lib/roles';
import { db } from '@/db';
import { foodLogs, predictions } from '@/db/schema';

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const role = await getRole();
    if (role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    await db.delete(predictions);
    await db.delete(foodLogs);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Reset failed' }, { status: 500 });
  }
}
