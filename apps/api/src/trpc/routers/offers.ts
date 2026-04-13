import { z } from 'zod';
import { router, businessProcedure, creatorProcedure } from '../trpc';
import { offers, offerVariants, offerSlots } from '@2960/db';
import { eq } from 'drizzle-orm';
import { generateId } from '@2960/shared';

export const offersRouter = router({
  create: businessProcedure
    .input(
      z.object({
        venueId: z.string(),
        title: z.string(),
        description: z.string(),
        target: z.enum(['ugc', 'influencer', 'both']),
        variants: z.array(
          z.object({
            targetCategory: z.string(),
            briefTitle: z.string(),
            briefDescription: z.string(),
            deliverables: z.array(z.any()),
          })
        ),
        slots: z.array(
          z.object({
            weekday: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
            startTime: z.string(),
            endTime: z.string(),
            partOfDay: z.enum(['morning', 'lunch', 'afternoon', 'evening']),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { variants, slots, ...offerData } = input;

      const [offer] = await ctx.db
        .insert(offers)
        .values({
          id: generateId('offer'),
          ...offerData,
        })
        .returning();

      // Create variants
      for (const variant of variants) {
        await ctx.db.insert(offerVariants).values({
          id: generateId('variant'),
          offerId: offer.id,
          ...variant,
        });
      }

      // Create slots
      for (const slot of slots) {
        await ctx.db.insert(offerSlots).values({
          id: generateId('slot'),
          offerId: offer.id,
          ...slot,
        });
      }

      return offer;
    }),

  publish: businessProcedure
    .input(z.object({ offerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(offers)
        .set({ status: 'published', publishedAt: new Date() })
        .where(eq(offers.id, input.offerId))
        .returning();

      return updated;
    }),

  pause: businessProcedure
    .input(z.object({ offerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(offers)
        .set({ status: 'paused' })
        .where(eq(offers.id, input.offerId))
        .returning();

      return updated;
    }),

  close: businessProcedure
    .input(z.object({ offerId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(offers)
        .set({ status: 'closed', closedAt: new Date() })
        .where(eq(offers.id, input.offerId))
        .returning();

      return updated;
    }),

  listMine: businessProcedure.query(async ({ ctx }) => {
    const offersList = await ctx.db.select().from(offers);
    return offersList;
  }),

  getById: creatorProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [offer] = await ctx.db.select().from(offers).where(eq(offers.id, input.id));
      return offer;
    }),

  feed: creatorProcedure
    .input(
      z.object({
        category: z.string().optional(),
        arrondissement: z.string().optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      // Simplified feed - would add complex filtering in production
      const offersList = await ctx.db
        .select()
        .from(offers)
        .where(eq(offers.status, 'published'))
        .limit(input.limit);

      return offersList;
    }),
});
