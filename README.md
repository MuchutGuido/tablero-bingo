# Bingo Web

Bingo Web es una aplicación de bingo interactiva construida con **Next.js 16** y **React 19**. Se publica como sitio estático (`output: "export"`) y también puede empaquetarse como aplicación de escritorio con **Electron**.

El proyecto contiene un tablero 10x10 con números del `00` al `99`. Cada número ingresado se marca al instante en el tablero y el panel lateral muestra los últimos siete números cantados.

## ✨ Características principales

- Tablero de bingo 10x10 con el último número destacado.
- Ingreso manual de números, validado (solo `00` a `99`, sin repetidos).
- Últimos siete números cantados y botón para eliminar el último.
- Confirmación antes de **Limpiar partida** o **Nueva partida**, y botón **Deshacer** en el aviso posterior (también al eliminar el último número).
- Tema claro/oscuro: respeta la preferencia del sistema y recuerda la elección, sin parpadeo al cargar.
- La partida se guarda en el navegador (`localStorage`): sobrevive a recargas y se sincroniza entre pestañas del mismo navegador.
- **Escritorio (Windows)**: ejecutable portable con Electron.

## 🚀 Tecnologías

- Next.js 16 (Turbopack, exportación estática)
- React 19 (`useSyncExternalStore` para el estado persistido)
- CSS global con variables para los temas
- Electron y Electron Builder (distribución de escritorio)

## 🧩 Estructura del proyecto

- `src/app/page.tsx` - Página principal: conecta la lógica del juego con la interfaz.
- `src/app/layout.tsx` - Layout raíz; incluye el script que aplica el tema antes del primer pintado.
- `src/components/Tablero.jsx` - Tablero 10x10.
- `src/components/ListaUltimos.jsx` - Ingreso de números y últimos cantados.
- `src/components/ConfirmDialog.jsx` - Diálogo de confirmación (`<dialog>` nativo).
- `src/lib/juego.mjs` - Lógica pura del juego (validación, agregar, eliminar, nueva partida).
- `src/lib/juegoStorage.mjs` - Store persistido en `localStorage`.
- `src/lib/tema.mjs` - Tema claro/oscuro.
- `src/app/globals.css` - Estilos globales y temas.
- `electron/main.js` - Proceso principal de Electron.

## 📦 Scripts disponibles

### Web
- `npm run dev` - Servidor de desarrollo en `http://localhost:3000`.
- `npm run build` - Genera el sitio estático en `out/`.
- `npm test` - Ejecuta los tests de `src/**/*.test.mjs` con `node:test`.
- `npm run lint` - Revisa el código con ESLint.

### Escritorio (Electron)
- `npm run electron:dev` - Next.js en desarrollo junto con la ventana de Electron.
- `npm run dist` - Genera un `.exe` portable en `dist_electron/`.

## 🧪 Uso local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Ejecuta el proyecto:
   ```bash
   npm run dev
   ```
3. Ingresa números del `00` al `99` y observa cómo se marcan en el tablero.

## 💡 Notas

- No hay backend ni base de datos: todo el estado vive en el navegador.
- Las partidas guardadas con versiones anteriores (formato con `historialLista`) se migran automáticamente al cargar.
