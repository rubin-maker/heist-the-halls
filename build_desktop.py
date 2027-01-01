#!/usr/bin/env python3
"""Builds the Mac and Windows apps into "Steam Builds/". Run on a Mac.

Usage: python3 build_desktop.py FOLDER [--windows-only]
FOLDER holds the official Electron zips and SHASUMS256.txt for the version below, from
https://github.com/electron/electron/releases (darwin-arm64, darwin-x64, win32-x64).
Needs deno (for the Windows icon). To change the icon, edit desktop/icon.svg and delete
desktop/icon.ico: the next run redraws it with Google Chrome.
--windows-only also works on a Windows PC. It uses index.html as it is.
"""
import hashlib, json, os, plistlib, shutil, struct, subprocess, sys, tempfile, zipfile
from pathlib import Path
ELECTRON='45.8.2'; NAME='Heist the Halls'; BUNDLE='com.heistthehalls.game'
R=Path(__file__).resolve().parent; DESK=R/'desktop'; OUT=R/'Steam Builds'; VERSION=json.loads((DESK/'package.json').read_text('utf-8'))['version']
run=lambda *a:subprocess.run([str(x) for x in a],check=True,capture_output=True,text=True)
WIN_ONLY='--windows-only' in sys.argv; sys.argv=[a for a in sys.argv if a!='--windows-only']
if len(sys.argv)!=2: sys.exit(__doc__)
DL=Path(sys.argv[1]); sums=dict(reversed(l.split(maxsplit=1)) for l in (DL/'SHASUMS256.txt').read_text().splitlines() if l.strip())
def electron(kind):
    z=DL/f'electron-v{ELECTRON}-{kind}.zip'
    if hashlib.sha256(z.read_bytes()).hexdigest()!=sums['*'+z.name]: sys.exit(f'{z.name} does not match its checksum')
    d=TMP/kind; d.mkdir()
    if kind.startswith('win'): zipfile.ZipFile(z).extractall(d)
    else: run('ditto','-xk',z,d)  # keeps the links a Mac app needs
    return d

def icons():
    if (DESK/'icon.ico').exists() and (DESK/'icon.icns').exists(): return
    big=TMP/'icon.png'
    run('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--hide-scrollbars','--default-background-color=00000000','--window-size=1024,1024',f'--user-data-dir={TMP/"chrome"}',f'--screenshot={big}',(DESK/'icon.svg').as_uri())
    s=TMP/'icon.iconset'; s.mkdir()
    def size(n,to): run('sips','-z',n,n,big,'--out',to); return to
    for n in (16,32,128,256,512): size(n,s/f'icon_{n}x{n}.png'); size(n*2,s/f'icon_{n}x{n}@2x.png')
    run('iconutil','-c','icns',s,'-o',DESK/'icon.icns'); shutil.copy(big,DESK/'icon.png')
    # the Windows icon has no margin around it, so crop the Mac one first
    run('sips','-c',840,840,big,'--out',TMP/'crop.png'); big=TMP/'crop.png'
    pics=[(n,size(n,TMP/f'w{n}.png').read_bytes()) for n in (16,24,32,48,64,128,256)]; at=6+16*len(pics); head=struct.pack('<HHH',0,1,len(pics)); body=b''
    for n,b in pics: head+=struct.pack('<BBBBHHII',n%256,n%256,0,0,1,32,len(b),at+len(body)); body+=b
    (DESK/'icon.ico').write_bytes(head+body)

def put_game(res):
    (res/'default_app.asar').unlink(missing_ok=True); a=res/'app'; (a/'game').mkdir(parents=True)
    for f in ('main.js','preload.js','package.json'): shutil.copy(DESK/f,a/f)
    shutil.copy(R/'index.html',a/'game/index.html')
    notes=[('Three.js','MIT License. Copyright 2010-2023 Three.js Authors. https://threejs.org/license')]+[(n,(R/'vendor/fonts'/f).read_text('utf-8')) for n,f in (('Lilita One font','LilitaOne-OFL.txt'),('Nunito font','Nunito-OFL.txt'))]
    (a/'THIRD_PARTY.txt').write_bytes(('\n\n'.join(f'==== {n} ====\n{t}' for n,t in notes)+'\n\nElectron and Chromium licenses are in the LICENSE files next to this app folder or the program.\n').encode())

MACHO={b'\xcf\xfa\xed\xfe',b'\xca\xfe\xba\xbe'}
def mac():
    arm,x64=electron('darwin-arm64'),electron('darwin-x64'); app=arm/'Electron.app'; other=x64/'Electron.app'
    # one app for both Apple and Intel chips
    for f in other.rglob('*'):
        t=app/f.relative_to(other)
        if f.is_symlink() or f.is_dir(): continue
        if not t.exists(): t.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(f,t); continue
        with open(f,'rb') as h: magic=h.read(4)
        if magic in MACHO: run('lipo','-create',t,f,'-output',str(t)+'.u'); os.chmod(str(t)+'.u',0o755); os.replace(str(t)+'.u',t)
    C=app/'Contents'; fw=C/'Frameworks'
    def rename(b,old,new,ident):
        p=b/'Contents/Info.plist'; i=plistlib.loads(p.read_bytes()); (b/'Contents/MacOS'/old).rename(b/'Contents/MacOS'/new)
        i.update(CFBundleName=new,CFBundleDisplayName=new,CFBundleExecutable=new,CFBundleIdentifier=ident); return p,i
    for suffix in ('',' (GPU)',' (Plugin)',' (Renderer)'):
        old,new=f'Electron Helper{suffix}',f'{NAME} Helper{suffix}'; b=(fw/f'{old}.app').rename(fw/f'{new}.app')
        p,i=rename(b,old,new,BUNDLE+'.helper'+suffix.replace(' (','.').rstrip(')')); p.write_bytes(plistlib.dumps(i))
    p,i=rename(app,'Electron',NAME,BUNDLE)
    i={k:v for k,v in i.items() if not k.endswith('UsageDescription') and k!='ElectronAsarIntegrity'}
    i.update(CFBundleShortVersionString=VERSION,CFBundleVersion=VERSION,CFBundleIconFile='icon.icns',LSApplicationCategoryType='public.app-category.games',NSHumanReadableCopyright='Copyright 2026')
    p.write_bytes(plistlib.dumps(i)); res=C/'Resources'; (res/'electron.icns').unlink(missing_ok=True); shutil.copy(DESK/'icon.icns',res/'icon.icns'); put_game(res)
    for f in ('LICENSE','LICENSES.chromium.html'): shutil.copy(arm/f,res/f)
    run('codesign','--force','--deep','--sign','-',app); run('codesign','--verify','--deep','--strict',app)
    to=OUT/'Mac'/f'{NAME}.app'; to.parent.mkdir(parents=True); run('ditto',app,to); return to

def windows():
    d=electron('win32-x64'); exe=(d/'electron.exe').rename(d/f'{NAME}.exe')
    for f in (d/'locales').glob('*.pak'):
        if f.name!='en-US.pak': f.unlink()  # the game is in English
    run('deno','run','--no-config','--no-lock',f'--allow-read={TMP},{DESK}',f'--allow-write={TMP}',DESK/'win_brand.js',exe,DESK/'icon.ico',VERSION)
    put_game(d/'resources'); to=OUT/'Windows'; shutil.copytree(d,to)
    # same fingerprint = exactly the same app, file for file
    h=hashlib.sha256()
    for f in sorted((f.relative_to(to).as_posix(),f) for f in to.rglob('*') if f.is_file()): h.update(f'{f[0]} {hashlib.sha256(f[1].read_bytes()).hexdigest()}\n'.encode())
    print('Windows app fingerprint',h.hexdigest()); return to

if not WIN_ONLY: run(sys.executable,R/'build.py')
with tempfile.TemporaryDirectory() as t:
    TMP=Path(t).resolve(); [shutil.rmtree(OUT/d,ignore_errors=True) for d in (('Windows',) if WIN_ONLY else ('Mac','Windows'))]; icons()  # leave anything else in Steam Builds alone
    for made in ((windows(),) if WIN_ONLY else (mac(),windows())): print(made.relative_to(R),sum(f.stat().st_size for f in made.rglob('*') if f.is_file() and not f.is_symlink())//2**20,'MB')
