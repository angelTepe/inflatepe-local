# Diseño y temas para brainstorming

## Principios

- **Genérico:** cualquier rentador debe sentir que la herramienta también es para su negocio.
- **Gratuito y funcional:** ninguna donación habilita funciones ni elimina restricciones.
- **Transparente:** explicar quién desarrolla la aplicación, qué hace y dónde se almacenan los datos.
- **Local-first:** no alterar la arquitectura actual ni introducir servicios centrales para este cambio.
- **Privacidad:** evitar exponer datos personales o financieros en el repositorio público.

## Temas que deben resolverse

### 1. Nombre e identidad

- ¿Se conserva «InflaTEpe Local» como nombre técnico del repositorio y se cambia únicamente el nombre visible?
- ¿Qué nombre genérico comunica mejor su propósito: «Control de Inflables», «Mi Renta de Inflables» u otro?
- ¿La identidad visual debe ser completamente neutral o conservar algún elemento visual del proyecto original?
- ¿Qué textos deben cambiar para eliminar referencias exclusivas a InflaTEpe?

### 2. Atribución

- ¿Dónde mostrar «Desarrollado por Angel Tepetitla»: pantalla Acerca de, pie de página, menú de configuración o más de un lugar?
- ¿Debe incluirse una breve descripción del origen comunitario?
- ¿Cómo evitar que los créditos parezcan publicidad o distraigan del trabajo diario?

### 3. Donaciones voluntarias

- ¿Qué canal es más apropiado: plataforma de donaciones, enlace de pago o página externa informativa?
- ¿Cómo mostrar el QR o enlace sin incorporar una CLABE personal al código público?
- ¿Debe mostrarse una única invitación discreta en Acerca de, sin ventanas emergentes repetitivas?
- ¿Qué texto deja inequívocamente claro que donar es opcional y no ofrece ventajas funcionales?
- ¿Quién mantiene y actualiza el destino de donación?

### 4. Licencia y colaboración

- ¿Qué licencia permite reutilización, modificación y distribución, y qué condiciones desea el autor?
- ¿Se desea exigir atribución en obras derivadas?
- ¿Cómo se aceptarán contribuciones, reportes de errores y propuestas?
- ¿Qué documentación mínima necesitan colaboradores que utilicen GitHub y herramientas de IA?
- Revisar compatibilidad de dependencias y avisos de terceros antes de seleccionar licencia. No asumir que una licencia concreta es adecuada sin esta revisión.

### 5. Privacidad y confianza

- Explicar que los datos, fotografías, firmas y PDF se procesan/guardan en el dispositivo.
- Explicar que no existe sincronización automática entre celular y laptop.
- Evitar recopilar datos personales, financieros o telemetría para habilitar donaciones.
- Definir qué información se muestra al abrir un enlace externo de donación y quién la controla.

## Alternativas iniciales para evaluar

| Tema | Alternativa A | Alternativa B |
|---|---|---|
| Nombre visible | Control de Inflables | Mi Renta de Inflables |
| Créditos | Pantalla Acerca de | Pie discreto más Acerca de |
| Donación | Enlace externo | QR/enlace externo configurable |
| Colaboración | Repositorio abierto con issues | Repositorio abierto con guía de contribución |

Estas alternativas son disparadores de conversación, no decisiones aprobadas.

## Restricciones técnicas

- No añadir backend ni base de datos remota.
- No incorporar secretos, credenciales, CLABE ni datos bancarios personales al repositorio.
- No almacenar información de donantes dentro de IndexedDB.
- No introducir dependencias de pago para utilizar la aplicación.
- Mantener compatibilidad con PWA y el uso offline de las funciones existentes.

## Resultado esperado del brainstorming

Un acuerdo explícito sobre nombre, atribución, experiencia de donación, licencia, contribuciones y textos de privacidad. Con ese acuerdo se revisarán `proposal.md` y `tasks.md` antes de implementar.