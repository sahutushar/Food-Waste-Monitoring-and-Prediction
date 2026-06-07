import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { foodLogs, users } from '@/db/schema';
import { foodLogSchema } from '@/lib/validations';
import { eq } from 'drizzle-orm';
import { mlFetch } from '@/lib/ml-client';

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const validated = foodLogSchema.parse(body);

    let [user] = await db.select().from(users).where(eq(users.clerkId, userId));
    if (!user) {
      [user] = await db.insert(users).values({ clerkId: userId }).returning();
    }

    const [log] = await db.insert(foodLogs).values({
      date: validated.date,
      foodItem: validated.foodItem,
      preparedQuantity: String(validated.preparedQuantity),
      soldQuantity: String(validated.soldQuantity),
      wasteQuantity: String(validated.wasteQuantity),
      userId: user.id,
    }).returning();

    // Trigger email alert if there is food waste
    if (validated.wasteQuantity > 0) {
      try {
        const { clerkClient } = await import('@clerk/nextjs/server');
        const clerkUser = await clerkClient().users.getUser(userId);
        const userEmail = clerkUser.emailAddresses[0]?.emailAddress;

        if (userEmail) {
          const { users } = await import('@/db/schema');
          const { eq } = await import('drizzle-orm');
          
          const adminRecords = await db.select().from(users).where(eq(users.role, 'admin'));
          
          // Get emails for all admins from Clerk
          const adminEmails: string[] = [];
          for (const admin of adminRecords) {
            try {
              const adminUser = await clerkClient().users.getUser(admin.clerkId);
              const email = adminUser.emailAddresses[0]?.emailAddress;
              if (email) adminEmails.push(email);
            } catch (e) {
              // Ignore if an admin clerk account was deleted
            }
          }

          const { sendWasteAlertEmail } = await import('@/lib/email');
          
          // Background Job 1: Send asynchronously to not block the API response
          sendWasteAlertEmail({
            userEmail,
            adminEmails,
            foodItem: validated.foodItem,
            preparedQuantity: String(validated.preparedQuantity),
            wasteQuantity: String(validated.wasteQuantity),
            date: validated.date,
          }).catch(err => console.error('Background Email Job Error:', err.message));
        }
      } catch (err) {
        console.error('Error triggering email alert:', (err as Error).message);
      }
    }

    // Background Job 2: LSTM Feedback Loop
    if (process.env.ML_SERVICE_URL) {
      try {
        mlFetch('/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: [validated] }),
        }).catch(() => {});
      } catch {
        // Non-critical — ignore SSRF validation or network errors
      }
    }

    return NextResponse.json(log, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.clerkId, userId));
    if (!user) return NextResponse.json([]);

    const logs = await db.select().from(foodLogs).where(eq(foodLogs.userId, user.id));
    return NextResponse.json(logs);
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
