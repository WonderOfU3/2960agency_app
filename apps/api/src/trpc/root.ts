import { router } from './trpc';
import { usersRouter } from './routers/users';
import { creatorsRouter } from './routers/creators';
import { businessesRouter } from './routers/businesses';
import { offersRouter } from './routers/offers';
import { collabsRouter } from './routers/collabs';
import { messagesRouter } from './routers/messages';
import { reviewsRouter } from './routers/reviews';
import { subscriptionsRouter } from './routers/subscriptions';
import { notificationsRouter } from './routers/notifications';
import { uploadsRouter } from './routers/uploads';
import { adminRouter } from './routers/admin';

export const appRouter = router({
  users: usersRouter,
  creators: creatorsRouter,
  businesses: businessesRouter,
  offers: offersRouter,
  collabs: collabsRouter,
  messages: messagesRouter,
  reviews: reviewsRouter,
  subscriptions: subscriptionsRouter,
  notifications: notificationsRouter,
  uploads: uploadsRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
