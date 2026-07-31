import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert as RNAlert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { ALERT_TYPE_META } from '@/constants/contentIcons';
import { Brand } from '@/constants/theme';
import { ALERT_TYPE_LABELS, type AlertType } from '@/types';

const EMIT_TYPES: AlertType[] = [
  'sos',
  'delito_en_curso',
  'intento_estafa',
  'billete_falso',
  'sospechoso',
];

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    type: AlertType;
    title: string;
    description: string;
    evidencePath: string | null;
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
  const [evidence, setEvidence] = useState<string | null>(null);

  const reset = () => {
    setType('sos');
    setDescription('');
    setSending(false);
    setEvidence(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const pickFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      RNAlert.alert(
        'Permiso requerido',
        'Necesitamos acceso a la cámara para tomar la foto de evidencia.',
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0]) {
      setEvidence(result.assets[0].uri);
    }
  };

  const pickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      RNAlert.alert(
        'Permiso requerido',
        'Necesitamos acceso a tus fotos para adjuntar la evidencia.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0]) {
      setEvidence(result.assets[0].uri);
    }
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
      evidencePath: evidence,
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
              const Icon = ALERT_TYPE_META[item].Icon;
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

          <AppText variant="label" className="mb-2">
            Foto de evidencia (opcional)
          </AppText>
          {evidence ? (
            <View className="mb-4 flex-row items-center gap-3">
              <Image
                source={{ uri: evidence }}
                className="h-16 w-16 rounded-xl"
                resizeMode="cover"
              />
              <Pressable
                onPress={() => setEvidence(null)}
                className="flex-row items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface px-3 py-1.5"
              >
                <X size={14} color={Brand.colors.muted} />
                <AppText variant="caption">Quitar</AppText>
              </Pressable>
            </View>
          ) : (
            <View className="mb-4 flex-row gap-2">
              <Pressable
                onPress={pickFromCamera}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-brand-border bg-brand-surface px-3 py-3"
              >
                <Camera size={18} color={Brand.colors.ink} />
                <AppText variant="caption" className="text-brand-ink">
                  Cámara
                </AppText>
              </Pressable>
              <Pressable
                onPress={pickFromLibrary}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-brand-border bg-brand-surface px-3 py-3"
              >
                <ImageIcon size={18} color={Brand.colors.ink} />
                <AppText variant="caption" className="text-brand-ink">
                  Galería
                </AppText>
              </Pressable>
            </View>
          )}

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
