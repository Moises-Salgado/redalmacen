import { useFocusEffect, useRouter } from 'expo-router';
import { Users } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { CommunityPostCard } from '@/components/community/CommunityPostCard';
import { LeaderboardCard } from '@/components/community/LeaderboardCard';
import { NewPostSheet } from '@/components/community/NewPostSheet';
import { PostCommentsSheet } from '@/components/community/PostCommentsSheet';
import { RateMerchantSheet } from '@/components/community/RateMerchantSheet';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';
import { useGamification } from '@/providers/GamificationProvider';
import { communityService } from '@/services/community';
import { reviewsService } from '@/services/reviews';
import type { CommunityMedia, CommunityPost, LeaderboardEntry } from '@/types';

export default function ComunidadScreen() {
  const { merchant } = useAuth();
  const { state, grant } = useGamification();
  const router = useRouter();
  const businessName = merchant?.businessName ?? 'Tu comercio';
  const comuna = merchant?.comuna ?? 'Maipú';
  const myMerchantId = merchant?.id ?? 'me';

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [commentsPost, setCommentsPost] = useState<CommunityPost | null>(null);
  const [rateTarget, setRateTarget] = useState<{
    merchantId: string;
    businessName: string;
  } | null>(null);

  const load = useCallback(async () => {
    const [feed, board] = await Promise.all([
      communityService.listFeed(),
      communityService.leaderboard(state.points, businessName, comuna, myMerchantId),
    ]);
    setPosts(feed);
    setLeaderboard(board);
  }, [state.points, businessName, comuna, myMerchantId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleReact = async (postId: string, emoji: string) => {
    const { posts: next, didReact } = await communityService.react(postId, emoji);
    setPosts(next);
    if (commentsPost?.id === postId) {
      setCommentsPost(next.find((p) => p.id === postId) ?? null);
    }
    if (didReact) {
      void grant('react_post');
    }
  };

  const handleCreatePost = async (body: string, media?: CommunityMedia) => {
    const next = await communityService.createPost({
      authorName: businessName,
      authorComuna: comuna,
      authorAvatarColor: Brand.colors.primary,
      body,
      media,
    });
    setPosts(next);
    void grant('create_post');
  };

  const handleAddComment = async (postId: string, body: string) => {
    const next = await communityService.addComment(postId, {
      authorName: businessName,
      authorAvatarColor: Brand.colors.primary,
      body,
    });
    setPosts(next);
    setCommentsPost(next.find((p) => p.id === postId) ?? null);
    void grant('comment_post');
  };

  const handleRate = async (payload: {
    merchantId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
  }) => {
    const result = await reviewsService.add({
      reviewerId: merchant?.id ?? 'demo-merchant-1',
      targetMerchantId: payload.merchantId,
      rating: payload.rating,
      comment: payload.comment,
    });
    if (result.ok) {
      void grant('write_review');
    }
    return { ok: result.ok, message: result.message };
  };

  const openProfile = (merchantId: string) => {
    router.push({ pathname: '/comercio/[id]', params: { id: merchantId } });
  };

  return (
    <View className="flex-1 bg-brand-surface">
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
            tintColor={Brand.colors.primary}
          />
        }
        contentContainerClassName="gap-3 px-4 pb-32 pt-2"
        ListHeaderComponent={
          <View className="mb-1 gap-3">
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <AppText variant="caption">{comuna}</AppText>
                <AppText variant="title" className="mt-1">
                  Comunidad del barrio
                </AppText>
                <AppText variant="body" className="mt-1 text-brand-muted">
                  Lo que pasa entre comerciantes: logros, avisos y ganas de la
                  red.
                </AppText>
              </View>
              <View className="mt-1 h-11 w-11 items-center justify-center rounded-full bg-brand-secondary/15">
                <Users size={20} color={Brand.colors.secondary} />
              </View>
            </View>

            <LeaderboardCard entries={leaderboard} onPressEntry={openProfile} />
          </View>
        }
        renderItem={({ item }) => (
          <CommunityPostCard
            post={item}
            onReact={(emoji) => handleReact(item.id, emoji)}
            onOpenComments={() => setCommentsPost(item)}
            onOpenProfile={
              item.merchantId ? () => openProfile(item.merchantId as string) : undefined
            }
            onRate={
              item.merchantId
                ? () =>
                    setRateTarget({
                      merchantId: item.merchantId as string,
                      businessName: item.authorName,
                    })
                : undefined
            }
          />
        )}
      />

      <View className="absolute bottom-0 left-0 right-0 border-t border-brand-border bg-brand-card/95 px-4 pb-6 pt-3">
        <AppButton label="Comparte algo con tu barrio" onPress={() => setPostOpen(true)} />
      </View>

      <NewPostSheet
        visible={postOpen}
        onClose={() => setPostOpen(false)}
        onSubmit={handleCreatePost}
      />

      <PostCommentsSheet
        visible={Boolean(commentsPost)}
        post={commentsPost}
        onClose={() => setCommentsPost(null)}
        onSubmit={(body) => handleAddComment(commentsPost?.id ?? '', body)}
      />

      <RateMerchantSheet
        visible={Boolean(rateTarget)}
        target={rateTarget}
        onClose={() => setRateTarget(null)}
        onSubmit={handleRate}
      />
    </View>
  );
}
