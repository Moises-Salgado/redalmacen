# Configura Android build en Windows para RedAlmacén / Expo SDK 57
#
# Causas conocidas de fallo:
# - JAVA_HOME vacío
# - Gradle 9.6.x + AGP 8.x → usar Gradle 9.5.1
# - RN 0.86 Kotlin language 1.9 rechazado → parche a 2.0
# - NDK incompleto → falta source.properties
# - Plugins Expo: Kotlin 2.3.20 (Gradle 9.5.1 trae stdlib 2.3.x;
#   pika-compiler llega hasta *-2.3.20; 2.1 es muy viejo y 2.4 no tiene artefacto)

$root = Split-Path -Parent $PSScriptRoot
$gradleProps = Join-Path $root "android\gradle.properties"
$wrapperProps = Join-Path $root "android\gradle\wrapper\gradle-wrapper.properties"
$jbr = "C:\\Program Files\\Android\\Android Studio\\jbr"
$gradleDist = "https\://services.gradle.org/distributions/gradle-9.5.1-bin.zip"

if (Test-Path (Join-Path $root "android")) {
  if (Test-Path $gradleProps) {
    $content = Get-Content $gradleProps -Raw
    $line = "org.gradle.java.home=$jbr"
    if ($content -match 'org\.gradle\.java\.home=') {
      $content = $content -replace 'org\.gradle\.java\.home=.*', $line
    } else {
      $content = $content.TrimEnd() + "`r`n`r`n# JDK de Android Studio (evita Gradle sin JAVA_HOME)`r`n$line`r`n"
    }
    Set-Content -Path $gradleProps -Value $content -NoNewline
    Write-Host "OK gradle.properties -> JBR"
  }

  if (Test-Path $wrapperProps) {
    $w = Get-Content $wrapperProps -Raw
    $w2 = $w -replace 'distributionUrl=.*', "distributionUrl=$gradleDist"
    Set-Content -Path $wrapperProps -Value $w2 -NoNewline
    Write-Host "OK gradle-wrapper -> 9.5.1"
  }
} else {
  Write-Host "Nota: aun no hay carpeta android/ (se crea con prebuild)."
}

$pluginFiles = @(
  "node_modules\@react-native\gradle-plugin\shared\build.gradle.kts",
  "node_modules\@react-native\gradle-plugin\shared-testutil\build.gradle.kts",
  "node_modules\@react-native\gradle-plugin\settings-plugin\build.gradle.kts",
  "node_modules\@react-native\gradle-plugin\react-native-gradle-plugin\build.gradle.kts"
)

foreach ($rel in $pluginFiles) {
  $f = Join-Path $root $rel
  if (-not (Test-Path $f)) { continue }
  $c = Get-Content $f -Raw
  $n = $c `
    -replace 'KotlinVersion\.KOTLIN_1_9', 'KotlinVersion.KOTLIN_2_0' `
    -replace 'KotlinVersion\.KOTLIN_1_8', 'KotlinVersion.KOTLIN_2_0'
  if ($c -ne $n) {
    Set-Content -Path $f -Value $n -NoNewline
    Write-Host "OK Kotlin 2.0: $rel"
  } else {
    Write-Host "OK (ya parcheado): $rel"
  }
}

# Kotlin 2.3.20 en plugins Expo: compatible con Gradle 9.5.1 + pika-compiler.
$expoKotlinFiles = @(
  "node_modules\expo-modules-core\expo-module-gradle-plugin\build.gradle.kts",
  "node_modules\expo-modules-autolinking\android\expo-gradle-plugin\build.gradle.kts"
)
foreach ($rel in $expoKotlinFiles) {
  $f = Join-Path $root $rel
  if (-not (Test-Path $f)) { continue }
  $c = Get-Content $f -Raw
  $n = $c -replace 'kotlin\("jvm"\) version "2\.\d+\.\d+"', 'kotlin("jvm") version "2.3.20"'
  if ($c -ne $n) {
    Set-Content -Path $f -Value $n -NoNewline
    Write-Host "OK Expo Kotlin 2.3.20: $rel"
  } else {
    Write-Host "OK (Expo Kotlin ya 2.3.20): $rel"
  }
}

# Deshabilita pika (compile-time opt): en Gradle 9 + Windows getKotlinPluginVersion()
# reporta 2.4.10 y no hay pika-compiler *-2.4.10 (o el pin 2.1.20 rompe AbstractMethodError).
$pikaFile = Join-Path $root "node_modules\expo-modules-core\expo-module-gradle-plugin\src\main\kotlin\expo\modules\plugin\ProjectConfiguration.kt"
if (Test-Path $pikaFile) {
  $pc = Get-Content $pikaFile -Raw
  if ($pc -notmatch 'RedAlmacen: pika deshabilitado') {
    $pc2 = [regex]::Replace($pc, '(?s)internal fun Project\.applyPikaPlugin\(\) \{.*?\r?\n\}', @"
internal fun Project.applyPikaPlugin() {
  // RedAlmacen: pika deshabilitado
}
"@)
    $pc2 = [regex]::Replace($pc2, '(?s)internal fun Project\.configurePika\(shouldBeEnabled: Boolean = true\) \{.*?\r?\n\}', @"
internal fun Project.configurePika(shouldBeEnabled: Boolean = true) {
  // RedAlmacen: pika deshabilitado
}
"@)
    # Quita import y dep no usados si quedan
    $pc2 = $pc2 -replace "(?m)^import io\.github\.lukmccall\.pika\.PikaGradleExtension\r?\n", ""
    Set-Content -Path $pikaFile -Value $pc2 -NoNewline
    Write-Host "OK pika deshabilitado en ProjectConfiguration.kt"
  } else {
    Write-Host "OK (pika ya deshabilitado)"
  }
  # Forzar recompilacion del plugin
  $pluginBuild = Join-Path $root "node_modules\expo-modules-core\expo-module-gradle-plugin\build"
  if (Test-Path $pluginBuild) {
    Remove-Item -Recurse -Force $pluginBuild
    Write-Host "OK limpio expo-module-gradle-plugin/build"
  }
}

Write-Host "Listo. Usa: npm run android"
