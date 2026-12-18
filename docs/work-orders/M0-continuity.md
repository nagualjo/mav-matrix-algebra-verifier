# M0 · Incorporación y continuidad

Estado de la orden — autorizada por el operador. El Architect preparó la documentación inicial. El Builder debe inspeccionarla, verificarla y completar únicamente las correcciones necesarias para M0.

## Objetivo

Dejar el proyecto MAV preparado para que otra sesión pueda recuperar su contexto, conocer la arquitectura y ejecutar el próximo hito cuando exista una orden autorizada.

## Ubicación y referencias

- Raíz autorizada en Windows — `C:\1WEBPRIMEBRASIL\01-PROJECTS\mav-matrix-algebra-verifier`.
- Lee `AGENTS.md`, `PROGRESS.md`, `README.md`, `ARCHITECTURE.md` y `docs/ADR-001.md`.
- La arquitectura describe las tres entregas previstas, un EXE Windows con Electron, una APK Android con Capacitor y la web estática en GitHub Pages.
- Los PDF de `references/exams` son referencias privadas locales. Conserva los archivos y verifica que Git los ignore.
- Reutiliza la documentación existente. La guía general del Principal Builder 1.4.4 orienta el trabajo cuando está disponible. Esta orden delimita la autorización de M0.

## Alcance

1. Antes de editar, inspecciona la raíz, los archivos presentes y la documentación. Comprueba la raíz Git, la rama, el último commit si existe y los cambios locales o archivos sin seguimiento.
2. Contrasta `AGENTS.md` y `PROGRESS.md` con el estado real. Corrige únicamente inconsistencias de M0 y conserva instrucciones y trabajo previos válidos.
3. Comprueba que la arquitectura, el ADR y esta orden sean coherentes. Señala contradicciones importantes al Architect.
4. Verifica las exclusiones de Git para los PDF, entornos y material de firma. No crees archivos sensibles para probarlas.
5. Registra en `PROGRESS.md` los resultados reales, el estado Git, los límites de la verificación y el siguiente hito propuesto.

## Exclusiones

No implementes motores, interfaz, empaquetado, configuración de aplicación ni dependencias. No instales SDK ni herramientas globales. No modifiques otros proyectos o ubicaciones compartidas. No publiques contenido ni cambies servicios externos.

## Criterios de aceptación

- La documentación permite recuperar el contexto sin acceso a la conversación del Architect.
- Las rutas y referencias locales existen y las decisiones distinguen el estado actual del previsto.
- La raíz y el estado Git quedan comprobados. La ausencia de commits iniciales se registra como tal cuando corresponda.
- Git excluye los PDF privados y los archivos de firma y entorno previstos.
- `PROGRESS.md` contiene evidencias, limitaciones y una próxima acción clara.
- No se producen cambios funcionales ni operaciones Git fuera de la autorización siguiente.

## Verificación

Ejecuta desde la raíz del proyecto `git rev-parse --show-toplevel`, `git status --short --branch` y, si existe algún commit, `git log -1 --oneline`. Comprueba con `git check-ignore -v` las rutas de los dos PDF y rutas de ejemplo para un archivo `.env` y una clave de firma. Revisa los enlaces locales de la documentación y los cambios reales. Si falta una capacidad, registra la comprobación pendiente y su causa.

No existen pruebas funcionales en M0. No inventes resultados de compilación, pruebas o publicación.

## GIT AUTHORIZATION

- Repositorio — únicamente la raíz MAV indicada arriba.
- Rama inicial — `main` si se inicializa un repositorio nuevo. Si ya existe uno, conserva su rama y comunica cualquier discrepancia.
- Modificar archivos — SÍ, solo documentación y exclusiones necesarias para M0.
- Inicializar Git — SÍ, únicamente si no existe un repositorio propio ni uno superior que abarque la carpeta.
- Crear ramas adicionales — NO.
- Crear commits locales — NO.
- Push o configurar remotos — NO.
- Merge — NO.
- Release, despliegue o publicación — NO.
- Operaciones destructivas o reescritura de historial — NO.

## Informe al Architect

Entrega un resumen de archivos revisados o modificados, comandos y resultados, estado Git, comprobaciones pendientes y siguiente paso. Clasifica M0 como ACCEPTED, ACCEPTED WITH OBSERVATIONS, REJECTED o BLOCKED según la evidencia. Actualiza `PROGRESS.md` antes de cerrar.

M1 corresponde al ensayo mínimo de Android. Su ejecución requiere una nueva orden.
