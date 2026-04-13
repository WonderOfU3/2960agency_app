import { Screen, Text } from '@/components/Themed';

export default function Notifications() {
  return (
    <Screen className="p-6">
      <Text className="text-2xl font-bold mb-4">Notifications</Text>
      <Text className="text-neutral-600">Your notifications</Text>
    </Screen>
  );
}
