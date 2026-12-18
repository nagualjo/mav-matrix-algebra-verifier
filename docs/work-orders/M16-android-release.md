# M16 · APK Android distribuible

Estado — borrador del Architect. Se activará tras aceptar M15.

## Objetivo

Preparar una APK de lanzamiento instalable con identidad estable y firma verificable, sin depender de servicios de red.

## Trabajo autorizado al activarse

1. Revisa identidad de aplicación, versión, iconos, permisos y configuración de lanzamiento. Documenta compatibilidad mínima y procedimiento de actualización.
2. Prepara la firma con material privado fuera de Git. Protege las contraseñas y documenta una copia de seguridad privada y recuperación. Si falta una credencial necesaria, comunícalo al Architect sin exponer secretos.
3. Compila la APK de lanzamiento y verifica firma, SHA-256 y recursos incluidos. Instálala en un emulador o dispositivo disponible con modo avión activado antes del primer arranque.
4. Comprueba cálculos, interacción táctil y persistencia local. Registra el dispositivo, versión, condiciones, resultados y límites. Conserva las pruebas de regresión.
5. Documenta el procedimiento de construcción y verificación sin incluir claves ni contraseñas.

## Límites

- No publiques la APK ni las claves. El Architect coordinará cualquier lanzamiento autorizado.
- No hagas commits. El Architect gestionará Git después de auditar.
