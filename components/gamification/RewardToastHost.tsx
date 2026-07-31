import { Award, Sparkles } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import type { GamificationEvent } from '@/services/gamification';

export type ToastItem = { id: string; event: GamificationEvent };

type Props = {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
};

const TOAST_DURATION_MS = 2600;

export function RewardToastHost({ toasts, onDismiss }: Props) {
  const current = toasts[0];

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => onDismiss(current.id), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [current, onDismiss]);

  if (!current) return null;
  return <SingleToast key={current.id} event={current.event} />;
}

function SingleToast({ event }: { event: GamificationEvent }) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(-30);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 14, stiffness: 160 });
    opacity.value = withTiming(1, { duration: 220 });
  }, [opacity, translateY]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const Icon = event.kind === 'badge' ? Award : Sparkles;
  const label =
    event.kind === 'badge'
      ? `¡Insignia desbloqueada! ${event.name}`
      : event.kind === 'points'
        ? `+${event.points} puntos · ${event.label}`
        : '';

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: Math.max(insets.top, 12) + 6,
          left: 16,
          right: 16,
          zIndex: 999,
        },
        style,
      ]}
    >
      <View className="flex-row items-center gap-3 rounded-2xl bg-brand-ink px-4 py-3 shadow-lg">
        <View className="h-9 w-9 items-center justify-center rounded-full bg-white/15">
          <Icon size={18} color="#FFD166" />
        </View>
        <AppText variant="body" className="flex-1 text-white">
          {label}
        </AppText>
      </View>
    </Animated.View>
  );
}
