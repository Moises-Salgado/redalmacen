import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Package, ShieldAlert, Store, Trophy } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Dimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';

export const ONBOARDING_STORAGE_KEY = 'redalmacen.onboarding.seen';

const SLIDES = [
  {
    Icon: Store,
    color: Brand.colors.primary,
    title: 'Bienvenido a RedAlmacén',
    body: 'La red operativa de tu barrio. Todo lo que tu comercio necesita, en un solo lugar.',
  },
  {
    Icon: ShieldAlert,
    color: Brand.colors.sos,
    title: 'Cuídense entre todos',
    body: 'Emite y recibe alertas en segundos: robos, billetes falsos o sospechosos cerca de tu local.',
  },
  {
    Icon: Package,
    color: Brand.colors.accent,
    title: 'Compra Junta y Marketplace',
    body: 'Junta volumen con tu comuna y paga precio de fábrica. Vende o compra maquinaria y liquidaciones.',
  },
  {
    Icon: Trophy,
    color: Brand.colors.secondary,
    title: 'Gana puntos, sube de nivel',
    body: 'Participa en la comunidad de comerciantes y desbloquea insignias mientras haces crecer tu negocio.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const { width } = Dimensions.get('window');

  const finish = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    } catch {
      // continúa igual aunque falle el storage
    }
    router.replace('/(auth)/login');
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(next);
  };

  const goNext = () => {
    if (index === SLIDES.length - 1) {
      void finish();
      return;
    }
    scrollRef.current?.scrollTo({ x: (index + 1) * width, animated: true });
  };

  return (
    <View className="flex-1 bg-brand-surface" style={{ paddingTop: insets.top }}>
      <View className="flex-row justify-end px-5 pt-2">
        <Pressable onPress={finish} hitSlop={8}>
          <AppText variant="caption" className="font-sans-medium">
            Saltar
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
      >
        {SLIDES.map((slide, i) => (
          <View key={i} style={{ width }} className="items-center justify-center px-8">
            <View
              className="mb-8 h-28 w-28 items-center justify-center rounded-full"
              style={{ backgroundColor: `${slide.color}18` }}
            >
              <slide.Icon size={56} color={slide.color} />
            </View>
            <AppText variant="display" className="mb-3 text-center text-2xl">
              {slide.title}
            </AppText>
            <AppText variant="body" className="text-center text-brand-muted">
              {slide.body}
            </AppText>
          </View>
        ))}
      </ScrollView>

      <View className="flex-row items-center justify-center gap-2 pb-4">
        {SLIDES.map((_, i) => (
          <View
            key={i}
            className="h-2 rounded-full"
            style={{
              width: i === index ? 22 : 8,
              backgroundColor: i === index ? Brand.colors.primary : Brand.colors.border,
            }}
          />
        ))}
      </View>

      <View className="px-6" style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
        <AppButton
          label={index === SLIDES.length - 1 ? 'Comenzar' : 'Siguiente'}
          onPress={goNext}
        />
      </View>
    </View>
  );
}
