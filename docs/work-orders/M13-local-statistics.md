# M13 · Estadísticas locales

Estado — borrador del Architect. Se activará tras aceptar M12.

## Objetivo

Permitir seguir el progreso sin cuentas ni servicios externos.

## Trabajo autorizado al activarse

1. Registra localmente resultados de práctica verificados y simulacros entregados. Evita registros duplicados y define una estructura versionada para los datos.
2. Muestra ejercicios completados, aciertos por categoría y evolución de precisión. Explica el intervalo y el denominador de cada indicador. Los estados vacíos deben ser útiles.
3. Ofrece borrado de datos de práctica con confirmación clara. Tolera almacenamiento deshabilitado, datos corruptos o versiones desconocidas sin impedir practicar. Informa cuando los resultados no puedan guardarse.
4. Evita guardar datos personales o enviar información a la red. Prueba persistencia tras recargar, borrado, fallos y cálculos con denominador cero.
5. Comprueba accesibilidad, teclado y móvil, mantén regresiones y paquetes y registra las evidencias reales en `PROGRESS.md`.

## Límites

- Usa enteros o fracciones exactas para las métricas matemáticas. Para dibujos, la geometría de presentación puede utilizar valores numéricos de la plataforma.
- No hagas commits ni publicaciones. El Architect los gestionará después de auditar.
