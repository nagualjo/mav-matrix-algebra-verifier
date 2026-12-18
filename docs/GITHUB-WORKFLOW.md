# Publicación de hitos en GitHub

El operador autorizó la creación del repositorio de MAV en la cuenta `nagualjo` y la subida de cada hito revisado. El repositorio público es [nagualjo/mav-matrix-algebra-verifier](https://github.com/nagualjo/mav-matrix-algebra-verifier). El Architect gestiona los commits y pushes después de auditar la entrega del Builder.

## Antes de publicar

1. Comprueba la raíz, la rama, el estado local y el remoto. Confirma que la cuenta autenticada y el destino corresponden al operador.
2. Revisa las pruebas y las limitaciones del hito. Registra el resultado y la siguiente acción en `PROGRESS.md`.
3. Revisa los archivos candidatos y su contenido. Excluye los PDF privados, claves de firma, credenciales, archivos de entorno, rutas personales, SDK y salidas de compilación. Conserva los archivos fuente necesarios para reproducir el hito.
4. Selecciona los archivos de forma explícita. Inspecciona el contenido preparado para el commit y ejecuta `git diff --cached --check`.

## Commit y subida

- Redacta el mensaje en inglés con un resumen concreto, por ejemplo `feat(android): add offline packaging trial`. El cuerpo debe explicar los cambios y las verificaciones relevantes cuando aporte contexto.
- Crea el commit del hito auditado y súbelo a `main`. Comprueba que el remoto apunta al mismo commit y registra cualquier error sin forzar la subida.
- Si el repositorio ya existe, inspecciona su contenido e historial antes de conectarlo. No sobrescribas trabajo remoto ni uses force push.
- Si falta autenticación, conserva el trabajo local y comunica el paso de acceso que requiere al operador.

La autorización de subida cubre el repositorio de código. Las releases, Pages, otros despliegues y cambios importantes de configuración requieren autorización específica.
