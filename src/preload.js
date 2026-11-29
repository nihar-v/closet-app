const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('closet', {
  getItems: () => ipcRenderer.invoke('items:getAll'),
  pickImage: () => ipcRenderer.invoke('items:pickImage'),
  addItem: (data) => ipcRenderer.invoke('items:add', data),
});