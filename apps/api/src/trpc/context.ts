import { auth } from '@clerk/nextjs/server';
import { db } from '@2960/db';
import { users } from '@2960/db';
import { eq } from 'drizzle-orm';
import { env } from '@/env';

export async function createContext() {
  const { userId: clerkUserId } = await auth();

  let user: typeof users.$inferSelect | null = null;
  let isAdmin = false;

  if (clerkUserId) {
    const [dbUser] = await db.select().from(users).where(eq(users.clerkUserId, clerkUserId));
    user = dbUser ?? null;

    // Check admin status from DB or env allow-list
    if (user?.isAdmin) {
      isAdmin = true;
    } else if (env.ADMIN_CLERK_USER_IDS) {
      const adminIds = env.ADMIN_CLERK_USER_IDS.split(',').map((id) => id.trim());
      isAdmin = adminIds.includes(clerkUserId);
    }
  }

  return {
    db,
    user,
    clerkUserId,
    isAdmin,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
