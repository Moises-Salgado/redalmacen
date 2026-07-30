import type { GroupPurchase } from '@/types';

/**
 * Compras consolidadas (Compra Junta).
 */
export const purchasesService = {
  async listOpenByComuna(_comuna: string): Promise<GroupPurchase[]> {
    return [];
  },

  async reserve(
    _purchaseId: string,
    _units: number,
  ): Promise<{ ok: boolean; message: string }> {
    return { ok: false, message: 'Supabase aún no configurado (Fase 2).' };
  },
};
