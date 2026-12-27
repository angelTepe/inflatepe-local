# Diseño: generador digital de contratos

## Dirección visual
Tomar como referencia el PDF de InflaTEpe compartido:
- Paleta azul clara y azul medio.
- Encabezados de sección con contraste.
- Tarjetas o bloques para datos del servicio y resumen económico.
- Tipografía limpia, márgenes consistentes y pie de página discreto.
- Evitar replicar literalmente el diseño de terceros; adaptar la jerarquía al estilo genérico de la herramienta.

El contrato de referencia compartido aporta una estructura útil: datos de quien contrata, teléfono, identificación, dirección del evento, horario, fecha, precio, anticipo, total, pago restante, extensión de horario, entrega/devolución, daños, flete y condiciones de seguridad.

## Flujo propuesto
1. Pantalla principal: configuración del negocio (nombre y logotipo) y acceso a «Mis inflables».
2. Selección/registro del inflable.
3. Formulario de contrato dividido en secciones.
4. Revisión de resumen antes de generar el PDF.
5. Descarga del contrato con nombre normalizado.

## Modelo de datos candidato

### BusinessProfile
- businessName: string
- logoDataUrl: string | vacío

### RentalContractDraft
- inflatableId
- clientName
- clientPhone
- clientIdentification
- eventDate
- startTime
- endTime o duración
- eventAddress
- totalPrice
- depositAmount
- payments[]: amount, date, method, reference opcional
- additionalHourRate
- freightCharge
- accessories
- specialTerms
- notes
- ineFront/ineBack (si se decide mantener)
- signature

Los importes deben representarse como valores numéricos en centavos o con una estrategia que evite errores de punto flotante. Definir si el saldo es total menos anticipo o total menos la suma de pagos registrados. Evitar duplicar el anticipo como pago y como dato separado.

## Preguntas para brainstorming

### Identidad del negocio
- ¿El nombre comercial será obligatorio para generar o se permitirá un PDF sin nombre?
- ¿El logo se mostrará solo en el encabezado o también en el pie?
- ¿Qué hacer si el logo es demasiado ancho, vertical o pesado? Proponer compresión y ajuste proporcional.
- ¿La pantalla principal será «Datos de mi negocio» o «Configuración del negocio»?

### Datos del contrato
- ¿El teléfono y número de identificación del cliente serán opcionales?
- ¿Se necesita distinguir hora de inicio y hora de término, o basta con horario de contratación?
- ¿El contrato debe incluir persona que entrega/recibe el inflable?
- ¿Se necesita indicar dirección de entrega y dirección del evento por separado?
- ¿Qué campos deben ser obligatorios para generar el PDF?

### Pagos manuales
- ¿Se capturará únicamente anticipo y saldo, o se permitirán varios abonos?
- ¿Qué métodos se mostrarán (efectivo, transferencia, otro) o será texto libre?
- ¿Se registra importe recibido y cambio, como en el expediente existente?
- ¿El saldo debe descontar anticipo y todos los pagos registrados?
- ¿Se necesita un apartado para pagos pendientes sin marcarlos como recibidos?

### Condiciones
- ¿Las cláusulas serán una lista de casillas con texto fijo editable, o texto completamente editable?
- ¿Se incluirán reglas sobre uso bajo lluvia/viento, supervisión de menores, capacidad, electricidad, anclaje y no mover el inflable?
- ¿Cómo expresar daños, devolución, extensión y flete de manera clara y sin exenciones absolutas?
- ¿El usuario podrá editar las condiciones para adaptarlas a su negocio?

### Firma e identificación
- ¿La firma del cliente será obligatoria o opcional?
- ¿Se necesita firma del arrendador además de la del cliente?
- ¿La INE se anexa al PDF, se guarda separada o se elimina de este flujo? Son datos personales de alto riesgo; se debe explicar el resguardo local y la exposición del PDF si se comparte.
- ¿Debe existir una casilla de aceptación de condiciones antes de la firma?

### Nombre de aplicación y salida
- Confirmar nombre visible: «Generador de contratos» u otro.
- Confirmar pie: «by Ángel Tepetitla».
- Confirmar convención de archivo: `inflable-cliente-DDMMYYYY.pdf`.
- Definir qué hacer con nombres duplicados o si se genera más de un contrato el mismo día.

## Restricciones
- Todo se procesa en el dispositivo.
- No añadir backend, cuentas, sincronización ni integraciones de pago.
- No incorporar donaciones en esta versión.
- Mantener el proyecto independiente de InflaTEpe Cloud.