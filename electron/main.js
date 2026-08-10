const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// DETECCIÓN CORRECTA PARA ELECTRON: app.isPackaged es true cuando corre desde el .exe
const isDev = !app.isPackaged; 
const appUrl = `http://localhost:3000`;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    minWidth: 960,
    minHeight: 720,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Oculta la barra clásica de Windows (File, Edit, etc.) en producción
  if (!isDev) {
    Menu.setApplicationMenu(null);
  }

  // CONFIGURACIÓN DE RUTAS: Desarrollo vs Producción Estática
  if (isDev) {
    mainWindow.loadURL(appUrl);
    // SOLO abre las herramientas de desarrollo si estás programando localmente
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    // En producción, cargamos directamente el archivo estático index.html de la carpeta 'out'
    // Como main.js está en /electron, subimos un nivel con '..' para entrar a /out
    mainWindow.loadFile(path.join(__dirname, '..', 'out', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', () => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
