import '../global.css';
import { ClerkProvider, ClerkLoaded } from '@clerk/clerk-expo';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TRPCProvider } from '@/lib/trpc';
import { I18nProvider } from '@/lib/i18n';
import { tokenCache } from '@/lib/clerk-storage';
import { env } from '@/lib/env';

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={env.CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <ClerkLoaded>
        <TRPCProvider>
          <I18nProvider>
            <SafeAreaProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(onboarding)" />
                <Stack.Screen name="(creator)" />
                <Stack.Screen name="(business)" />
              </Stack>
            </SafeAreaProvider>
          </I18nProvider>
        </TRPCProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}
