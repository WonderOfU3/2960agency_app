import { z } from 'zod';
import { router, userProcedure } from '../trpc';
import { collabs, collabDeliverables } from '@2960/db';
import { eq } from 'drizzle-orm';
import { generateId, canTransition } from '@2960/shared';
import { notifyCollabEvent } from '@/services/notifications';

export const collabsRouter = router({
  request: userProcedure
    .input(
      z.object({
        offerId: z.string(),
        offerVariantId: z.string(),
        scheduledDate: z.string(),
        scheduledStartTime: z.string(),
        scheduledEndTime: z.string(),
        partySize: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [collab] = await ctx.db
        .insert(collabs)
        .values({
          id: generateId('collab'),
          ...input,
          scheduledDate: new Date(input.scheduledDate),
          scheduledStartTime: new Date(input.scheduledStartTime),
          scheduledEndTime: new Date(input.scheduledEndTime),
          creatorProfileId: 'creator_id', // Would get from creator profile
          venueId: 'venue_id', // Would get from offer
          status: 'requested',
          initiator: 'creator',
        })
        .returning();

      return collab;
    }),

  listMine: userProcedure
    .input(
      z.object({
        tab: z.enum(['requests', 'in_progress', 'past']).default('requests'),
      })
    )
    .query(async ({ ctx, input }) => {
      // Simplified - would filter by status based on tab
      const collabsList = await ctx.db.select().from(collabs);
      return collabsList;
    }),

  getById: userProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [collab] = await ctx.db.select().from(collabs).where(eq(collabs.id, input.id));
      return collab;
    }),

  accept: userProcedure
    .input(z.object({ collabId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [collab] = await ctx.db
        .select()
        .from(collabs)
        .where(eq(collabs.id, input.collabId));

      if (!collab || !canTransition(collab.status, 'accepted')) {
        throw new Error('Invalid state transition');
      }

      const [updated] = await ctx.db
        .update(collabs)
        .set({ status: 'accepted', acceptedAt: new Date() })
        .where(eq(collabs.id, input.collabId))
        .returning();

      // Notify the other party
      await notifyCollabEvent(ctx.db, {
        collabId: input.collabId,
        type: 'collab_accepted',
        userId: collab.creatorProfileId, // Would get actual user ID
      });

      return updated;
    }),

  decline: userProcedure
    .input(z.object({ collabId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(collabs)
        .set({ status: 'declined', declinedAt: new Date() })
        .where(eq(collabs.id, input.collabId))
        .returning();

      return updated;
    }),

  cancel: userProcedure
    .input(z.object({ collabId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [collab] = await ctx.db
        .select()
        .from(collabs)
        .where(eq(collabs.id, input.collabId));

      if (!collab) {
        throw new Error('Collab not found');
      }

      // Check 24h cancellation rule
      const hoursUntil =
        (collab.scheduledStartTime.getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntil < 24) {
        throw new Error('Cannot cancel within 24 hours of scheduled time');
      }

      const [updated] = await ctx.db
        .update(collabs)
        .set({ status: 'canceled', canceledAt: new Date() })
        .where(eq(collabs.id, input.collabId))
        .returning();

      return updated;
    }),

  markOccurred: userProcedure
    .input(z.object({ collabId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(collabs)
        .set({
          status: 'awaiting_content',
          occurredAt: new Date(),
        })
        .where(eq(collabs.id, input.collabId))
        .returning();

      return updated;
    }),

  submitContent: userProcedure
    .input(
      z.object({
        collabId: z.string(),
        deliverables: z.array(
          z.object({
            kind: z.enum(['photo', 'video', 'post_link']),
            url: z.string(),
            caption: z.string().optional(),
          })
        ),
      })
    )
    .mutation(async ({ ctx, input }) => {
      for (const deliverable of input.deliverables) {
        await ctx.db.insert(collabDeliverables).values({
          id: generateId('deliverable'),
          collabId: input.collabId,
          ...deliverable,
          status: 'submitted',
        });
      }

      const [updated] = await ctx.db
        .update(collabs)
        .set({
          status: 'content_submitted',
          contentSubmittedAt: new Date(),
        })
        .where(eq(collabs.id, input.collabId))
        .returning();

      return updated;
    }),

  validateContent: userProcedure
    .input(z.object({ collabId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(collabs)
        .set({
          status: 'content_validated',
          contentValidatedAt: new Date(),
        })
        .where(eq(collabs.id, input.collabId))
        .returning();

      return updated;
    }),
});
