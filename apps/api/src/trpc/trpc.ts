import { initTRPC, TRPCError } from '@trpc/server';
import type { Context } from './context';

const t = initTRPC.context<Context>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Authenticated procedures
export const authedProcedure = t.procedure.use((opts) => {
  if (!opts.ctx.clerkUserId) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not authenticated' });
  }
  return opts.next(opts);
});

export const userProcedure = t.procedure.use((opts) => {
  if (!opts.ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'User not provisioned' });
  }
  return opts.next({
    ...opts,
    ctx: { ...opts.ctx, user: opts.ctx.user },
  });
});

export const creatorProcedure = userProcedure.use((opts) => {
  if (opts.ctx.user.role !== 'creator') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Creator role required' });
  }
  return opts.next(opts);
});

export const businessProcedure = userProcedure.use((opts) => {
  if (opts.ctx.user.role !== 'business') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Business role required' });
  }
  return opts.next(opts);
});

export const adminProcedure = userProcedure.use((opts) => {
  if (!opts.ctx.isAdmin) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return opts.next(opts);
});
