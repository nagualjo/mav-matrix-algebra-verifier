# Guía de distribución y firma

## Distribución

- Windows x64 portátil con `npm.cmd run desktop:build`. El resultado queda en `dist/windows/MAV-1.0.0-x64.exe`. Sin certificado Authenticode, Windows puede mostrar una advertencia de editor desconocido.
- Android con `tools/build-android-release.ps1` desde PowerShell. Gradle genera `android/app/build/outputs/apk/release/app-release.apk`. Copia el archivo a `dist/android/MAV-1.0.0.apk` para distribuirlo.
- Web estática desde `web/`. GitHub Pages usa el flujo manual `.github/workflows/pages.yml`. El primer acceso completo prepara la caché sin conexión.

Los paquetes de distribución se excluyen de Git. Las versiones públicas pueden adjuntarlos como archivos de una release autorizada junto con sus sumas SHA-256.

## Clave Android

Para una instalación nueva en Windows, ejecuta una sola vez

```powershell
.\tools\build-android-release.ps1 -InitializeKey
```

El script crea una clave privada PKCS#12 y protege su contraseña con la cuenta de Windows mediante DPAPI. Los archivos se guardan en `.m1-tools/release-signing/` y nunca se publican. Las compilaciones posteriores usan el mismo script sin `-InitializeKey`.

Conserva una copia privada y cifrada de `mav-release.p12` y de su contraseña en un gestor de contraseñas. DPAPI vincula la contraseña protegida a la cuenta y al equipo. Copiar únicamente el archivo `password.dpapi` no garantiza la recuperación en otro equipo. El archivo de firma y su contraseña son necesarios para actualizar una instalación existente.

Para exportar una copia portátil cifrada, ejecuta en tu propia terminal de Windows

```powershell
.\tools\backup-android-signing.ps1 -Destination 'D:\ruta-privada\mav-backup.p12'
```

El script solicita una contraseña nueva, comprueba que el certificado coincide y rechaza destinos dentro del proyecto o archivos existentes. Guarda esa contraseña en tu gestor privado. En otro equipo, copia el respaldo como `.m1-tools/release-signing/mav-release.p12` y protege la contraseña de respaldo para la nueva cuenta con `Read-Host -AsSecureString | ConvertFrom-SecureString | Set-Content -Encoding ascii .m1-tools/release-signing/password.dpapi`. Conserva ambos archivos en una carpeta privada y comprueba la huella del certificado antes de distribuir una actualización.

El certificado público usado para 1.0.0 tiene la huella SHA-256 `b257bf1edf43827affd64f248e9500bb5f7ceb08d613ac7cfd80d248ddad1af1`. Esta huella permite comprobar la identidad de la firma. Nunca compartas la clave privada.

## Comprobaciones

```powershell
npm.cmd test
python tools/build_pwa.py --check
npm.cmd --prefix tools/browser-audit test
node tools/browser-audit/electron-smoke.cjs dist/windows/MAV-1.0.0-x64.exe
.\tools\test-android-release.ps1
Get-FileHash dist/windows/MAV-1.0.0-x64.exe -Algorithm SHA256
Get-FileHash dist/android/MAV-1.0.0.apk -Algorithm SHA256
```

La prueba Android crea un emulador propio con una imagen AOSP API 36 instalada en el SDK local. Activa el modo avión, comprueba la ausencia de rutas y realiza una instalación y arranque en frío. Cierra únicamente el emulador que creó.

La prueba Windows bloquea el acceso externo del proceso y recarga el contenido sin conexión. No sustituye una prueba en un equipo físico limpio y desconectado. El emulador tampoco sustituye una prueba en un dispositivo Android físico.

## Publicación

La activación de Pages y la creación de una release pública requieren autorización específica del operador. El flujo de Pages solo se ejecuta manualmente. Comprueba el destino, el contenido y las sumas antes de publicar. Nunca adjuntes material de firma privado.

La [versión 1.0.0](https://github.com/nagualjo/mav-matrix-algebra-verifier/releases/tag/v1.0.0) y la [web pública](https://nagualjo.github.io/mav-matrix-algebra-verifier/) se publicaron con autorización del operador. Las sumas de los paquetes públicos coinciden con las verificadas localmente.
