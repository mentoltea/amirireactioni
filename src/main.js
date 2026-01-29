// @ts-ignore
import { app, BrowserWindow, globalShortcut, ipcMain } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import open from 'node:open';

import * as fs from 'fs'

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // and load the index.html of the app.
  // @ts-ignore
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    // @ts-ignore
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    // @ts-ignore
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();
  
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// @ts-ignore
ipcMain.handle('get-files', (event, rootpath) => {
    try {
        const files = fs.readdirSync(rootpath)
        return {
            success: true,
            files: files,
        };
    } catch (err) {
      return {
          success: false,
          error: err,
      };
    }
});

// @ts-ignore
ipcMain.handle('lstat', (event, rootpath) => {
    let stat = fs.lstatSync(rootpath);
    
    // @ts-ignore
    stat.isD = stat.isDirectory()
    // @ts-ignore
    stat.isF = stat.isFile()
    // @ts-ignore
    stat.isS = stat.isSymbolicLink()

    return stat;
});

ipcMain.handle('resolve', (event, basepath) => {
    return path.resolve(basepath);
});

ipcMain.handle('webbrowser-open', (event, link, env) => {
    return open.open(link, env);
});