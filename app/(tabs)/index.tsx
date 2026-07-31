import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { MapPin } from 'lucide-react-native';

import { AlertCard } from '@/components/alerts/AlertCard';
import { AlertsEmptyState } from '@/components/alerts/AlertsEmptyState';
import { EmitAlertSheet } from '@/components/alerts/EmitAlertSheet';
import { RadiusSelector } from '@/components/alerts/RadiusSelector';
import { OnboardingChecklist } from '@/components/home/OnboardingChecklist';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand, type AlertRadiusKm } from '@/constants/theme';
import {
  DEMO_ORIGIN,
  formatDistanceLabel,
} from '@/lib/format';
import { distanceKm } from '@/lib/geo';
import { useGamification } from '@/providers/GamificationProvider';
import type { Alert, AlertType } from '@/types';

const SEED_ALERTS: Alert[] = [
  {
    id: 'demo-1',
    merchantId: 'demo',
    type: 'intento_estafa',
    title: 'Intento de estafa',
    description:
      'Quisieron pagar con captura de transferencia. Hombre ~30 años, polera gris, mochila negra.',
    latitude: -33.4512,
    longitude: -70.666,
    evidencePath: null,
    radiusKm: 3,
    isActive: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-2',
    merchantId: 'demo',
    type: 'sospechoso',
    title: 'Sospechoso en la zona',
    description:
      'Persona preguntando horarios de cierre en minimarkets de la cuadra. Circularon dos locales.',
    latitude: -33.447,
    longitude: -70.672,
    evidencePath: null,
    radiusKm: 1,
    isActive: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-3',
    merchantId: 'demo',
    type: 'billete_falso',
    title: 'Billete falso',
    description:
      'Detectaron billete de $20.000 falso. Revisa la marca de agua si te pagan en efectivo.',
    latitude: -33.44,
    longitude: -70.65,
    evidencePath: null,
    radiusKm: 5,
    isActive: true,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

export default function AlertasScreen() {
  const router = useRouter();
  const { grant } = useGamification();
  const [radiusKm, setRadiusKm] = useState<AlertRadiusKm>(3);
  const [alerts, setAlerts] = useState<Alert[]>(SEED_ALERTS);
  const [sheetOpen, setSheetOpen] = useState(false);

  const visibleAlerts = useMemo(() => {
    return alerts
      .map((alert) => {
        const km = distanceKm(
          DEMO_ORIGIN.latitude,
          DEMO_ORIGIN.longitude,
          alert.latitude,
          alert.longitude,
        );
        return { alert, km };
      })
      .filter(({ km }) => km <= radiusKm)
      .sort((a, b) => +new Date(b.alert.createdAt) - +new Date(a.alert.createdAt));
  }, [alerts, radiusKm]);

  const handleEmit = (payload: {
    type: AlertType;
    title: string;
    description: string;
    evidencePath: string | null;
  }) => {
    const created: Alert = {
      id: `local-${Date.now()}`,
      merchantId: 'local',
      type: payload.type,
      title: payload.title,
      description: payload.description,
      latitude: DEMO_ORIGIN.latitude,
      longitude: DEMO_ORIGIN.longitude,
      evidencePath: payload.evidencePath,
      radiusKm,
      isActive: true,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    setAlerts((prev) => [created, ...prev]);
    void grant('emit_alert');
  };

  return (
    <View className="flex-1 bg-brand-surface">
      <FlatList
        data={visibleAlerts}
        keyExtractor={(item) => item.alert.id}
        contentContainerClassName="gap-3 px-4 pb-32 pt-2"
        ListHeaderComponent={
          <View className="mb-1 gap-3">
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <AppText variant="caption">{Brand.tagline}</AppText>
                <AppText variant="title" className="mt-1">
                  Seguridad del barrio
                </AppText>
              </View>
              <Pressable
                onPress={() => router.push('/mapa')}
                className="flex-row items-center gap-1 rounded-full bg-brand-card px-3 py-2 border border-brand-border"
              >
                <MapPin size={14} color={Brand.colors.primary} />
                <AppText variant="caption" className="text-brand-ink">
                  Tu zona
                </AppText>
              </Pressable>
            </View>

            <OnboardingChecklist />

            <View>
              <AppText variant="label" className="mb-2">
                Ver alertas a
              </AppText>
              <RadiusSelector value={radiusKm} onChange={setRadiusKm} />
            </View>

            <AppText variant="caption">
              {visibleAlerts.length === 0
                ? `Sin alertas en ${radiusKm} km`
                : `${visibleAlerts.length} alerta${visibleAlerts.length === 1 ? '' : 's'} cerca tuyo`}
            </AppText>
          </View>
        }
        ListEmptyComponent={<AlertsEmptyState radiusKm={radiusKm} />}
        renderItem={({ item }) => (
          <AlertCard
            alert={item.alert}
            distanceLabel={formatDistanceLabel(item.km * 1000)}
          />
        )}
      />

      <View className="absolute bottom-0 left-0 right-0 border-t border-brand-border bg-brand-card/95 px-4 pb-6 pt-3">
        <AppButton
          label="Emitir alerta"
          variant="sos"
          onPress={() => setSheetOpen(true)}
        />
      </View>

      <EmitAlertSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSubmit={handleEmit}
      />
    </View>
  );
}
