import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const session = req.headers.get('cookie')?.split(';').find(c => c.trim().startsWith('admin_session='));
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  try {
    const val = session.split('=')[1];
    const user = JSON.parse(Buffer.from(val, 'base64').toString());
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
