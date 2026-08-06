const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

// DETECCIÓN CORRECTA PARA ELECTRON: app.isPackaged es true cuando corre desde el .exe
const isDev = !app.isPackaged; 
const nextPort = 3000;
const appUrl = `http://localhost:${nextPort}`;

let mainWindow;
let nextProcess;

function startNextServer() {
  if (isDev) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    // Usamos archivos JS puros de Next en lugar de los accesos directos de .bin
    const nextCli = path.join(__dirname, '..', 'node_modules', 'next', 'dist', 'bin', 'next');

    nextProcess = spawn(process.execPath, [
      nextCli,
      'start',
      '-p',
      `${nextPort}`,
    ], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, NODE_ENV: 'production' }, // Forzamos modo producción aquí
      shell: true,
      stdio: 'ignore', // Evita memory leaks de logs en producción externa
    });

    nextProcess.on('error', reject);
    nextProcess.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        console.error(`Next server exited with code ${code}`);
      }
    });

    // Esperamos 4 segundos a que Next levante bien en la otra máquina antes de cargar la URL
    setTimeout(resolve, 4000);
  });
}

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

  mainWindow.loadURL(appUrl);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // SOLO abre las herramientas de desarrollo si estás programando localmente
  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (nextProcess) {
      nextProcess.kill();
    }
  });
}

// UNIFICAMOS LOS LISTENERS (Se eliminó la duplicación del final)
app.on('ready', async () => {
  try {
    if (!isDev) {
      await startNextServer();
    }
    createWindow();
  } catch (error) {
    console.error("Error iniciando la aplicación:", error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (nextProcess) nextProcess.kill();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
