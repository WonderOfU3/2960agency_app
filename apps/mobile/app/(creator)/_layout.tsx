import { Tabs } from 'expo-router';
import { useI18n } from '@/lib/i18n';

export default function CreatorLayout() {
  const { t } = useI18n();

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="dashboard"
        options={{ title: t('tabs.dashboard') }}
      />
      <Tabs.Screen
        name="feed"
        options={{ title: t('tabs.feed') }}
      />
      <Tabs.Screen
        name="collabs"
        options={{ title: t('tabs.collabs') }}
      />
      <Tabs.Screen
        name="notifications"
        options={{ title: t('tabs.notifications') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t('tabs.profile') }}
      />
    </Tabs>
  );
}
