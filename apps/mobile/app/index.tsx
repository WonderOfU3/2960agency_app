import { Redirect } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';
import { trpc } from '@/lib/trpc';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const { isSignedIn, isLoaded } = useAuth();
  const { data: user, isLoading } = trpc.users.me.useQuery(undefined, {
    enabled: isSignedIn,
  });

  if (!isLoaded || isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-paper-100">
        <ActivityIndicator size="large" color="#D97706" />
      </View>
    );
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (!user) {
    return <Redirect href="/(auth)/choose-role" />;
  }

  if (user.role === 'creator') {
    return <Redirect href="/(creator)/dashboard" />;
  }

  if (user.role === 'business') {
    return <Redirect href="/(business)/dashboard" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
