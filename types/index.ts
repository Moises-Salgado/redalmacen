/**
 * Tipos de dominio RedAlmacén.
 * Se alinearán 1:1 con el schema.sql de la Fase 2.
 */

export type MerchantVerificationStatus =
  | 'pending'
  | 'verified'
  | 'rejected';

export type MerchantCategory =
  | 'almacen'
  | 'minimarket'
  | 'botilleria'
  | 'carniceria'
  | 'otro';

export type AlertType =
  | 'delito_en_curso'
  | 'intento_estafa'
  | 'billete_falso'
  | 'sospechoso'
  | 'sos';

export interface Merchant {
  id: string;
  userId: string;
  businessName: string;
  category: MerchantCategory;
  comuna: string;
  region: string;
  latitude: number;
  longitude: number;
  verificationStatus: MerchantVerificationStatus;
  erutNumber?: string;
  commercialPatent?: string;
  createdAt: string;
}

export interface Alert {
  id: string;
  merchantId: string;
  type: AlertType;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  evidenceUrl?: string;
  radiusKm: 1 | 3 | 5;
  createdAt: string;
}

export interface GroupPurchase {
  id: string;
  title: string;
  supplierName: string;
  comuna: string;
  unitLabel: string;
  targetUnits: number;
  committedUnits: number;
  wholesalePriceClp: number;
  retailPriceClp: number;
  closesAt: string;
  status: 'open' | 'locked' | 'fulfilled' | 'cancelled';
}

export type MarketplaceItemKind = 'machinery' | 'stock_liquidation' | 'service';

export interface MarketplaceItem {
  id: string;
  sellerId: string;
  kind: MarketplaceItemKind;
  title: string;
  description: string;
  priceClp: number;
  comuna: string;
  imageUrl?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  targetMerchantId?: string;
  targetProviderName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: string;
}
