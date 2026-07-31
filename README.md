# RedAlmacén

Red social operativa y plataforma B2B hiperlocal para comerciantes de Chile.

## Stack

- Expo SDK 57 + React Native + TypeScript
- Expo Router (file-based)
- NativeWind (Tailwind CSS)
- Lucide Icons
- Supabase (Auth, Postgres + PostGIS, Realtime, Storage)

## Estructura

```
app/                 # Rutas Expo Router
  (tabs)/            # Alertas · Compras · Mercado · Perfil
components/
  alerts/            # UI del feed de seguridad
  ui/                # Primitivos reutilizables
constants/           # Brand tokens
lib/                 # Supabase, mappers, geo
services/            # Capa de dominio conectada a Supabase
types/               # Tipos 1:1 con schema.sql
schema.sql           # Base de datos + RLS + Storage + RPCs
```

## Arranque app

```bash
npm install
cp .env.example .env   # completa URL y anon key de Supabase
npm start
```

## Android Studio

```bash
npm run prebuild:android
```

Abre la carpeta `android/` en Android Studio, o corre `npm run android` con un emulador. Guía completa: [`ANDROID_STUDIO.md`](./ANDROID_STUDIO.md).

## Setup Supabase (Fase 2)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. SQL Editor → pega y ejecuta todo el contenido de [`schema.sql`](./schema.sql).
3. Copia **Project URL** y **anon public key** a `.env`:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
4. (Opcional) En Authentication → Providers, habilita Email / magic link.

### Qué incluye el schema

| Pieza | Para qué |
|--------|----------|
| `merchants` + verificación | Confianza (e-RUT / patente); sin auto-verificar |
| `alerts` + PostGIS + `get_nearby_alerts` | Feed hiperlocal 1/3/5 km |
| `group_purchases` + `reserve_group_purchase` | Compra Junta con cupo atómico |
| `marketplace_items` | Maquinaria, liquidación, servicios |
| `reviews` | Recomendaciones de la comunidad |
| Realtime | Alertas y barra de progreso en vivo |
| Storage | Evidencias SOS, fotos marketplace, logos |

## Fases

1. **Fase 1:** entorno, NativeWind, estructura y tabs base
2. **Fase 2:** `schema.sql` + RLS + servicios tipados
3. **Fase 3:** UI Feed de Alertas (radio, empty state, emitir SOS)
4. **Auth + Compra Junta:** login/registro/demo, reservas con barra de progreso
5. **Marketplace:** filtros, detalle, publicar avisos (maquinaria / liquidación / servicios)
6. **Alta/verificación de comercio:** e-RUT + patente comercial (Pilar D)
7. Android Studio: scripts Windows + guía (`ANDROID_STUDIO.md`)
