import { View } from 'react-native';
import { Text } from './Themed';
import type { CollabStatus } from '@2960/shared';
import { cn } from '@2960/ui';

const STATUS_COLORS: Record<CollabStatus, string> = {
  requested: 'bg-yellow-100 text-yellow-800',
  counter_offered: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  declined: 'bg-red-100 text-red-800',
  awaiting_content: 'bg-orange-100 text-orange-800',
  content_submitted: 'bg-purple-100 text-purple-800',
  content_validated: 'bg-green-100 text-green-800',
  completed: 'bg-green-100 text-green-800',
  canceled: 'bg-gray-100 text-gray-800',
  expired: 'bg-gray-100 text-gray-800',
  disputed: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status }: { status: CollabStatus }) {
  return (
    <View className={cn('rounded-full px-3 py-1', STATUS_COLORS[status].split(' ')[0])}>
      <Text className={cn('text-xs font-medium', STATUS_COLORS[status].split(' ')[1])}>
        {status}
      </Text>
    </View>
  );
}
