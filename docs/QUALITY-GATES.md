# Criterios de calidad y auditoría

El Architect revisa cada entrega antes de aceptarla y publicarla. Builder corrige los defectos encontrados y aporta nuevas evidencias. Aplicamos los controles pertinentes al alcance del hito.

## Corrección matemática

- Coeficientes y resultados racionales exactos en Python y JavaScript. Rechazo explícito de entradas inválidas, división por cero y matrices singulares al invertir.
- Casos conocidos independientes, matrices no simétricas, signos, fracciones, enteros grandes e identidades de la adjunta e inversa.
- Contraste entre motores mediante casos canónicos y pruebas reproducibles. Revisión de índices y transposición.

## Experiencia y accesibilidad

- Diseño coherente en escritorio y móvil, sin desbordamientos ni controles engañosos. Inspección visual de capturas y estados de error.
- Usamos [WCAG 2.2 nivel AA](https://www.w3.org/TR/WCAG22/) como objetivo. Comprobamos teclado, foco, nombres accesibles, contraste, ampliación, toque y movimiento reducido.
- Playwright comprueba flujos y tamaños. Las herramientas automáticas de accesibilidad complementan las verificaciones manuales.

## Seguridad y distribución

- Recursos locales, sin solicitudes externas de ejecución. Revisión de CSP, tratamiento de entradas, permisos Android y aislamiento Electron.
- Compilaciones reproducibles desde archivos de bloqueo. Pruebas del paquete real cuando cambian los recursos o la distribución.
- Revisamos avisos de dependencias, distinguiendo herramientas de desarrollo y ejecución. Documentamos las excepciones y sus riesgos.
- PDF privados, claves y archivos locales permanecen fuera de Git. Verificamos los archivos preparados antes de cada publicación.

## Decisión

Un fallo funcional, de seguridad relevante o de accesibilidad que impida el uso bloquea la aceptación. Si la evidencia disponible deja una limitación menor, la registramos con su alcance y siguiente acción. No declaramos pruebas que no se hayan ejecutado.
