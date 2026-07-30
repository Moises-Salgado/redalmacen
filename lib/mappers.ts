/**
 * Mapeo snake_case (Postgres) ↔ camelCase (app).
 * Mantener aquí evita drift entre schema.sql y la UI.
 */

import type {
  Alert,
  AlertRadiusKm,
  AlertType,
  GroupPurchase,
  GroupPurchaseReservation,
  GroupPurchaseStatus,
  MarketplaceItem,
  MarketplaceKind,
  MarketplaceStatus,
  Merchant,
  MerchantCategory,
  Profile,
  Review,
  VerificationStatus,
} from '@/types';

type DbMerchant = {
  id: string;
  user_id: string;
  business_name: string;
  category: MerchantCategory;
  description: string | null;
  region: string;
  comuna: string;
  address_line: string | null;
  latitude: number;
  longitude: number;
  erut_number: string | null;
  commercial_patent: string | null;
  verification_status: VerificationStatus;
  verified_at: string | null;
  logo_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type DbAlert = {
  id: string;
  merchant_id: string;
  type: AlertType;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  evidence_path: string | null;
  radius_km: AlertRadiusKm;
  is_active: boolean;
  expires_at: string;
  created_at: string;
};

type DbGroupPurchase = {
  id: string;
  created_by: string;
  title: string;
  description: string | null;
  supplier_name: string;
  product_name: string;
  region: string;
  comuna: string;
  unit_label: string;
  target_units: number;
  committed_units: number;
  min_units_per_reserve: number;
  max_units_per_reserve: number | null;
  wholesale_price_clp: number;
  retail_price_clp: number;
  image_url: string | null;
  status: GroupPurchaseStatus;
  closes_at: string;
  created_at: string;
  updated_at: string;
};

type DbReservation = {
  id: string;
  group_purchase_id: string;
  merchant_id: string;
  units: number;
  notes: string | null;
  created_at: string;
};

type DbMarketplaceItem = {
  id: string;
  seller_id: string;
  kind: MarketplaceKind;
  title: string;
  description: string;
  price_clp: number;
  region: string;
  comuna: string;
  latitude: number | null;
  longitude: number | null;
  image_paths: string[];
  status: MarketplaceStatus;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

type DbReview = {
  id: string;
  reviewer_id: string;
  target_merchant_id: string | null;
  target_provider_name: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  service_category: string | null;
  created_at: string;
};

type DbProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export function mapProfile(row: DbProfile): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapMerchant(row: DbMerchant): Merchant {
  return {
    id: row.id,
    userId: row.user_id,
    businessName: row.business_name,
    category: row.category,
    description: row.description,
    region: row.region,
    comuna: row.comuna,
    addressLine: row.address_line,
    latitude: row.latitude,
    longitude: row.longitude,
    erutNumber: row.erut_number,
    commercialPatent: row.commercial_patent,
    verificationStatus: row.verification_status,
    verifiedAt: row.verified_at,
    logoUrl: row.logo_url,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapAlert(row: DbAlert): Alert {
  return {
    id: row.id,
    merchantId: row.merchant_id,
    type: row.type,
    title: row.title,
    description: row.description,
    latitude: row.latitude,
    longitude: row.longitude,
    evidencePath: row.evidence_path,
    radiusKm: row.radius_km,
    isActive: row.is_active,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

export function mapGroupPurchase(row: DbGroupPurchase): GroupPurchase {
  return {
    id: row.id,
    createdBy: row.created_by,
    title: row.title,
    description: row.description,
    supplierName: row.supplier_name,
    productName: row.product_name,
    region: row.region,
    comuna: row.comuna,
    unitLabel: row.unit_label,
    targetUnits: row.target_units,
    committedUnits: row.committed_units,
    minUnitsPerReserve: row.min_units_per_reserve,
    maxUnitsPerReserve: row.max_units_per_reserve,
    wholesalePriceClp: row.wholesale_price_clp,
    retailPriceClp: row.retail_price_clp,
    imageUrl: row.image_url,
    status: row.status,
    closesAt: row.closes_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapReservation(row: DbReservation): GroupPurchaseReservation {
  return {
    id: row.id,
    groupPurchaseId: row.group_purchase_id,
    merchantId: row.merchant_id,
    units: row.units,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export function mapMarketplaceItem(row: DbMarketplaceItem): MarketplaceItem {
  return {
    id: row.id,
    sellerId: row.seller_id,
    kind: row.kind,
    title: row.title,
    description: row.description,
    priceClp: row.price_clp,
    region: row.region,
    comuna: row.comuna,
    latitude: row.latitude,
    longitude: row.longitude,
    imagePaths: row.image_paths ?? [],
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapReview(row: DbReview): Review {
  return {
    id: row.id,
    reviewerId: row.reviewer_id,
    targetMerchantId: row.target_merchant_id,
    targetProviderName: row.target_provider_name,
    rating: row.rating,
    comment: row.comment,
    serviceCategory: row.service_category,
    createdAt: row.created_at,
  };
}
