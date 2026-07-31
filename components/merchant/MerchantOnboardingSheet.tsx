import { useEffect, useState, type ComponentProps } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { DEMO_ORIGIN } from '@/lib/format';
import {
  formatRutInput,
  isValidChileanRut,
  merchantsService,
} from '@/services/merchants';
import {
  MERCHANT_CATEGORY_LABELS,
  type Merchant,
  type MerchantCategory,
} from '@/types';

const CATEGORIES = Object.keys(MERCHANT_CATEGORY_LABELS) as MerchantCategory[];

type Props = {
  visible: boolean;
  userId: string;
  isDemo: boolean;
  initial?: Merchant | null;
  onClose: () => void;
  onSaved: (merchant: Merchant) => void;
};

export function MerchantOnboardingSheet({
  visible,
  userId,
  isDemo,
  initial,
  onClose,
  onSaved,
}: Props) {
  const insets = useSafeAreaInsets();
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<MerchantCategory>('almacen');
  const [comuna, setComuna] = useState('Maipú');
  const [region, setRegion] = useState('Metropolitana');
  const [addressLine, setAddressLine] = useState('');
  const [erut, setErut] = useState('');
  const [patent, setPatent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setBusinessName(initial?.businessName ?? '');
    setCategory(initial?.category ?? 'almacen');
    setComuna(initial?.comuna ?? 'Maipú');
    setRegion(initial?.region ?? 'Metropolitana');
    setAddressLine(initial?.addressLine ?? '');
    setErut(initial?.erutNumber ?? '');
    setPatent(initial?.commercialPatent ?? '');
    setBusy(false);
    setError(null);
  }, [visible, initial]);

  const submit = async (requestVerification: boolean) => {
    setBusy(true);
    setError(null);

    if (requestVerification) {
      if (!isValidChileanRut(erut)) {
        setBusy(false);
        setError('Para verificar, el e-RUT debe ser válido.');
        return;
      }
      if (patent.trim().length < 4) {
        setBusy(false);
        setError('Ingresa el número de patente comercial (mín. 4 caracteres).');
        return;
      }
    }

    const result = await merchantsService.upsert(
      {
        userId,
        businessName,
        category,
        region,
        comuna,
        addressLine,
        latitude: initial?.latitude ?? DEMO_ORIGIN.latitude,
        longitude: initial?.longitude ?? DEMO_ORIGIN.longitude,
        erutNumber: erut || null,
        commercialPatent: patent || null,
        requestVerification,
      },
      { isDemo, existingId: initial?.id },
    );

    setBusy(false);
    if (!result.ok || !result.merchant) {
      setError(result.message);
      return;
    }

    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // ignore
    }

    onSaved(result.merchant);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={onClose} />
        <View
          className="max-h-[92%] rounded-t-3xl bg-brand-card px-5 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-3 flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <AppText variant="label" className="text-brand-primary">
                Pilar D · Confianza
              </AppText>
              <AppText variant="title">
                {initial ? 'Editar comercio' : 'Alta de comercio'}
              </AppText>
            </View>
            <Pressable
              onPress={onClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <AppText variant="body" className="mb-4 text-brand-muted">
              Completa tu ficha para que la red sepa que eres un negocio real.
              Con e-RUT y patente puedes pedir verificación.
            </AppText>

            <Field
              label="Nombre del local"
              value={businessName}
              onChangeText={setBusinessName}
              placeholder="Ej: Minimarket Don Pedro"
            />

            <AppText variant="label" className="mb-2">
              Tipo de comercio
            </AppText>
            <View className="mb-3 flex-row flex-wrap gap-2">
              {CATEGORIES.map((item) => {
                const selected = category === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    className={`rounded-full border px-3 py-2 ${
                      selected
                        ? 'border-brand-primary bg-brand-primary'
                        : 'border-brand-border bg-brand-surface'
                    }`}
                  >
                    <AppText
                      variant="caption"
                      className={selected ? 'text-white' : 'text-brand-ink'}
                    >
                      {MERCHANT_CATEGORY_LABELS[item]}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <Field
              label="Comuna"
              value={comuna}
              onChangeText={setComuna}
              placeholder="Ej: Maipú"
            />
            <Field
              label="Región"
              value={region}
              onChangeText={setRegion}
              placeholder="Metropolitana"
            />
            <Field
              label="Dirección (opcional)"
              value={addressLine}
              onChangeText={setAddressLine}
              placeholder="Calle y número"
            />
            <Field
              label="e-RUT / RUT empresa"
              value={erut}
              onChangeText={(text) => setErut(formatRutInput(text))}
              placeholder="76.XXX.XXX-X"
              autoCapitalize="characters"
            />
            <Field
              label="Patente comercial"
              value={patent}
              onChangeText={setPatent}
              placeholder="N° municipal"
            />

            {error ? (
              <AppText variant="caption" className="mb-3 text-brand-sos">
                {error}
              </AppText>
            ) : null}

            <AppButton
              label={busy ? 'Guardando…' : 'Guardar y verificar'}
              onPress={() => void submit(true)}
              disabled={busy || businessName.trim().length < 2}
              className="mb-2"
            />
            <AppButton
              label="Guardar sin verificar aún"
              variant="ghost"
              onPress={() => void submit(false)}
              disabled={busy || businessName.trim().length < 2}
            />
            <AppText variant="caption" className="mt-3 text-center">
              En producción un revisor confirma documentos. En demo, RUT + patente
              válidos te dejan verificado altiro.
            </AppText>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Field({
  label,
  ...props
}: { label: string } & ComponentProps<typeof TextInput>) {
  return (
    <View className="mb-3">
      <AppText variant="label" className="mb-2">
        {label}
      </AppText>
      <TextInput
        placeholderTextColor={Brand.colors.muted}
        className="rounded-2xl border border-brand-border bg-brand-surface px-4 py-3.5 font-sans text-base text-brand-ink"
        {...props}
      />
    </View>
  );
}
