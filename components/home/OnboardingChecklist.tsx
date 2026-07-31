import AsyncStorage from '@react-native-async-storage/async-storage';
import { CheckCircle2, Circle, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';
import { useGamification } from '@/providers/GamificationProvider';

const DISMISS_KEY = 'redalmacen.checklist.dismissed';

/**
 * Checklist de activación: pasos concretos con recompensa clara al final
 * (insignia "Explorador RedAlmacén"). Patrón probado para engagement
 * temprano — se oculta solo al completarse o si el usuario la descarta.
 */
export function OnboardingChecklist() {
  const { merchant } = useAuth();
  const { state } = useGamification();
  const [dismissed, setDismissed] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(DISMISS_KEY)
      .then((v) => setDismissed(v === '1'))
      .finally(() => setReady(true));
  }, []);

  const steps = [
    { done: merchant?.verificationStatus === 'verified', label: 'Verifica tu comercio' },
    { done: state.stats.alertsEmitted >= 1, label: 'Emite tu primera alerta' },
    { done: state.stats.itemsPublished >= 1, label: 'Publica un aviso en el Mercado' },
    { done: state.stats.comprasJoined >= 1, label: 'Únete a una Compra Junta' },
  ];
  const completedCount = steps.filter((s) => s.done).length;
  const allDone = completedCount === steps.length;

  if (!ready || dismissed || allDone) return null;

  const dismiss = () => {
    setDismissed(true);
    void AsyncStorage.setItem(DISMISS_KEY, '1');
  };

  return (
    <View className="rounded-2xl border border-brand-primary/25 bg-brand-primary/5 p-4">
      <View className="mb-2 flex-row items-center justify-between">
        <AppText variant="label" className="text-brand-primary">
          Primeros pasos · {completedCount}/{steps.length}
        </AppText>
        <Pressable onPress={dismiss} hitSlop={8}>
          <X size={16} color={Brand.colors.muted} />
        </Pressable>
      </View>

      <View className="gap-2">
        {steps.map((step) => (
          <View key={step.label} className="flex-row items-center gap-2">
            {step.done ? (
              <CheckCircle2 size={18} color={Brand.colors.primary} />
            ) : (
              <Circle size={18} color={Brand.colors.border} />
            )}
            <AppText
              variant="body"
              className={`text-[15px] ${
                step.done ? 'text-brand-muted line-through' : 'text-brand-ink'
              }`}
            >
              {step.label}
            </AppText>
          </View>
        ))}
      </View>

      <AppText variant="caption" className="mt-2">
        Completa los 4 pasos y desbloquea la insignia &quot;Explorador RedAlmacén&quot; 🏅
      </AppText>
    </View>
  );
}
