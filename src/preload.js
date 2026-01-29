const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('fs_API', {
    getFiles: (path) => ipcRenderer.invoke('get-files', path),
    lstat: (path) => ipcRenderer.invoke('lstat', path),
});

contextBridge.exposeInMainWorld('path_API', {
    resolve: (path) => ipcRenderer.invoke('resolve', path)
});

contextBridge.exposeInMainWorld('open_API', {
    open: (link, env) => ipcRenderer.invoke('webbrowser-open', link, env)
});