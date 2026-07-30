/**
 * Tipos de dominio RedAlmacén — alineados 1:1 con schema.sql (Fase 2).
 */

export type MerchantCategory =
  | 'almacen'
  | 'minimarket'
  | 'botilleria'
  | 'carniceria'
  | 'otro';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type AlertType =
  | 'delito_en_curso'
  | 'intento_estafa'
  | 'billete_falso'
  | 'sospechoso'
  | 'sos';

export type AlertRadiusKm = 1 | 3 | 5;

export type GroupPurchaseStatus = 'open' | 'locked' | 'fulfilled' | 'cancelled';

export type MarketplaceKind = 'machinery' | 'stock_liquidation' | 'service';

export type MarketplaceStatus = 'active' | 'reserved' | 'sold' | 'archived';

export interface Profile {
  id: string;
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Merchant {
  id: string;
  userId: string;
  businessName: string;
  category: MerchantCategory;
  description: string | null;
  region: string;
  comuna: string;
  addressLine: string | null;
  latitude: number;
  longitude: number;
  erutNumber: string | null;
  commercialPatent: string | null;
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  logoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Alert {
  id: string;
  merchantId: string;
  type: AlertType;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  evidencePath: string | null;
  radiusKm: AlertRadiusKm;
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface GroupPurchase {
  id: string;
  createdBy: string;
  title: string;
  description: string | null;
  supplierName: string;
  productName: string;
  region: string;
  comuna: string;
  unitLabel: string;
  targetUnits: number;
  committedUnits: number;
  minUnitsPerReserve: number;
  maxUnitsPerReserve: number | null;
  wholesalePriceClp: number;
  retailPriceClp: number;
  imageUrl: string | null;
  status: GroupPurchaseStatus;
  closesAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupPurchaseReservation {
  id: string;
  groupPurchaseId: string;
  merchantId: string;
  units: number;
  notes: string | null;
  createdAt: string;
}

export interface MarketplaceItem {
  id: string;
  sellerId: string;
  kind: MarketplaceKind;
  title: string;
  description: string;
  priceClp: number;
  region: string;
  comuna: string;
  latitude: number | null;
  longitude: number | null;
  imagePaths: string[];
  status: MarketplaceStatus;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  targetMerchantId: string | null;
  targetProviderName: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  serviceCategory: string | null;
  createdAt: string;
}

/** Progreso visual Compra Junta (0–1). */
export function groupPurchaseProgress(purchase: GroupPurchase): number {
  if (purchase.targetUnits <= 0) return 0;
  return Math.min(1, purchase.committedUnits / purchase.targetUnits);
}

export function groupPurchaseUnitsLeft(purchase: GroupPurchase): number {
  return Math.max(0, purchase.targetUnits - purchase.committedUnits);
}

/** Etiquetas en español para UI amigable. */
export const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  delito_en_curso: 'Delito en curso',
  intento_estafa: 'Intento de estafa',
  billete_falso: 'Billete falso',
  sospechoso: 'Sospechoso en la zona',
  sos: 'SOS — ayuda urgente',
};

export const MERCHANT_CATEGORY_LABELS: Record<MerchantCategory, string> = {
  almacen: 'Almacén',
  minimarket: 'Minimarket',
  botilleria: 'Botillería',
  carniceria: 'Carnicería',
  otro: 'Otro comercio',
};
