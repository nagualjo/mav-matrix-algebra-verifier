# M15 · Ejecutable Windows distribuible

Estado — borrador del Architect. Se activará tras aceptar M14.

## Objetivo

Preparar un EXE portátil de Windows que incluya todos los recursos y funcione desde el primer inicio sin conexión.

## Trabajo autorizado al activarse

1. Define una compilación reproducible y documenta requisitos, versión, nombre del artefacto y comprobación SHA-256. Usa las versiones fijadas del entorno de construcción.
2. Prueba el EXE real desde una ruta con espacios y con red bloqueada. Verifica arranque, cálculos, interacción y almacenamiento local. Comprueba aislamiento de Electron, navegación y permisos.
3. Evalúa si hay un Windows limpio o una máquina virtual disponible para una prueba sin conexión. Si no existe, documenta el alcance exacto de las pruebas y prepara un procedimiento verificable para ese entorno.
4. Documenta el estado de firma y los avisos esperables de Windows. No inventes una firma Authenticode ni incluyas credenciales en el repositorio.
5. Mantén las regresiones y registra evidencias y límites en `PROGRESS.md`.

## Límites

- La firma comercial y la publicación de un lanzamiento requieren las credenciales y autorización correspondientes. No compres certificados ni publiques artefactos.
- No hagas commits. El Architect gestionará Git después de auditar.
