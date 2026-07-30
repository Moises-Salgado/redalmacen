import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { mapMarketplaceItem } from '@/lib/mappers';
import type { MarketplaceItem } from '@/types';

export const marketplaceService = {
  async listByComuna(comuna: string): Promise<MarketplaceItem[]> {
    if (!isSupabaseConfigured || !supabase) return [];

    const { data, error } = await supabase
      .from('marketplace_items')
      .select('*')
      .eq('comuna', comuna)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[marketplaceService.listByComuna]', error.message);
      return [];
    }

    return (data ?? []).map(mapMarketplaceItem);
  },
};
