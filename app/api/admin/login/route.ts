import { NextResponse } from 'next/server';
import { db } from '@/db';
import { adminUsers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { email, password, secretCode } = await req.json();

    if (secretCode !== process.env.ADMIN_SECRET_CODE) {
      return NextResponse.json({ error: 'Invalid secret code' }, { status: 403 });
    }

    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const res = NextResponse.json({ success: true });
    res.cookies.set('admin_session', Buffer.from(JSON.stringify({ id: user.id, email: user.email })).toString('base64'), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch (error) {
    console.error('[admin/login]', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
