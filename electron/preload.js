const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  env: {
    // Retorna true si está en desarrollo local, false si corre desde el .exe
    isDev: process.defaultApp || /[\\/]electron-prebuilt[\\/]/.test(process.execPath) || /[\\/]electron[\\/]/.test(process.execPath)
  }
});
