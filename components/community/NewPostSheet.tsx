import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Image as ImageIcon, Video, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert as RNAlert,
  Image,
  Modal,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import type { CommunityMedia } from '@/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (body: string, media?: CommunityMedia) => Promise<void>;
};

export function NewPostSheet({ visible, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [media, setMedia] = useState<CommunityMedia | undefined>(undefined);

  const reset = () => {
    setBody('');
    setSending(false);
    setMedia(undefined);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const pickMedia = async (type: 'image' | 'video') => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      RNAlert.alert(
        'Permiso requerido',
        'Necesitamos acceso a tu galería para adjuntar contenido.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: type === 'image' ? ['images'] : ['videos'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setMedia({ uri: result.assets[0].uri, type });
    }
  };

  const handleSubmit = async () => {
    const trimmed = body.trim();
    if (trimmed.length < 4) return;
    setSending(true);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // haptics opcionales en web/emulador
    }
    await onSubmit(trimmed, media);
    reset();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={handleClose} />
        <View
          className="rounded-t-3xl bg-brand-card px-5 pt-4"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        >
          <View className="mb-4 flex-row items-center justify-between">
            <View>
              <AppText variant="label" className="text-brand-secondary">
                Comunidad
              </AppText>
              <AppText variant="title">Comparte con tu barrio</AppText>
            </View>
            <Pressable
              accessibilityLabel="Cerrar"
              onPress={handleClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Ej: ¿Alguien sabe de un buen proveedor de bolsas biodegradables?"
            placeholderTextColor={Brand.colors.muted}
            multiline
            maxLength={280}
            className="mb-2 min-h-[96px] rounded-2xl border border-brand-border bg-brand-surface px-4 py-3 font-sans text-base text-brand-ink"
            textAlignVertical="top"
          />
          <AppText variant="caption" className="mb-4">
            {body.trim().length < 4
              ? 'Escribe al menos 4 caracteres para publicar'
              : `${body.trim().length}/280`}
          </AppText>

          {media ? (
            <View className="mb-4 flex-row items-center gap-3">
              {media.type === 'image' ? (
                <Image
                  source={{ uri: media.uri }}
                  className="h-16 w-16 rounded-xl"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-16 w-16 items-center justify-center rounded-xl bg-brand-surface">
                  <Video size={22} color={Brand.colors.secondary} />
                </View>
              )}
              <AppText variant="caption" className="flex-1">
                {media.type === 'image' ? 'Foto adjunta' : 'Video adjunto'}
              </AppText>
              <Pressable
                onPress={() => setMedia(undefined)}
                className="flex-row items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface px-3 py-1.5"
              >
                <X size={14} color={Brand.colors.muted} />
                <AppText variant="caption">Quitar</AppText>
              </Pressable>
            </View>
          ) : (
            <View className="mb-4 flex-row gap-2">
              <Pressable
                onPress={() => pickMedia('image')}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-brand-border bg-brand-surface px-3 py-3"
              >
                <ImageIcon size={18} color={Brand.colors.ink} />
                <AppText variant="caption" className="text-brand-ink">
                  Foto
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => pickMedia('video')}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-brand-border bg-brand-surface px-3 py-3"
              >
                <Video size={18} color={Brand.colors.ink} />
                <AppText variant="caption" className="text-brand-ink">
                  Video
                </AppText>
              </Pressable>
            </View>
          )}

          <AppButton
            label={sending ? 'Publicando…' : 'Publicar en Comunidad'}
            disabled={body.trim().length < 4 || sending}
            onPress={handleSubmit}
          />
          <AppText variant="caption" className="mt-3 text-center">
            Visible para comercios verificados de tu red.
          </AppText>
        </View>
      </View>
    </Modal>
  );
}
