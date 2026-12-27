# Guía para descargar, ejecutar y personalizar InflaTEpe Local

Esta guía está pensada para personas que quieren probar, adaptar o mejorar InflaTEpe Local, aunque no sean desarrolladoras profesionales. No necesitas pagar por herramientas: puedes descargar el código y trabajar con programas gratuitos.

## 1. ¿Qué es InflaTEpe Local?

InflaTEpe Local es una aplicación web progresiva (PWA) para organizar rentas de inflables desde un celular o una computadora.

Funciones actuales:
- Registrar el nombre y logotipo del negocio.
- Registrar inflables y fotografías.
- Preparar y descargar contratos en PDF.
- Registrar pagos manuales y calcular el saldo.
- Guardar contratos pendientes.
- Registrar entregas, evidencia fotográfica y firma de recepción.
- Consultar y actualizar el historial.
- Exportar un respaldo JSON y un resumen PDF.
- Restaurar los datos desde un respaldo JSON.
- Consultar una guía de uso y datos para donaciones voluntarias.

**Importante:** la aplicación no procesa pagos, no envía contratos por sí sola y no tiene cuentas de usuario. Los pagos se capturan manualmente.

## 2. Tecnología utilizada

- **React 18**: interfaz de usuario.
- **TypeScript**: lógica y tipos de datos.
- **Vite 6**: servidor de desarrollo y compilación.
- **Lucide React**: iconos.
- **jsPDF**: creación de documentos PDF.
- **IndexedDB**: almacenamiento local del navegador.
- **vite-plugin-singlefile**: genera una aplicación con recursos integrados para facilitar su distribución.

No hay una API ni una base de datos remota en la versión actual. Los datos del negocio se guardan en el navegador del dispositivo.

## 3. Qué necesitas instalar

Para modificar el código desde una computadora:

1. Una computadora con Windows, macOS o Linux.
2. **Node.js 20 o superior**, que incluye npm. Descarga desde https://nodejs.org/.
3. Un editor de código. Recomendación: Visual Studio Code, https://code.visualstudio.com/.
4. Opcional: Git, https://git-scm.com/, para trabajar con ramas y guardar cambios.

Si solo quieres probar la aplicación publicada, no necesitas instalar nada: abre el sitio desde el navegador.

## 4. Cómo descargar el proyecto

Repositorio oficial:

https://github.com/angelTepe/inflatepe-local

### Opción A: descargar ZIP (la más sencilla)

1. Abre el repositorio en GitHub.
2. Pulsa el botón verde **Code**.
3. Selecciona **Download ZIP**.
4. Cuando termine la descarga, descomprime el archivo en una carpeta fácil de encontrar, por ejemplo `Documentos/InflaTEpe-Local`.
5. Abre esa carpeta con Visual Studio Code.

### Opción B: usar Git

Abre una terminal y ejecuta:

```bash
git clone https://github.com/angelTepe/inflatepe-local.git
cd inflatepe-local
```

## 5. Cómo ejecutar la aplicación en tu computadora

Abre una terminal dentro de la carpeta del proyecto y ejecuta:

```bash
npm install
npm run dev
```

La terminal mostrará una dirección local, normalmente:

```text
http://localhost:5173/
```

Abre esa dirección en Chrome, Edge, Firefox o Brave.

Para detener el servidor local, vuelve a la terminal y presiona **Ctrl + C**.

### Probar la versión de producción

Después de instalar las dependencias:

```bash
npm run build
npm run preview
```

El comando `build` revisa TypeScript y genera los archivos listos para publicar dentro de la carpeta `dist`. `preview` permite probar esa compilación localmente.

## 6. Dónde modificar cada cosa

| Archivo o carpeta | Para qué sirve |
|---|---|
| `src/App.tsx` | Pantallas, navegación, formularios, contratos, historial, respaldos y lógica principal. |
| `src/styles.css` | Colores, tamaños, distribución, diseño móvil, tarjetas y modales. |
| `src/main.tsx` | Punto de entrada de React. |
| `index.html` | Título, metadatos y documento HTML inicial. |
| `public/` | Iconos, manifiesto y archivos públicos de la PWA. |
| `vite.config.ts` | Configuración de Vite y empaquetado de un solo archivo. |
| `package.json` | Dependencias y comandos disponibles. |
| `.github/workflows/deploy.yml` | Compilación y publicación automática en GitHub Pages. |

### Cambiar colores y apariencia

Empieza por las variables CSS que están al principio de `src/styles.css`:

```css
:root {
  --blue: #2878d0;
  --line: #e3eaf2;
  --muted: #718096;
}
```

Puedes cambiar los valores de color y revisar el resultado en el navegador. Para modificar la navegación móvil, busca la sección `Navegación móvil` al final de la hoja de estilos.

### Cambiar textos, campos o funciones

La mayoría de las pantallas están en `src/App.tsx`. Busca el texto visible que quieras cambiar y revisa el componente que lo contiene. Antes de borrar o renombrar campos, comprueba si también se usan al generar el PDF, guardar datos o restaurar respaldos.

### Añadir iconos

Los iconos provienen de `lucide-react`. Importa el icono al principio de `src/App.tsx` y úsalo como componente, por ejemplo:

```tsx
import { Heart } from 'lucide-react'

// Dentro del JSX:
<Heart size={18} />
```

## 7. Cómo guardar tus cambios sin perder el proyecto original

Recomendación para principiantes:

1. Conserva una copia de la carpeta original.
2. Haz cambios pequeños, de preferencia en un solo tema a la vez.
3. Guarda los archivos.
4. Comprueba el resultado con `npm run build`.
5. Ejecuta `npm run dev` y prueba la pantalla en computadora y celular.
6. Si algo falla, revisa el mensaje de la terminal y deshaz el último cambio.

Si utilizas Git, crea una rama para cada mejora:

```bash
git switch -c mejora/descripcion-corta
```

Después de revisar tus cambios:

```bash
git add .
git commit -m "mejora: describe el cambio"
```

No subas carpetas como `node_modules` ni archivos personales de clientes. Revisa siempre los cambios antes de publicarlos.

## 8. Cómo publicar tus modificaciones

El repositorio está configurado para publicar en **GitHub Pages**.

Flujo recomendado:

1. Crea una rama en GitHub o desde Git.
2. Sube tus cambios a esa rama.
3. Abre un Pull Request (solicitud de cambios) hacia `main`.
4. Espera a que GitHub Actions termine el paso **Build** correctamente.
5. Prueba la aplicación y revisa que no haya errores.
6. Cuando estés conforme, fusiona el Pull Request.
7. Al llegar el cambio a `main`, GitHub Actions compila y publica el sitio automáticamente.

No fusiones cambios si el build falla. La publicación utiliza el flujo definido en `.github/workflows/deploy.yml`.

## 9. Datos, respaldos y privacidad

- Los datos se almacenan en IndexedDB dentro del navegador.
- No existe sincronización automática entre dispositivos.
- Borrar los datos del navegador, perder el dispositivo o utilizar otro navegador puede hacer que los registros no estén disponibles.
- Exporta respaldos periódicamente desde la sección Historial.
- El archivo **JSON** es el respaldo que permite restaurar los datos.
- El PDF de resumen es únicamente informativo; no sirve para restaurar.
- Los respaldos pueden contener nombres, teléfonos, fotos, identificaciones, firmas y evidencias. Guárdalos en un lugar privado y no los publiques en GitHub.

Para pasar información a otro dispositivo, exporta el JSON desde el dispositivo original y utiliza **Restaurar respaldo** en el nuevo. La restauración reemplaza la información local actual, así que crea primero un respaldo de lo que ya tengas.

## 10. Recomendaciones antes de entregar una mejora

Prueba al menos estos casos:

- Abrir la aplicación en un teléfono Android y en una computadora.
- Navegar por las cinco secciones y comprobar que no haya elementos cortados.
- Registrar un inflable con y sin fotografía.
- Crear un contrato y descargar el PDF sin confirmar una entrega.
- Registrar pagos y comprobar el saldo.
- Guardar un contrato pendiente y volver a abrirlo.
- Confirmar una entrega y descargar su constancia.
- Exportar un JSON, restaurarlo y comprobar que los datos se recuperaron.
- Revisar que los archivos PDF se puedan abrir.
- Ejecutar `npm run build` y verificar que termine sin errores.

## 11. Limitaciones conocidas

- El almacenamiento es local al navegador y no es una base de datos en la nube.
- No hay inicio de sesión ni permisos por usuario.
- No hay sincronización multiusuario.
- Los pagos se registran manualmente; no se conecta con bancos ni plataformas de cobro.
- La disponibilidad de almacenamiento depende del navegador y del dispositivo.
- Una copia del sitio publicado no incluye los datos privados almacenados en el teléfono de otra persona.

## 12. Cómo contribuir o pedir ayuda

Si encuentras un error o tienes una idea:

1. Anota qué estabas haciendo.
2. Describe qué esperabas que ocurriera y qué ocurrió realmente.
3. Si hay un error de compilación, copia el mensaje completo de la terminal.
4. Si es un problema visual, adjunta una captura sin datos personales.
5. Abre un Issue en GitHub o prepara un Pull Request con la mejora.

Repositorio: https://github.com/angelTepe/inflatepe-local

La aplicación es un proyecto abierto a mejoras. Puedes adaptarla a tu negocio, pero conserva una copia de tus datos y verifica los documentos generados antes de utilizarlos con clientes.
