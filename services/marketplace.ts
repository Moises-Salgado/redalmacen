import { DEMO_MARKETPLACE } from '@/constants/demo';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { mapMarketplaceItem } from '@/lib/mappers';
import type { MarketplaceItem, MarketplaceKind } from '@/types';

let demoState: MarketplaceItem[] = DEMO_MARKETPLACE.map((item) => ({ ...item }));

export type CreateMarketplaceInput = {
  sellerId: string;
  kind: MarketplaceKind;
  title: string;
  description: string;
  priceClp: number;
  region: string;
  comuna: string;
  latitude?: number | null;
  longitude?: number | null;
  expiresAt?: string | null;
};

export const marketplaceService = {
  async listByComuna(
    comuna: string,
    kind?: MarketplaceKind | 'all',
  ): Promise<MarketplaceItem[]> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase
        .from('marketplace_items')
        .select('*')
        .eq('comuna', comuna)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (kind && kind !== 'all') {
        query = query.eq('kind', kind);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map(mapMarketplaceItem);
      }
    }

    return demoState
      .filter(
        (item) =>
          item.comuna.toLowerCase() === comuna.toLowerCase() &&
          item.status === 'active' &&
          (kind === undefined || kind === 'all' || item.kind === kind),
      )
      .sort(
        (a, b) =>
          +new Date(b.createdAt) - +new Date(a.createdAt),
      );
  },

  async create(
    input: CreateMarketplaceInput,
  ): Promise<{ ok: boolean; message: string; item?: MarketplaceItem }> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('marketplace_items')
        .insert({
          seller_id: input.sellerId,
          kind: input.kind,
          title: input.title,
          description: input.description,
          price_clp: input.priceClp,
          region: input.region,
          comuna: input.comuna,
          latitude: input.latitude ?? null,
          longitude: input.longitude ?? null,
          expires_at: input.expiresAt ?? null,
          status: 'active',
        })
        .select()
        .single();

      if (error) {
        return { ok: false, message: error.message };
      }

      return {
        ok: true,
        message: 'Publicación lista',
        item: mapMarketplaceItem(data),
      };
    }

    const item: MarketplaceItem = {
      id: `mk-local-${Date.now()}`,
      sellerId: input.sellerId,
      kind: input.kind,
      title: input.title.trim(),
      description: input.description.trim(),
      priceClp: input.priceClp,
      region: input.region,
      comuna: input.comuna,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      imagePaths: [],
      status: 'active',
      expiresAt: input.expiresAt ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    demoState = [item, ...demoState];
    return { ok: true, message: 'Publicación lista (demo)', item };
  },

  resetDemo() {
    demoState = DEMO_MARKETPLACE.map((item) => ({ ...item }));
  },
};
