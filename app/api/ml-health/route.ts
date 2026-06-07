import { NextResponse } from 'next/server';
import { mlFetch } from '@/lib/ml-client';

export async function GET() {
  try {
    const res = await mlFetch('/health', {
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) return NextResponse.json({ status: 'ok' });
    return NextResponse.json({ status: 'error' }, { status: 502 });
  } catch {
    return NextResponse.json({ status: 'offline' }, { status: 503 });
  }
}
