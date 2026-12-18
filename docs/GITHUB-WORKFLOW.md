# Publicación de hitos en GitHub

El operador autorizó los commits documentados y los pushes ordinarios de hitos verificados a [nagualjo/mav-matrix-algebra-verifier](https://github.com/nagualjo/mav-matrix-algebra-verifier), en `main`.

## Antes de publicar

1. Comprueba la raíz, la rama, el remoto y la revisión remota.
2. Ejecuta las verificaciones correspondientes y registra sus resultados en `PROGRESS.md`.
3. Prepara únicamente los archivos del hito. Excluye claves, contraseñas, exámenes privados, herramientas locales y paquetes compilados.
4. Revisa `git diff --cached --check` y el contenido preparado.

## Commit y subida

Usa mensajes descriptivos en inglés. Después del commit, realiza un push ordinario a `main` y comprueba que el remoto apunta a la misma revisión. Si hay cambios remotos inesperados, conserva el trabajo y revisa la situación antes de continuar.

La activación de Pages, los despliegues, las releases públicas, los cambios de historial y otras operaciones sensibles requieren autorización específica. La [guía de distribución](RELEASE.md) describe el flujo manual de Pages.
