const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  env: {
    // Retorna true si es desarrollo local, false si corre empaquetado desde el .exe
    isDev: !process.isPackaged
  }
});
