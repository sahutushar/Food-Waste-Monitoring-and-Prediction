import { NextResponse } from 'next/server';
import { db } from '@/db';
import { adminUsers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { email, password, secretCode, name } = await req.json();

    if (secretCode !== process.env.ADMIN_SECRET_CODE) {
      return NextResponse.json({ error: 'Invalid secret code' }, { status: 403 });
    }

    const [existing] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    if (existing) return NextResponse.json({ error: 'Email already registered as admin' }, { status: 400 });

    const passwordHash = await bcrypt.hash(password, 12);
    await db.insert(adminUsers).values({ name: name || email.split('@')[0], email, passwordHash });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[admin/register]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
