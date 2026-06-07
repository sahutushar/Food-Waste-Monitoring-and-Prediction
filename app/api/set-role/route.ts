import { NextRequest, NextResponse } from 'next/server';
import { auth, clerkClient } from '@clerk/nextjs/server';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { role, secret } = await req.json();

    if (role === 'admin' && secret !== process.env.ADMIN_SECRET_CODE) {
      return NextResponse.json({ error: 'Invalid secret' }, { status: 403 });
    }

    const client = await clerkClient();
    await client.users.updateUserMetadata(userId, {
      publicMetadata: { role: role === 'admin' ? 'admin' : 'user' },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[set-role]', err);
    return NextResponse.json({ error: 'Failed to set role' }, { status: 500 });
  }
}
