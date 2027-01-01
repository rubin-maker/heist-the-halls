// ---------- Break-ins: open-top living rooms, the kids inside, and snowballs for Santa ----------
const HOMES=[];
const toW=(H,lx,lz)=>H.face?{x:H.x+lz,z:H.z-lx}:{x:H.x+lx,z:H.z+lz};
const toL=(H,x,z)=>H.face?{x:H.z-z,z:x-H.x}:{x:x-H.x,z:z-H.z};
const DOORW=1.6;
function buildInterior(H){
  const g=new T.Group(),b=mb(),gl=mb(),pts=[],w=H.w,d=H.d,r=rng(H.zi*31+H.hi*7+3),s=H.face?1:-1,rich=H.zi>=3;
  const paper=r.pick(['#8fb8dd','#e39c9c','#9fcfa8','#d3b0e4','#edc884']),low=H.wall,wood=rich?'#9a6440':'#b98252';
  b.box(0,0,0,w,.07,d,wood);for(let i=1;i<7;i++)b.box(0,.07,-d/2+i*d/7,w,.012,.05,'#8a5a38');
  // tall walls at the back, knee-high ones toward the camera
  b.box(0,0,-d/2,w+.3,3.4,.25,paper).box(0,.05,-d/2+.16,w,.36,.08,'#fff6e6').box(0,3.4,-d/2,w+.5,.16,.42,'#fff6e6');
  b.box(s*w/2,0,0,.25,3.4,d+.2,paper).box(s*(w/2-.16),.05,0,.08,.36,d,'#fff6e6').box(s*w/2,3.4,0,.42,.16,d+.4,'#fff6e6');
  b.box(-s*w/2,0,0,.25,.75,d+.2,low).box(-s*w/2,.75,0,.4,.14,d+.4,SNOW);
  const fl=w/2-DOORW;for(const q of[-1,1])b.box(q*(DOORW+fl/2),0,d/2,fl,.75,.25,low).box(q*(DOORW+fl/2),.75,d/2,fl+.1,.14,.4,SNOW).box(q*DOORW,0,d/2,.25,1.25,.4,'#fff6e6');
  b.box(0,0,d/2+.9,2.6,.12,1.5,'#a7a2c4');
  // rug, sofa, fireplace, pictures, toys
  b.cyl(0,.07,.35,1.75,.03,'#c81d2c',22).cyl(0,.07,.35,1.45,.045,'#fff6e6',22).cyl(0,.07,.35,1.1,.06,'#1f8a5b',22);
  const sx=-s*(w/2-.85),sc=r.pick(['#3f7fd0','#7a4fb5','#2f9a66','#d97a2b']);b.box(sx,.07,-.5,1.1,.5,2.5,sc).box(sx-s*.42,.4,-.5,.32,.85,2.5,sc).box(sx,.4,-1.65,1.1,.45,.26,sc).box(sx,.4,.65,1.1,.45,.26,sc).box(sx+s*.05,.57,-1,.7,.18,.8,'#fff6e6').box(sx+s*.05,.57,0,.7,.18,.8,'#fff6e6');
  const fx=-s*.9,fz=-d/2+.45;b.box(fx,.07,fz,2.1,1.7,.7,'#a4564e').box(fx,1.77,fz+.05,2.5,.18,.95,rich?'#ffc53d':'#fff6e6').box(fx,1.9,fz-.1,1.3,1.5,.45,'#a4564e').box(fx,.12,fz+.3,1.2,1.05,.16,'#1b1020');
  gl.cone(fx-.22,.16,fz+.42,.2,.6,'#ff8a2b',6).cone(fx+.2,.16,fz+.42,.22,.72,'#ffb02e',6).cone(fx,.16,fz+.46,.16,.45,'#fff0a8',6);
  for(let i=0;i<3;i++)b.box(fx-.7+i*.7,1.2,fz+.5,.24,.5,.14,['#e5383b','#1f8a5b','#2f6fd0'][i]).box(fx-.62+i*.7,1.12,fz+.55,.34,.18,.14,'#fff').box(fx-.7+i*.7,1.66,fz+.5,.3,.12,.17,'#fff');
  for(let i=0;i<2;i++)b.box(s*(w/2-.16),1.5+i*.25,.3+i*1.4,.07,.9,.8,rich?'#ffc53d':'#6d4630').box(s*(w/2-.2),1.58+i*.25,.3+i*1.4,.06,.74,.64,r.pick(['#ffe28a','#9fd0ff','#ffb3c7']));
  if(H.zi>=1)b.box(-s*(w/2-1.1)*.98,.07,-d/2+.6,1.3,.5,.55,'#6d4630').box(-s*(w/2-1.1),.62,-d/2+.6,1.35,.85,.12,'#17131f'),gl.box(-s*(w/2-1.1),.69,-d/2+.68,1.18,.7,.03,'#7fd8ff');
  for(let i=0;i<5;i++)b.box(r(-1.6,1.6),.08,r(.4,d/2-.8),.24,.24,.24,r.pick(XMAS),r(3));
  b.cyl(fx+s*1.75,.07,-d/2+.7,.3,.55,'#8a5a3c',8).cyl(fx+s*1.75,.62,-d/2+.7,.42,.06,'#fff6e6',12).cyl(fx+s*1.65,.68,-d/2+.7,.09,.24,'#fff',8).ball(fx+s*1.95,.72,-d/2+.75,.11,'#c98a45',{sy:.5,lo:1});
  pts.push([fx,.7,fz+.9,'#ff8a2b',3.2]);for(let i=0;i<9;i++)pts.push([-w/2+.4+i*(w-.8)/8,3.15-Math.sin(i*Math.PI/2)*.12,-d/2+.25,XMAS[i%5],1]);for(let i=0;i<7;i++)pts.push([s*(w/2-.25),3.15-Math.sin(i*Math.PI/2)*.12,-d/2+.5+i*(d-1)/6,XMAS[(i+2)%5],1]);
  g.add(b.mesh(),gl.mesh(MAT.glow,false),glowPoints(pts,.8));
  const tx=s*(w/2-1.35),tz=-d/2+1.35,tr=xmasTree(2.9,H.hi+H.zi*5+2,rich?'#fff2b0':'#ffd94a');tr.position.set(tx,.07,tz);g.add(tr);
  g.add(decals([[0,.4,3.4,'#ffb45c',.75,.17],[fx,-d/2+1.6,2.2,'#ff8a2b',.8,.18]]));
  // the front door, kicked flat
  const db=mb();db.box(0,0,0,1.5,2.3,.14,'#a3212e').box(-.36,1.3,.02,.5,.7,.16,'#8a1a26').box(.36,1.3,.02,.5,.7,.16,'#8a1a26').box(-.36,.3,.02,.5,.7,.16,'#8a1a26').box(.36,.3,.02,.5,.7,.16,'#8a1a26').ball(.6,1.1,.12,.09,'#ffc53d').tor(0,1.7,.12,.32,.1,'#2f9a66');
  const door=db.mesh();door.position.set(0,.12,d/2-.1);g.add(door);
  g.position.set(H.x,0,H.z);g.rotation.y=H.face?Math.PI/2:0;
  const near_=[[tx-s*1.35,tz+.1],[tx-s*1,tz+1.05],[tx,tz+1.35],[tx-s*1.95,tz+1],[tx-s*.5,tz+2.2],[tx-s*1.6,tz+2],[-s*1.2,.9],[.6*s,1.7],[-s*.4,-.6],[-s*1.7,1.8]];
  return{g,door,tree:{x:tx,z:tz},sofa:{x:sx,z:-.5},fire:{x:fx,z:fz},spots:near_};
}
const PJ=['#7fc4ff','#ff9ec4','#a5e08a','#ffd76a','#c9a6ff','#ff9a6a'];
function makeKid(i){
  const c=PJ[i%PJ.length],hat=i%3===0;
  const g=biped({skin:pick(['#f2b48c','#c98a5e','#8a5a3c','#f6cdb0','#6b4630']),shirt:c,pants:c,boot:'#fff',big:1,s:.66,...(hat?{hat:'santa',hatc:c}:{hair:pick(['#5a3a20','#222','#d9812f','#e8c56a'])})});
  const hy=.56,m=mb();m.ball(0,hy*.4,hy*.88,.19,'#6b1522',{sy:1.15,sz:.6}).ball(0,hy*.24,hy*1.0,.09,'#ff7f8f',{sy:.6,sz:.5});for(const q of[-1,1])m.box(q*.2,hy*.35,hy*.93,.09,.34,.06,'#8fdcff').box(q*.18,hy*1.18,hy*.86,.2,.06,.08,'#3a2020',0,0,-q*.45);
  const cry=m.mesh();cry.visible=false;g.userData.head.add(cry);g.userData.cry=cry;
  const t=mb();t.ball(0,0,0,.24,'#b07a45').ball(0,.3,0,.19,'#b07a45').ball(-.14,.45,0,.08,'#b07a45').ball(.14,.45,0,.08,'#b07a45').ball(0,.27,.17,.07,'#f0d3a8');const ted=t.mesh();ted.position.set(0,-.8,.1);ted.rotation.x=1.4;g.userData.arms[0].add(ted);
  return g}
function lootFor(h){const party=evt('party')&&evt('party').zi===h.zi?3:1;return Math.max(2,Math.round(ZONES[h.zi].loot*D.loot*party*rand(.85,1.15)))}
function openHome(H){
  const I=buildInterior(H),h={H,...I,t:0,kids:[],cry:false,out:0,phase:'in',loot:0};H.home=h;H.cool=999;H.wob=0;S.broken++;scene.add(I.g);popIn(I.g);HOMES.push(h);
  // walls you can bump into, with a gap at the door
  H.blk.off=true;const ad=(lx,lz,ax,az)=>{const p=toW(H,lx,lz);return{x:p.x,z:p.z,ax:H.face?az:ax,az:H.face?ax:az}},w=H.w,d=H.d,fl=w/2-DOORW;
  h.walls=[ad(0,-d/2+.3,w/2+.2,.5),ad(-w/2,0,.15,d/2+.1),ad(w/2,0,.15,d/2+.1),ad(-(DOORW+fl/2),d/2,fl/2,.15),ad(DOORW+fl/2,d/2,fl/2,.15),ad(I.tree.x,I.tree.z,.35,.35),ad(I.sofa.x,I.sofa.z,.35,1)];W.blocks.push(...h.walls);
  // presents: a few boxes, each worth its share of the haul
  const n=lootFor(H),k=Math.min(n,I.spots.length);for(let i=0;i<k;i++){const p=toW(H,...I.spots[i]),c=Math.floor(n/k)+(i<n%k?1:0),o=spawnGround(p.x,p.z,H.zi,{type:rollType(H.zi,1.5),gold:Math.random()<.012*D.luck*c});if(o){W.zones[H.zi].present--;o.inn=H;o.c=c;o.y=.08;h.loot++}}
  const kn=H.zi>=2?3:2;for(let i=0;i<kn;i++){const g=makeKid(H.hi+H.zi*3+i+S.broken),sd=H.face?1:-1,l=[[sd*2.5,1.5],[-sd*2,1.9],[-sd*1,-1]][i],p=toW(H,l[0],l[1]);g.position.set(p.x,.08,p.z);scene.add(g);h.kids.push({g,l:{x:l[0],z:l[1]},i,t:rand(9),sp:rand(4.6,5.8),tear:0,say:rand(.2,1.6)})}
  setPx();PL.goto={...toW(H,0,.6)};
  SFX.break_();SFX.thud();shake(.35);const dp=toW(H,0,d/2);burst(dp.x,1.3,dp.z,24,['#a86a3c','#fff','#a3212e'],{s:.26,v:6});burst(H.x,2.5,H.z,18,['#fff','#dfe6ff'],{s:.4,v:7});floatText('BREAK-IN!',dp.x,3.6,dp.z,'legend',1.5);
  if(h.kids[0])setTimeout(()=>HOMES.includes(h)&&!h.cry&&bubble('Santa?!',h.kids[0].g,1.3),260);
  tut('house');if(Math.random()<.03*D.luck)jackpot(dp.x,dp.z);
}
let kl=0;const kidLine=()=>LINES.kids[kl=(kl+1+(Math.random()*4|0))%LINES.kids.length]; // never the same line twice in a row
function startCrying(h){if(h.cry)return;h.cry=true;S.kids=(S.kids||0)+h.kids.length;SFX.waah(1);const p=h.H;floatText(h.kids.length+' kids crying',p.x,4.4,p.z,'tears',1.8);bubble(kidLine(),pick(h.kids).g,2)}
const homeHas=(h,x,z,m=0)=>{const l=toL(h.H,x,z);return Math.abs(l.x)<h.H.w/2+m&&Math.abs(l.z)<h.H.d/2+m};
function tear(k,sc=1){const g=k.g;for(const q of[-1,1]){const a=g.rotation.y+q*1.15;if(FX.ch.length<640)FX.ch.push({x:g.position.x+Math.sin(a)*.25,y:g.position.y+1.5,z:g.position.z+Math.cos(a)*.25,vx:Math.sin(a)*rand(1.4,2.4),vy:rand(2.4,3.6),vz:Math.cos(a)*rand(1.4,2.4),c:C(Math.random()<.7?'#3fb4ff':'#a9e4ff'),s:rand(.11,.19)*sc,l:0,max:.75,g:12,r:0,rv:0,drag:0})}}
function updateHomes(dt,t){
  PL.inside=null;
  for(let n=HOMES.length-1;n>=0;n--){const h=HOMES[n],H=h.H;h.t+=dt;
    // shell folds away as the room pops up
    if(h.phase!=='shut'){const k=clamp(h.t/.24,0,1);H.g.scale.set(1,Math.max(.01,1-k*k),1);H.g.visible=k<1}
    h.door.rotation.x=-Math.PI/2*ease.inn(clamp(h.t/.22,0,1));
    const inside=homeHas(h,PL.x,PL.z);if(inside)PL.inside=h;
    let left=0;for(const g of FX.G)if(g.inn===H)left++;
    if(!h.cry&&h.t>.5&&(left<h.loot||h.t>2.6))startCrying(h);
    if(L('house')&&h.t>.3&&!h.suck&&left){h.suck=1;SFX.suck();let got=0;for(let i=FX.G.length-1;i>=0;i--)if(FX.G[i].inn===H&&S.bag.n<D.cap)got+=grabAt(i);if(got)floatText('+'+got+' presents',H.x,5,H.z,'big',1.5)}
    const away=!homeHas(h,PL.x,PL.z,1.4);h.out=away?h.out+dt:0;
    if(h.phase==='in'&&(h.out>3.2&&!left||h.out>1&&h.t>45||h.out>26)){h.phase='home';h.ht=0}
    if(h.phase==='home'){h.ht+=dt;if(!away&&h.kids.length)h.phase='in';else if((!h.kids.length||h.ht>7)&&away){h.phase='shut';h.st=0;for(let i=FX.G.length-1;i>=0;i--)if(FX.G[i].inn===H){W.zones[H.zi].present++;removeGround(i)}for(const k of h.kids)dropModel(k.g);h.kids=[]}}
    if(h.phase==='shut'){h.st+=dt/.4;const k=Math.min(1,h.st);h.g.scale.y=Math.max(.01,1-k*1.6);H.g.visible=k>.35;H.g.scale.set(1,Math.max(.01,ease.back(clamp((k-.35)/.65,0,1))),1);if(k>=1){endHome(n);continue}}
    for(let i=h.kids.length-1;i>=0;i--)updateKid(h,h.kids[i],i,dt,t,inside);
    if(h.cry&&h.kids.length&&every('waah',620)){const d=Math.hypot(PL.x-H.x,PL.z-H.z);if(d<24)SFX.waah(1-d/26)}}
}
function updateKid(h,k,i,dt,t,inside){
  const H=h.H,g=k.g,l=toL(H,g.position.x,g.position.z),d=H.d;k.t+=dt;let gx,gz,goalIn=true;
  if(h.phase==='home'){gx=0;gz=0}
  else if(inside||!h.cry){const a=h.cry?k.t*2.2+i*2:0;gx=k.l.x+(h.cry?Math.cos(a)*.55:0);gz=k.l.z+(h.cry?Math.sin(a)*.55:0)}
  else{goalIn=false;const p=toL(H,PL.x,PL.z),far=Math.hypot(p.x,p.z-d/2)>12||h.out>9;gx=far?-1.5+i*1.5:p.x+(i-1)*1.1;gz=far?d/2+2.2+(i%2)*.7:p.z+.9*(i%2)}
  const kin=l.z<d/2-.05&&Math.abs(l.x)<H.w/2;
  if(kin!==goalIn){if(goalIn){if(Math.abs(l.x)>.8||l.z>d/2+1.4){gx=0;gz=d/2+1}else{gx=0;gz=d/2-1}}else if(Math.abs(l.x)>.9){gx=0;gz=d/2-.9}else gz=d/2+1.5,gx=l.x*.5}
  if(h.phase==='home'&&kin&&l.z<d/2-.6){burst(g.position.x,.6,g.position.z,5,'#fff',{s:.2,v:2});dropModel(g);h.kids.splice(i,1);return}
  const dx=gx-l.x,dz=gz-l.z,q=Math.hypot(dx,dz),mv=q>.75||(q>.12&&h.cry&&inside);
  if(mv){const v=Math.min(q,k.sp*(h.phase==='home'?1.4:inside?.35:1.15)*dt),p=toW(H,l.x+dx/q*v,l.z+dz/q*v);g.position.x=p.x;g.position.z=p.z}
  const w=toW(H,gx,gz),yaw=mv&&!(inside&&h.cry)?Math.atan2(w.x-g.position.x,w.z-g.position.z):Math.atan2(PL.x-g.position.x,PL.z-g.position.z);let y=yaw-g.rotation.y;y=Math.atan2(Math.sin(y),Math.cos(y));g.rotation.y+=y*Math.min(1,dt*9);
  animBiped(g,k.t+i,mv?.8:0,{f:15});const u=g.userData;u.cry.visible=h.cry;
  if(h.cry){const s=Math.sin(k.t*17+i*2);u.arms[0].rotation.x=-2.5+s*.45;u.arms[1].rotation.x=-2.5-s*.45;u.head.rotation.x=-.42+Math.sin(k.t*9)*.1;u.cry.scale.y=1+Math.sin(k.t*13)*.12;g.position.y=(kin?.08:0)+Math.abs(Math.sin(k.t*10+i))*.22;
    k.tear-=dt;if(k.tear<=0){k.tear=.055;tear(k)}k.say-=dt;if(k.say<0){k.say=rand(2.6,5);if(Math.hypot(PL.x-g.position.x,PL.z-g.position.z)<16)bubble(kidLine(),g,1.8)}}
  else{u.arms[0].rotation.x=u.arms[1].rotation.x=-2.2+Math.sin(k.t*12)*.3;g.position.y=.08+Math.abs(Math.sin(k.t*8+i))*.3} // happy hopping: they think it is Santa
}
function dropModel(g){scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isPoints){const i=GLOWS.indexOf(o.material);if(i>=0)GLOWS.splice(i,1);o.material.dispose()}else if(o.material&&o.material.map===MAT.gtex)o.material.dispose()})}
function endHome(n){const h=HOMES[n],H=h.H;dropModel(h.g);for(const k of h.kids)dropModel(k.g);W.blocks=W.blocks.filter(b=>!h.walls.includes(b));H.blk.off=false;H.home=null;H.cool=38/D.restock*rand(.9,1.15);H.g.visible=true;H.g.scale.set(1,1,1);for(let i=FX.G.length-1;i>=0;i--)if(FX.G[i].inn===H){W.zones[H.zi].present++;removeGround(i)}HOMES.splice(n,1);if(PL.inside===h)PL.inside=null}
const closeHomes=()=>{while(HOMES.length)endHome(HOMES.length-1)};

// ---- snowballs for Santa
const BALLS=[],BALLP=[];
const ballMesh=()=>mb().ball(0,0,0,.55,'#ffffff',{lo:1}).ball(.2,.16,.12,.38,'#e3ecff',{lo:1}).ball(-.2,-.12,-.1,.4,'#f4f7ff',{lo:1}).mesh(MAT.std,false);
const splatMesh=()=>mb().ball(0,0,0,.62,'#ffffff',{lo:1,sz:.32}).ball(.42,.3,0,.27,'#eef3ff',{lo:1,sz:.4}).ball(-.45,.18,0,.24,'#eef3ff',{lo:1,sz:.4}).ball(.1,-.52,0,.28,'#eef3ff',{lo:1,sz:.4}).mesh(MAT.std,false);
function getBall(){let s=BALLP.pop();if(!s){s=new T.Group();s.add(ballMesh(),glowSprite('#cfe2ff',2.6,.4))}scene.add(s);return s}
const santaUp=()=>SANTA.g&&SANTA.t>=0&&SANTA.t<1&&MODE==='play';
function santaAt(x,y){if(!santaUp())return false;const p=SANTA.g.position,q=project(p.x,p.y+1,p.z);return q.on&&Math.hypot(q.x-x,q.y-y)<Math.max(80,innerHeight*.12)}
function throwSnow(sure){
  if(!santaUp()||SANTA.cd>0||SANTA.hits>=8)return false;SANTA.cd=.5;const p=SANTA.g.position,d=Math.hypot(p.x-PL.x,p.z-PL.z);
  if(d>36){if(every('far',900))floatText('Too far!',PL.x,3.2,PL.z,'warn',.8);return false}
  const s=getBall();s.scale.setScalar(1.25);BALLS.push({s,x:PL.x,y:2.4,z:PL.z,t:0,dur:.28+d/75,hit:sure||Math.random()<.88,ox:rand(-4,4),oy:rand(2.5,4)});
  PL.yaw=Math.atan2(p.x-PL.x,p.z-PL.z);PL.throwA=1;SFX.whoosh();return true}
function updateBalls(dt,t){
  if(SANTA.cd>0)SANTA.cd-=dt;if(PL.throwA>0)PL.throwA=Math.max(0,PL.throwA-dt*4);
  if(IN.keys.KeyF&&santaUp()&&!UI.tree)throwSnow();
  for(let i=BALLS.length-1;i>=0;i--){const q=BALLS[i];q.t+=dt/q.dur;const p=SANTA.g?SANTA.g.position:null;if(p&&q.t<1){q.tx=p.x+(q.hit?0:q.ox);q.ty=p.y+(q.hit?1.2:q.oy);q.tz=p.z}
    const k=q.t,x=lerp(q.x,q.tx??q.x,k),y=lerp(q.y,q.ty??9,k)+Math.sin(Math.min(1,k)*Math.PI)*1.6,z=lerp(q.z,q.tz??q.z,k);q.s.position.set(x,y,z);q.s.children[0].rotation.set(.5,t*6,t*15);q.sp=(q.sp||0)-dt;if(q.sp<=0){q.sp=.045;spark(x,y,z,pick(['#dfeaff','#ffffff']),{v:.5,s:.8,life:.35})}
    if(k>=1&&q.hit||k>1.7){scene.remove(q.s);BALLP.push(q.s);BALLS.splice(i,1);if(q.hit)hitSanta(x,y,z)}else if(!q.hit&&k>=1&&!q.m){q.m=1;floatText('Missed!',x,y,z,'warn',.8)}}
  const on=santaUp();cls($id('snow'),'on',on&&S.tut!==0);cls(document.body,'santa',on);if(on)[...$id('tally').children].forEach((e,i)=>cls(e,'on',i<(SANTA.hits||0)));
}
function hitSanta(x,y,z){
  if(!SANTA.g||!SANTA.g.visible)return;SANTA.hits=(SANTA.hits||0)+1;S.santaHits=(S.santaHits||0)+1;SANTA.wob=1;SFX.thud();shake(.12);sparks(x,y,z,12,['#cfe2ff','#fff'],{v:6,s:1.2,life:.7});burst(x,y,z,20,['#fff','#e3ecff','#fff'],{s:.24,v:5});
  const m=splatMesh();m.scale.setScalar(rand(.8,1.05));const sd=Math.random()<.5?-1:1;m.position.set(sd*1.2,rand(.9,1.7),rand(-1.5,1.2));m.rotation.set(rand(-.4,.4),sd*1.4,rand(3));SANTA.g.add(m);SANTA.stuck.push(m);
  for(const f of FT)if(f.obj===SANTA.g)f.life=0;bubble(LINES.santa[Math.min(SANTA.hits,8)-1],SANTA.g,1.7);
  // presents shaken loose land within reach
  const zi=Math.max(0,zoneAt(PL.x,PL.z)),zz=zoneOpen(zi)?zi:D.topZone;for(let i=0;i<2;i++)for(let a=0;a<14;a++){const an=rand(TAU),r=rand(2.5,7),lx=PL.x+Math.cos(an)*r,lz=PL.z+Math.sin(an)*r;if(blocked(lx,lz,.8)||!walkable(lx,lz))continue;fly(x,y,z,{x:lx,y:.2,z:lz},{dur:rand(.8,1.2),arc:2,s:.9,done:()=>{const g=spawnGround(lx,lz,zz,{type:rollType(zz,2)});if(g){g.t=.95;g.c=Math.ceil(D.loot*.6)}}});break}
  if(SANTA.hits===8){const v=Math.max(ZONES[D.topZone].avg*15*D.price,autoIncome()*8);earn(v);S.eights=(S.eights||0)+1;SFX.big();wave(PL.x,PL.z,40,'#8fd0ff',1.2);toast('Eight hits! +'+$$(v),'Eight snowballs. One very sorry sleigh.','gold');floatText('+'+$$(v),PL.x,3.6,PL.z,'legend',2.4);for(let i=0;i<70;i++)chunk(x+rand(-5,5),y+rand(-1,2),z+rand(-5,5),pick(['#ffc53d','#ffe28a','#fff']),{s:.3,v:4,flat:1,life:3,g:9,drag:.4})}
}
