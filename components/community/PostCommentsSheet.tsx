import { Send, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { formatRelativeTimeEs } from '@/lib/format';
import type { CommunityPost } from '@/types';

type Props = {
  visible: boolean;
  post: CommunityPost | null;
  onClose: () => void;
  onSubmit: (body: string) => Promise<void>;
};

export function PostCommentsSheet({ visible, post, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  if (!post) return null;

  const handleClose = () => {
    setBody('');
    onClose();
  };

  const handleSend = async () => {
    const trimmed = body.trim();
    if (trimmed.length === 0) return;
    setSending(true);
    await onSubmit(trimmed);
    setBody('');
    setSending(false);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={handleClose}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={handleClose} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="max-h-[80%] rounded-t-3xl bg-brand-card"
        >
          <View className="flex-row items-center justify-between border-b border-brand-border px-5 py-4">
            <View className="flex-1 pr-3">
              <AppText variant="label" className="text-brand-primary">
                {post.authorName}
              </AppText>
              <AppText variant="title" className="text-base" numberOfLines={1}>
                {post.title}
              </AppText>
            </View>
            <Pressable
              onPress={handleClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-brand-surface"
            >
              <X size={20} color={Brand.colors.ink} />
            </Pressable>
          </View>

          <ScrollView
            className="px-5"
            contentContainerClassName="gap-3 py-4"
            keyboardShouldPersistTaps="handled"
          >
            {post.comments.length === 0 ? (
              <AppText variant="caption" className="py-4 text-center">
                Sé el primero en comentar esta publicación.
              </AppText>
            ) : (
              post.comments.map((comment) => (
                <View key={comment.id} className="flex-row gap-2.5">
                  <View
                    className="h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${comment.authorAvatarColor}22` }}
                  >
                    <AppText
                      variant="caption"
                      className="font-sans-bold"
                      style={{ color: comment.authorAvatarColor }}
                    >
                      {comment.authorName.slice(0, 1)}
                    </AppText>
                  </View>
                  <View className="flex-1 rounded-2xl bg-brand-surface px-3 py-2.5">
                    <View className="mb-0.5 flex-row items-center justify-between">
                      <AppText variant="caption" className="font-sans-medium text-brand-ink">
                        {comment.authorName}
                      </AppText>
                      <AppText variant="caption">
                        {formatRelativeTimeEs(comment.createdAt)}
                      </AppText>
                    </View>
                    <AppText variant="body" className="text-[15px] leading-5">
                      {comment.body}
                    </AppText>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <View
            className="flex-row items-center gap-2 border-t border-brand-border px-4 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 12) + 4 }}
          >
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Escribe un comentario…"
              placeholderTextColor={Brand.colors.muted}
              maxLength={200}
              className="flex-1 rounded-full border border-brand-border bg-brand-surface px-4 py-2.5 font-sans text-base text-brand-ink"
            />
            <Pressable
              onPress={handleSend}
              disabled={body.trim().length === 0 || sending}
              className={`h-11 w-11 items-center justify-center rounded-full ${
                body.trim().length === 0 || sending
                  ? 'bg-brand-border'
                  : 'bg-brand-primary'
              }`}
            >
              <Send size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
