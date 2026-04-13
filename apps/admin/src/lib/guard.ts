import { auth, currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { db } from '@2960/db';
import { users } from '@2960/db';
import { eq } from 'drizzle-orm';

export async function requireAdmin() {
  const { userId } = await auth();

  if (!userId) {
    redirect('/sign-in');
  }

  const [user] = await db.select().from(users).where(eq(users.clerkUserId, userId));

  const adminIds = process.env.ADMIN_CLERK_USER_IDS?.split(',').map((id) => id.trim()) || [];
  const isAdmin = user?.isAdmin || adminIds.includes(userId);

  if (!isAdmin) {
    redirect('/forbidden');
  }

  return { userId, user };
}
