import type { MarketplaceItem } from '@/types';

/**
 * Marketplace B2B: maquinaria, liquidación y servicios.
 */
export const marketplaceService = {
  async listByComuna(_comuna: string): Promise<MarketplaceItem[]> {
    return [];
  },
};
