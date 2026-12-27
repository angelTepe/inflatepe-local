# InflaTEpe Local

Aplicación sencilla para registrar inflables y generar un comprobante PDF de entrega desde celular o computadora.

## Funciones de esta primera versión
- Registrar inflables con nombre y fotografía.
- Seleccionar el inflable entregado.
- Capturar manualmente nombre del cliente, fecha, domicilio, accesorios y observaciones.
- Tomar o adjuntar fotografías del INE por delante y reverso.
- Capturar la firma del cliente en pantalla.
- Generar y descargar un PDF con los datos y evidencias.
- Guardar inflables y borrador de entrega en IndexedDB del dispositivo.

## Requisitos
- Node.js 20 o superior
- npm

## Desarrollo
```bash
npm install
npm run dev
```

## Compilar
```bash
npm run build
npm run preview
```

## Privacidad y almacenamiento
Los datos se guardan localmente en el navegador mediante IndexedDB. No se envían a un servidor. Las fotografías del INE son información personal sensible: utiliza la aplicación únicamente en un dispositivo de confianza, protegido con bloqueo de pantalla, y evita compartir el perfil del navegador. Borrar los datos del navegador puede eliminar la información guardada.

Estado: MVP inicial; probar en Android y computadora antes de usarlo para documentos reales.
