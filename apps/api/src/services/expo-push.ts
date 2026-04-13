export interface ExpoPushMessage {
  to: string; // Expo push token
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: 'default' | null;
  badge?: number;
  priority?: 'default' | 'normal' | 'high';
}

export async function sendPushNotification(message: ExpoPushMessage): Promise<void> {
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Expo push notification failed:', error);
    throw new Error(`Failed to send push notification: ${response.statusText}`);
  }
}

export async function sendBatchPushNotifications(messages: ExpoPushMessage[]): Promise<void> {
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Expo batch push notifications failed:', error);
    throw new Error(`Failed to send batch push notifications: ${response.statusText}`);
  }
}
