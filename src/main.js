const { app, BrowserWindow, ipcMain, dialog, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');

if (require('electron-squirrel-startup')) app.quit();

// Lets the UI display saved photos via closet-img:// URLs (must run before app is ready)
protocol.registerSchemesAsPrivileged([
  { scheme: 'closet-img', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

const dataFile = () => path.join(app.getPath('userData'), 'closet.json');
const imagesDir = () => path.join(app.getPath('userData'), 'images');

function readItems() {
  try {
    return JSON.parse(fs.readFileSync(dataFile(), 'utf8'));
  } catch {
    return [];
  }
}

function writeItems(items) {
  fs.writeFileSync(dataFile(), JSON.stringify(items, null, 2));
}

// The photo the user just picked, held here until they hit Save
let pickedPath = null;

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)
    );
  }
};

app.whenReady().then(() => {
  // Serve closet-img://images/<file> from the images folder only
  protocol.handle('closet-img', (request) => {
    const fileName = path.basename(decodeURIComponent(new URL(request.url).pathname));
    return net.fetch(pathToFileURL(path.join(imagesDir(), fileName)).toString());
  });

  ipcMain.handle('items:getAll', () => readItems());

  // Open the file picker and return a preview of the chosen photo
  ipcMain.handle('items:pickImage', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: 'Choose a photo',
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp'] }],
    });
    if (canceled || filePaths.length === 0) return null;

    pickedPath = filePaths[0];
    const ext = path.extname(pickedPath).slice(1).toLowerCase();
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    const base64 = fs.readFileSync(pickedPath).toString('base64');
    return { preview: `data:image/${mime};base64,${base64}` };
  });

  // Copy the photo into the app folder and save the item
  ipcMain.handle('items:add', (_event, { name, category, color }) => {
    if (!pickedPath) throw new Error('No photo chosen');

    fs.mkdirSync(imagesDir(), { recursive: true });
    const id = crypto.randomUUID();
    const fileName = `${id}${path.extname(pickedPath).toLowerCase()}`;
    fs.copyFileSync(pickedPath, path.join(imagesDir(), fileName));

    const item = {
      id,
      name,
      category,
      color,
      image: fileName,
      createdAt: new Date().toISOString(),
    };
    const items = readItems();
    items.push(item);
    writeItems(items);

    pickedPath = null;
    return item;
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});