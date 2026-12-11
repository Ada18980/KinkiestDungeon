// Modules to control application life and create native browser window
const { app, BrowserWindow, ipcMain, session, protocol, net, dialog, clipboard, shell } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const { fileURLToPath } = require('node:url')

const createWindow = () => {
	// Create the browser window.
	const mainWindow = new BrowserWindow({
		width: 2000,
		height: 1000,
		autoHideMenuBar: true,
		webPreferences: {
			preload: path.join(app.getAppPath(), 'preload.js'),
			nodeIntegration: false,
			contextIsolation: true
		}
	})


	mainWindow.webContents.setWindowOpenHandler(({url}) => {
		try {
			let protocol = new URL(url).protocol;
			if (protocol == 'https:' || protocol == 'http:') shell.openExternal(url);
		} catch (err) {
			console.error(err);
		}
		return {action: 'deny'};
	});

	// and load the index.html of the app.
	mainWindow.loadFile('index.html')

	// Open the DevTools.
	//mainWindow.webContents.openDevTools()

	ipcMain.handle('setFullScreen', (event, isFullScreen) => {
	  const currentWindow = BrowserWindow.getFocusedWindow();
	  currentWindow.setFullScreen(isFullScreen);
	});

	ipcMain.handle('quit', (event) => {
	  const currentWindow = BrowserWindow.getFocusedWindow();
	  currentWindow.close();
	});
	
	ipcMain.handle('getMods', async (event) => {
		let fileList = [];
		let ppath = path.join(app.getAppPath(), '../../Mods/');
		if (os?.platform() == 'darwin') {
			ppath = path.join(app.getAppPath(), '../../../../KDMods/');
		}
		fs.readdirSync(ppath).forEach(file => {
			let filePath = ppath + file;
			if (filePath.includes('.zip'))
				fileList.push({
					base: file,
					file: fs.readFileSync(filePath)
				});
		});
		return fileList;
	})
	
	

	ipcMain.handle('getUserData', async (event) => {
		requireFileAccess();
		let root = getUserDataRoot();
		let fileList = [];
		let recursiveWalk = (dir, rel) => {
			for (let entry of fs.readdirSync(dir, {withFileTypes: true})) {
				let full = path.join(dir, entry.name);
				let relPath = rel ? rel + '/' + entry.name : entry.name;
				if (entry.isDirectory()) {
					fileList.push({
						base: relPath,
						name: entry.name,
						directory: rel,
						isDirectory: true
					});
					recursiveWalk(full, relPath);
				} else if (entry.isFile()) {
					fileList.push({
						base: relPath,
						name: entry.name,
						directory: rel,
						file: fs.readFileSync(full)
					});
				}
			}
		};
		recursiveWalk(root, '');
		return fileList;
	});

	ipcMain.handle('writeUserDataFile', async (event, relPath, data, folder) => {
		try {
			requireFileAccess();
			let target = resolveUserDataPath(relPath);
			if (folder) {
				if (fs.existsSync(target)) {
					let stat = fs.lstatSync(target);
					if (stat.isSymbolicLink() || !stat.isDirectory())
						throw new Error('Not a folder');
				}
				fs.mkdirSync(target, {recursive: true});
				return {
					ok: true
				};
			} else {
				if (fs.existsSync(target)) {
					let stat = fs.lstatSync(target);
					if (stat.isSymbolicLink() || !stat.isFile())
						throw new Error('Not a regular file');
					if (stat.nlink > 1)
						throw new Error('File is hard-linked');
				}
				fs.mkdirSync(path.dirname(target), {recursive: true});
				if (data instanceof ArrayBuffer)
					data = Buffer.from(data);
				fs.writeFileSync(target, data);
				return {
					ok: true
				};
			}
		} catch (err) {
			return {
				ok: false,
				error: String(err?.message || err)
			};
		}
	});

	ipcMain.handle('deleteUserDataFile', async (event, relPath) => {
		try {
			requireFileAccess();
			let target = resolveUserDataPath(relPath);
			let stat = fs.lstatSync(target);
			if (stat.isSymbolicLink()) removeLinkOnly(target);
			else if (stat.isDirectory()) fs.rmdirSync(target);
			else fs.unlinkSync(target);
			return {
				ok: true
			};
		} catch (err) {
			return {
				ok: false,
				error: String(err?.message || err)
			};
		}
	});
		
	ipcMain.handle('deleteUserDataFolder', async (event, relPath) => {
		try {
			requireFileAccess();
			let target = resolveUserDataPath(relPath);
			let stat = fs.lstatSync(target);
			if (stat.isSymbolicLink()) removeLinkOnly(target);
			else if (stat.isDirectory()) removeTreeNoFollow(target);
			else throw new Error('Not a directory');
			return {
				ok: true
			};
		} catch (err) {
			return {
				ok: false,
				error: String(err?.message || err)
			};
		}
	});
		

	ipcMain.handle('moveUserDataFile', async (event, fromPath, toPath) => {
		try {
			requireFileAccess();
			let from = resolveUserDataPath(fromPath);
			let to = resolveUserDataPath(toPath);
			let stat = fs.lstatSync(from);
			if (stat.isSymbolicLink() || !(stat.isFile() || stat.isDirectory()))
				throw new Error('Not a file or folder');
			if (stat.isDirectory() && isInside(from, to))
				throw new Error('Cant move a folder into itself');
			if (pathExistsNoFollow(to))
				throw new Error('Already exists');
			fs.mkdirSync(path.dirname(to), {recursive: true});
			fs.renameSync(from, to);
			return {
				ok: true
			};
		} catch (err) {
			return {
				ok: false,
				error: String(err?.message || err)
			};
		}
	});
	

}


function getUserDataRoot() {
	let root = path.join(app.getAppPath(), '../../UserData/');
	if (os?.platform() == 'darwin') {
		root = path.join(app.getAppPath(), '../../../../UserData/');
	}
	fs.mkdirSync(root, {recursive: true});
	return fs.realpathSync(root);
}

// sandbox protection funcs
function isInside(root, target) {
	let rel = path.relative(root, target);
	return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}
function resolveUserDataPath(relPath) {
	if (typeof relPath != 'string' || !relPath || relPath.includes('\0')) throw new Error('Invalid path');
	for (let seg of relPath.split(/[\\/]/)) {
		if (!seg || seg == '.' || seg == '..') continue;
		// ':' would create NTFS alternate data streams; rest are invalid on Windows
		if (/[:<>"|?*\x00-\x1f]/.test(seg)) throw new Error('Invalid characters in path');
		// Windows potential issue
		if (/[. ]$/.test(seg)) throw new Error('Invalid name');
		// Avoid mentioning devices
		if (/^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³]|conin\$|conout\$)$/i.test(seg.split('.')[0].trimEnd()))
			throw new Error('Reserved name');
	}
	let root = getUserDataRoot();
	let target = path.resolve(root, relPath);
	if (target === root || !isInside(root, target)) throw new Error('Path outside UserData folder');

	let existing = path.dirname(target);
	while (!fs.existsSync(existing)) existing = path.dirname(existing);
	if (!isInside(root, fs.realpathSync(existing))) throw new Error('Path outside UserData folder');
	let appData = app.getPath('userData');
	if (isInside(appData, target) || isInside(target, appData)) throw new Error('Path overlaps app data folder');
	return target;
}

function pathExistsNoFollow(p) {
	try {
		fs.lstatSync(p);
		return true;
	} catch (err) {
		if (err.code == 'ENOENT')
			return false;
		throw err;
	}
}


function removeLinkOnly(p) {
	try {
		fs.unlinkSync(p);
	} catch (err) {
		// Windows directory symlinks and junctions are removed with rmdir; this only removes the link
		if (err.code == 'EPERM' || err.code == 'EISDIR') fs.rmdirSync(p);
		else throw err;
	}
}

/** no following any symlink or junction inside it */
function removeTreeNoFollow(dir) {
	for (let entry of fs.readdirSync(dir, {withFileTypes: true})) {
		let full = path.join(dir, entry.name);
		if (entry.isSymbolicLink()) removeLinkOnly(full);
		else if (entry.isDirectory()) removeTreeNoFollow(full);
		else fs.unlinkSync(full);
	}
	fs.rmdirSync(dir);
}









// Mod permission settings. Kept here rather than in the game's localStorage, which mods can edit
const MOD_PERMISSION_DEFAULTS = {
	ModMicrophone: false,
	ModWebcam: false,
	ModNotifications: false,
	ModDevices: false,
	ModClearClipboard: true,
	ModFileAccess: false,
};
const MOD_PERMISSION_PROMPTS = {
	ModMicrophone: 'Allow mods to access your microphone?',
	ModWebcam: 'Allow mods to access your webcam?',
	ModNotifications: 'Allow mods to send desktop notifications?',
	ModDevices: 'Allow mods to make USB, serial and HID device requests?',
	ModClearClipboard: 'Stop clearing the clipboard when mods load? Make sure you dont have any passwords in your clipboard.',
	ModFileAccess: 'Allow mods to use the File Access API? Mods can do whatever they want within the UserData folder in the game directory.',
};
let modPermissions = {...MOD_PERMISSION_DEFAULTS};
let modPermissionPromptTimes = [];

function requireFileAccess() {
	if (!modPermissions.ModFileAccess) throw new Error('File Access API is disabled in settings');
}

function modPermissionsFile() {
	return path.join(app.getPath('userData'), 'modPermissions.json');
}
function loadModPermissions() {
	try {
		let saved = JSON.parse(fs.readFileSync(modPermissionsFile(), 'utf8'));
		for (let key of Object.keys(MOD_PERMISSION_DEFAULTS)) {
			if (typeof saved[key] == 'boolean') modPermissions[key] = saved[key];
		}
	} catch (err) {
		// Nothing save
	}
}
function saveModPermissions() {
	try {
		fs.mkdirSync(path.dirname(modPermissionsFile()), {recursive: true});
		fs.writeFileSync(modPermissionsFile(), JSON.stringify(modPermissions));
	} catch (err) {
		console.error(err);
	}
}

function permissionAllowed(permission, details) {
	switch (permission) {
		// Used by the game itself
		case 'fullscreen':
		case 'clipboard-read':
		case 'clipboard-sanitized-write':
			return true;
		case 'media': {
			let types = details?.mediaTypes || (details?.mediaType ? [details.mediaType] : []);
			if (!types.length) return false;
			return types.every((t) => (t == 'audio' && modPermissions.ModMicrophone) || (t == 'video' && modPermissions.ModWebcam));
		}
		case 'notifications':
			return modPermissions.ModNotifications;
		case 'hid':
		case 'serial':
		case 'usb':
			return modPermissions.ModDevices;
		default:
			// Includes geolocation, which is always denied
			return false;
	}
}

function setupPermissions() {
	let ses = session.defaultSession;
	ses.setPermissionRequestHandler((webContents, permission, callback, details) => callback(permissionAllowed(permission, details)));
	ses.setPermissionCheckHandler((webContents, permission, requestingOrigin, details) => permissionAllowed(permission, details));
	ses.setDevicePermissionHandler((details) => modPermissions.ModDevices && ['hid', 'serial', 'usb'].includes(details.deviceType));
	// No device chooser exists, so an allowed request gets the first device and a denied one is cancelled
	ses.on('select-hid-device', (event, details, callback) => {
		event.preventDefault();
		callback(modPermissions.ModDevices ? details.deviceList?.[0]?.deviceId : undefined);
	});
	ses.on('select-usb-device', (event, details, callback) => {
		event.preventDefault();
		callback(modPermissions.ModDevices ? details.deviceList?.[0]?.deviceId : undefined);
	});
	ses.on('select-serial-port', (event, portList, webContents, callback) => {
		event.preventDefault();
		callback(modPermissions.ModDevices && portList?.[0] ? portList[0].portId : '');
	});

	ipcMain.handle('getModPermissions', () => ({...modPermissions}));
	ipcMain.handle('setModPermission', (event, key, value) => {
		if (!(key in MOD_PERMISSION_DEFAULTS) || typeof value != 'boolean' || modPermissions[key] == value)
			return {...modPermissions};
		
		if (key == 'ModClearClipboard' ? !value : value) {
			// Stops a mod from spamming dialogs until the player clicks the wrong button
			modPermissionPromptTimes = modPermissionPromptTimes.filter((t) => Date.now() - t < 20000);
			if (modPermissionPromptTimes.length >= 5) return {...modPermissions};
			let choice = dialog.showMessageBoxSync(BrowserWindow.fromWebContents(event.sender), {
				type: 'warning',
				title: 'Kinky Dungeon',
				message: MOD_PERMISSION_PROMPTS[key],
				detail: 'Only allow this if you trust every mod you have installed. '
					+ 'If you did not just click this option in the game\'s settings, choose Cancel.',
				buttons: ['Cancel', 'Allow'],
				defaultId: 0,
				cancelId: 0,
				noLink: true,
			});
			modPermissionPromptTimes.push(Date.now());
			if (choice != 1) return {...modPermissions};
		}
		modPermissions[key] = value;
		saveModPermissions();
		return {...modPermissions};
	});
	ipcMain.handle('modsLoading', () => {
		if (modPermissions.ModClearClipboard) clipboard.clear();
	});
}

/** Restricts file:// to the game's own folder
 * BIG data leak
*/
function restrictFileProtocol() {
	let appRoot = fs.realpathSync(app.getAppPath());
	let fileAllowed = (filePath) => {
		try {
			return isInside(appRoot, fs.realpathSync(filePath));
		} catch (err) {
			return false;
		}
	};
	if (protocol.handle) {
		protocol.handle('file', (request) => {
			let filePath;
			try {
				filePath = fileURLToPath(request.url);
			} catch (err) {
				return new Response('Bad request', {status: 400});
			}
			if (!fileAllowed(filePath)) return new Response('Forbidden', {status: 403});
			return net.fetch(request, {bypassCustomProtocolHandlers: true});
		});
	} else {
		// Electron versions before 25
		protocol.interceptFileProtocol('file', (request, callback) => {
			let filePath;
			try {
				filePath = fileURLToPath(request.url);
			} catch (err) {
				return callback({error: -10});
			}
			if (!fileAllowed(filePath)) return callback({error: -10}); // ACCESS_DENIED
			callback({path: filePath});
		});
	}
}

app.commandLine.appendSwitch('enable-features','SharedArrayBuffer')
app.enableSandbox()
// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
	loadModPermissions()
	setupPermissions()
	restrictFileProtocol()
	createWindow()

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow()
	})
})

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit()
})
