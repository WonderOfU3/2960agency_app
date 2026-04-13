import { Text as RNText, View, Pressable, type TextProps, type ViewProps, type PressableProps } from 'react-native';
import { cn } from '@2960/ui';

export function Text({ className, ...props }: TextProps & { className?: string }) {
  return <RNText className={cn('text-base text-neutral-900', className)} {...props} />;
}

export function Surface({ className, ...props }: ViewProps & { className?: string }) {
  return <View className={cn('bg-white rounded-lg p-4', className)} {...props} />;
}

export function Screen({ className, ...props }: ViewProps & { className?: string }) {
  return <View className={cn('flex-1 bg-paper-100', className)} {...props} />;
}

export function Button({
  variant = 'primary',
  className,
  ...props
}: PressableProps & { variant?: 'primary' | 'secondary' | 'ghost'; className?: string }) {
  const variantClasses = {
    primary: 'bg-amber-600 active:bg-amber-700',
    secondary: 'bg-neutral-200 active:bg-neutral-300',
    ghost: 'active:bg-neutral-100',
  };

  return (
    <Pressable
      className={cn(
        'rounded-lg px-4 py-3 items-center justify-center',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
