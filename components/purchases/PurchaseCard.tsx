import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import {
  closesInLabel,
  formatClpCompact,
  savingsPerUnit,
} from '@/lib/money';
import {
  groupPurchaseProgress,
  groupPurchaseUnitsLeft,
  type GroupPurchase,
} from '@/types';

type Props = {
  purchase: GroupPurchase;
  onPress: () => void;
};

/**
 * Tarjeta Compra Junta: ahorro claro + barra de progreso comunal.
 */
export function PurchaseCard({ purchase, onPress }: Props) {
  const progress = groupPurchaseProgress(purchase);
  const left = groupPurchaseUnitsLeft(purchase);
  const save = savingsPerUnit(
    purchase.retailPriceClp,
    purchase.wholesalePriceClp,
  );
  const locked = purchase.status === 'locked';

  return (
    <Pressable
      onPress={onPress}
      className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card active:opacity-95"
    >
      <View className="p-4">
        <View className="mb-2 flex-row items-start justify-between gap-2">
          <View className="flex-1">
            <AppText variant="label" className="text-brand-primary">
              {purchase.supplierName} · {purchase.comuna}
            </AppText>
            <AppText variant="title" className="mt-1 text-base leading-5">
              {purchase.title}
            </AppText>
          </View>
          <View className="rounded-full bg-brand-surface px-2.5 py-1">
            <AppText variant="caption" className="text-brand-ink">
              {closesInLabel(purchase.closesAt)}
            </AppText>
          </View>
        </View>

        <View className="mb-3 flex-row flex-wrap items-end gap-2">
          <AppText variant="title" className="text-brand-primary">
            {formatClpCompact(purchase.wholesalePriceClp)}
          </AppText>
          <AppText variant="caption" className="mb-0.5 line-through">
            {formatClpCompact(purchase.retailPriceClp)}
          </AppText>
          {save > 0 ? (
            <AppText variant="caption" className="mb-0.5 text-brand-accent">
              Ahorras {formatClpCompact(save)}
            </AppText>
          ) : null}
        </View>

        <View className="mb-2 h-2.5 overflow-hidden rounded-full bg-brand-surface">
          <View
            className={`h-full rounded-full ${locked ? 'bg-brand-accent' : 'bg-brand-primary'}`}
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </View>

        <View className="flex-row items-center justify-between">
          <AppText variant="caption">
            {purchase.committedUnits}/{purchase.targetUnits}{' '}
            {purchase.unitLabel}
          </AppText>
          <AppText
            variant="caption"
            className={
              locked ? 'font-sans-medium text-brand-accent' : 'text-brand-ink'
            }
          >
            {locked ? 'Meta alcanzada' : `Faltan ${left}`}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}
