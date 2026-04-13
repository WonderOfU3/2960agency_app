import { z } from 'zod';
import { router, userProcedure } from '../trpc';
import { notifications, pushTokens } from '@2960/db';
import { eq, and } from 'drizzle-orm';
import { generateId } from '@2960/shared';

export const notificationsRouter = router({
  list: userProcedure
    .input(z.object({ limit: z.number().default(50) }))
    .query(async ({ ctx, input }) => {
      const notifs = await ctx.db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, ctx.user.id))
        .limit(input.limit);

      return notifs;
    }),

  markRead: userProcedure
    .input(z.object({ notificationId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(
          and(
            eq(notifications.id, input.notificationId),
            eq(notifications.userId, ctx.user.id)
          )
        )
        .returning();

      return updated;
    }),

  markAllRead: userProcedure.mutation(async ({ ctx }) => {
    await ctx.db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.userId, ctx.user.id));

    return { success: true };
  }),

  registerPushToken: userProcedure
    .input(
      z.object({
        token: z.string(),
        deviceId: z.string().optional(),
        platform: z.enum(['ios', 'android']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [pushToken] = await ctx.db
        .insert(pushTokens)
        .values({
          id: generateId('token'),
          userId: ctx.user.id,
          ...input,
        })
        .returning();

      return pushToken;
    }),

  unregisterPushToken: userProcedure
    .input(z.object({ tokenId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(pushTokens)
        .set({ isActive: false })
        .where(eq(pushTokens.id, input.tokenId));

      return { success: true };
    }),
});
