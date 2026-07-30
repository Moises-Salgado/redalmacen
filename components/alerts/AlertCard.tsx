import { View } from 'react-native';
import {
  AlertTriangle,
  Banknote,
  ShieldAlert,
  Siren,
  UserRoundSearch,
} from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { formatRelativeTimeEs } from '@/lib/format';
import { ALERT_TYPE_LABELS, type Alert, type AlertType } from '@/types';

const ALERT_META: Record<
  AlertType,
  { color: string; Icon: typeof Siren }
> = {
  delito_en_curso: { color: '#C81E1E', Icon: Siren },
  intento_estafa: { color: '#D97706', Icon: ShieldAlert },
  billete_falso: { color: '#B45309', Icon: Banknote },
  sospechoso: { color: '#0F6B63', Icon: UserRoundSearch },
  sos: { color: '#C81E1E', Icon: AlertTriangle },
};

type Props = {
  alert: Alert;
  distanceLabel?: string;
};

/**
 * Tarjeta del feed: tipo claro, distancia y tiempo — cero ruido.
 */
export function AlertCard({ alert, distanceLabel }: Props) {
  const meta = ALERT_META[alert.type];
  const Icon = meta.Icon;
  const isUrgent = alert.type === 'sos' || alert.type === 'delito_en_curso';

  return (
    <View
      className={`rounded-2xl border bg-brand-card p-4 ${
        isUrgent ? 'border-brand-sos/40' : 'border-brand-border'
      }`}
      style={
        isUrgent
          ? { borderLeftWidth: 4, borderLeftColor: meta.color }
          : undefined
      }
    >
      <View className="mb-2 flex-row items-center gap-3">
        <View
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{ backgroundColor: `${meta.color}18` }}
        >
          <Icon size={20} color={meta.color} />
        </View>
        <View className="flex-1">
          <AppText variant="label" style={{ color: meta.color }}>
            {ALERT_TYPE_LABELS[alert.type]}
          </AppText>
          <AppText variant="title" className="text-base leading-5">
            {alert.title}
          </AppText>
        </View>
        <View className="items-end">
          {distanceLabel ? (
            <AppText variant="caption" className="font-sans-medium text-brand-ink">
              {distanceLabel}
            </AppText>
          ) : null}
          <AppText variant="caption">
            {formatRelativeTimeEs(alert.createdAt)}
          </AppText>
        </View>
      </View>
      <AppText variant="body" className="text-[15px] leading-5 text-brand-muted">
        {alert.description}
      </AppText>
    </View>
  );
}
