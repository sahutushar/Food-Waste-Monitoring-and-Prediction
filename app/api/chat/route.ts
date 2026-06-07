import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { foodLogs, users } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { message, role = 'user' } = await req.json();
    const lower = (message as string).toLowerCase();

    // Fetch real user data for context
    const [dbUser] = await db.select().from(users).where(eq(users.clerkId, userId));
    let logs: any[] = [];
    if (dbUser) {
      logs = await db.select().from(foodLogs).where(eq(foodLogs.userId, dbUser.id)).orderBy(desc(foodLogs.createdAt)).limit(50);
    }

    const totalWaste = logs.reduce((s, l) => s + parseFloat(l.wasteQuantity), 0);
    const totalPrepared = logs.reduce((s, l) => s + parseFloat(l.preparedQuantity), 0);
    const wasteRate = totalPrepared > 0 ? ((totalWaste / totalPrepared) * 100).toFixed(1) : '0';

    const wasteByItem = logs.reduce<Record<string, number>>((acc, l) => {
      acc[l.foodItem] = (acc[l.foodItem] ?? 0) + parseFloat(l.wasteQuantity);
      return acc;
    }, {});
    const topWasted = Object.entries(wasteByItem).sort((a, b) => b[1] - a[1]).slice(0, 3);

    const reply = generateReply(lower, role, { logs, wasteRate, topWasted, totalWaste, totalPrepared });
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: 'Chat failed' }, { status: 500 });
  }
}

function generateReply(lower: string, role: string, data: {
  logs: any[], wasteRate: string, topWasted: [string, number][], totalWaste: number, totalPrepared: number
}): string {
  const { logs, wasteRate, topWasted, totalWaste, totalPrepared } = data;

  if (lower.includes('most wasted') || lower.includes('worst item') || lower.includes('top wasted')) {
    if (topWasted.length === 0) return 'You have no food logs yet. Add some logs to see your most wasted items.';
    const list = topWasted.map(([item, waste], i) => `${i + 1}. ${item} (${waste.toFixed(1)} units)`).join(', ');
    return `Your top wasted items are: ${list}. Focus on reducing prep quantities for these items.`;
  }

  if (lower.includes('waste rate') || lower.includes('how am i doing') || lower.includes('my stats')) {
    if (logs.length === 0) return 'You have no food logs yet. Start logging your daily food data to track your waste rate.';
    const status = parseFloat(wasteRate) > 15 ? '⚠️ above the 15% target — consider reducing prep quantities.' : '✅ within the acceptable 15% target. Keep it up!';
    return `Your current waste rate is ${wasteRate}% across ${logs.length} logs (${totalWaste.toFixed(0)} units wasted out of ${totalPrepared.toFixed(0)} prepared). That is ${status}`;
  }

  if (lower.includes('how many log') || lower.includes('total log') || lower.includes('my data')) {
    return `You have ${logs.length} food log${logs.length !== 1 ? 's' : ''} recorded. Total waste: ${totalWaste.toFixed(0)} units, Total prepared: ${totalPrepared.toFixed(0)} units, Waste rate: ${wasteRate}%.`;
  }

  if (lower.includes('reduce') || lower.includes('less waste') || lower.includes('improve')) {
    const tip = topWasted.length > 0
      ? `Start by reducing prep for "${topWasted[0][0]}" — your most wasted item at ${topWasted[0][1].toFixed(1)} units.`
      : 'Log your daily food data first to get personalized recommendations.';
    return `To reduce food waste: 1) Use FIFO stock rotation, 2) Adjust prep quantities based on AI predictions, 3) Train staff on portion control. ${tip}`;
  }

  if (lower.includes('predict') || lower.includes('lstm') || lower.includes('forecast')) {
    const canPredict = logs.length >= 3;
    return `The prediction system uses an LSTM neural network trained on your historical logs. ${canPredict ? `With your ${logs.length} logs, go to "Predict Waste" to run a forecast.` : `You need at least 3 logs to run predictions — you currently have ${logs.length}.`}`;
  }

  if (lower.includes('trend') || lower.includes('chart') || lower.includes('graph')) {
    return `Check the Overview dashboard for daily trends. The chart shows your last 14 entries with Prepared vs Sold vs Waste. Your current waste rate is ${wasteRate}%.`;
  }

  if (lower.includes('alert') || lower.includes('email') || lower.includes('notification')) {
    return 'Email alerts fire automatically when you log waste above the threshold (default: 50 units). Admins also receive the alert. Check your inbox after logging high-waste entries.';
  }

  if (lower.includes('tip') || lower.includes('advice') || lower.includes('suggestion')) {
    return `Top tips for your situation: 1) Prep in smaller batches, 2) Use the Predict Waste page before each day, 3) Monitor your top wasted items${topWasted.length > 0 ? ` (currently: ${topWasted[0][0]})` : ''}, 4) Set a waste goal on the Overview page.`;
  }

  if (lower.includes('vision') || lower.includes('camera') || lower.includes('image') || lower.includes('photo')) {
    return 'The Computer Vision feature uses MobileNetV2 (75% accuracy) to identify food from photos and predict waste levels. Go to "Computer Vision" in the sidebar and upload a food image.';
  }

  if (role === 'admin') {
    if (lower.includes('user')) return 'As admin, view all users\' logs in History Logs. The Overview shows system-wide stats including total users, logs, and waste rate.';
    if (lower.includes('setting')) return 'Go to Settings to configure the waste alert threshold. Changes are saved to the database and take effect immediately.';
    if (lower.includes('reset')) return 'The Reset function in Settings permanently deletes all food logs and predictions. Type RESET to confirm — this cannot be undone.';
  }

  return `I can help with: your waste stats, most wasted items, predictions, tips, alerts, and computer vision. Try asking: "What are my most wasted items?", "What is my waste rate?", or "How can I reduce waste?"`;
}
