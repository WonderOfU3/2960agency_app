import { Tabs } from 'expo-router';
import { useI18n } from '@/lib/i18n';

export default function BusinessLayout() {
  const { t } = useI18n();

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="dashboard" options={{ title: t('tabs.dashboard') }} />
      <Tabs.Screen name="offers" options={{ title: t('tabs.offers') }} />
      <Tabs.Screen name="creators" options={{ title: t('tabs.creators') }} />
      <Tabs.Screen name="collabs" options={{ title: t('tabs.collabs') }} />
      <Tabs.Screen name="subscription" options={{ title: t('tabs.subscription') }} />
    </Tabs>
  );
}
