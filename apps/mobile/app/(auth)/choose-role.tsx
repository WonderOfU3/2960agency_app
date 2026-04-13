import { View } from 'react-native';
import { Screen, Text, Button, Surface } from '@/components/Themed';
import { useI18n } from '@/lib/i18n';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@clerk/clerk-expo';
import { router } from 'expo-router';

export default function ChooseRole() {
  const { t } = useI18n();
  const { user } = useAuth();
  const ensureProvisioned = trpc.users.ensureProvisioned.useMutation();

  const handleRoleSelect = async (role: 'creator' | 'business') => {
    if (!user?.primaryEmailAddress?.emailAddress) return;

    await ensureProvisioned.mutateAsync({
      email: user.primaryEmailAddress.emailAddress,
      role,
    });

    router.replace(role === 'creator' ? '/(creator)/dashboard' : '/(business)/dashboard');
  };

  return (
    <Screen className="items-center justify-center p-6">
      <Text className="text-2xl font-bold text-center mb-8">{t('auth.chooseRole')}</Text>

      <View className="w-full gap-4">
        <Surface className="p-6">
          <Text className="text-xl font-semibold mb-2">{t('auth.creatorRole')}</Text>
          <Text className="text-neutral-600 mb-4">{t('auth.creatorDescription')}</Text>
          <Button variant="primary" onPress={() => handleRoleSelect('creator')}>
            <Text className="text-white font-semibold">{t('common.confirm')}</Text>
          </Button>
        </Surface>

        <Surface className="p-6">
          <Text className="text-xl font-semibold mb-2">{t('auth.businessRole')}</Text>
          <Text className="text-neutral-600 mb-4">{t('auth.businessDescription')}</Text>
          <Button variant="primary" onPress={() => handleRoleSelect('business')}>
            <Text className="text-white font-semibold">{t('common.confirm')}</Text>
          </Button>
        </Surface>
      </View>
    </Screen>
  );
}
