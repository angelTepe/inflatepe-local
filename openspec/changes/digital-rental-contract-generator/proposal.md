# Propuesta: generador digital de contratos de renta

## Estado
Propuesta para revisión y brainstorming. No implementar hasta validar el diseño y los criterios.

## Contexto
La aplicación actual permite registrar inflables y generar una constancia sencilla de entrega con datos básicos, fotografías, INE y firma. Se quiere evolucionar a un generador de contratos digitales, inspirado en el formato compartido de «Contrato de renta de brincolín inflable y condiciones de uso», con una presentación más profesional y adaptable a cualquier rentador.

El PDF de referencia de InflaTEpe ya utiliza una identidad visual azul, secciones de resumen, detalle financiero, evidencias y firma. La nueva salida debe recuperar esa claridad visual, pero centrarse en el contrato que se prepara antes o al momento de entregar el inflable, no en un expediente posterior de renta.

## Objetivo
Permitir que cualquier rentador configure los datos de su negocio y genere un contrato PDF profesional con información capturada manualmente, sin backend ni procesamiento remoto.

## Cambios propuestos

### Identidad del negocio
- Añadir en la pantalla principal una sección de configuración del negocio.
- Capturar nombre comercial (opcional o requerido según decisión de diseño).
- Permitir seleccionar un logotipo desde el dispositivo, previsualizarlo, reemplazarlo o quitarlo.
- Guardar nombre y logotipo localmente en IndexedDB.
- Incluir nombre y logotipo en la cabecera del PDF cuando estén configurados; si no hay logotipo, usar una composición tipográfica limpia.
- Mantener los datos separados por dispositivo/navegador.

### Generación del contrato
- Cambiar el nombre visible de la aplicación/página a «Generador de contratos» (confirmar etiqueta final durante el brainstorming).
- Crear un formulario ordenado en secciones, con datos manuales:
  - Datos del cliente: nombre completo, teléfono e identificación (número opcional).
  - Datos del servicio: inflable seleccionado, fecha, horario de contratación/servicio y domicilio del evento.
  - Datos económicos: precio total, anticipo, saldo pendiente calculado a partir de los importes capturados, tarifa por hora adicional y cargo extra por flete cuando aplique.
  - Accesorios y elementos entregados.
  - Observaciones y condiciones particulares.
  - Pagos manuales: importe, fecha, método/forma de pago y referencia opcional; no conectar bancos, pasarelas ni APIs de pago.
- Permitir que los importes se capturen manualmente. El cálculo aritmético de saldo puede mostrarse automáticamente, pero no se debe afirmar que un pago fue recibido sin que el usuario lo registre explícitamente.
- Incorporar cláusulas editables o seleccionables sobre pago, extensión de horario, entrega y devolución, daños, flete, supervisión/seguridad y objetos personales.
- Presentar las condiciones con lenguaje claro, sin afirmar que una cláusula elimina responsabilidades legales ni sustituir asesoría jurídica.
- Mantener firma digital dibujada en pantalla y adjuntar opcionalmente fotografías de identificación si se decide conservar esta función.
- Las fotos de INE deben ser opcionales, quedar en almacenamiento local y tener advertencia clara sobre datos personales. Definir si se anexan al PDF contractual o se conservan fuera del PDF por privacidad.

### PDF
- Diseñar un contrato A4 con jerarquía visual inspirada en el PDF existente: encabezado de color azul claro, títulos de sección, bloques de datos, resumen económico, condiciones y espacios de firma.
- Mostrar nombre del negocio y logotipo, cliente, fecha/horario, domicilio, inflable, precio, anticipo, saldo, pagos registrados, accesorios, condiciones, observaciones y firmas según los datos disponibles.
- Incluir paginación y pie de página con el nombre del negocio y «Generado con Generador de contratos · by Ángel Tepetitla».
- Evitar páginas casi vacías: controlar saltos de página y distribución de contenido.
- Generar el archivo con el patrón `<inflable>-<cliente>-<DDMMYYYY>.pdf`, por ejemplo `cubo-angel-26122026.pdf`. Normalizar caracteres y espacios para un nombre de archivo válido.

### Marca y alcance
- Sustituir la marca fija «InflaTEpe» en la interfaz por una identidad genérica.
- Mostrar en el pie de página «by Ángel Tepetitla».
- Las donaciones y cualquier mensaje «si gustas donar» quedan expresamente fuera de este release.
- No añadir cuentas, backend, sincronización, cobros electrónicos, publicidad ni historial de rentas.

## Criterios iniciales de aceptación
1. El usuario puede configurar y editar el nombre del negocio y su logotipo; ambos persisten localmente.
2. El formulario permite capturar manualmente los datos contractuales y económicos.
3. El saldo se calcula de forma consistente y los pagos solo aparecen como registrados si el usuario los captura.
4. El PDF muestra el nombre y logotipo del negocio cuando estén configurados.
5. El PDF contiene los apartados contractuales y económicos y usa un diseño profesional legible.
6. El nombre de archivo sigue el patrón inflable-cliente-fecha con fecha DDMMYYYY.
7. La aplicación sigue funcionando localmente y no envía datos a servicios externos.
8. El pie de página incluye «by Ángel Tepetitla».
9. No hay funciones ni mensajes de donación en este release.
10. La aplicación conserva las funciones actuales de catálogo local de inflables, firma y generación PDF, salvo cambios acordados.

## Fuera de alcance
- Cobros en línea, terminales, transferencias integradas o conciliación bancaria.
- Validación jurídica automatizada o garantía de validez legal de las cláusulas.
- Sincronización entre dispositivos o cuentas de usuario.
- Donaciones en esta versión.
- Envío automático del contrato por WhatsApp o correo.

## Pendiente de brainstorming
Definir campos obligatorios, estructura de pagos manuales, textos de cláusulas, tratamiento de INE, nombre definitivo de la aplicación, política de logo, datos que aparecen en el PDF y reglas de paginación.