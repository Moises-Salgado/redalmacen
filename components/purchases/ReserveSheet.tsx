import * as Haptics from 'expo-haptics';
import { Minus, Plus, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { formatClpCompact, savingsPerUnit } from '@/lib/money';
import { groupPurchaseUnitsLeft, type GroupPurchase } from '@/types';

type Props = {
  visible: boolean;
  purchase: GroupPurchase | null;
  onClose: () => void;
  onConfirm: (units: number) => Promise<{ ok: boolean; message: string }>;
};

export function ReserveSheet({ visible, purchase, onClose, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const [units, setUnits] = useState(2);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (purchase) {
      setUnits(purchase.minUnitsPerReserve);
      setMessage(null);
      setBusy(false);
    }
  }, [purchase]);

  const maxAllowed = useMemo(() => {
    if (!purchase) return 1;
    const left = groupPurchaseUnitsLeft(purchase);
    const cap = purchase.maxUnitsPerReserve ?? left;
    return Math.max(purchase.minUnitsPerReserve, Math.min(cap, left));
  }, [purchase]);

  if (!purchase) return null;

  const saveUnit = savingsPerUnit(
    purchase.retailPriceClp,
    purchase.wholesalePriceClp,
  );
  const total = units * purchase.wholesalePriceClp;
  const totalSave = units * saveUnit;
  const canReserve = purchase.status === 'open' && maxAllowed >= purchase.minUnitsPerReserve;

  const bump = (delta: number) => {
    setUnits((u) => Math.min(maxAllowed, Math.max(purchase.minUnitsPerReserve, u + delta)));
  };

  const submit = async () => {
    setBusy(true);
    setMessage(null);
    const result = await onConfirm(units);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // ignore
    }
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="rounded-t-3xl bg-brand-card px-5 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-3 flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <AppText variant="label" className="text-brand-primary">
                Reservar cupo
              </AppText>
              <AppText variant="title">{purchase.title}</AppText>
            </View>
            <Pressable
              onPress={onClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <AppText variant="body" className="mb-4 text-brand-muted">
            {purchase.description}
          </AppText>

          {!canReserve ? (
            <AppText variant="body" className="mb-4 text-brand-accent">
              Esta compra ya alcanzó la meta o no tiene cupo. ¡Buenas noticias para el
              barrio!
            </AppText>
          ) : (
            <>
              <AppText variant="label" className="mb-3">
                ¿Cuántas {purchase.unitLabel}?
              </AppText>
              <View className="mb-4 flex-row items-center justify-center gap-6">
                <Pressable
                  onPress={() => bump(-1)}
                  className="h-12 w-12 items-center justify-center rounded-full border border-brand-border bg-brand-surface"
                >
                  <Minus size={20} color={Brand.colors.ink} />
                </Pressable>
                <AppText variant="display" className="min-w-[48px] text-center text-3xl">
                  {units}
                </AppText>
                <Pressable
                  onPress={() => bump(1)}
                  className="h-12 w-12 items-center justify-center rounded-full border border-brand-border bg-brand-surface"
                >
                  <Plus size={20} color={Brand.colors.ink} />
                </Pressable>
              </View>

              <View className="mb-4 rounded-2xl bg-brand-surface px-4 py-3">
                <View className="mb-1 flex-row justify-between">
                  <AppText variant="caption">Total estimado</AppText>
                  <AppText variant="title" className="text-base">
                    {formatClpCompact(total)}
                  </AppText>
                </View>
                <View className="flex-row justify-between">
                  <AppText variant="caption">Ahorro vs precio suelto</AppText>
                  <AppText variant="caption" className="text-brand-accent">
                    {formatClpCompact(totalSave)}
                  </AppText>
                </View>
              </View>
            </>
          )}

          {message ? (
            <AppText variant="caption" className="mb-3 text-brand-sos">
              {message}
            </AppText>
          ) : null}

          <AppButton
            label={busy ? 'Reservando…' : 'Confirmar reserva'}
            onPress={submit}
            disabled={!canReserve || busy}
          />
          <AppText variant="caption" className="mt-3 text-center">
            Comprometes cupo. El pago se coordina al cerrar la meta comunal.
          </AppText>
        </View>
      </View>
    </Modal>
  );
}
