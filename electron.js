// Modules to control application life and create native browser window
const { app, BrowserWindow, ipcMain} = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')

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
	let root = getUserDataRoot();
	let target = path.resolve(root, relPath);
	if (target === root || !isInside(root, target)) throw new Error('Path outside UserData folder');

	let existing = path.dirname(target);
	while (!fs.existsSync(existing)) existing = path.dirname(existing);
	if (!isInside(root, fs.realpathSync(existing))) throw new Error('Path outside UserData folder');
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









app.commandLine.appendSwitch('enable-features','SharedArrayBuffer')
app.enableSandbox()
// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
	createWindow()

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow()
	})
})

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit()
})
