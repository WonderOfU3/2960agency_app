import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { db } from '@2960/db';
import { users } from '@2960/db';
import { eq } from 'drizzle-orm';
import { env } from '@/env';

export async function POST(req: NextRequest) {
  const payload = await req.text();
  const headers = {
    'svix-id': req.headers.get('svix-id') || '',
    'svix-timestamp': req.headers.get('svix-timestamp') || '',
    'svix-signature': req.headers.get('svix-signature') || '',
  };

  const wh = new Webhook(env.CLERK_WEBHOOK_SECRET);

  let evt;
  try {
    evt = wh.verify(payload, headers);
  } catch (err) {
    console.error('Clerk webhook verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const eventType = evt.type;
  const data = evt.data as any;

  try {
    switch (eventType) {
      case 'user.updated': {
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.clerkUserId, data.id));

        if (user) {
          await db
            .update(users)
            .set({
              email: data.email_addresses[0]?.email_address,
              updatedAt: new Date(),
            })
            .where(eq(users.clerkUserId, data.id));
        }
        break;
      }

      case 'user.deleted': {
        await db
          .update(users)
          .set({
            accountStatus: 'deleted',
            deletedAt: new Date(),
          })
          .where(eq(users.clerkUserId, data.id));
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Clerk webhook handler error:', err);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
