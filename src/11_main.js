// ---------- Boot and frame loop ----------
const FPS={v:60,t:0,n:0,bad:0};
const cam={x:3,z:14,sh:0};
function setQuality(){
  const s=S.set.quality,mob=matchMedia('(pointer:coarse)').matches;QUALITY=s==='auto'?(FPS.auto||(mob?'med':'high')):s;
  const dpr=window.devicePixelRatio||1;renderer.setPixelRatio(QUALITY==='high'?Math.min(dpr,2):QUALITY==='med'?Math.min(dpr,1.5):Math.min(dpr,1));
  renderer.shadowMap.enabled=QUALITY!=='low';sun.castShadow=QUALITY!=='low';const z=QUALITY==='high'?2048:1024;if(sun.shadow.mapSize.x!==z){sun.shadow.mapSize.set(z,z);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}});resize();
}
function resize(){
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;const off=w>=900&&MODE!=='boss'&&MODE!=='title'&&MODE!=='intro'?120:0;if(off)camera.setViewOffset(w,h,off,0,w,h);else camera.clearViewOffset();camera.updateProjectionMatrix();RS.off=off;setPx();
}
const RS={off:-1};
function setPx(){const px=innerHeight*renderer.getPixelRatio()/(2*Math.tan(camera.fov*Math.PI/360));for(const g of GLOWS)g.uniforms.px.value=px;snowPts.material.uniforms.px.value=px;FX.spk.material.uniforms.px.value=px}
function buildScene(){
  scene=new T.Scene();scene.background=C('#1b1f4e');scene.fog=new T.FogExp2('#2a2a63',.0048);
  hemi=new T.HemisphereLight('#8f9eff','#5a3f78',1.65);scene.add(hemi);
  sun=new T.DirectionalLight('#c2ceff',1.75);sun.castShadow=true;const c=sun.shadow.camera;c.left=c.bottom=-46;c.right=c.top=46;c.near=5;c.far=150;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
  buildGround();buildSky();for(let i=0;i<ZONES.length;i++)buildZone(i);buildHQ();initFX();buildSnow();
}
function disposeScene(){scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});Object.assign(W,{zones:[],houses:[],trees:[],blocks:[],hq:{stage:-1,stages:[],props:{}},gates:[],belts:[],towers:[],ship:null,tor:null});for(const k in WORK)WORK[k]=[];NPCS.length=0;HOMES.length=0;BALLS.length=0;BALLP.length=0;SANTA.stuck=[];PL.inside=null;GLOWS.length=0;POPS.length=0;FX.G=[];FX.F=[];FX.ch=[];FX.wv=null;SANTA.g=null;SANTA.t=-1;PL.g=null;PL.halo=null;for(const k in BS)delete BS[k];FT.forEach(f=>f.el.remove());FT.length=0;EVT.cur=null;EVT.next=150;jackAt=0;$id('evt').classList.remove('on')}
function populate(){
  derive();for(let i=0;i<openZones().length;i++){const z=W.zones[openZones()[i]];for(let k=0;k<20;k++){const f=pick(z.free);if(!FX.G.some(g=>Math.abs(g.x-f[0])<.9&&Math.abs(g.z-f[1])<.9))spawnGround(f[0],f[1],z.i)}}
  if(S.tut===0)for(const [x,z] of[[6,18.5],[8.5,20],[4,21.5],[9.5,23.5],[6.5,24.5],[2.5,25]])spawnGround(x,z,0,{gold:false,type:pick([1,1,2])});
  buildPlayer();buildNPCs();syncHQ(false);applyVisuals();if(S.won)domeSettled();
  PL.x=S.px??3;PL.z=S.pz??14;if(!walkable(PL.x,PL.z)||blocked(PL.x,PL.z,.6)){PL.x=3;PL.z=14}PL.house=null;PL.goto=null;PL.streak=0;cam.x=PL.x;cam.z=PL.z;UI.aff=new Set(quick().filter(u=>S.cash>=upCost(u)).map(u=>u.id+L(u.id)));UI.dirty=true;UI.lk=UI.mk=null;UI.zi=undefined;tutN=0;
}
function rebuild(){disposeScene();S.exp=S.exp||{n:0,val:0};buildScene();populate();setQuality();syncDev();soundIcon();vol()}
function showTitle(){MODE='title';A.mode='game';$id('title').classList.add('on');$id('hud').classList.remove('on');$id('banner').classList.remove('on');$id('tPlay').textContent=S.life>0||S.prestige?'Continue':'Play';resize();setTimeout(()=>$id('tPlay').focus({preventScroll:true}),50)}
// ---- the intro: a close look at him while the player reads who he is
const IV={n:0,t:0,pos:null},introPic=()=>IV.pics||(IV.pics={badge:`<img alt="Grabistan Gift Force badge" src="${armyPic(drawBadge,192,192)}">`,flag:`<img alt="Flag of Grabistan" src="${armyPic(drawFlag,288,186)}">`,scroll:ic('scroll')});
const pressPlay=()=>S.met?startPlay():startIntro();
function startIntro(){audioOn();MODE='intro';IV.t=0;IV.pos=[PL.x,PL.z,PL.yaw];PL.x=3;PL.z=18;PL.yaw=Math.PI/4;PL.run=PL.mv=0;const u=PL.g.userData;u.crow.visible=u.mag.visible=u.vac.visible=false;$id('title').classList.remove('on');$id('intro').classList.add('on');resize();introStep(0)}
function introStep(n){if(n>=INTRO.length){endIntro();return}IV.n=n;const s=INTRO[n];$id('inPic').innerHTML=introPic()[s.pic];$id('inT').textContent=s.t;$id('inD').textContent=s.d;$id('inNext').textContent=n<INTRO.length-1?'Next':'Start stealing';$id('inNext').focus({preventScroll:true});SFX.ui()}
function endIntro(){if(MODE!=='intro')return;[PL.x,PL.z,PL.yaw]=IV.pos;S.met=true;dressPlayer();$id('intro').classList.remove('on');startPlay();save()}
function startPlay(){audioOn();MODE='play';$id('title').classList.remove('on');$id('hud').classList.add('on');document.activeElement?.blur();resize();UI.dirty=true;SFX.hoho();offline()}
function offline(){const away=(Date.now()-S.last)/1000;S.last=Date.now();if(D.auto<=0||away<90||S.offDone)return;const t=Math.min(away,D.off.hours*3600),v=Math.min(autoIncome()*D.off.rate*t,goal()*.2);if(v<1)return;S.offDone=true;MODE='pause';
  modal(`<h2>While you were gone</h2><p>Your crew kept stealing for <b>${time(t)}</b> at ${Math.round(D.off.rate*100)}% speed.</p><div class="kv" style="grid-template-columns:1fr"><div><b>${$$(v)}</b><span>earned in your sleep</span></div></div><p class="sub">${D.off.hours<8?'Night Shift upgrades raise the speed and the '+D.off.hours+'-hour limit.':''}</p><div class="stack"><button class="btn big" data-do="close">Collect</button></div>`);UI.onClose=()=>{MODE='play';earn(v);S.stolen+=v/Math.max(.01,D.zAvg*D.price);SFX.big();for(let i=0;i<40;i++)chunk(PL.x,3,PL.z,'#ffc53d',{s:.26,v:7,flat:1,life:2})}}
function updateCamera(dt,t){
  if(MODE==='boss'){camera.position.copy(BS.cp);camera.lookAt(BS.cl);const bf=innerWidth<innerHeight?66:50;if(camera.fov!==bf){camera.fov=bf;resize()}}
  else{if(camera.fov!==27){camera.fov=27;resize()}
    const ti=MODE==='title';let tx=PL.x+PL.vx*.22,tz=PL.z+PL.vz*.22;if(ti){tx=5+Math.sin(t*.09)*11;tz=22+Math.cos(t*.07)*11}
    const k=1-Math.exp(-(ti?1.4:6)*dt);cam.x=lerp(cam.x,tx,k);cam.z=lerp(cam.z,tz,k);const asp=innerWidth/innerHeight,ck=cam.k=lerp(cam.k||1,PL.inside&&!ti?1.6:1-clamp(((PL.mv||0)-9)*.009,0,.15),1-Math.exp(-3.2*dt)),d=70/(ti?1.05:zoom*ck)*(asp<.8?1.22:asp<1.2?1.1:1);camera.position.set(cam.x+d*.55,d*.64,cam.z+d*.55);camera.lookAt(cam.x,1,cam.z);
    if(MODE==='intro'){IV.t+=dt;cam.x=PL.x;cam.z=PL.z;const q=(16+5*Math.exp(-IV.t*1.6))*(asp<.8?1.45:asp<1.2?1.15:1),y=(asp<.8?.9:1.15)+(PL.g.userData.mech?2.7:0);camera.position.set(PL.x+q*.6,y+q*.2,PL.z+q*.6);camera.lookAt(PL.x,y,PL.z)}}
  if(shakeT>0){shakeT=Math.max(0,shakeT-dt*1.6);const s=shakeT*shakeT*1.4;camera.position.x+=rand(-s,s);camera.position.y+=rand(-s,s);camera.position.z+=rand(-s,s)}
  const fx=MODE==='boss'?(BS.ph==='chute'||BS.ph==='talk'?4:12):Math.round(cam.x-4),fz=MODE==='boss'?(BS.ph==='chute'||BS.ph==='talk'?16:-14):Math.round(cam.z-4);sun.position.set(fx-26,56,fz+22);sun.target.position.set(fx,0,fz);W.sky.position.set(camera.position.x,0,camera.position.z);W.sky.material.uniforms.t.value=t;W.sky.material.uniforms.red.value=lerp(W.sky.material.uniforms.red.value,MODE==='boss'&&(BS.ph==='intro'&&BS.t>4||BS.ph==='fight')?.4:0,dt*1.5);snowPts.material.uniforms.o.value.set(cam.x+(MODE==='boss'?14:0),0,cam.z+(MODE==='boss'?-10:0));if(MODE==='boss'){cam.x=lerp(cam.x,8,dt*3);cam.z=lerp(cam.z,BS.ph==='talk'||BS.ph==='chute'?14:-10,dt*3)}
}
let last=0,saveT=0,TT=0;
function frame(now){
  requestAnimationFrame(frame);const raw_=Math.min(.25,(now-last)/1000||.016);last=now;tick(raw_);
}
function tick(raw_){
  let dt=Math.min(.05,raw_);TT+=dt;
  FPS.t+=raw_;FPS.n++;if(FPS.t>=1){FPS.v=FPS.n/FPS.t;FPS.t=FPS.n=0;if(S.set.quality==='auto'&&!document.hidden&&TT>6){if(FPS.v<38){if(++FPS.bad>=4&&QUALITY!=='low'){FPS.auto=QUALITY==='high'?'med':'low';FPS.bad=0;setQuality()}}else FPS.bad=0}}
  readKeys();
  if(MODE==='play'&&!UI.modal){const n=timeScale;for(let i=0;i<n&&MODE==='play';i++){if(AP.on)autopilot(dt);SIM=i<n-1;update(dt);SIM=false}
    saveT+=raw_;if(saveT>8){saveT=0;save()}}
  else if(MODE==='boss')bossUpdate(dt,TT);
  const vd=MODE==='pause'&&!UI.win?0:dt*(MODE==='boss'?BS.slow||1:1);if(vd>0||MODE==='title'){GT_+=vd;animate(vd||dt,GT_);updateFX(vd||dt,GT_)}
  if(MODE==='title')for(const g of FX.G)if(g.t<1)g.t=1;
  updateCamera(dt,TT);updateFT(vd);if(MODE!=='boss'&&MODE!=='title'&&MODE!=='intro'){updateHUD(raw_);updatePointer(TT)}
  const v=$id('vig');cls(v,'fz',S.act.freeze>0);cls(v,'mi',S.act.miracle>0);
  music();renderer.render(scene,camera);
}
let GT_=0;
function boot(){
  try{renderer=new T.WebGLRenderer({canvas:$id('gl'),antialias:true,powerPreference:'high-performance'})}catch(e){$id('load').innerHTML=DESK?'<div class="nogl"><p>This computer could not start 3D graphics.</p><p>Update your graphics driver, then open the game again.</p><button class="btn">Quit</button></div>':'This game needs WebGL, which this browser has turned off.';if(DESK)$id('load').querySelector('button').onclick=()=>DESK.quit();return}
  renderer.shadowMap.type=T.PCFSoftShadowMap;camera=new T.PerspectiveCamera(27,1,1,700);
  document.body.classList.toggle('touch',TOUCH);load();derive();initMats();buildScene();initUI();bindInput();populate();setQuality();syncDev();showTitle();
  $id('skip').onclick=()=>{if(BS.ph==='intro'){BS.t=11.7;BS.sl.visible=true;W.hq.cannon.position.y=3.2;W.hq.shell.forEach((s,i)=>{s.rotation.z=i?1.5:-1.5;s.position.set(i?-3.2:3.2,1,0)})}else if(BS.ph!=='fight')endBoss()};
  if(DESK)document.querySelector('#title .rw').insertAdjacentHTML('beforeend','<button class="btn alt" data-do="exit">Quit</button>');
  addEventListener('resize',resize);addEventListener('beforeunload',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();A.ctx&&A.ctx.suspend()}else{A.ctx&&A.ctx.resume();const away=(Date.now()-S.last)/1000;if(away>90&&MODE==='play'){S.offDone=false;offline()}}});
  S.offDone=false;requestAnimationFrame(t=>{last=t;frame(t);$id('load').classList.add('off')});
}
const HTH={get S(){return S},get D(){return D},get MODE(){return MODE},W,PL,FX,EVT,BS,AP,DEV,UI,UPS,UP,IN,simulate,buy,startEvent,useAbility,tick,buyDome,bossPress,startPlay,openTree,closeTree,earn,save,rebuild,RATE,sleighPath,canBuy,reqMet,visible,maxed,upCost,goal,derive,applyVisuals,camera:()=>camera,renderer:()=>renderer,mode:m=>MODE=m,freshSave,setS:s=>{S=s},quick,DO,project};
Object.assign(HTH,{HOMES,SANTA,BALLS,santaFly,throwSnow,startIntro,openHome,statLine,closeHomes});window.HTH=HTH;
document.fonts?.load?Promise.race([Promise.all([document.fonts.load('40px "Lilita One"'),document.fonts.load('700 16px Nunito')]),new Promise(r=>setTimeout(r,1800))]).catch(()=>{}).then(()=>setTimeout(boot,30)):setTimeout(boot,30);
