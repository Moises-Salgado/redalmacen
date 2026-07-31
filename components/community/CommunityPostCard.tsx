import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import {
  Award,
  BadgeCheck,
  MessageCircle,
  PackageCheck,
  Pause,
  Play,
  ShieldCheck,
  Star,
  Store,
} from 'lucide-react-native';
import { Image, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { ALERT_TYPE_META, MARKETPLACE_KIND_META } from '@/constants/contentIcons';
import { findDemoMerchant } from '@/constants/demoDirectory';
import { formatRelativeTimeEs } from '@/lib/format';
import type { CommunityPost, CommunityPostKind } from '@/types';

/**
 * Íconos por defecto cuando el post no trae un `alertType`/`marketplaceKind`
 * específico (p. ej. logros o evaluaciones, que no tienen un equivalente en
 * otra pestaña). Para alertas y avisos de Mercado se usa el mismo mapa que
 * en sus pestañas de origen — ver constants/contentIcons.ts.
 */
const KIND_META: Record<CommunityPostKind, { color: string; Icon: typeof Star }> = {
  alert_win: { color: Brand.colors.sos, Icon: ShieldCheck },
  compra_milestone: { color: Brand.colors.primary, Icon: PackageCheck },
  marketplace: { color: '#1D4E89', Icon: Store },
  achievement: { color: Brand.colors.accent, Icon: Award },
  review: { color: '#B08D57', Icon: Star },
  post: { color: Brand.colors.secondary, Icon: MessageCircle },
};

function PostVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = false;
  });
  const { isPlaying } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });

  return (
    <Pressable
      onPress={() => (isPlaying ? player.pause() : player.play())}
      className="mt-3 overflow-hidden rounded-xl border border-brand-border"
    >
      <VideoView
        style={{ height: 200, width: '100%' }}
        player={player}
        contentFit="cover"
        nativeControls={false}
      />
      <View className="absolute inset-0 items-center justify-center">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-black/50">
          {isPlaying ? (
            <Pause size={18} color={Brand.colors.white} />
          ) : (
            <Play size={18} color={Brand.colors.white} />
          )}
        </View>
      </View>
    </Pressable>
  );
}

type Props = {
  post: CommunityPost;
  onReact: (emoji: string) => void;
  onOpenComments: () => void;
  onOpenProfile?: () => void;
  onRate?: () => void;
};

export function CommunityPostCard({
  post,
  onReact,
  onOpenComments,
  onOpenProfile,
  onRate,
}: Props) {
  const meta =
    post.kind === 'alert_win' && post.alertType
      ? ALERT_TYPE_META[post.alertType]
      : post.kind === 'marketplace' && post.marketplaceKind
        ? MARKETPLACE_KIND_META[post.marketplaceKind]
        : KIND_META[post.kind];
  const Icon = meta.Icon;
  const verified = post.merchantId
    ? findDemoMerchant(post.merchantId)?.verified ?? false
    : false;

  return (
    <View className="rounded-2xl border border-brand-border bg-brand-card p-4">
      <Pressable
        disabled={!onOpenProfile}
        onPress={onOpenProfile}
        className="mb-2 flex-row items-center gap-3"
      >
        <View
          className="h-10 w-10 items-center justify-center rounded-full"
          style={{ backgroundColor: `${post.authorAvatarColor}22` }}
        >
          <AppText
            variant="title"
            className="text-sm"
            style={{ color: post.authorAvatarColor }}
          >
            {post.authorName.slice(0, 1)}
          </AppText>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center gap-1">
            <AppText
              variant="body"
              className="text-[15px] font-sans-medium leading-4"
              numberOfLines={1}
            >
              {post.authorName}
            </AppText>
            {verified ? (
              <BadgeCheck size={13} color={Brand.colors.primary} />
            ) : null}
          </View>
          <AppText variant="caption">
            {post.authorComuna} · {formatRelativeTimeEs(post.createdAt)}
          </AppText>
        </View>
        <View
          className="h-8 w-8 items-center justify-center rounded-full"
          style={{ backgroundColor: `${meta.color}18` }}
        >
          <Icon size={16} color={meta.color} />
        </View>
      </Pressable>

      <AppText variant="title" className="mb-1 text-base leading-5">
        {post.title}
      </AppText>
      <AppText variant="body" className="mb-3 text-[15px] leading-5 text-brand-muted">
        {post.body}
      </AppText>

      {post.media ? (
        post.media.type === 'image' ? (
          <Image
            source={{ uri: post.media.uri }}
            className="mb-3 h-48 w-full rounded-xl"
            resizeMode="cover"
          />
        ) : (
          <PostVideo uri={post.media.uri} />
        )
      ) : null}

      <View className="flex-row flex-wrap items-center gap-2">
        {post.reactions.map((reaction) => (
          <Pressable
            key={reaction.emoji}
            onPress={() => onReact(reaction.emoji)}
            className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1.5 ${
              reaction.reactedByMe
                ? 'border-brand-primary bg-brand-primary/10'
                : 'border-brand-border bg-brand-surface'
            }`}
          >
            <AppText variant="caption">{reaction.emoji}</AppText>
            <AppText
              variant="caption"
              className={reaction.reactedByMe ? 'font-sans-medium text-brand-primary' : ''}
            >
              {reaction.count}
            </AppText>
          </Pressable>
        ))}

        <Pressable
          onPress={onOpenComments}
          className="flex-row items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface px-3 py-1.5"
        >
          <MessageCircle size={13} color={Brand.colors.muted} />
          <AppText variant="caption">{post.comments.length}</AppText>
        </Pressable>

        {onRate ? (
          <Pressable
            onPress={onRate}
            className="ml-auto flex-row items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface px-3 py-1.5"
          >
            <Star size={13} color={Brand.colors.accent} />
            <AppText variant="caption">Calificar</AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
