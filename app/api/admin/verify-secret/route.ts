import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { secretCode } = await req.json();
    
    if (secretCode === process.env.ADMIN_SECRET_CODE) {
      const response = NextResponse.json({ success: true });
      response.cookies.set('pending_admin', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 15 // 15 mins
      });
      return response;
    }
    
    return NextResponse.json({ error: 'Invalid secret code' }, { status: 403 });
  } catch (err) {
    console.error('[verify-secret]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
