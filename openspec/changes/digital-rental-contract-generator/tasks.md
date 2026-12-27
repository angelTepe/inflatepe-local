# Tareas

## Descubrimiento y diseño
- [ ] Confirmar nombre visible de la aplicación.
- [ ] Definir campos obligatorios y opcionales del cliente y servicio.
- [ ] Definir modelo de precios, anticipo, pagos manuales y saldo para evitar doble conteo.
- [ ] Acordar cláusulas de uso, daños, devolución, horario adicional, flete y seguridad.
- [ ] Decidir tratamiento de INE y documentos de identidad.
- [ ] Definir firma del cliente y del arrendador.
- [ ] Aprobar diseño visual del formulario y del PDF.
- [ ] Definir compresión, formato y límites del logotipo.
- [ ] Acordar formato y sanitización del nombre de archivo.

## Implementación
- [ ] Añadir persistencia local de perfil de negocio (nombre y logotipo).
- [ ] Rediseñar pantalla principal y navegación para el generador de contratos.
- [ ] Ampliar formulario de contrato con datos personales, servicio, economía y condiciones.
- [ ] Implementar captura manual de uno o varios pagos sin integración bancaria.
- [ ] Implementar cálculo y presentación de saldo.
- [ ] Diseñar PDF A4 con marca del negocio, resumen económico, cláusulas y firmas.
- [ ] Incorporar paginación robusta para contenido largo.
- [ ] Generar PDF con nombre `inflable-cliente-DDMMYYYY.pdf`.
- [ ] Actualizar pie de página con «by Ángel Tepetitla».
- [ ] Excluir donaciones de esta versión.

## Validación
- [ ] Probar contrato con campos opcionales vacíos.
- [ ] Probar anticipo, pago parcial, pago completo y saldo pendiente.
- [ ] Probar nombre y logotipo con diferentes proporciones.
- [ ] Probar nombres de cliente e inflable con acentos y caracteres especiales.
- [ ] Probar PDF de varias páginas y revisar saltos de página.
- [ ] Verificar que los datos permanezcan locales y no se transmitan.
- [ ] Ejecutar build y pruebas antes de abrir PR.