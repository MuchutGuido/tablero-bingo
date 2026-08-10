# Bingo Web

Bingo Web es una aplicación de bingo interactiva construida con **Next.js 16** y **React 19**, adaptada para funcionar tanto en entorno web como en una aplicación de escritorio nativa mediante **Electron**.

El proyecto contiene un tablero 10x10 con números del `00` al `99`. Cada número ingresado se marca al instante en el tablero y el historial muestra los últimos números cantados.

## ✨ Características principales

- Tablero de bingo 10x10 con estado visual de números marcados.
- Ingreso de números manual.
- Historial de números recientes y lista completa de números cantados.
- Tema claro/oscuro con persistencia en el navegador.
- Diseño moderno y módulo único del juego.
- Persistencia de números a través de la API local `/api/numero`.
- **Soporte nativo para Escritorio (Windows)** con empaquetado portable.

## 🚀 Tecnologías

- Next.js 16 (con Turbopack)
- React 19
- CSS global moderno
- Persistencia local en navegador con `localStorage`
- Electron 26 & Electron Builder (para distribución de escritorio)

## 🧩 Estructura del proyecto

- `src/app/page.tsx` - Página principal del juego de bingo.
- `src/components/Tablero.jsx` - Componente del tablero 10x10.
- `src/components/ListaUltimos.jsx` - Panel de ingreso e historial de números.
- `src/app/api/numero/route.js` - API para guardar números de bingo.
- `src/app/globals.css` - Estilos globales y temas.
- `src/lib/juegoStorage.mjs` - Persistencia local del estado del juego.
- `electron/main.js` - Archivo principal de configuración del ciclo de vida de Electron.

## 📦 Scripts disponibles

### Entorno Web (Next.js)
- `npm run dev` - Inicia el servidor de desarrollo web en `http://localhost:3000`.
- `npm run build` - Construye la app web optimizada para producción.
- `npm start` - Inicia la app web compilada en modo producción.

### Entorno de Escritorio (Electron)
- `npm run electron:dev` - Lanza Next.js en desarrollo junto con la ventana nativa de Electron conectada en tiempo real.
- `npm run electron:prod` - Compila la app web y levanta el entorno de producción local simulando el comportamiento del instalable.
- `npm run dist` - **Empaqueta la aplicación completa.** Ejecuta una recompilación cruzada de binarios nativos para resolver incompatibilidades de Node/Electron y genera un ejecutable `.exe` independiente de tipo **Portable** en la carpeta `dist_electron/`.

## 🧪 Uso local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Ejecuta el proyecto para desarrollo en Escritorio:
   ```bash
   npm run electron:dev
   ```
3. Ingresa números del `00` al `99` y observa cómo se marcan en la ventana de Electron.

## 💡 Notas

- El proyecto se ha simplificado para mantener solo la experiencia de juego.
- El estado de la partida se persiste en el navegador mediante `localStorage`, sin depender de módulos nativos ni bases de datos externas.

## 📌 Objetivo

Este proyecto está pensado para ser una base limpia, multiplataforma y funcional de bingo, con un tablero interactivo y un estilo pulido que puede escalarse a más funcionalidades si se desea.
