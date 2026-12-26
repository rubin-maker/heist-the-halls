// The only things the game can reach outside its own page.
const { contextBridge, ipcRenderer } = require('electron');
const ask = name => v => ipcRenderer.sendSync(name, v);
contextBridge.exposeInMainWorld('desktop', { load: ask('load'), save: ask('save'), erase: ask('erase'), isFull: ask('isFull'), setFull: ask('setFull'), quit: () => ipcRenderer.send('quit') });
