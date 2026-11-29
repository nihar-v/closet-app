const { app, BrowserWindow, ipcMain, dialog, protocol, net } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');

if (require('electron-squirrel-startup')) app.quit();

//display saved photos via closet-img:// urls must run before app is ready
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

//picked photo held here until they hit save
let pickedPath = null;

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    useContentSize: true,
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
  //serve closet-img://images/<file> from the images folder only
  protocol.handle('closet-img', (request) => {
    const fileName = path.basename(decodeURIComponent(new URL(request.url).pathname));
    return net.fetch(pathToFileURL(path.join(imagesDir(), fileName)).toString());
  });

  ipcMain.handle('items:getAll', () => readItems());

  //opens the file picker and return a preview of the chosen photo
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

  //editing the item details
  ipcMain.handle('items:update', (_event, { id, name, category, color, replaceImage }) => {
    const items = readItems();
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) throw new Error('Item not found');

    const item = { ...items[index], name, category, color };

    //only use the picked photo if the user chose one during this edit
    if (replaceImage && pickedPath) {
      fs.mkdirSync(imagesDir(), { recursive: true });
      const fileName = `${crypto.randomUUID()}${path.extname(pickedPath).toLowerCase()}`;
      fs.copyFileSync(pickedPath, path.join(imagesDir(), fileName));
      // Remove the old photo so unused files don't pile up
      fs.rmSync(path.join(imagesDir(), path.basename(items[index].image)), { force: true });
      item.image = fileName;
      pickedPath = null;
    }

    items[index] = item;
    writeItems(items);
    return item;
  });

  // Delete an item and its photo
  ipcMain.handle('items:delete', (_event, id) => {
    const items = readItems();
    const item = items.find((i) => i.id === id);
    if (!item) return false;

    fs.rmSync(path.join(imagesDir(), path.basename(item.image)), { force: true });
    writeItems(items.filter((i) => i.id !== id));
    return true;
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});