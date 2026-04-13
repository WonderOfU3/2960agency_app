import { z } from 'zod';
import { router, adminProcedure } from '../trpc';
import { users, creatorProfiles, reports } from '@2960/db';
import { eq } from 'drizzle-orm';

export const adminRouter = router({
  stats: adminProcedure.query(async ({ ctx }) => {
    const allUsers = await ctx.db.select().from(users);
    const pendingReports = await ctx.db
      .select()
      .from(reports)
      .where(eq(reports.status, 'pending'));

    return {
      totalUsers: allUsers.length,
      pendingReports: pendingReports.length,
    };
  }),

  listUsers: adminProcedure
    .input(z.object({ limit: z.number().default(50) }))
    .query(async ({ ctx, input }) => {
      const usersList = await ctx.db.select().from(users).limit(input.limit);
      return usersList;
    }),

  listPendingCreators: adminProcedure.query(async ({ ctx }) => {
    const creators = await ctx.db.select().from(creatorProfiles);
    return creators;
  }),

  verifyCreator: adminProcedure
    .input(z.object({ creatorId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Would set verified flag
      return { success: true };
    }),

  listReports: adminProcedure.query(async ({ ctx }) => {
    const reportsList = await ctx.db.select().from(reports);
    return reportsList;
  }),

  resolveReport: adminProcedure
    .input(
      z.object({
        reportId: z.string(),
        resolutionNotes: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(reports)
        .set({
          status: 'resolved',
          resolvedByAdminId: ctx.user.id,
          resolutionNotes: input.resolutionNotes,
          resolvedAt: new Date(),
        })
        .where(eq(reports.id, input.reportId))
        .returning();

      return updated;
    }),
});
