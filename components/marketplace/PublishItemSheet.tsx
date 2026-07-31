import * as Haptics from 'expo-haptics';
import { X } from 'lucide-react-native';
import { useEffect, useState, type ComponentProps } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import {
  MARKETPLACE_KINDS,
  MARKETPLACE_KIND_LABELS,
  type MarketplaceKind,
} from '@/types';

export type PublishPayload = {
  kind: MarketplaceKind;
  title: string;
  description: string;
  priceClp: number;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (
    payload: PublishPayload,
  ) => Promise<{ ok: boolean; message: string }>;
};

export function PublishItemSheet({ visible, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<MarketplaceKind>('machinery');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setKind('machinery');
      setTitle('');
      setDescription('');
      setPrice('');
      setBusy(false);
      setError(null);
    }
  }, [visible]);

  const priceClp = Number(price.replace(/\D/g, ''));
  const canSubmit =
    title.trim().length >= 4 &&
    description.trim().length >= 8 &&
    priceClp > 0 &&
    !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    const result = await onSubmit({
      kind,
      title: title.trim(),
      description: description.trim(),
      priceClp,
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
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
          className="max-h-[90%] rounded-t-3xl bg-brand-card px-5 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-3 flex-row items-center justify-between">
            <View>
              <AppText variant="label" className="text-brand-primary">
                Marketplace
              </AppText>
              <AppText variant="title">Publicar aviso</AppText>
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
            <AppText variant="label" className="mb-2">
              Tipo
            </AppText>
            <View className="mb-4 flex-row flex-wrap gap-2">
              {MARKETPLACE_KINDS.map((option) => {
                const selected = kind === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setKind(option)}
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
                      {MARKETPLACE_KIND_LABELS[option]}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>

            <Field
              label="Título"
              value={title}
              onChangeText={setTitle}
              placeholder="Ej: Congeladora horizontal 400 L"
            />
            <Field
              label="Detalle"
              value={description}
              onChangeText={setDescription}
              placeholder="Estado, retiro, horarios… lo que otro comercio necesita saber"
              multiline
            />
            <Field
              label={kind === 'service' ? 'Precio desde (CLP)' : 'Precio (CLP)'}
              value={price}
              onChangeText={setPrice}
              placeholder="Ej: 150000"
              keyboardType="number-pad"
            />

            {error ? (
              <AppText variant="caption" className="mb-3 text-brand-sos">
                {error}
              </AppText>
            ) : null}

            <AppButton
              label={busy ? 'Publicando…' : 'Publicar en la red'}
              onPress={submit}
              disabled={!canSubmit}
            />
            <AppText variant="caption" className="mt-3 text-center">
              Solo comercios de la red verán tu aviso. Sé claro y honesto.
            </AppText>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Field({
  label,
  multiline,
  ...props
}: {
  label: string;
  multiline?: boolean;
} & ComponentProps<typeof TextInput>) {
  return (
    <View className="mb-3">
      <AppText variant="label" className="mb-2">
        {label}
      </AppText>
      <TextInput
        placeholderTextColor={Brand.colors.muted}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        className={`rounded-2xl border border-brand-border bg-brand-surface px-4 py-3 font-sans text-base text-brand-ink ${
          multiline ? 'min-h-[96px]' : ''
        }`}
        {...props}
      />
    </View>
  );
}
