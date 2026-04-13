import { z } from 'zod';
import { router, businessProcedure } from '../trpc';
import { PLANS } from '@2960/shared';
import { stripe, STRIPE_PRICES } from '@/services/stripe';

export const subscriptionsRouter = router({
  catalog: businessProcedure.query(() => {
    return { plans: PLANS };
  }),

  startCheckout: businessProcedure
    .input(
      z.object({
        venueId: z.string(),
        plan: z.enum(['basic', 'active', 'pro']),
        billingInterval: z.enum(['monthly', 'yearly']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const priceId =
        STRIPE_PRICES[input.plan][input.billingInterval];

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        subscription_data: {
          trial_period_days: 30,
        },
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription/success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription`,
        metadata: {
          venueId: input.venueId,
          userId: ctx.user.id,
        },
      });

      return { sessionId: session.id, url: session.url };
    }),

  openBillingPortal: businessProcedure.mutation(async ({ ctx }) => {
    // Would get customer ID from business account
    const session = await stripe.billingPortal.sessions.create({
      customer: 'cus_xxx',
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription`,
    });

    return { url: session.url };
  }),

  mySubscriptions: businessProcedure.query(async ({ ctx }) => {
    // Would query subscriptions table
    return [];
  }),
});
