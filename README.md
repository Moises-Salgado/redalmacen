# RedAlmacén

Red social operativa y plataforma B2B hiperlocal para comerciantes de Chile.

## Stack

- Expo SDK 57 + React Native + TypeScript
- Expo Router (file-based)
- NativeWind (Tailwind CSS)
- Lucide Icons
- Supabase (Auth, Postgres, Realtime, Storage) — Fase 2+

## Estructura

```
app/                 # Rutas Expo Router
  (tabs)/            # Alertas · Compras · Mercado · Perfil
components/
  alerts/            # UI del feed de seguridad
  ui/                # Primitivos reutilizables
constants/           # Brand tokens
lib/                 # Supabase client, geo, utilidades
services/            # Capa de dominio (stubs → Supabase)
types/               # Tipos alineados al schema
```

## Arranque

```bash
npm install
npm start
```

## Fases

1. **Fase 1 (actual):** entorno, NativeWind, estructura y tabs base
2. **Fase 2:** `schema.sql` + RLS + PostGIS/geofencing en Supabase
3. **Fase 3:** UI completa del Feed de Alertas y módulos
