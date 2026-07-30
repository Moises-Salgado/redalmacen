# Android Studio — RedAlmacén

La carpeta `android/` se genera con Expo Prebuild (no se versiona en git).

## Requisitos

- Android Studio (Ladybug o más reciente) con SDK 35+
- JDK 17
- Emulador Android o dispositivo con USB debugging
- Node.js 20+

## Primera vez

Desde la carpeta del proyecto:

```bash
npm install
npm run prebuild:android
```

Luego abre el proyecto nativo:

1. Android Studio → **Open**
2. Selecciona la carpeta `redalmacen/android` (no la raíz)
3. Espera el sync de Gradle
4. Elige un emulador o dispositivo → **Run**

### Alternativa por terminal (recomendada)

Con el emulador ya abierto:

```bash
npm run android
```

Esto compila, instala y levanta Metro automáticamente.

## Flujo diario

1. Emulador encendido (o teléfono conectado)
2. `npm start` en una terminal (Metro)
3. En Android Studio: Run, **o** `npm run android`

Si cambias plugins nativos en `app.json` (ubicación, notificaciones, etc.):

```bash
npm run prebuild:android
```

Luego Sync Project en Android Studio.

## Package

- ApplicationId: `cl.redalmacen.app`
- Nombre visible: **RedAlmacén**
