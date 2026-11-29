const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('closet', {
  getItems: () => ipcRenderer.invoke('items:getAll'),
  pickImage: () => ipcRenderer.invoke('items:pickImage'),
  addItem: (data) => ipcRenderer.invoke('items:add', data),
  updateItem: (data) => ipcRenderer.invoke('items:update', data),
  deleteItem: (id) => ipcRenderer.invoke('items:delete', id),
});