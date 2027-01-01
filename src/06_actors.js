// ---------- Player, neighbours, workforce, Santa ----------
const PL={x:3,z:14,vx:0,vz:0,yaw:.8,run:0,grabT:0,streak:0,streakT:0,yoink:0,yoinkCd:0,dust:0,house:null,prog:0,stun:0,goto:null};
function buildPlayer(){
  const gold=P('p_skin')>0;
  const g=biped({skin:'#f2b48c',shirt:ARMY.coat,coat:1,pants:ARMY.dark,boot:L('shoes')?'#ff5a5f':'#2a2030',mask:1,stache:'#4a2c20',hat:'helmet',hatc:gold?ARMY.gold:ARMY.coat,brim:gold?ARMY.coat:ARMY.gold,cuff:ARMY.gold,glove:'#fff',big:1,belt:'#2a2030',s:1});
  const u=g.userData;
  // Grabistan uniform: gold shoulders and buttons, a badge on the coat and helmet, and a flag that flies over the sack
  const un=mb();for(const x of[-1,1]){un.box(x*.45,1.46,0,.36,.12,.42,ARMY.gold,0,0,-x*.22);for(const y of[.98,1.2])un.ball(x*.09,y,.47,.05,ARMY.gold)}u.body.add(un.mesh());
  const badge=(o,s,x,y,z,rx,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),MAT.badge);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');o.add(m)};badge(u.head,.46,0,.86,.62,-.42,0);badge(u.body,.4,.27,1.24,.46,-.12,.5);
  u.flag=new T.Group();u.flag.add(mb().cyl(0,-1.7,0,.045,3,'#c9973c',6).ball(0,1.34,0,.1,ARMY.gold).mesh());const cl=new T.Mesh(new T.PlaneGeometry(1.7,1.1,10,1),MAT.flag);cl.geometry.translate(.87,.7,0);cl.castShadow=true;u.flag.add(cl);u.cloth=cl.geometry.attributes.position;u.body.add(u.flag);
  const sk=mb();sk.ball(0,.55,0,.72,'#a5703f',{sy:1.05,lo:1}).cyl(0,1.12,0,.22,.3,'#a5703f',8,.36).tor(0,1.16,0,.25,.06,'#ffc53d',Math.PI/2).box(.32,.5,.5,.4,.4,.1,'#e5383b',.5,0,.2);
  u.sack=sk.mesh();u.sack.position.set(0,.75,-.62);u.body.add(u.sack);
  const cr=mb();cr.cyl(0,-.2,0,.07,1.15,'#fff',7).cyl(0,.05,0,.085,.16,'#e5383b',7).cyl(0,.4,0,.085,.16,'#e5383b',7).cyl(0,.75,0,.085,.16,'#e5383b',7).tor(.16,.95,0,.16,.07,'#e5383b');u.crow=cr.mesh();u.crow.position.set(0,-.7,.12);u.crow.rotation.x=1.2;u.arms[0].add(u.crow);
  const mg=mb();mg.tor(0,0,0,.36,.13,'#e5383b').box(-.36,-.5,0,.26,.24,.26,'#fff').box(.36,-.5,0,.26,.24,.26,'#fff');u.mag=mg.mesh();u.mag.position.set(0,2.85,-.1);u.body.add(u.mag);
  const vc=mb();vc.cyl(0,0,-.55,.42,1.1,'#ffc53d',12).cyl(0,1.1,-.55,.3,.2,'#2a2438',12).add(raw('horn',()=>0),'#dfe5f5',.72,.55,1.05,.5,1,.5,Math.PI/2,0,0).cyl(.72,.42,-.1,.13,1,'#2a2438',8,.13,Math.PI/2);u.vac=vc.mesh();u.vac.position.y=.75;u.body.add(u.vac);
  const fl=mb();for(const x of[-.24,.24])fl.cone(x,-.6,-.1,.17,.75,'#ff8a2b',7,Math.PI,0,0,'#ffe28a');u.fl=fl.mesh(MAT.glow,false);u.body.add(u.fl);
  if(L('mech')){const m=makeReindeer({red:1,gold:0});m.scale.setScalar(1.7);m.position.y=-1.4;u.mech=new T.Group();const lg=mb();for(const x of[-.6,.6])for(const z of[-.8,.8])lg.cyl(x,-1.7,z,.2,1.7,'#8c94b8',8).box(x,-1.8,z+.1,.6,.25,.8,'#e5383b');u.mech.add(m,lg.mesh());u.mech.position.y=1.8;g.add(u.mech);u.body.position.y=2.6}
  const ms=[];g.traverse(o=>{if(o.isMesh&&o.material===MAT.std)ms.push(o)});for(const o of ms){o.material=MAT.pl;const h=new T.Mesh(o.geometry,MAT.ghost);h.renderOrder=6;o.add(h)}
  if(PL.g)scene.remove(PL.g);PL.g=g;scene.add(g);
  if(!PL.halo){PL.halo=new T.Mesh(new T.RingGeometry(.85,1.05,28),new T.MeshBasicMaterial({color:'#ffc53d',transparent:true,opacity:.75,depthTest:false}));PL.halo.rotation.x=-Math.PI/2;PL.halo.renderOrder=7;scene.add(PL.halo);
    PL.light=new T.PointLight('#ff9a4a',34,15,1.7);scene.add(PL.light);
    PL.reach=new T.Mesh(new T.RingGeometry(.97,1,56),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.2,depthWrite:false}));PL.reach.rotation.x=-Math.PI/2;scene.add(PL.reach)}
  dressPlayer();
}
function dressPlayer(){const u=PL.g.userData;u.crow.visible=L('crow')>0;u.mag.visible=L('magnet')>0;u.vac.visible=L('vac')>0;u.fl.visible=false}
function animPlayer(dt,t){
  const u=PL.g.userData,fast=S.act.speed>0;PL.g.position.set(PL.x,0,PL.z);PL.g.rotation.y=PL.yaw;
  const mv=PL.mv||0;PL.ph=(PL.ph||0)+dt*(7+Math.min(34,mv)*.62);animBiped(PL.g,PL.ph,PL.run,{f:1});u.body.rotation.x=PL.run*(.08+Math.min(.42,mv*.014));for(const a of u.arms)a.scale.setScalar(1+.08*L('hands'));if(u.mech){u.body.position.y+=2.7;u.mech.position.y=1.8+Math.abs(Math.sin(t*6))*.25*PL.run;u.mech.rotation.z=Math.sin(t*6)*.06*PL.run}
  const f=S.bag.n/D.cap,bs=(.5+f*.75)*(1+L('bag')*.09+L('pocket')*.18);u.sack.scale.setScalar(lerp(u.sack.scale.x,bs,1-Math.exp(-8*dt)));u.sack.rotation.z=Math.sin(t*9)*.06*PL.run;u.sack.position.z=-.5-bs*.22;
  // the wind always blows the flag across the screen, so it can be read whichever way he runs
  const fp=u.cloth;u.flag.position.set(-.5,Math.max(2.35,.85+1.3*u.sack.scale.x)+(u.mag.visible?.6:0),-.35);u.flag.rotation.y=Math.PI/4-PL.yaw+Math.sin(t*1.3)*.12;for(let i=0;i<fp.count;i++){const x=fp.getX(i);fp.setZ(i,Math.sin(x*4-t*(6+PL.run*5))*.09*x)}fp.needsUpdate=true;
  if(PL.grabA>0){PL.grabA-=dt*5;const k=Math.sin(Math.max(0,PL.grabA)*Math.PI);u.arms[0].rotation.x=-1.9*k;u.arms[1].rotation.x=-1.9*k;u.body.scale.set(1+.07*k,1-.1*k,1+.07*k)}else u.body.scale.set(1,1,1);
  if(PL.yoink>0){u.body.rotation.x=1.15*Math.sin(PL.yoink/.32*Math.PI);u.body.position.y+=.5*Math.sin(PL.yoink/.32*Math.PI)}
  if(PL.throwA>0){u.arms[1].rotation.x=-3+3.4*(1-PL.throwA);u.arms[1].rotation.z=.2}else u.arms[1].rotation.z=.25;
  if(mv>10.5&&!PL.inside)for(let i=0;i<(mv>18?2:1);i++)chunk(PL.x+rand(-.6,.6),rand(.3,2.3),PL.z+rand(-.6,.6),L('rocket')?'#ffcf8a':'#e6eeff',{s:.13,v:.3,life:.32,g:0});
  if(PL.house){const k=Math.sin(t*22)*.5;u.arms[0].rotation.x=-1.4+k;u.arms[1].rotation.x=-1.4-k}
  if(MODE==='intro')u.arms[0].rotation.set(-2.68,0,.2);else u.arms[0].rotation.z=-.25; // salute
  if(u.mag.visible){u.mag.rotation.y=t*2;u.mag.position.y=2.9+Math.sin(t*3)*.08}
  u.fl.visible=L('rocket')>0&&PL.run>.3;if(u.fl.visible){u.fl.scale.y=rand(.7,1.3);spark(PL.x,.3,PL.z,pick(['#ff8a2b','#ffd23f']),{v:1,s:.9,life:.4})}
  if(fast&&PL.run>.2)spark(PL.x+rand(-.4,.4),rand(.3,1.8),PL.z+rand(-.4,.4),'#6cc8ff',{v:.4,s:1.1,life:.45,g:0});
  if(L('vac')&&PL.run>.1&&Math.random()<dt*20){const a=PL.yaw+rand(-.6,.6),r=D.reach;fxSuck(PL.x+Math.sin(a)*r,PL.z+Math.cos(a)*r)}
  PL.dust-=dt*PL.run;if(PL.dust<=0&&PL.run>.4){PL.dust=.11;const n=1+Math.round(mv/6);burst(PL.x-Math.sin(PL.yaw)*.4,.12,PL.z-Math.cos(PL.yaw)*.4,n,['#fff','#dfe6ff'],{s:.16+.03*L('shoes'),v:1.7,life:.5,g:7})}
  PL.halo.position.set(PL.x,.14,PL.z);PL.light.position.set(PL.x+1,4,PL.z+1);PL.light.intensity=lerp(PL.light.intensity,PL.inside?95:34,1-Math.exp(-6*dt));PL.reach.position.set(PL.x,.12,PL.z);PL.reach.scale.setScalar(D.reach);
}
const fxSuck=(x,z)=>{if(!SIM)chunk(x,.3,z,'#e8eeff',{s:.13,v:.6,life:.4,g:-4})};

// ---- neighbours
const NPCS=[];
function buildNPCs(){
  const looks=[{hair:'#5a3a20'},{hat:'beanie',hatc:'#e5383b'},{hair:'#c9c4d4'},{hat:'beanie',hatc:'#3a7bd5'},{hair:'#222'},{hat:'santa'},{hair:'#d9812f'}];
  for(let i=0;i<ZONES.length;i++)for(let k=0;k<(i===0?3:2);k++){const r=rng(i*9+k+2),o=r.pick(looks);
    const g=biped({lite:1,skin:r.pick(['#f2b48c','#c98a5e','#8a5a3c','#f6cdb0','#6b4630']),shirt:r.pick(['#2f6fd0','#1f8a5b','#b04fd6','#e08a00','#d94f70']),coat:1,pants:'#2f3355',scarf:r.pick(['#e5383b','#ffc53d','#fff']),...o,s:.92+r(.14)});
    const z=W.zones[i],p=z.free[(r(1)*z.free.length)|0]||[z.cx,z.cz];g.position.set(p[0],0,p[1]);scene.add(g);NPCS.push({g,zi:i,tx:p[0],tz:p[1],wait:r(3),yaw:r(6),sp:1.5+r(.8),say:r(8,20),t:r(9)})}
  // skaters
  for(let k=0;k<3;k++){const g=biped({lite:1,skin:['#f2b48c','#8a5a3c','#f6cdb0'][k],shirt:['#ff7ab8','#19b5b0','#ffc53d'][k],coat:1,pants:'#2f3355',scarf:'#fff',hat:'beanie',hatc:['#b04fd6','#e5383b','#1f8a5b'][k],s:.9});scene.add(g);NPCS.push({g,skate:1,a:k*2.1,r:5+k*2.2,t:k})}
}
function updateNPCs(dt,t){
  const fz=S.act.freeze>0,party=EVT.cur&&EVT.cur.id==='party'?EVT.cur:null;
  for(const n of NPCS){
    const vis=n.skate||W.zones[n.zi].power>.5;n.g.visible=vis;if(!vis||fz)continue;n.t+=dt;
    if(n.skate){n.a+=dt*(.5+n.r*.02);n.g.position.set(48+Math.cos(n.a)*n.r,0,48+Math.sin(n.a)*n.r*.85);n.g.rotation.y=-n.a+Math.sin(n.t*2)*.2;n.g.userData.body.rotation.z=.18+Math.sin(n.t*2)*.1;n.g.userData.legs[0].rotation.x=Math.sin(n.t*2)*.6;n.g.userData.legs[1].rotation.x=-Math.sin(n.t*2)*.6;continue}
    if(party&&party.zi===n.zi){const k=n.t*7;n.g.position.y=Math.abs(Math.sin(k))*.6;n.g.rotation.y+=dt*3;n.g.userData.body.rotation.z=Math.sin(k)*.2;if(Math.random()<dt*.12)bubble(pick(LINES.party),n.g);continue}
    n.g.position.y=0;const dx=n.tx-n.g.position.x,dz=n.tz-n.g.position.z,d=Math.hypot(dx,dz);
    if(d<.5){n.wait-=dt;animBiped(n.g,n.t,0);if(n.wait<=0){const f=W.zones[n.zi].free,p=pick(f);n.tx=p[0];n.tz=p[1];n.wait=rand(1,5)}}
    else{n.yaw=Math.atan2(dx,dz);n.g.position.x+=dx/d*n.sp*dt;n.g.position.z+=dz/d*n.sp*dt;let q=n.yaw-n.g.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));n.g.rotation.y+=q*Math.min(1,dt*7);animBiped(n.g,n.t,.55,{f:8})}
    n.say-=dt;if(n.say<0){n.say=rand(14,34);if(Math.hypot(n.g.position.x-PL.x,n.g.position.z-PL.z)<17)bubble(pick(LINES.idle),n.g)}
  }
}
function heckle(kind){if(SIM||Math.random()>.35||!every('heck',2600))return;let b=null,bd=13;for(const n of NPCS)if(!n.skate&&n.g.visible){const d=Math.hypot(n.g.position.x-PL.x,n.g.position.z-PL.z);if(d<bd){bd=d;b=n}}if(b){b.g.rotation.y=Math.atan2(PL.x-b.g.position.x,PL.z-b.g.position.z);b.tx=b.g.position.x;b.tz=b.g.position.z;b.wait=2.2;b.say=12;bubble(pick(LINES[kind]),b.g)}}

// ---- workforce (visual side of automation; income is computed in game.js)
const WORK={elf:[],bot:[],van:[],drone:[]};
const lowQ=()=>QUALITY==='low';
function buildWorkers(){
  const want={elf:Math.min(L('elf'),lowQ()?5:10),bot:Math.min(L('bot'),lowQ()?4:8),van:Math.min(L('van'),lowQ()?3:6),drone:Math.min(L('drone'),lowQ()?5:10)};
  for(const k in want)while(WORK[k].length<want[k]){const i=WORK[k].length;let g;
    if(k==='elf')g=biped({lite:1,skin:'#f6cdb0',shirt:i%2?'#1f8a5b':'#c81d2c',pants:i%2?'#c81d2c':'#1f8a5b',hat:'elf',hatc:i%2?'#1f8a5b':'#c81d2c',ears:1,belt:'#2a2438',boot:'#ffc53d',big:1,s:.72});
    else g={bot:makeBot,van:makeVan,drone:makeDrone}[k]();
    if(k==='elf'){const s=mb();s.ball(0,1.2,-.6,.6,'#c9a06a',{lo:1});g.userData.bag=s.mesh();g.userData.body.add(g.userData.bag)}
    g.position.set(HOP.x+rand(-3,3),0,HOP.z+6);scene.add(g);if(!SIM)popIn(g);WORK[k].push({g,st:0,t:rand(2),w:0,i,s:rand(192),h:null})}
}
const ring=s=>{s=((s%192)+192)%192;const k=s/48|0,q=s%48-24;return k===0?[q,24]:k===1?[24,-q]:k===2?[-q,-24]:[-24,q]};
const ringOf=(x,z)=>{x=clamp(x,-24,24);z=clamp(z,-24,24);if(z===24)return x+24;if(x===24)return 48+24-z;if(z===-24)return 96+24-x;return 144+z+24};
const randHouse=()=>{const zs=openZones();return pick(W.zones[pick(zs)].houses)};
function updateWorkers(dt,t){
  if(S.act.freeze>0)return;const strike=EVT.cur&&EVT.cur.id==='strike',bliz=EVT.cur&&EVT.cur.id==='blizzard',boost=1+.25*L('belt')+(S.act.speed>0?.5:0);
  WORK.elf.forEach((a,i)=>{const g=a.g;if(strike){const an=i/WORK.elf.length*TAU+t*.6,r=3.3,cx=-3,cz=13;const x=cx+Math.cos(an)*r,z=cz+Math.sin(an)*r;g.position.x=lerp(g.position.x,x,dt*2);g.position.z=lerp(g.position.z,z,dt*2);g.rotation.y=-an;animBiped(g,t+i,.7,{f:9});a.st=0;return}
    const sp=(4.2+L('espresso')*2.2)*boost;let tx,tz;if(!a.h){a.h=randHouse();a.st=0}
    if(a.st===0){tx=a.h.door.x+Math.sin(i*2)*1.2;tz=a.h.door.z+Math.cos(i*2)*1.2}else{tx=HOP.x-1.2+(i%5)*.6;tz=HOP.z+2}
    const dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
    if(d<.7){a.w+=dt;if(a.st===0&&a.w>.5){a.st=1;a.w=0;if(!SIM)for(let k=0;k<3;k++)fly(a.h.door.x,1.2,a.h.door.z,()=>({x:g.position.x,y:1.4,z:g.position.z}),{delay:k*.07,dur:.35,s:.45,arc:1.4})}
      else if(a.st===1&&a.w>.3){a.st=0;a.w=0;for(let k=0;k<3;k++)fly(g.position.x,1.4,g.position.z,HOP,{delay:k*.07,dur:.4,s:.45,arc:2,done:hopHit});a.h=null}animBiped(g,t+i,0)}
    else{const v=Math.min(d,sp*dt);g.position.x+=dx/d*v;g.position.z+=dz/d*v;let q=Math.atan2(dx,dz)-g.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));g.rotation.y+=q*Math.min(1,dt*9);animBiped(g,t+i,1,{f:9+L('espresso')*4})}
    g.userData.bag.scale.setScalar(a.st?1.15:.45)});
  WORK.bot.forEach((a,i)=>{const g=a.g;if(!a.tx||a.w<=0){const z=W.zones[openZones()[(i+(a.n=(a.n||0)+1)*((i%2)*2+1))%openZones().length]];if(!a.tx){g.position.set(z.cx,0,z.cz)}
      const p=pick(z.free);a.tx=p[0];a.tz=p[1];a.w=6}
    const dx=a.tx-g.position.x,dz=a.tz-g.position.z,d=Math.hypot(dx,dz);a.w-=dt;if(d>30){g.position.set(a.tx,0,a.tz)}else if(d>.4){const sp=5*boost;g.position.x+=dx/d*sp*dt;g.position.z+=dz/d*sp*dt;let q=Math.atan2(dx,dz)-g.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));g.rotation.y+=q*Math.min(1,dt*6)}else a.w-=dt*4;
    a.t-=dt*(1+L('ml')*.5);const A=g.userData.arm;A.rotation.x=a.t<.25?-2.2*(1-a.t/.25):lerp(A.rotation.x,0,dt*6);
    if(a.t<=0){a.t=rand(1.1,1.9);const px=g.position.x,pz=g.position.z;for(let k=0;k<2+L('ml');k++)fly(px,1.4,pz,HOP,{delay:k*.09,dur:1.35,arc:13,s:.7,done:hopHit})}});
  WORK.van.forEach((a,i)=>{const g=a.g,sp=11*boost;if(!a.h){a.h=randHouse();a.go=ringOf(W.zones[a.h.zi].cx,W.zones[a.h.zi].cz)+rand(-7,7);a.st=0}
    const goal=a.st===0?a.go:24+i*2;let d=((goal-a.s+96)%192+192)%192-96;const dir=Math.sign(d);
    if(Math.abs(d)>.6){a.s+=dir*Math.min(Math.abs(d),sp*dt);a.w=0}else{a.w+=dt;if(a.w>.35&&!a.f){a.f=1;if(a.st===0)for(let k=0;k<6;k++)fly(a.h.door.x,1.2,a.h.door.z,()=>({x:g.position.x,y:2.6,z:g.position.z}),{delay:k*.08,dur:.8,arc:7});else for(let k=0;k<6;k++)fly(g.position.x,2.6,g.position.z,HOP,{delay:k*.06,dur:.7,arc:6,done:hopHit})}if(a.w>1){a.f=0;a.w=0;if(a.st===1)a.h=null;else a.st=1}}
    const p=ring(a.s),q=ring(a.s+dir*.8);const off=dir>0?1.15:-1.15,nx=q[0]-p[0],nz=q[1]-p[1],l=Math.hypot(nx,nz)||1;g.position.set(p[0]-nz/l*off*dir,Math.abs(Math.sin(t*20+i))*.04,p[1]+nx/l*off*dir);let yq=Math.atan2(nx,nz)-g.rotation.y;yq=Math.atan2(Math.sin(yq),Math.cos(yq));g.rotation.y+=yq*Math.min(1,dt*8)});
  WORK.drone.forEach((a,i)=>{const g=a.g,sp=(bliz?6:15)*boost;if(!a.h){a.h=randHouse();a.st=0}const tx=a.st===0?a.h.chim.x:HOP.x,tz=a.st===0?a.h.chim.z:HOP.z,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
    g.position.y=lerp(g.position.y,11+i*.35+Math.sin(t*3+i)*.5,dt*2);if(d>1.4){g.position.x+=dx/d*Math.min(d,sp*dt);g.position.z+=dz/d*Math.min(d,sp*dt);g.rotation.y=Math.atan2(dx,dz);g.rotation.x=.25}
    else{g.rotation.x=0;a.w+=dt;if(a.w>.3){a.w=0;if(a.st===0){a.st=1;for(let k=0;k<4;k++)fly(a.h.chim.x,a.h.chim.y,a.h.chim.z,()=>g.position,{delay:k*.05,dur:.4,arc:0})}else{a.st=0;a.h=null;for(let k=0;k<4;k++)fly(g.position.x,g.position.y,g.position.z,HOP,{delay:k*.06,dur:.45,arc:0,done:hopHit})}}}
    if(bliz){g.rotation.z=Math.sin(t*9+i)*.4}else g.rotation.z=0;g.children[1].rotation.y=0});
  W.towers.forEach((w,i)=>{const h=w.g.userData.head;h.rotation.y+=dt*1.6;w.t=(w.t||0)-dt;if(w.t<=0&&!SIM){w.t=lowQ()?.14:.07;const H=pick(W.zones[w.zi].houses);if(FX.F.length<340)fly(H.x+rand(-3,3),H.top*.6,H.z+rand(-3,3),{x:w.x,y:8.6,z:w.z},{dur:.8,arc:4,s:.75,done:()=>{if(Math.random()<.5)fly(w.x,8.6,w.z,HOP,{dur:1.1,arc:5,s:.7,done:hopHit})}})}});
  if(L('mother')){if(!W.ship){const g=W.ship=new T.Group(),b=mb();b.ball(0,0,0,7,'#c81d2c',{sy:.42,sz:1.5}).ball(0,0,0,7.1,'#fff6e6',{sy:.3,sz:1.46}).box(0,-3.8,0,3,1.6,7,'#3b3f63').box(0,1,-9,.4,5,4,'#1f8a5b').box(0,0,-9,7,.4,4,'#1f8a5b');for(const x of[-3.4,3.4])b.cyl(x,-3,-3,.8,3,'#8c94b8',10,.8,Math.PI/2);g.add(b.mesh());const pts=[];for(let k=0;k<30;k++){const an=k*TAU/30;pts.push([Math.cos(an)*7,-.4,Math.sin(an)*10.4,XMAS[k%5],2])}g.add(glowPoints(pts,1));W.beam=new T.Mesh(new T.ConeGeometry(6,17,24,1,true),new T.MeshBasicMaterial({color:'#8affc9',transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));W.beam.position.y=-11;g.add(W.beam);scene.add(g);if(!SIM)popIn(g)}
    const a=t*.12;W.ship.position.set(Math.cos(a)*40,20+Math.sin(t*.8)*.8,Math.sin(a)*40);W.ship.rotation.y=-a;W.sT=(W.sT||0)-dt;if(W.sT<=0&&!SIM&&FX.F.length<420){W.sT=.05;const x=W.ship.position.x+rand(-6,6),z=W.ship.position.z+rand(-6,6);fly(x,.5,z,()=>({x:W.ship.position.x,y:16,z:W.ship.position.z}),{dur:1,arc:0,s:.8,done:()=>{if(Math.random()<.3)fly(W.ship.position.x,16,W.ship.position.z,HOP,{dur:1.2,arc:2,s:.7,done:hopHit})}})}}
}
// Keep passing vans and elves from blocking the cutscene camera.
function clearShot(){const boss=MODE==='boss';for(const k of['van','elf'])for(const a of WORK[k]){const p=a.g.position;a.g.visible=!boss||Math.hypot(p.x-BS.cp.x,p.z-BS.cp.z)>(k==='van'?17:15)}}
function hopHit(){W.hopP=1;if(!SIM&&Math.random()<.25)burst(HOP.x,3.4,HOP.z,1,['#fff','#ffd23f'],{s:.12,v:2.5,life:.4})}
function animHQ(dt,t){const h=W.hq;if(h.fire)h.fire.scale.set(1+Math.sin(t*13)*.12,1+Math.sin(t*17)*.2,1);if(h.dish)h.dish.rotation.y=t*.6;if(h.radar2)h.radar2.rotation.y=t*2;if(h.gem)h.gem.rotation.y=t*1.3;if(h.gouge)h.gouge.scale.setScalar(1+Math.sin(t*4)*.04);if(h.ring)h.ring.rotation.z=t*2;if(h.laser){h.laser.position.x=Math.sin(t*.3)*50;h.laser.position.z=Math.cos(t*.23)*50}
  if(h.beams)h.beams.forEach((b,i)=>b.rotation.y=Math.sin(t*.5+i*2)*1.4+i*2.6);if(h.flash){h.ft=(h.ft||0)-dt;if(h.ft<0){h.ft=rand(.5,2.2);h.flash.material.opacity=1}h.flash.material.opacity*=Math.exp(-dt*9)}
  if(h.gavel){h.gp=Math.max(0,(h.gp||0)-dt*5);h.gavel.rotation.x=-.9+Math.sin(h.gp*Math.PI)*1.1}W.hopP=Math.max(0,(W.hopP||0)-dt*4);h.hop.material.opacity=W.hopP*.8}

// ---- ambient Santa fly-by
const SANTA={g:null,t:-1,next:26,hits:0,cd:0,wob:0,stuck:[]};
function santaFly(drop){if(SIM)return;if(!SANTA.g){SANTA.g=makeSleigh(false);SANTA.g.scale.setScalar(.8);scene.add(SANTA.g)}for(const m of SANTA.stuck)SANTA.g.remove(m);SANTA.stuck=[];SANTA.hits=0;SANTA.wob=0;SANTA.t=0;SANTA.drop=drop;SANTA.ox=PL.x;SANTA.oz=PL.z;SANTA.flip=Math.random()<.5?1:-1;SFX.hoho()}
function updateSanta(dt,t){if(S.act.freeze>0)return;SANTA.next-=dt;if(SANTA.next<0&&SANTA.t<0){SANTA.next=rand(50,80);santaFly(0)}
  if(SANTA.t<0){if(SANTA.g)SANTA.g.visible=false;return}SANTA.g.visible=true;SANTA.t+=dt/(SANTA.hits>=8?5:11.5);SANTA.wob=Math.max(0,SANTA.wob-dt*1.3);const wb=Math.sin(SANTA.wob*22)*SANTA.wob;const u_=SANTA.t*2-1,k=.42*u_+.58*u_**3,a=SANTA.flip;const x=SANTA.ox-1+k*46*a,z=SANTA.oz-1-k*46*a;SANTA.g.position.set(x,10.6+Math.sin(SANTA.t*9)*.7,z);SANTA.g.rotation.set(Math.sin(SANTA.t*9)*-.08+wb*.12,Math.atan2(a,-a),wb*.4);
  SANTA.g.userData.deer.forEach((d,i)=>{d.position.y=.1+Math.sin(t*9+i)*.22;d.rotation.x=Math.sin(t*9+i)*.12});for(let i=0;i<2;i++)spark(x-a*2+rand(-1,1),10.7+rand(-.5,.5),z+a*2+rand(-1,1),pick(['#ffe28a','#fff','#ff9ad9']),{v:.7,g:1.2,s:1.1,life:1.3});
  if(SANTA.t>=1)SANTA.t=-1}
