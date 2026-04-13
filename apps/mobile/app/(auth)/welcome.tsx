import { View } from 'react-native';
import { Link } from 'expo-router';
import { Screen, Text, Button } from '@/components/Themed';
import { Logo } from '@/components/Logo';
import { useI18n } from '@/lib/i18n';

export default function Welcome() {
  const { t } = useI18n();

  return (
    <Screen className="items-center justify-center p-6">
      <Logo className="text-4xl mb-4" />
      <Text className="text-2xl font-bold text-center mb-2">{t('auth.welcome')}</Text>
      <Text className="text-neutral-600 text-center mb-8">
        Connect creators with venues
      </Text>

      <View className="w-full gap-4">
        <Link href="/(auth)/sign-in" asChild>
          <Button variant="primary">
            <Text className="text-white font-semibold">{t('auth.signIn')}</Text>
          </Button>
        </Link>

        <Link href="/(auth)/sign-up" asChild>
          <Button variant="secondary">
            <Text className="font-semibold">{t('auth.signUp')}</Text>
          </Button>
        </Link>
      </View>
    </Screen>
  );
}
