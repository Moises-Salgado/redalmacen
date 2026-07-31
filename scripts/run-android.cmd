@echo off
REM Configura JDK de Android Studio + SDK, prebuild, parche Gradle y corre la app
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "GRADLE_USER_HOME=C:\g"
if not exist "%GRADLE_USER_HOME%" mkdir "%GRADLE_USER_HOME%"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%"
set "CI=1"

echo JAVA_HOME=%JAVA_HOME%
echo ANDROID_HOME=%ANDROID_HOME%
echo GRADLE_USER_HOME=%GRADLE_USER_HOME%
echo.
echo IMPORTANTE: ejecuta desde una ruta corta (p.ej. subst R: ... ^& cd /d R:\).
echo Ruta actual: %CD%

cd /d "%~dp0.."
call npm run prebuild:android
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0patch-android-gradle.ps1"
call npm run android
