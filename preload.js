// preload.js

// preload with contextIsolation enabled
const { contextBridge, ipcRenderer, app } = require('electron')


contextBridge.exposeInMainWorld('kdAPI', {
	setFullscreen: () => {
		ipcRenderer.invoke('setFullScreen', true);
	},
	setWindowed: () => {
		ipcRenderer.invoke('setFullScreen', false);
	},
	close: () => {ipcRenderer.invoke('quit');},
	getMods: async () => await ipcRenderer.invoke('getMods'),
	getUserData: async () => await ipcRenderer.invoke('getUserData'),
	writeUserDataFile: async (relPath, data, folder) => await ipcRenderer.invoke('writeUserDataFile', relPath, data, folder),
	deleteUserDataFile: async (relPath) => await ipcRenderer.invoke('deleteUserDataFile', relPath),
	deleteUserDataFolder: async (relPath) => await ipcRenderer.invoke('deleteUserDataFolder', relPath),
	moveUserDataFile: async (fromPath, toPath) => await ipcRenderer.invoke('moveUserDataFile', fromPath, toPath),
	getModPermissions: async () => await ipcRenderer.invoke('getModPermissions'),
	setModPermission: async (key, value) => await ipcRenderer.invoke('setModPermission', key, value),
	modsLoading: async () => await ipcRenderer.invoke('modsLoading'),
	//getFile: async (filePath) => await ipcRenderer.invoke('getFile', filePath),
})