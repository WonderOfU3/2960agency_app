import type { Database } from '@2960/db';
import { notifications, notificationPreferences, pushTokens, users } from '@2960/db';
import { eq, and } from 'drizzle-orm';
import type { NotificationType, NotificationChannel } from '@2960/shared';
import { sendEmail } from './brevo';
import { sendPushNotification } from './expo-push';
import { generateId } from '@2960/shared';

export interface NotifyCollabEventParams {
  collabId: string;
  type: NotificationType;
  userId: string;
  locale?: 'fr' | 'en';
  data?: Record<string, unknown>;
}

/**
 * Send notification through all enabled channels
 * Checks notification preferences and fans out to in-app, email, and push
 */
export async function notifyCollabEvent(
  db: Database,
  params: NotifyCollabEventParams
): Promise<void> {
  const { collabId, type, userId, locale = 'fr', data } = params;

  // Load user
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return;

  // Load notification preferences
  const prefs = await db
    .select()
    .from(notificationPreferences)
    .where(
      and(
        eq(notificationPreferences.userId, userId),
        eq(notificationPreferences.type, type)
      )
    );

  const enabledChannels: NotificationChannel[] = ['in_app', 'email', 'push'].filter((channel) => {
    const pref = prefs.find((p) => p.channel === channel);
    return pref ? pref.isEnabled : true; // Default enabled
  }) as NotificationChannel[];

  // Get notification content (simplified - would use i18n in production)
  const content = getNotificationContent(type, locale);

  // Send to each enabled channel
  for (const channel of enabledChannels) {
    try {
      if (channel === 'in_app') {
        await db.insert(notifications).values({
          id: generateId('notif'),
          userId,
          type,
          channel,
          title: content.title,
          body: content.body,
          actionUrl: `/collab/${collabId}`,
          metadata: data,
          isRead: false,
        });
      } else if (channel === 'email') {
        await sendEmail({
          to: user.email,
          subject: content.title,
          htmlContent: `<p>${content.body}</p>`,
          textContent: content.body,
        });
      } else if (channel === 'push') {
        // Get user's push tokens
        const tokens = await db
          .select()
          .from(pushTokens)
          .where(and(eq(pushTokens.userId, userId), eq(pushTokens.isActive, true)));

        for (const tokenRecord of tokens) {
          await sendPushNotification({
            to: tokenRecord.token,
            title: content.title,
            body: content.body,
            data: { collabId, ...data },
          });
        }
      }
    } catch (error) {
      console.error(`Failed to send ${channel} notification:`, error);
      // Continue with other channels
    }
  }
}

function getNotificationContent(
  type: NotificationType,
  locale: 'fr' | 'en'
): { title: string; body: string } {
  const messages: Record<NotificationType, { fr: { title: string; body: string }; en: { title: string; body: string } }> = {
    collab_request: {
      fr: { title: 'Nouvelle demande de collab', body: 'Vous avez reçu une nouvelle demande' },
      en: { title: 'New collab request', body: 'You have a new request' },
    },
    collab_accepted: {
      fr: { title: 'Collab acceptée', body: 'Votre demande a été acceptée' },
      en: { title: 'Collab accepted', body: 'Your request has been accepted' },
    },
    collab_declined: {
      fr: { title: 'Collab refusée', body: 'Votre demande a été refusée' },
      en: { title: 'Collab declined', body: 'Your request has been declined' },
    },
    collab_counter_offer: {
      fr: { title: 'Contre-proposition', body: 'Une contre-proposition a été faite' },
      en: { title: 'Counter offer', body: 'A counter offer has been made' },
    },
    collab_reminder_24h: {
      fr: { title: 'Rappel collab', body: 'Votre collab commence dans 24h' },
      en: { title: 'Collab reminder', body: 'Your collab starts in 24h' },
    },
    content_submitted: {
      fr: { title: 'Contenu soumis', body: 'Le contenu a été soumis' },
      en: { title: 'Content submitted', body: 'Content has been submitted' },
    },
    content_validated: {
      fr: { title: 'Contenu validé', body: 'Votre contenu a été validé' },
      en: { title: 'Content validated', body: 'Your content has been validated' },
    },
    content_rejected: {
      fr: { title: 'Contenu refusé', body: 'Votre contenu a été refusé' },
      en: { title: 'Content rejected', body: 'Your content has been rejected' },
    },
    review_received: {
      fr: { title: 'Nouvel avis', body: 'Vous avez reçu un nouvel avis' },
      en: { title: 'New review', body: 'You have received a new review' },
    },
    message_received: {
      fr: { title: 'Nouveau message', body: 'Vous avez reçu un nouveau message' },
      en: { title: 'New message', body: 'You have a new message' },
    },
    subscription_trial_ending: {
      fr: { title: 'Essai se termine', body: 'Votre période d\'essai se termine bientôt' },
      en: { title: 'Trial ending', body: 'Your trial period is ending soon' },
    },
    subscription_renewed: {
      fr: { title: 'Abonnement renouvelé', body: 'Votre abonnement a été renouvelé' },
      en: { title: 'Subscription renewed', body: 'Your subscription has been renewed' },
    },
    subscription_payment_failed: {
      fr: { title: 'Paiement échoué', body: 'Le paiement de votre abonnement a échoué' },
      en: { title: 'Payment failed', body: 'Your subscription payment failed' },
    },
  };

  return messages[type][locale];
}
