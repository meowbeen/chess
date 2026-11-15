// Kept minimal on purpose — the renderer does not need Node APIs.
// Context isolation stays on; expand this file only if the UI needs
// a small bridge (window controls, native dialogs, etc.).
const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('chessDesktop', {
  isDesktop: true,
  platform: process.platform,
})
