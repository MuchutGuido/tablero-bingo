const { app, BrowserWindow, Menu, net, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

// `npm run electron:dev` pasa --dev para cargar el servidor de Next en vez del build.
const esDesarrollo = process.argv.includes('--dev');

// El build estático se sirve desde un esquema propio (app://bingo/) y no desde
// file://. Así las rutas absolutas como /favicon.ico resuelven dentro de `out/`,
// y localStorage queda en un origen fijo, compartido por el operador y el visor.
const ESQUEMA = 'app';
const HOST = 'bingo';
const URL_INICIO = esDesarrollo ? 'http://localhost:3000/' : `${ESQUEMA}://${HOST}/`;
const CARPETA_OUT = path.join(__dirname, '..', 'out');

const OPCIONES_WEB = {
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
};

protocol.registerSchemesAsPrivileged([
  { scheme: ESQUEMA, privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

let ventanaPrincipal = null;

function esUrlPropia(url) {
  return url.startsWith(URL_INICIO);
}

function servirArchivo(request) {
  const { host, pathname } = new URL(request.url);
  let relativa = decodeURIComponent(pathname);
  if (relativa.endsWith('/')) relativa += 'index.html';

  const archivo = path.join(CARPETA_OUT, relativa);
  const dentroDeOut = !path.relative(CARPETA_OUT, archivo).startsWith('..');

  if (host !== HOST || !dentroDeOut || !fs.existsSync(archivo)) {
    return new Response('No encontrado', { status: 404 });
  }
  return net.fetch(pathToFileURL(archivo).toString());
}

// Toda ventana de la app (operador y visor) solo puede navegar dentro de la app.
// El visor se abre con window.open: se permite como ventana nueva de Electron.
function protegerContenido(contents) {
  contents.setWindowOpenHandler(({ url }) => {
    if (esUrlPropia(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 1280,
          height: 720,
          minWidth: 640,
          minHeight: 360,
          autoHideMenuBar: true,
          webPreferences: OPCIONES_WEB,
        },
      };
    }
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  contents.on('will-navigate', (event, url) => {
    if (!esUrlPropia(url)) event.preventDefault();
  });
}

function crearVentanaPrincipal() {
  ventanaPrincipal = new BrowserWindow({
    width: 1200,
    height: 900,
    minWidth: 960,
    minHeight: 720,
    show: false,
    webPreferences: OPCIONES_WEB,
  });

  ventanaPrincipal.once('ready-to-show', () => ventanaPrincipal.show());

  // Al cerrar el operador se cierra la app entera, visor incluido.
  ventanaPrincipal.on('closed', () => {
    ventanaPrincipal = null;
    app.quit();
  });

  ventanaPrincipal.loadURL(URL_INICIO);
  if (esDesarrollo) ventanaPrincipal.webContents.openDevTools({ mode: 'detach' });
}

// Una sola instancia: si se abre de nuevo, se enfoca la ventana existente.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!ventanaPrincipal) return;
    if (ventanaPrincipal.isMinimized()) ventanaPrincipal.restore();
    ventanaPrincipal.focus();
  });

  app.on('web-contents-created', (_event, contents) => protegerContenido(contents));

  app.whenReady().then(() => {
    if (!esDesarrollo) {
      Menu.setApplicationMenu(null);
      protocol.handle(ESQUEMA, servirArchivo);
    }
    crearVentanaPrincipal();
  });

  app.on('window-all-closed', () => app.quit());
}
