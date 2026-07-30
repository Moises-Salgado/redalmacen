import * as Haptics from 'expo-haptics';
import {
  AlertTriangle,
  Banknote,
  ShieldAlert,
  Siren,
  UserRoundSearch,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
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
import { ALERT_TYPE_LABELS, type AlertType } from '@/types';

const EMIT_TYPES: AlertType[] = [
  'sos',
  'delito_en_curso',
  'intento_estafa',
  'billete_falso',
  'sospechoso',
];

const TYPE_ICON: Record<AlertType, typeof Siren> = {
  sos: AlertTriangle,
  delito_en_curso: Siren,
  intento_estafa: ShieldAlert,
  billete_falso: Banknote,
  sospechoso: UserRoundSearch,
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    type: AlertType;
    title: string;
    description: string;
  }) => void;
};

/**
 * Emisión de alerta en pocos toques: tipo → detalle → enviar.
 * Pensado para usarse con una mano en el mostrador.
 */
export function EmitAlertSheet({ visible, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [type, setType] = useState<AlertType>('sos');
  const [description, setDescription] = useState('');
  const [sending, setSending] = useState(false);

  const reset = () => {
    setType('sos');
    setDescription('');
    setSending(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    const trimmed = description.trim();
    if (trimmed.length < 8) return;

    setSending(true);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {
      // haptics opcionales en web/emulador
    }

    onSubmit({
      type,
      title: ALERT_TYPE_LABELS[type],
      description: trimmed,
    });
    reset();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={handleClose} />
        <View
          className="rounded-t-3xl bg-brand-card px-5 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <AppText variant="label" className="text-brand-sos">
                Alerta a vecinos
              </AppText>
              <AppText variant="title">¿Qué está pasando?</AppText>
            </View>
            <Pressable
              accessibilityLabel="Cerrar"
              onPress={handleClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pb-4"
          >
            {EMIT_TYPES.map((item) => {
              const selected = type === item;
              const Icon = TYPE_ICON[item];
              const isSos = item === 'sos';
              return (
                <Pressable
                  key={item}
                  onPress={() => setType(item)}
                  className={`min-w-[112px] items-start rounded-2xl border px-3 py-3 ${
                    selected
                      ? isSos
                        ? 'border-brand-sos bg-brand-sos'
                        : 'border-brand-primary bg-brand-primary'
                      : 'border-brand-border bg-brand-surface'
                  }`}
                >
                  <Icon
                    size={18}
                    color={selected ? '#FFFFFF' : Brand.colors.ink}
                  />
                  <AppText
                    variant="caption"
                    className={`mt-2 max-w-[100px] ${
                      selected ? 'text-white' : 'text-brand-ink'
                    }`}
                  >
                    {ALERT_TYPE_LABELS[item]}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>

          <AppText variant="label" className="mb-2">
            Cuéntales en una frase
          </AppText>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Ej: Intentaron pagar con comprobante falso, hombre de polera gris"
            placeholderTextColor={Brand.colors.muted}
            multiline
            maxLength={280}
            className="mb-2 min-h-[96px] rounded-2xl border border-brand-border bg-brand-surface px-4 py-3 font-sans text-base text-brand-ink"
            textAlignVertical="top"
          />
          <AppText variant="caption" className="mb-4">
            {description.trim().length < 8
              ? 'Escribe al menos 8 caracteres para enviar'
              : `${description.trim().length}/280`}
          </AppText>

          <AppButton
            label={type === 'sos' ? 'Enviar SOS ahora' : 'Avisar a la red'}
            variant={type === 'sos' ? 'sos' : 'primary'}
            disabled={description.trim().length < 8 || sending}
            onPress={handleSubmit}
          />
          <AppText variant="caption" className="mt-3 text-center">
            Solo comercios cercanos verán esta alerta. Úsala con responsabilidad.
          </AppText>
        </View>
      </View>
    </Modal>
  );
}
