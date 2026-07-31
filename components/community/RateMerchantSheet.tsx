import * as Haptics from 'expo-haptics';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RatingStars } from '@/components/gamification/RatingStars';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';

type Target = { merchantId: string; businessName: string } | null;

type Props = {
  visible: boolean;
  target: Target;
  onClose: () => void;
  onSubmit: (payload: {
    merchantId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
  }) => Promise<{ ok: boolean; message: string }>;
};

export function RateMerchantSheet({ visible, target, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!target) return null;

  const reset = () => {
    setRating(5);
    setComment('');
    setBusy(false);
    setMessage(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    setBusy(true);
    setMessage(null);
    const result = await onSubmit({ merchantId: target.merchantId, rating, comment });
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
            <View className="flex-1 pr-3">
              <AppText variant="label" className="text-brand-accent">
                Evaluación
              </AppText>
              <AppText variant="title">Calificar a {target.businessName}</AppText>
            </View>
            <Pressable
              accessibilityLabel="Cerrar"
              onPress={handleClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <View className="mb-4 items-center">
            <RatingStars value={rating} onChange={setRating} size={32} />
          </View>

          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Cuenta tu experiencia con este comercio…"
            placeholderTextColor={Brand.colors.muted}
            multiline
            maxLength={240}
            className="mb-2 min-h-[88px] rounded-2xl border border-brand-border bg-brand-surface px-4 py-3 font-sans text-base text-brand-ink"
            textAlignVertical="top"
          />

          {message ? (
            <AppText variant="caption" className="mb-3 text-brand-sos">
              {message}
            </AppText>
          ) : null}

          <AppButton
            label={busy ? 'Enviando…' : 'Enviar evaluación'}
            disabled={busy || comment.trim().length < 3}
            onPress={handleSubmit}
          />
          <AppText variant="caption" className="mt-3 text-center">
            Tu evaluación ayuda a que la red confíe más en los buenos comercios.
          </AppText>
        </View>
      </View>
    </Modal>
  );
}
