import { Text } from 'react-native';
import { useFonts } from 'expo-font';
import { cn } from '@2960/ui';

export function Logo({ className }: { className?: string }) {
  const [fontsLoaded] = useFonts({
    TanBuster: require('../../assets/fonts/TanBuster.otf'),
  });

  if (!fontsLoaded) {
    return <Text className={cn('text-2xl font-bold text-amber-600', className)}>2960</Text>;
  }

  return (
    <Text
      className={cn('text-2xl text-amber-600', className)}
      style={{ fontFamily: 'TanBuster' }}
    >
      2960
    </Text>
  );
}
