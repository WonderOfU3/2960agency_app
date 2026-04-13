import { z } from 'zod';
import { router, publicProcedure, creatorProcedure, businessProcedure } from '../trpc';
import { creatorProfiles, creatorPlatformLinks, creatorSamples } from '@2960/db';
import { eq } from 'drizzle-orm';
import { generateId } from '@2960/shared';

export const creatorsRouter = router({
  upsertMe: creatorProcedure
    .input(
      z.object({
        category: z.enum(['ugc', 'influencer']),
        bio: z.string().optional(),
        profileImageUrl: z.string().optional(),
        preferredArrondissements: z.array(z.string()).optional(),
        cuisinePreferences: z.array(z.string()).optional(),
        venueTypePreferences: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db
        .select()
        .from(creatorProfiles)
        .where(eq(creatorProfiles.userId, ctx.user.id));

      if (existing.length > 0) {
        const [updated] = await ctx.db
          .update(creatorProfiles)
          .set({ ...input, updatedAt: new Date() })
          .where(eq(creatorProfiles.userId, ctx.user.id))
          .returning();
        return updated;
      }

      const [created] = await ctx.db
        .insert(creatorProfiles)
        .values({
          id: generateId('creator'),
          userId: ctx.user.id,
          ...input,
        })
        .returning();

      return created;
    }),

  addPlatformLink: creatorProcedure
    .input(
      z.object({
        platform: z.string(),
        handle: z.string(),
        url: z.string().url(),
        followerCount: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [profile] = await ctx.db
        .select()
        .from(creatorProfiles)
        .where(eq(creatorProfiles.userId, ctx.user.id));

      if (!profile) {
        throw new Error('Creator profile not found');
      }

      const [link] = await ctx.db
        .insert(creatorPlatformLinks)
        .values({
          id: generateId('link'),
          creatorProfileId: profile.id,
          ...input,
        })
        .returning();

      return link;
    }),

  removePlatformLink: creatorProcedure
    .input(z.object({ linkId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(creatorPlatformLinks)
        .where(eq(creatorPlatformLinks.id, input.linkId));

      return { success: true };
    }),

  addSample: creatorProcedure
    .input(
      z.object({
        url: z.string().url(),
        thumbnailUrl: z.string().optional(),
        caption: z.string().optional(),
        mediaType: z.enum(['photo', 'video']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [profile] = await ctx.db
        .select()
        .from(creatorProfiles)
        .where(eq(creatorProfiles.userId, ctx.user.id));

      if (!profile) {
        throw new Error('Creator profile not found');
      }

      const [sample] = await ctx.db
        .insert(creatorSamples)
        .values({
          id: generateId('sample'),
          creatorProfileId: profile.id,
          ...input,
        })
        .returning();

      return sample;
    }),

  getMe: creatorProcedure.query(async ({ ctx }) => {
    const [profile] = await ctx.db
      .select()
      .from(creatorProfiles)
      .where(eq(creatorProfiles.userId, ctx.user.id));

    return profile;
  }),

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [profile] = await ctx.db
        .select()
        .from(creatorProfiles)
        .where(eq(creatorProfiles.id, input.id));

      return profile;
    }),

  search: businessProcedure
    .input(
      z.object({
        category: z.enum(['ugc', 'influencer']).optional(),
        minScore: z.number().optional(),
        limit: z.number().default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      // Simplified search - would add filtering in production
      const profiles = await ctx.db.select().from(creatorProfiles).limit(input.limit);
      return profiles;
    }),

  publicProfile: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const [profile] = await ctx.db
        .select()
        .from(creatorProfiles)
        .where(eq(creatorProfiles.id, input.id));

      return profile;
    }),
});
