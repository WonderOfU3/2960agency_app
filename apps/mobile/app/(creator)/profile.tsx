import { Screen, Text } from '@/components/Themed';

export default function Profile() {
  return (
    <Screen className="p-6">
      <Text className="text-2xl font-bold mb-4">Profile</Text>
      <Text className="text-neutral-600">Your profile</Text>
    </Screen>
  );
}
