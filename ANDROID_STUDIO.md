# Android Studio — RedAlmacén

La carpeta `android/` se genera con Expo Prebuild (no se versiona en git).

## Path corto (obligatorio en Windows)

Ninja falla si la ruta del proyecto supera ~260 caracteres (OneDrive suele ser larga).

Usa el junction:

```bat
subst R: "C:\Users\misb_\OneDrive\Escritorio\App comerciantes\redalmacen"
cd /d R:\
scripts\run-android.cmd
```

(El junction `mklink /J` no basta: CMake/Ninja resuelven a la ruta larga de OneDrive.)

O mueve/clona el repo a una ruta corta (`C:\dev\redalmacen`).


## Instalación NDK (obligatorio)

Si Gradle dice `NDK ... did not have a source.properties file`, el NDK quedó a medias.

### Opción A — Android Studio (más simple)

1. Android Studio → **Settings → Languages & Frameworks → Android SDK**
2. Pestaña **SDK Tools**
3. Marca **NDK (Side by side)** y versión **27.1.12297006**
4. Apply / OK
5. Verifica que exista:
   `%LOCALAPPDATA%\Android\Sdk\ndk\27.1.12297006\source.properties`

### Opción B — cmdline-tools

```bat
sdkmanager "ndk;27.1.12297006"
```

## Arreglo Gradle / Kotlin (Windows)

```bat
scripts\run-android.cmd
```

O:

```powershell
. .\scripts\android-env.ps1
npm run prebuild:android
npm run android:fix
npm run android
```

`android:fix` aplica:

| Ajuste | Motivo |
|--------|--------|
| `JAVA_HOME` → JBR | Gradle sin JDK en PATH |
| Gradle **9.5.1** | Gradle 9.6 rompe AGP 8.x |
| Kotlin **2.0** en `@react-native/gradle-plugin` | RN 0.86 usa language 1.9 rechazado |
| Kotlin **2.3.20** en plugins Expo | Gradle 9.5.1 usa stdlib 2.3.x |
| `pika` deshabilitado | Evita `pika-compiler *-2.4.10` inexistente |
| `GRADLE_USER_HOME=C:\g` | Evita rutas >260 chars del sandbox de Cursor |

## Abrir en Android Studio

1. **Open** → `redalmacen/android`
2. Gradle JDK = JBR
3. Tras `prebuild`: `npm run android:fix` → Sync
4. Run ▶

## Package

- `cl.redalmacen.app` · **RedAlmacén**
