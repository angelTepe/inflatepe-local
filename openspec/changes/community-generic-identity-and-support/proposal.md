# Propuesta: identidad comunitaria y apoyo voluntario

## Estado

Borrador para explorar mediante brainstorming. **No implementar todavía.** Las decisiones de marca, licencia, donaciones y experiencia deben validarse antes de convertir esta propuesta en tareas definitivas.

## Problema

InflaTEpe Local nació como una herramienta propia, pero su arquitectura local y su alcance reducido permiten considerar que sea útil para otros rentadores de inflables. La interfaz no debería dar por hecho que todos pertenecen a InflaTEpe ni obligar a utilizar una marca comercial concreta.

También se busca reconocer públicamente el trabajo de su creador y ofrecer una forma opcional de apoyar su mantenimiento, sin convertir la aplicación en un producto de pago ni limitar funciones a quienes no donen.

## Objetivo

Explorar la evolución de InflaTEpe Local hacia una herramienta genérica y comunitaria, gratuita para su uso, con atribución al desarrollador y un mecanismo transparente de apoyo voluntario.

## Alcance propuesto

- Revisar el nombre visible, textos, identidad visual y mensajes para que sean neutrales y útiles para cualquier negocio de renta de inflables.
- Conservar una atribución discreta, por ejemplo: «Desarrollado por Angel Tepetitla».
- Explorar una sección informativa «Acerca de» que explique el propósito, el carácter comunitario y cómo colaborar.
- Explorar un mecanismo de donación voluntaria, claramente separado de las funciones operativas.
- Mantener todas las funciones disponibles sin donación, registro, suscripción ni bloqueo.
- Evaluar una licencia de código abierto adecuada y documentar cómo contribuir.
- Mantener el modelo local-first: los datos de cada usuario permanecen en su propio dispositivo y no se comparten automáticamente.

## Fuera de alcance

- Implementar pagos dentro de la aplicación.
- Crear cuentas, autenticación, backend, sincronización o almacenamiento centralizado.
- Añadir publicidad, seguimiento de usuarios o analítica invasiva.
- Bloquear funciones, introducir límites por no donar o mostrar solicitudes insistentes.
- Publicar datos bancarios personales directamente en el código fuente.
- Cambiar el alcance funcional actual de inventario local y generación de PDF.

## Criterios iniciales de aceptación

1. La aplicación puede utilizarse sin conocer InflaTEpe y sin adoptar esa marca.
2. La atribución al desarrollador es visible, sobria y no interfiere con el trabajo.
3. Cualquier apoyo económico se presenta como voluntario y nunca condiciona el acceso.
4. No se incorporan CLABE, cuentas ni datos financieros personales al repositorio público.
5. La licencia y las reglas de contribución quedan definidas explícitamente antes de anunciar el proyecto como código abierto.
6. Los textos explican que los datos se guardan localmente y no se sincronizan entre dispositivos.

## Próximo paso

Realizar un brainstorming para resolver las preguntas abiertas de `design.md`. Después actualizar esta propuesta y las tareas con las decisiones acordadas.