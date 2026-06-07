import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { systemSettings } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

async function isAdminAuthed() {
  const cookieStore = await cookies();
  return !!cookieStore.get('admin_session')?.value;
}

export async function GET() {
  const [row] = await db.select().from(systemSettings).where(eq(systemSettings.key, 'waste_threshold'));
  return NextResponse.json({ wasteThreshold: row?.value ?? '50' });
}

export async function POST(req: NextRequest) {
  if (!await isAdminAuthed()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { wasteThreshold } = await req.json();
  if (!wasteThreshold) return NextResponse.json({ error: 'Missing value' }, { status: 400 });

  await db.insert(systemSettings)
    .values({ key: 'waste_threshold', value: String(wasteThreshold) })
    .onConflictDoUpdate({ target: systemSettings.key, set: { value: String(wasteThreshold), updatedAt: new Date() } });

  return NextResponse.json({ success: true, wasteThreshold });
}
