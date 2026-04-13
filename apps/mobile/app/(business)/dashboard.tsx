import { Screen, Text } from '@/components/Themed';
import { useI18n } from '@/lib/i18n';

export default function BusinessDashboard() {
  const { t } = useI18n();

  return (
    <Screen className="p-6">
      <Text className="text-2xl font-bold mb-4">{t('dashboard.welcome')}</Text>
      <Text className="text-neutral-600">Business dashboard content</Text>
    </Screen>
  );
}
