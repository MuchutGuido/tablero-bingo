# Bingo Web

Bingo Web es una aplicación de bingo interactiva construida con **Next.js 16** y **React 19**.

El proyecto contiene un tablero 10x10 con números del `00` al `99`. Cada número ingresado se marca al instante en el tablero y el historial muestra los últimos números cantados.

## ✨ Características principales

- Tablero de bingo 10x10 con estado visual de números marcados
- Ingreso de números manual
- Historial de números recientes y lista completa de números cantados
- Tema claro/oscuro con persistencia en el navegador
- Diseño moderno y módulo único del juego
- Persistencia de números a través de la API local `/api/numero`

## 🚀 Tecnologías

- Next.js 16
- React 19
- CSS global moderno
- SQLite con `better-sqlite3` para persistencia local

## 🧩 Estructura del proyecto

- `src/app/page.tsx` - Página principal del juego de bingo
- `src/components/Tablero.jsx` - Componente del tablero 10x10
- `src/components/ListaUltimos.jsx` - Panel de ingreso e historial de números
- `src/app/api/numero/route.js` - API para guardar números de bingo
- `src/app/globals.css` - Estilos globales y temas
- `src/lib/db.js` - Configuración de la base de datos SQLite

## 📦 Scripts disponibles

```bash
npm install
npm run dev
npm run build
npm start
```

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la app para producción
- `npm start` - Inicia la app en modo producción

## 🧪 Uso local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Ejecuta el proyecto:
   ```bash
   npm run dev
   ```
3. Abre el navegador en:
   ```
   http://localhost:3000
   ```
4. Ingresa números del `00` al `99` y observa cómo se marcan en el tablero.

## 💡 Notas

- El proyecto se ha simplificado para mantener solo la experiencia de juego.
- La API de `numero` guarda el número en SQLite y permite recuperar el historial si se expande en el futuro.
- Si deseas eliminar la dependencia de SQLite, se puede migrar a un almacenamiento en memoria con facilidad.

## 📌 Objetivo

Este proyecto está pensado para ser una base limpia y funcional de bingo en la web, con un tablero interactivo y un estilo pulido que puede escalarse a más funcionalidades si se desea.
