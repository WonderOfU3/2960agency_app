import { Screen, Text } from '@/components/Themed';
import { useI18n } from '@/lib/i18n';

export default function SignIn() {
  const { t } = useI18n();

  return (
    <Screen className="items-center justify-center p-6">
      <Text className="text-2xl font-bold">{t('auth.signIn')}</Text>
      <Text className="text-neutral-600 mt-2">Clerk SignIn component goes here</Text>
    </Screen>
  );
}
