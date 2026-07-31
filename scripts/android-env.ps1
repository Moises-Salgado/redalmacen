# Configura JAVA_HOME / ANDROID_HOME para RedAlmacén (Windows + Android Studio)
# Uso: . .\scripts\android-env.ps1

$studioJbr = "C:\Program Files\Android\Android Studio\jbr"
$sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"

if (Test-Path $studioJbr) {
  $env:JAVA_HOME = $studioJbr
} else {
  Write-Warning "No se encontró el JBR de Android Studio en: $studioJbr"
  Write-Warning "En Android Studio: Settings → Build → Build Tools → Gradle → Gradle JDK"
}

if (Test-Path $sdk) {
  $env:ANDROID_HOME = $sdk
  $env:ANDROID_SDK_ROOT = $sdk
} else {
  Write-Warning "No se encontró Android SDK en: $sdk"
}

# El sandbox de Cursor pone GRADLE_USER_HOME en una ruta muy larga (>260) y ninja falla.
$shortGradle = "C:\g"
New-Item -ItemType Directory -Force -Path $shortGradle | Out-Null
$env:GRADLE_USER_HOME = $shortGradle

$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"

Write-Host "JAVA_HOME=$env:JAVA_HOME"
Write-Host "ANDROID_HOME=$env:ANDROID_HOME"
Write-Host "GRADLE_USER_HOME=$env:GRADLE_USER_HOME"
java -version
adb version
