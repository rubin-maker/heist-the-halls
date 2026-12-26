// Desktop shell for Heist the Halls: one window, a save file, full screen, no internet.
const { app, BrowserWindow, ipcMain, Menu, session } = require('electron');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');

const MAC = process.platform === 'darwin';
const GAME = path.join(__dirname, 'game', 'index.html'), GAME_URL = pathToFileURL(GAME).href;
const file = n => path.join(app.getPath('userData'), n);
let win = null;

app.commandLine.appendSwitch('force_high_performance_gpu');
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

// ---- files. Written to a temp file first, so a crash mid-save can never eat the save.
function write(name, text) {
  try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(file(name + '.tmp'), text); fs.renameSync(file(name + '.tmp'), file(name)); return true; }
  catch (e) { console.error('save failed', e.message); return false; }
}
function readJson(name) { try { const t = fs.readFileSync(file(name), 'utf8'); JSON.parse(t); return t; } catch { return null; } }
let backedUp = false;

// ---- what the game may ask for
const fromGame = e => e.senderFrame && e.senderFrame.url.split(/[?#]/)[0] === GAME_URL;
const answer = (name, fn) => ipcMain.on(name, (e, v) => { e.returnValue = fromGame(e) ? fn(v) : null; });
answer('load', () => readJson('save.json') || readJson('save.backup.json'));
answer('save', v => {
  if (typeof v !== 'string' || v.length > 2e6) return false;
  if (!backedUp) { const old = readJson('save.json'); if (old) write('save.backup.json', old); backedUp = true; } // last session's save, kept once per launch
  return write('save.json', v);
});
answer('erase', () => { for (const n of ['save.json', 'save.backup.json']) fs.rmSync(file(n), { force: true }); return true; });
answer('isFull', () => !!win && win.isFullScreen());
answer('setFull', v => { if (win) win.setFullScreen(!!v); return true; });
// A plain message, not a question: the game must not be waiting on an answer while its window closes.
ipcMain.on('quit', e => { if (!fromGame(e)) return; setTimeout(() => app.exit(0), 3000); app.quit(); }); // the game saves before it asks, so a forced exit loses nothing

function menu() {
  if (!MAC) return Menu.setApplicationMenu(null);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: app.name, submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { type: 'separator' }, { role: 'quit' }] },
    { label: 'View', submenu: [{ role: 'togglefullscreen' }] },
    { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'zoom' }] },
  ]));
}

function open() {
  let full = true; try { full = JSON.parse(fs.readFileSync(file('window.json'), 'utf8')).full !== false; } catch {}
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 560, show: false, fullscreen: full, backgroundColor: '#1b1440', title: 'Heist the Halls',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, devTools: !app.isPackaged },
  });
  win.once('ready-to-show', () => { win.show(); win.focus(); });
  const keep = () => write('window.json', JSON.stringify({ full: win.isFullScreen() }));
  win.on('enter-full-screen', keep); win.on('leave-full-screen', keep);
  win.on('closed', () => { win = null; });
  const wc = win.webContents;
  wc.on('before-input-event', (e, k) => {
    if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || (k.key === 'Enter' && k.alt))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });
  wc.on('will-navigate', e => e.preventDefault());
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('render-process-gone', (_e, d) => { if (d.reason !== 'clean-exit' && win) win.loadFile(GAME); });
  win.loadFile(GAME);
}

app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(file|data|blob|devtools):/.test(d.url) })); // offline on purpose
  session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  menu(); open();
});
app.on('window-all-closed', () => app.quit());
