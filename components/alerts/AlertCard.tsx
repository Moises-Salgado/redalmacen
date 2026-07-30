import { View } from 'react-native';
import {
  AlertTriangle,
  Banknote,
  ShieldAlert,
  Siren,
  UserRoundSearch,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import type { Alert, AlertType } from '@/types';

const ALERT_META: Record<
  AlertType,
  { label: string; color: string; Icon: typeof Siren }
> = {
  delito_en_curso: {
    label: 'Delito en curso',
    color: '#C81E1E',
    Icon: Siren,
  },
  intento_estafa: {
    label: 'Intento de estafa',
    color: '#D97706',
    Icon: ShieldAlert,
  },
  billete_falso: {
    label: 'Billete falso',
    color: '#B45309',
    Icon: Banknote,
  },
  sospechoso: {
    label: 'Sospechoso en zona',
    color: '#0F6B63',
    Icon: UserRoundSearch,
  },
  sos: {
    label: 'SOS',
    color: '#C81E1E',
    Icon: AlertTriangle,
  },
};

type Props = {
  alert: Alert;
  distanceLabel?: string;
};

/**
 * Tarjeta reutilizable del Feed de Alertas (UI real en Fase 3).
 */
export function AlertCard({ alert, distanceLabel }: Props) {
  const meta = ALERT_META[alert.type];
  const Icon = meta.Icon;

  return (
    <View className="rounded-2xl border border-brand-border bg-brand-card p-4">
      <View className="mb-2 flex-row items-center gap-2">
        <View
          className="h-9 w-9 items-center justify-center rounded-full"
          style={{ backgroundColor: `${meta.color}18` }}
        >
          <Icon size={18} color={meta.color} />
        </View>
        <View className="flex-1">
          <AppText variant="label" style={{ color: meta.color }}>
            {meta.label}
          </AppText>
          <AppText variant="title" className="text-base">
            {alert.title}
          </AppText>
        </View>
        {distanceLabel ? (
          <AppText variant="caption">{distanceLabel}</AppText>
        ) : null}
      </View>
      <AppText variant="body" className="text-brand-muted">
        {alert.description}
      </AppText>
    </View>
  );
}
