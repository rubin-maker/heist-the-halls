// Plays the finished desktop app like a person would and reports what works.
// deno run -A tests/play_app.js "path to the app program" OUTPUT_FOLDER [extra app switches]
const [exe, out, ...extra] = Deno.args, WIN = Deno.build.os === 'windows', here = new URL('.', import.meta.url);
const sim = Deno.readTextFileSync(new URL('sim_test.js', here)); Deno.mkdirSync(out, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms)), results = []; let port = 9500, failed = 0;
const check = (name, ok, note = '') => { if (!ok) failed++; results.push([ok ? 'pass' : 'FAIL', name, note]); console.log(`${ok ? 'pass' : 'FAIL'}  ${name}${note === '' ? '' : '  (' + note + ')'}`); };
async function until(fn, ms, step = 100) { const end = Date.now() + ms; for (;;) { try { const v = await fn(); if (v) return v; } catch { /* not ready */ } if (Date.now() > end) return null; await wait(step); } }
const json = f => { try { return JSON.parse(Deno.readTextFileSync(f)); } catch { return null; } };

class App {
  static async open(dir, { files = {}, flags = [], own = false } = {}) {
    const a = new App(); a.dir = dir; a.port = ++port; a.errors = []; a.t0 = Date.now();
    if (dir) { Deno.mkdirSync(dir, { recursive: true }); for (const [n, t] of Object.entries(files)) Deno.writeTextFileSync(`${dir}/${n}`, t); }
    a.child = new Deno.Command(exe, { args: [...(own ? [] : [`--user-data-dir=${dir}`]), `--remote-debugging-port=${a.port}`, '--remote-allow-origins=*', ...extra, ...flags], stdout: 'null', stderr: 'null' }).spawn();
    a.done = a.child.status.then(s => { a.code = s.code; a.closed = true; });
    const page = await until(async () => (await (await fetch(`http://127.0.0.1:${a.port}/json`)).json()).find(x => x.type === 'page'), 45000); if (!page) return a;
    a.ws = new WebSocket(page.webSocketDebuggerUrl); a.w = {}; a.id = 0; await new Promise(r => a.ws.onopen = r);
    a.ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) a.w[m.id]?.(m); else if (m.method === 'Runtime.exceptionThrown') a.errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200) || m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') a.errors.push(m.params.args.map(x => x.value || x.description).join(' ').slice(0, 200)); };
    await a.send('Runtime.enable'); a.ready = await until(() => a.js("typeof HTH!=='undefined'&&!!HTH.S&&document.getElementById('load').classList.contains('off')"), 45000); a.startMs = Date.now() - a.t0; return a;
  }
  send(method, params = {}) { return new Promise(r => { this.w[++this.id] = r; this.ws.send(JSON.stringify({ id: this.id, method, params })); setTimeout(() => r({ timeout: true }), 60000); }); }
  async js(code) { const r = await this.send('Runtime.evaluate', { expression: /\bawait\b|;/.test(code) ? `(async()=>{${code}})()` : code, awaitPromise: true, returnByValue: true }); const x = r.result?.exceptionDetails; if (x) throw new Error(x.exception?.description || x.text); return r.result?.result?.value; }
  async click(sel) { const p = await this.js(`const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]`); for (const type of ['mousePressed', 'mouseReleased']) this.send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', clickCount: 1 }); await wait(250); }
  async shot(name) { const r = await this.send('Page.captureScreenshot', { format: 'png' }); if (r.result) Deno.writeFileSync(`${out}/${name}.png`, Uint8Array.from(atob(r.result.data), c => c.charCodeAt(0))); }
  async begin() { await this.click('#tPlay'); await wait(500); const intro = await this.js("document.getElementById('intro').classList.contains('on')"); if (intro) { await this.click('#inSkip'); await wait(300); } return intro; }
  async gone(ms = 8000) { const a = Date.now(); await Promise.race([this.done, wait(ms)]); return this.closed ? Date.now() - a + 1 : 0; }
  async kill() { if (!this.closed) { try { this.child.kill('SIGKILL'); } catch { /* already gone */ } await Promise.race([this.done, wait(3000)]); } }
}
// Windows only: what is really on the screen, and real key presses
async function ps(code) { const r = await new Deno.Command('powershell', { args: ['-NoProfile', '-Command', code], stdout: 'piped', stderr: 'piped' }).output(); return new TextDecoder().decode(r.stdout).trim() + (r.success ? '' : ' ' + new TextDecoder().decode(r.stderr).trim().slice(0, 300)); }
const desktopShot = n => ps(`Add-Type -A System.Windows.Forms,System.Drawing;$b=[Windows.Forms.Screen]::PrimaryScreen.Bounds;$i=New-Object Drawing.Bitmap $b.Width,$b.Height;[Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size);$i.Save('${out.replaceAll('/', '\\')}\\${n}.png')`);
const realKey = k => ps(`$p=Get-Process -Name 'Heist the Halls' | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1;$w=New-Object -ComObject WScript.Shell;[void]$w.AppActivate($p.Id);Start-Sleep -m 400;$w.SendKeys('${k}')`);

const tmp = Deno.makeTempDirSync({ prefix: 'heist' }), windowed = { 'window.json': '{"full":false}' };
async function part(name, fn) { console.log(`\n== ${name}`); const apps = []; try { await fn(async (...a) => { const x = await App.open(...a); apps.push(x); return x; }); } catch (e) { check(name, false, e.message.slice(0, 300)); } for (const a of apps) await a.kill(); }

await part('First start', async open => {
  const a = await open(`${tmp}/first`); check('opens to the title screen', !!a.ready, a.ready ? `${(a.startMs / 1000).toFixed(1)} s` : `closed=${!!a.closed} code=${a.code}`);
  if (!a.ready) { if (WIN) await desktopShot('first-start-failed'); if (a.ws) { await a.shot('first-start-page'); check('page says', false, await a.js("document.body.innerText.slice(0,200)")); } return; }
  await until(() => a.js('desktop.isFull()'), 5000); const i = await a.js("const g=HTH.renderer().getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return {full:desktop.isFull(),size:innerWidth+'x'+innerHeight,screen:screen.width+'x'+screen.height,gpu:g.getParameter(e.UNMASKED_RENDERER_WEBGL),fonts:[...document.fonts].map(f=>f.status).join(),node:typeof require}");
  console.log('      graphics:', i.gpu, '| window', i.size, '| screen', i.screen);
  check('starts full screen', i.full); check('fonts load', i.fonts === 'loaded,loaded', i.fonts); check('game page cannot reach the computer', i.node === 'undefined');
  await a.shot('1-title'); if (WIN) { const e = await desktopShot('1-title-real-screen'); if (e) console.log('      screen photo:', e); }
  if (WIN) { const e = await realKey('{F11}'); if (e) console.log('      key press:', e); const ok = await until(async () => !(await a.js('desktop.isFull()')), 5000); check('F11 leaves full screen', !!ok); await desktopShot('2-window-real-screen'); await realKey('{F11}'); check('F11 goes back', !!(await until(() => a.js('desktop.isFull()'), 5000))); }
  await a.click('#title [data-do=settings]'); await a.click('#sFs'); check('settings box turns full screen off', !!(await until(async () => !(await a.js('desktop.isFull()')), 5000))); await a.click('#mbody [data-do=close]');
  await a.click('#title [data-do=exit]'); const ms = await a.gone(); check('Quit on the title screen', !!ms, ms && `${ms} ms`); check('remembers full screen was off', json(`${tmp}/first/window.json`)?.full === false); check('no errors', !a.errors.length, a.errors.join(' | '));
});

await part('Play, save, reopen', async open => {
  const dir = `${tmp}/Zoë & Jürgen's PC`; let a = await open(dir, { files: windowed }); check('opens from a folder with accents and symbols', !!a.ready); if (!a.ready) return;
  await a.click('#tPlay'); await wait(1500); const seen = []; for (let i = 0; i < 3; i++) { seen.push(await a.js("document.getElementById('intro').innerText")); if (!i) await a.shot('2-intro'); await a.click('#inNext'); await wait(300); }
  check('new game explains who he is', /Sergeant Swipe/.test(seen[0]) && /Grabistan/.test(seen[1]) && /General Grabb/.test(seen[2]) && await a.js("HTH.MODE==='play'")); const r = await a.js("HTH.S.tut=9;const h=HTH.W.houses[1];HTH.PL.x=h.door.x;HTH.PL.z=h.door.z+.3;let n=0;while(!HTH.HOMES.length&&n++<300)HTH.tick(1/60);for(let i=0;i<200;i++)HTH.tick(1/60);return [HTH.HOMES.length,HTH.S.kids,HTH.S.stolen]");
  check('break-in with crying kids', r[0] === 1 && r[1] > 0 && r[2] > 0, `${r[1]} kids, ${r[2]} stolen`); await a.shot('3-break-in');
  const h = await a.js("HTH.santaFly(0);for(let i=0;i<200;i++)HTH.tick(1/60);const on=document.getElementById('snow').classList.contains('on');for(let k=0;k<30&&HTH.SANTA.hits<8;k++){HTH.SANTA.cd=0;HTH.SANTA.t=Math.min(HTH.SANTA.t,.55);HTH.PL.x=HTH.SANTA.ox;HTH.PL.z=HTH.SANTA.oz;HTH.throwSnow(true);for(let i=0;i<30;i++)HTH.tick(1/60)}return [on,HTH.SANTA.hits,HTH.S.eights]"); check('eight snowballs hit Santa', h[0] && h[1] === 8 && h[2] === 1, `${h[1]} hits`);
  const f = await a.js("let n=0;const t=performance.now();await new Promise(d=>{const s=()=>{n++;performance.now()-t<3000?requestAnimationFrame(s):d()};s()});const m=[];for(let i=0;i<40;i++){const b=performance.now();HTH.tick(1/60);m.push(performance.now()-b)}return [Math.round(n/3),m.sort((x,y)=>x-y)[20].toFixed(1),HTH.audio]"); console.log(`      ${f[0]} frames a second, ${f[1]} ms of work per frame`);
  if (f[0] < 38) { // no graphics chip here: the game should notice and simplify itself
    const low = await until(() => a.js('HTH.renderer().shadowMap.enabled===false'), 45000, 1000); const g = await a.js("let n=0;const t=performance.now();await new Promise(d=>{const s=()=>{n++;performance.now()-t<4000?requestAnimationFrame(s):d()};s()});return Math.round(n/4)"); check('slow computer gets simpler graphics by itself', !!low, `${f[0]} to ${g} frames a second`); await a.shot('3b-simple-graphics');
  }
  check('internet is blocked', await a.js("try{await fetch('https://example.com',{mode:'no-cors'});return false}catch{return true}"));
  await a.js('HTH.S.cash=4321;return 1'); await a.click('#bPause'); await a.shot('4-pause'); await a.click('#mbody [data-do=exit]'); let ms = await a.gone(); check('Save and quit from the pause menu', !!ms, ms && `${ms} ms`); check('save file written', Math.round(json(`${dir}/save.json`)?.cash) === 4321); check('no errors', !a.errors.length, a.errors.join(' | '));
  a = await open(dir); check('reopens with the same save', Math.round(await a.js('HTH.S.cash')) >= 4321);
  const b = new Deno.Command(exe, { args: [`--user-data-dir=${dir}`, ...extra], stdout: 'null', stderr: 'null' }).spawn(); const second = await Promise.race([b.status.then(() => true), wait(10000)]); check('opening it twice keeps one window', !!second && !a.closed); if (!second) b.kill('SIGKILL');
  check('intro only shows once', !(await a.begin()) && await a.js("HTH.MODE==='play'")); await a.js('HTH.S.cash=5555;return 1'); a.js('window.close()').catch(() => {}); ms = await a.gone(); check('closing the window saves too', !!ms && Math.round(json(`${dir}/save.json`)?.cash) >= 5555);
  Deno.writeTextFileSync(`${dir}/save.json`, '{"v":1,"cash":'); a = await open(dir); check('a damaged save falls back to the backup', Math.round(await a.js('HTH.S.cash')) >= 4321); await a.click('#title [data-do=exit]'); await a.gone();
});

await part('The ending', async open => {
  const a = await open(`${tmp}/end`, { files: windowed }); if (!a.ready) return check('opens', false); await a.begin();
  await a.js(`(0,eval)(${JSON.stringify(sim)});HTH.S.tut=9;HTH.S.cash=1e9;HTH.buyDome();return 1`); await wait(1500); await a.shot('5-santa'); await a.js("document.getElementById('skip').click();return 1");
  const r = await a.js("const r=await Promise.race([winBoss(),new Promise(r=>setTimeout(()=>r('ran out of time'),50000))]);document.getElementById('skip').click();await new Promise(r=>setTimeout(r,1200));return [r,HTH.S.won,document.getElementById('mbody').innerText.slice(0,23)]");
  check('beat Santa and see the ending', r?.[1] === true && r[2].startsWith('Christmas is cancelled'), r?.[0]); await a.shot('6-ending'); check('no errors', !a.errors.length, a.errors.join(' | ')); await a.js("HTH.save();desktop.quit();return 1"); await a.gone();
});

if (WIN) await part('Normal start, no test folder', async open => {
  const a = await open(null, { own: true }); if (!a.ready) return check('opens', false); await a.begin(); await a.js('HTH.save();desktop.quit();return 1'); await a.gone();
  const f = `${Deno.env.get('APPDATA')}\\Heist the Halls\\save.json`; check('saves in the usual Windows place', !!json(f), 'AppData\\Roaming\\Heist the Halls');
});

Deno.writeTextFileSync(`${out}/results.txt`, results.map(r => r.filter(x => x !== '').join('  ')).join('\n') + '\n'); console.log(`\n${results.length - failed} passed, ${failed} failed`); Deno.exit(failed ? 1 : 0);
