import { z } from 'zod';
import { router, publicProcedure, businessProcedure } from '../trpc';
import { businessAccounts, businessVenues } from '@2960/db';
import { eq } from 'drizzle-orm';
import { generateId } from '@2960/shared';

export const businessesRouter = router({
  ensureAccount: businessProcedure
    .input(
      z.object({
        companyName: z.string(),
        siret: z.string().optional(),
        vatNumber: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db
        .select()
        .from(businessAccounts)
        .where(eq(businessAccounts.userId, ctx.user.id));

      if (existing.length > 0) {
        return existing[0];
      }

      const [account] = await ctx.db
        .insert(businessAccounts)
        .values({
          id: generateId('biz'),
          userId: ctx.user.id,
          ...input,
        })
        .returning();

      return account;
    }),

  createVenue: businessProcedure
    .input(
      z.object({
        name: z.string(),
        venueType: z.enum(['restaurant', 'coffee_shop', 'bar', 'brunch', 'bakery', 'other']),
        cuisine: z.string().optional(),
        address: z.string(),
        city: z.string(),
        postalCode: z.string(),
        arrondissement: z.string().optional(),
        department: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [account] = await ctx.db
        .select()
        .from(businessAccounts)
        .where(eq(businessAccounts.userId, ctx.user.id));

      if (!account) {
        throw new Error('Business account not found');
      }

      const [venue] = await ctx.db
        .insert(businessVenues)
        .values({
          id: generateId('venue'),
          businessAccountId: account.id,
          ...input,
        })
        .returning();

      return venue;
    }),

  updateVenue: businessProcedure
    .input(
      z.object({
        venueId: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        instagramHandle: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { venueId, ...updates } = input;

      const [updated] = await ctx.db
        .update(businessVenues)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(businessVenues.id, venueId))
        .returning();

      return updated;
    }),

  listMyVenues: businessProcedure.query(async ({ ctx }) => {
    const [account] = await ctx.db
      .select()
      .from(businessAccounts)
      .where(eq(businessAccounts.userId, ctx.user.id));

    if (!account) {
      return [];
    }

    const venues = await ctx.db
      .select()
      .from(businessVenues)
      .where(eq(businessVenues.businessAccountId, account.id));

    return venues;
  }),

  publicVenue: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [venue] = await ctx.db
        .select()
        .from(businessVenues)
        .where(eq(businessVenues.id, input.id));

      return venue;
    }),
});
