import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const WASTE_THRESHOLD = Number(process.env.WASTE_THRESHOLD ?? 50);

export async function POST(req: NextRequest) {
  try {
    const { email, wasteAmount, foodItem } = await req.json();

    if (wasteAmount < WASTE_THRESHOLD) {
      return NextResponse.json({ skipped: true });
    }

    await resend.emails.send({
      from: 'alerts@yourdomain.com',
      to: email,
      subject: '⚠️ High Food Waste Alert',
      html: `
        <h2>High Waste Predicted</h2>
        <p>Predicted waste for <strong>${foodItem}</strong>: <strong>${wasteAmount}</strong> units</p>
        <p>Consider reducing preparation quantity for tomorrow.</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Alert failed' }, { status: 500 });
  }
}
