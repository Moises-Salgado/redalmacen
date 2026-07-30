import { ScrollView, View } from 'react-native';

import { AlertCard } from '@/components/alerts/AlertCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import type { Alert } from '@/types';

/** Datos de demostración solo para validar estructura UI (Fase 1). */
const DEMO_ALERTS: Alert[] = [
  {
    id: 'demo-1',
    merchantId: 'demo',
    type: 'intento_estafa',
    title: 'Transferencia falsa en la zona',
    description:
      'Comercio reportó intento de pago con comprobante falso cerca de Av. Principal.',
    latitude: -33.4489,
    longitude: -70.6693,
    evidencePath: null,
    radiusKm: 3,
    isActive: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    merchantId: 'demo',
    type: 'sospechoso',
    title: 'Persona merodeando locales',
    description:
      'Individuo preguntando por horarios de cierre en minimarkets del sector.',
    latitude: -33.45,
    longitude: -70.67,
    evidencePath: null,
    radiusKm: 1,
    isActive: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  },
];

export default function AlertasScreen() {
  return (
    <View className="flex-1 bg-brand-surface">
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-3 px-4 pb-28 pt-2"
      >
        <View className="mb-1">
          <AppText variant="caption">
            {Brand.tagline} · radio 3 km
          </AppText>
          <AppText variant="title" className="mt-1">
            Feed de seguridad
          </AppText>
        </View>

        {DEMO_ALERTS.map((alert) => (
          <AlertCard key={alert.id} alert={alert} distanceLabel="~800 m" />
        ))}
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-brand-border bg-brand-card px-4 pb-6 pt-3">
        <AppButton label="Emitir alerta SOS" variant="sos" />
      </View>
    </View>
  );
}
