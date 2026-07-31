import { PartyPopper } from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { Modal, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';

const PARTICLE_COLORS = ['#0F6B63', '#D97706', '#C81E1E', '#1A8A80', '#FFD166'];
const PARTICLE_COUNT = 12;

type Props = {
  visible: boolean;
  levelName: string;
  color: string;
  onClose: () => void;
};

export function LevelUpModal({ visible, levelName, color, onClose }: Props) {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const particleKey = useMemo(() => (visible ? Date.now() : 0), [visible]);

  useEffect(() => {
    if (visible) {
      scale.value = withTiming(1, {
        duration: 420,
        easing: Easing.out(Easing.back(1.6)),
      });
      opacity.value = withTiming(1, { duration: 250 });
    } else {
      scale.value = 0.5;
      opacity.value = 0;
    }
  }, [visible, scale, opacity]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const particles = useMemo(
    () => Array.from({ length: PARTICLE_COUNT }, (_, i) => i),
    [],
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/60 px-8">
        <Animated.View
          style={cardStyle}
          className="w-full items-center rounded-3xl bg-brand-card px-6 py-8"
        >
          <View className="mb-2 h-24 w-24 items-center justify-center">
            {visible &&
              particles.map((i) => (
                <Particle
                  key={`${particleKey}-${i}`}
                  index={i}
                  total={particles.length}
                  color={PARTICLE_COLORS[i % PARTICLE_COLORS.length]}
                />
              ))}
            <View
              className="h-20 w-20 items-center justify-center rounded-full"
              style={{ backgroundColor: `${color}20` }}
            >
              <PartyPopper size={40} color={color} />
            </View>
          </View>

          <AppText variant="label" className="mt-2 text-brand-muted">
            ¡Subiste de nivel!
          </AppText>
          <AppText
            variant="display"
            className="mt-1 text-center text-2xl"
            style={{ color }}
          >
            {levelName}
          </AppText>
          <AppText variant="body" className="mt-3 text-center text-brand-muted">
            Sigue participando en la red para desbloquear más insignias y subir
            en el ranking del barrio.
          </AppText>

          <AppButton label="¡Genial, seguir!" className="mt-6 w-full" onPress={onClose} />
        </Animated.View>
      </View>
    </Modal>
  );
}

function Particle({
  index,
  total,
  color,
}: {
  index: number;
  total: number;
  color: string;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      60,
      withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
    );
  }, [progress]);

  const angle = (index / total) * Math.PI * 2;
  const distance = 90;

  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: Math.cos(angle) * distance * progress.value },
      { translateY: Math.sin(angle) * distance * progress.value },
      { scale: 1 - progress.value * 0.4 },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 10,
          height: 10,
          marginLeft: -5,
          marginTop: -5,
          borderRadius: 5,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}
