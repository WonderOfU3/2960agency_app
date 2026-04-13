import { z } from 'zod';
import { router, userProcedure } from '../trpc';
import { collabMessages } from '@2960/db';
import { eq } from 'drizzle-orm';
import { generateId } from '@2960/shared';

export const messagesRouter = router({
  list: userProcedure
    .input(z.object({ collabId: z.string() }))
    .query(async ({ ctx, input }) => {
      const messages = await ctx.db
        .select()
        .from(collabMessages)
        .where(eq(collabMessages.collabId, input.collabId));

      return messages;
    }),

  send: userProcedure
    .input(
      z.object({
        collabId: z.string(),
        content: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const senderRole = ctx.user.role;

      const [message] = await ctx.db
        .insert(collabMessages)
        .values({
          id: generateId('msg'),
          collabId: input.collabId,
          senderRole,
          kind: 'text',
          content: input.content,
          readByCreator: senderRole === 'creator',
          readByBusiness: senderRole === 'business',
        })
        .returning();

      return message;
    }),

  markRead: userProcedure
    .input(z.object({ collabId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const field =
        ctx.user.role === 'creator' ? 'readByCreator' : 'readByBusiness';

      await ctx.db
        .update(collabMessages)
        .set({ [field]: true })
        .where(eq(collabMessages.collabId, input.collabId));

      return { success: true };
    }),
});
