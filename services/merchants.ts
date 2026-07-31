import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { mapMerchant } from '@/lib/mappers';
import type { Merchant, MerchantCategory, VerificationStatus } from '@/types';

const DEMO_MERCHANT_KEY = 'redalmacen.demo.merchant';

export type MerchantUpsertInput = {
  userId: string;
  businessName: string;
  category: MerchantCategory;
  description?: string | null;
  region: string;
  comuna: string;
  addressLine?: string | null;
  latitude: number;
  longitude: number;
  erutNumber?: string | null;
  commercialPatent?: string | null;
  /** En demo, si envía e-RUT + patente válidos → verified. */
  requestVerification?: boolean;
};

function normalizeRut(value: string): string {
  return value.replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
}

/** Validación básica de RUT chileno (módulo 11). */
export function isValidChileanRut(raw: string): boolean {
  const cleaned = normalizeRut(raw);
  if (!/^\d{7,8}[0-9K]$/.test(cleaned)) return false;
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    sum += Number(body[i]) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  const mod = 11 - (sum % 11);
  const expected = mod === 11 ? '0' : mod === 10 ? 'K' : String(mod);
  return dv === expected;
}

export function formatRutInput(value: string): string {
  const cleaned = normalizeRut(value).slice(0, 9);
  if (cleaned.length <= 1) return cleaned;
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  const withDots = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${withDots}-${dv}`;
}

async function readDemoMerchant(): Promise<Merchant | null> {
  const raw = await AsyncStorage.getItem(DEMO_MERCHANT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Merchant;
  } catch {
    return null;
  }
}

async function writeDemoMerchant(merchant: Merchant): Promise<void> {
  await AsyncStorage.setItem(DEMO_MERCHANT_KEY, JSON.stringify(merchant));
}

export const merchantsService = {
  async getForUser(userId: string, isDemo = false): Promise<Merchant | null> {
    if (isDemo || !isSupabaseConfigured || !supabase) {
      return readDemoMerchant();
    }
    const { data, error } = await supabase
      .from('merchants')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return mapMerchant(data);
  },

  async upsert(
    input: MerchantUpsertInput,
    options?: { isDemo?: boolean; existingId?: string },
  ): Promise<{ ok: boolean; message: string; merchant?: Merchant }> {
    const erut = input.erutNumber?.trim() || null;
    const patent = input.commercialPatent?.trim() || null;

    if (erut && !isValidChileanRut(erut)) {
      return { ok: false, message: 'El e-RUT / RUT no es válido. Revisa el dígito verificador.' };
    }

    if (input.businessName.trim().length < 2) {
      return { ok: false, message: 'Ingresa el nombre del comercio.' };
    }
    if (input.comuna.trim().length < 2) {
      return { ok: false, message: 'Ingresa la comuna.' };
    }

    let verificationStatus: VerificationStatus = 'pending';
    let verifiedAt: string | null = null;

    // Demo / fase temprana: con RUT + patente válidos marcamos verified
    // (en producción lo aprueba un admin / revisión).
    if (input.requestVerification && erut && patent && patent.length >= 4) {
      verificationStatus = 'verified';
      verifiedAt = new Date().toISOString();
    }

    if (options?.isDemo || !isSupabaseConfigured || !supabase) {
      const existing = await readDemoMerchant();
      const merchant: Merchant = {
        id: existing?.id ?? options?.existingId ?? `merchant-${Date.now()}`,
        userId: input.userId,
        businessName: input.businessName.trim(),
        category: input.category,
        description: input.description?.trim() || null,
        region: input.region.trim(),
        comuna: input.comuna.trim(),
        addressLine: input.addressLine?.trim() || null,
        latitude: input.latitude,
        longitude: input.longitude,
        erutNumber: erut ? formatRutInput(erut) : null,
        commercialPatent: patent,
        verificationStatus,
        verifiedAt,
        logoUrl: existing?.logoUrl ?? null,
        isActive: true,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await writeDemoMerchant(merchant);
      return {
        ok: true,
        message:
          verificationStatus === 'verified'
            ? 'Comercio verificado. Ya eres parte de confianza de la red.'
            : 'Ficha guardada. Completa e-RUT y patente para verificarte.',
        merchant,
      };
    }

    const payload = {
      user_id: input.userId,
      business_name: input.businessName.trim(),
      category: input.category,
      description: input.description?.trim() || null,
      region: input.region.trim(),
      comuna: input.comuna.trim(),
      address_line: input.addressLine?.trim() || null,
      latitude: input.latitude,
      longitude: input.longitude,
      erut_number: erut ? formatRutInput(erut) : null,
      commercial_patent: patent,
      // verification_status lo protege el trigger en updates; en insert puede ir pending
    };

    const { data, error } = await supabase
      .from('merchants')
      .upsert(payload, { onConflict: 'user_id' })
      .select()
      .single();

    if (error) {
      return { ok: false, message: error.message };
    }

    return {
      ok: true,
      message: 'Ficha del comercio guardada. La verificación la confirma el equipo.',
      merchant: mapMerchant(data),
    };
  },

  async clearDemo() {
    await AsyncStorage.removeItem(DEMO_MERCHANT_KEY);
  },
};
