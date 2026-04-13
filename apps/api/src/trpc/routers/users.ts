import { z } from 'zod';
import { router, publicProcedure, authedProcedure, userProcedure } from '../trpc';
import { users } from '@2960/db';
import { eq } from 'drizzle-orm';
import { generateId } from '@2960/shared';

export const usersRouter = router({
  ping: publicProcedure.query(() => {
    return { message: 'pong', timestamp: Date.now() };
  }),

  ensureProvisioned: authedProcedure
    .input(
      z.object({
        email: z.string().email(),
        role: z.enum(['creator', 'business']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db
        .select()
        .from(users)
        .where(eq(users.clerkUserId, ctx.clerkUserId!));

      if (existing.length > 0) {
        return existing[0];
      }

      const [newUser] = await ctx.db
        .insert(users)
        .values({
          id: generateId('user'),
          clerkUserId: ctx.clerkUserId!,
          email: input.email,
          role: input.role,
          locale: 'fr',
          accountStatus: 'active',
        })
        .returning();

      return newUser;
    }),

  me: userProcedure.query(({ ctx }) => {
    return ctx.user;
  }),

  updateLocale: userProcedure
    .input(z.object({ locale: z.enum(['fr', 'en']) }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(users)
        .set({ locale: input.locale, updatedAt: new Date() })
        .where(eq(users.id, ctx.user.id))
        .returning();

      return updated;
    }),

  acceptLegal: userProcedure.mutation(async ({ ctx }) => {
    const [updated] = await ctx.db
      .update(users)
      .set({
        hasAcceptedTerms: true,
        termsAcceptedAt: new Date(),
        hasAcceptedPrivacy: true,
        privacyAcceptedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, ctx.user.id))
      .returning();

    return updated;
  }),

  requestDataExport: userProcedure.mutation(async ({ ctx }) => {
    // In production, this would trigger a background job to export user data
    // For now, just return success
    return { success: true, message: 'Data export request received' };
  }),

  deleteAccount: userProcedure.mutation(async ({ ctx }) => {
    await ctx.db
      .update(users)
      .set({
        accountStatus: 'deleted',
        deletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, ctx.user.id));

    return { success: true };
  }),
});
