import { DEMO_MERCHANT } from '@/constants/demo';
import { mapReview } from '@/lib/mappers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Review } from '@/types';

const SEED_REVIEWS: Review[] = [
  {
    id: 'demo-review-1',
    reviewerId: 'demo-merchant-2',
    targetMerchantId: DEMO_MERCHANT.id,
    targetProviderName: null,
    rating: 5,
    comment: 'Siempre cumple con los horarios de la Compra Junta. Recomendado.',
    serviceCategory: null,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-review-2',
    reviewerId: 'demo-merchant-3',
    targetMerchantId: DEMO_MERCHANT.id,
    targetProviderName: null,
    rating: 5,
    comment: 'Excelente para coordinar reservas. Rápido y de confianza.',
    serviceCategory: null,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-review-3',
    reviewerId: 'demo-merchant-4',
    targetMerchantId: DEMO_MERCHANT.id,
    targetProviderName: null,
    rating: 4,
    comment: 'Buena onda y responde rápido por la red. Todo bien.',
    serviceCategory: null,
    createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-review-4',
    reviewerId: DEMO_MERCHANT.id,
    targetMerchantId: 'demo-merchant-2',
    targetProviderName: null,
    rating: 5,
    comment: 'Referente de la comuna, siempre cumple con las Compras Junta.',
    serviceCategory: null,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-review-5',
    reviewerId: 'demo-merchant-5',
    targetMerchantId: 'demo-merchant-2',
    targetProviderName: null,
    rating: 5,
    comment: 'Un aliado del barrio, responde rapidísimo por la red.',
    serviceCategory: null,
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-review-6',
    reviewerId: DEMO_MERCHANT.id,
    targetMerchantId: 'demo-merchant-3',
    targetProviderName: null,
    rating: 5,
    comment: 'Siempre cumple con los horarios de la Compra Junta. Recomendado.',
    serviceCategory: null,
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

let demoState: Review[] = SEED_REVIEWS.map((r) => ({ ...r }));

export interface ReviewSummary {
  average: number;
  count: number;
}

export function summarizeReviews(reviews: Review[]): ReviewSummary {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return { average: sum / reviews.length, count: reviews.length };
}

export const reviewsService = {
  async listForMerchant(merchantId: string): Promise<Review[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('target_merchant_id', merchantId)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map(mapReview);
      }
    }

    return demoState
      .filter((r) => r.targetMerchantId === merchantId)
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  },

  async add(input: {
    reviewerId: string;
    targetMerchantId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    comment: string;
  }): Promise<{ ok: boolean; message: string; review?: Review }> {
    const comment = input.comment.trim();
    if (comment.length < 3) {
      return { ok: false, message: 'Cuéntanos un poco más en tu comentario.' };
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          reviewer_id: input.reviewerId,
          target_merchant_id: input.targetMerchantId,
          rating: input.rating,
          comment,
        })
        .select()
        .maybeSingle();

      if (!error && data) {
        return { ok: true, message: 'Gracias por evaluar', review: mapReview(data) };
      }
    }

    const review: Review = {
      id: `demo-review-${Date.now()}`,
      reviewerId: input.reviewerId,
      targetMerchantId: input.targetMerchantId,
      targetProviderName: null,
      rating: input.rating,
      comment,
      serviceCategory: null,
      createdAt: new Date().toISOString(),
    };
    demoState = [review, ...demoState];
    return { ok: true, message: 'Gracias por evaluar (demo)', review };
  },

  resetDemo() {
    demoState = SEED_REVIEWS.map((r) => ({ ...r }));
  },
};
