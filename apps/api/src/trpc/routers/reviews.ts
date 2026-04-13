import { z } from 'zod';
import { router, userProcedure } from '../trpc';
import { reviews } from '@2960/db';
import { generateId } from '@2960/shared';

export const reviewsRouter = router({
  submit: userProcedure
    .input(
      z.object({
        collabId: z.string(),
        rating: z.number().min(0.5).max(5),
        criteria: z.record(z.number()).optional(),
        comment: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const fromRole = ctx.user.role;

      const [review] = await ctx.db
        .insert(reviews)
        .values({
          id: generateId('review'),
          collabId: input.collabId,
          fromRole,
          rating: input.rating.toString(),
          criteria: input.criteria,
          comment: input.comment,
        })
        .returning();

      return review;
    }),
});
