# Bingo Web

Bingo Web es una aplicación para que instituciones (clubes, escuelas, asociaciones) lleven el tablero de sus bingos. Está construida con **Next.js 16** y **React 19**, se publica como sitio estático (`output: "export"`) y también puede empaquetarse como aplicación de escritorio con **Electron**.

Cada **bingo** (el evento, por ejemplo "Bingo Aniversario Club Atlético") tiene un nombre y se juega en varias **partidas**, numeradas desde la #1. Una persona carga los números en la notebook y el **visor** los muestra en grande en el proyector.

## ✨ Características principales

### Bingo y partidas
- Pantalla de inicio para crear el bingo: nombre (obligatorio) y fecha (opcional). Arranca en la partida #1.
- **Nueva partida** guarda la partida actual en el historial del bingo y pasa a la siguiente.
- **Partidas jugadas**: se puede ver cada una (tablero y orden de salida) para verificar reclamos.
- **Terminar bingo** muestra un resumen con todas las partidas; desde ahí se empieza uno nuevo.
- Nombre y fecha editables durante el bingo.

### Carga de números
- Tablero 10x10 (`00` a `99`) con el último número destacado y los últimos siete cantados.
- Ingreso validado: solo `00` a `99`, sin repetidos en la misma partida.
- Confirmación antes de las acciones que borran o cierran algo, y botón **Deshacer** en el aviso posterior.

### Visor para el proyector
- Botón **Abrir visor**: abre una segunda ventana (`index.html#visor`) para arrastrar al proyector.
- Muestra el nombre del bingo, la partida, el último número en grande, los anteriores y el tablero.
- Se actualiza solo cuando el operador carga números, cambia de partida o de tema (sincronización por `localStorage`, sin servidor).
- Botón de pantalla completa, que en ese modo solo aparece al pasar el mouse.

### General
- Tema claro/oscuro: respeta la preferencia del sistema, recuerda la elección y no parpadea al cargar.
- Todo se guarda en el navegador (`localStorage`): sobrevive a recargas y cierres.
- **Escritorio (Windows)**: instalador con Electron. El visor se abre como segunda ventana, lista para arrastrar al proyector.

## 🚀 Tecnologías

- Next.js 16 (Turbopack, exportación estática)
- React 19 (`useSyncExternalStore` para el estado persistido, el tema y la vista)
- CSS global con variables para los temas
- Electron y Electron Builder (distribución de escritorio)

## 🧩 Estructura del proyecto

- `src/app/page.tsx` - Página única: elige la vista (operador o visor) y la pantalla (inicio, juego o resumen).
- `src/app/layout.tsx` - Layout raíz; incluye el script que aplica el tema antes del primer pintado.
- `src/components/Operador.jsx` - Pantalla de quien carga los números.
- `src/components/Visor.jsx` - Pantalla para el proyector (solo lectura).
- `src/components/InicioBingo.jsx`, `ResumenBingo.jsx`, `BingoForm.jsx` - Crear, editar y cerrar un bingo.
- `src/components/Tablero.jsx`, `ListaUltimos.jsx` - Tablero 10x10, ingreso y últimos números.
- `src/components/PartidasJugadas.jsx`, `PartidaDetalle.jsx` - Historial de partidas del bingo.
- `src/components/Modal.jsx`, `ConfirmDialog.jsx`, `MenuAcciones.jsx`, `Avisos.jsx` - Piezas de interfaz reutilizables.
- `src/lib/juego.mjs` - Lógica pura del juego (bingo, partidas, validaciones, migración de datos viejos).
- `src/lib/juegoStorage.mjs` - Store persistido en `localStorage`, sincronizado entre ventanas.
- `src/lib/tema.mjs` - Tema claro/oscuro.
- `src/lib/canalVisor.mjs` - Canal (`BroadcastChannel`) entre operador y visor: saber si el visor está abierto y cerrarlo.
- `src/lib/escritorio.mjs` - Enlace de descarga de la app de escritorio.
- `src/lib/hooks.js` - Hooks de React para el estado, el tema, la vista y la pantalla completa.
- `src/app/globals.css` - Estilos globales y temas.
- `electron/main.js` - Proceso principal de Electron: sirve el build desde `app://bingo/`, abre el visor como ventana y bloquea la navegación fuera de la app.

## 📦 Scripts disponibles

### Web
- `npm run dev` - Servidor de desarrollo en `http://localhost:3000`.
- `npm run build` - Genera el sitio estático en `out/`.
- `npm test` - Ejecuta los tests de `src/**/*.test.mjs` con `node:test`.
- `npm run lint` - Revisa el código con ESLint.

### Escritorio (Electron)
- `npm run electron:dev` - Next.js en desarrollo junto con la ventana de Electron.
- `npm run electron:preview` - Genera el build y lo abre en Electron, igual que la app instalada.
- `npm run dist` - Genera el instalador `dist_electron/Bingo-Setup.exe`.

### Publicar una versión del instalador
La web ofrece la descarga (pantalla de inicio y menú "⋯") con un enlace al **último release de GitHub**, así que cada release tiene que incluir el instalador:

1. Subir `version` en `package.json` y mergear a `master`.
2. Crear el tag (`git tag -a vX.Y.Z -m "..."` y `git push origin vX.Y.Z`).
3. Generar el instalador desde `master` con `npm run dist`.
4. En GitHub, **Releases → Draft a new release**, elegir el tag y adjuntar `dist_electron/Bingo-Setup.exe` **sin cambiarle el nombre**.

El instalador no está firmado: Windows SmartScreen muestra un aviso la primera vez ("Más información" → "Ejecutar de todas formas"). Los datos de la app quedan en `%APPDATA%\Bingo` y se conservan al actualizar o desinstalar.

## 🧪 Uso local

1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Ejecuta el proyecto:
   ```bash
   npm run dev
   ```
3. Crea un bingo, ingresa números del `00` al `99` y abre el visor para ver la pantalla del proyector.

## 💡 Notas

- No hay backend ni base de datos: todo el estado vive en el navegador. El operador y el visor tienen que estar abiertos **en el mismo navegador y la misma computadora** para sincronizarse.
- El visor es la misma página con `#visor` en la URL (y no una ruta `/visor`) porque el `assetPrefix` relativo del build rompe las rutas anidadas.
- En Windows, `next.config.ts` fija `turbopack.root` con la unidad en mayúscula: si `next dev` arranca desde `d:\` (terminal de VS Code, Git Bash), Turbopack entra en un bucle que deja la CPU al máximo.
- Las partidas guardadas con versiones anteriores (sin nombre de bingo) se migran solas: la partida en curso pasa a un bingo llamado "Bingo".
