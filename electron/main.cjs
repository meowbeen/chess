const { app, BrowserWindow, shell, nativeImage } = require('electron')
const path = require('node:path')
const fs = require('node:fs')

const isDev = !app.isPackaged
const DEV_URL = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173'

/** @type {BrowserWindow | null} */
let mainWindow = null

function firstExisting(paths) {
  return paths.find((p) => fs.existsSync(p)) ?? null
}

/** PNG used for window chrome (Win/Linux) and macOS Dock preview in dev. */
function resolvePngIconPath() {
  if (isDev) {
    return firstExisting([
      path.join(__dirname, '..', 'build', 'icon.png'),
      path.join(__dirname, '..', 'public', 'assets', 'icon.png'),
    ])
  }
  return firstExisting([
    path.join(__dirname, '..', 'dist', 'assets', 'icon.png'),
    path.join(process.resourcesPath, 'icon.png'),
  ])
}

function createWindow() {
  const iconPath = resolvePngIconPath()
  /** @type {Electron.BrowserWindowConstructorOptions} */
  const options = {
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'Chess 3D',
    backgroundColor: '#8ec8f8',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  }

  // BrowserWindow `icon` matters on Windows/Linux.
  if (iconPath && process.platform !== 'darwin') {
    options.icon = iconPath
  }

  mainWindow = new BrowserWindow(options)

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev) {
    mainWindow.loadURL(DEV_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  // Packaged macOS apps get the Dock icon from the .app bundle (.icns).
  // In dev, nativeImage + .icns often fails silently → blank/default Electron
  // atom. Use the PNG so the custom chess icon always shows.
  if (isDev && process.platform === 'darwin' && app.dock) {
    const png = resolvePngIconPath()
    if (png) {
      const image = nativeImage.createFromPath(png)
      if (!image.isEmpty()) app.dock.setIcon(image)
    }
  }

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
