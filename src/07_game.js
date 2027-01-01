// ---------- Core game logic ----------
let QUALITY='high', MODE='title', GT=0, zoom=1, timeScale=1;
const EVT={cur:null,next:150};
const RATE={m:new Array(6).fill(0),p:new Array(6).fill(0),t:0,ms:0,ps:0};
const near=(x,z,r)=>{const dx=PL.x-x,dz=PL.z-z;return dx*dx+dz*dz<r*r};
const evt=id=>EVT.cur&&EVT.cur.id===id?EVT.cur:null;

function multipliers(){ // [label, factor]
  const m=[],bonus=1+.25*L('radar');
  if(S.act.double>0)m.push(['Double value',2]);if(S.act.miracle>0)m.push(['Miracle',3]);
  if(evt('bidding'))m.push(['Bidding war',3*bonus]);if(evt('frenzy'))m.push(['Shopping frenzy',3*bonus]);if(evt('blizzard'))m.push(['Snowed in',1.6*bonus]);
  return m;
}
// Temporary boosts add together (x2 and x3 make x4), so stacking helps without skipping the endgame
const boost=()=>multipliers().reduce((a,m)=>a+m[1]-1,1), priceMult=()=>D.price*boost();

function rollType(zi,lucky=1){const p=ZONES[zi].p,l=D.luck*lucky;let tot=0;for(let i=0;i<p.length;i++)tot+=p[i]*(TYPES[i].rar>=3?l:TYPES[i].rar===2?Math.sqrt(l):1);let r=Math.random()*tot;for(let i=0;i<p.length;i++){r-=p[i]*(TYPES[i].rar>=3?l:TYPES[i].rar===2?Math.sqrt(l):1);if(r<=0)return i}return 0}
function valueOf(type,gold){const t=TYPES[type];let v=t.v;if(t.id==='mystery'){const r=Math.random();v=r<.55?rand(2,10):r<.88?rand(10,50):r<.98?rand(50,160):400}if(t.rar>=2)v*=D.rare;return v*(gold?12:1)}

const rateReset=()=>{RATE.m.fill(0);RATE.p.fill(0);RATE.t=RATE.ms=RATE.ps=0};
function earn(v){S.cash+=v;S.life+=v;S.allMoney+=v;RATE.m[0]+=v}
function countLoot(type,n){S.types[type]+=n;S.stolen+=n;S.allStolen+=n;RATE.p[0]+=n}

// ---- ground presents
function spawnGround(x,z,zi,o={}){
  if(FX.G.length>=380)return null;const type=o.type??rollType(zi),gold=o.gold??Math.random()<.011*D.luck;const w=wrapFor(type,gold);
  const g={x,z,y:0,zi,type,gold,s:TYPES[type].s*(gold?1.3:1)*rand(.9,1.1),r:rand(TAU),t:0,c1:C(w[0]),c2:C(w[1]),keep:o.keep};FX.G.push(g);W.zones[zi].present++;return g}
function removeGround(i){const g=FX.G[i];W.zones[g.zi].present--;FX.G[i]=FX.G[FX.G.length-1];FX.G.pop();return g}
function updateGround(dt){
  for(const g of FX.G)if(g.t<1)g.t=Math.min(1,g.t+dt*3.2);
  const fr=S.act.freeze>0?12:1;
  for(const i of openZones()){const z=W.zones[i],want=i===zoneAt(PL.x,PL.z)?26:18;z.spawnT-=dt*D.restock*fr*(1+L('vac')*1.5);
    if(z.spawnT<=0){z.spawnT=.75;if(z.present<want){const f=pick(z.free);if(!FX.G.some(g=>Math.abs(g.x-f[0])<.9&&Math.abs(g.z-f[1])<.9))spawnGround(f[0],f[1],i)}}}
  const mag=L('magnet');if(mag){const R=D.reach*1.7;for(const g of FX.G){const dx=PL.x-g.x,dz=PL.z-g.z,d=Math.hypot(dx,dz);if(d<R&&d>.8){const f=(1-d/R)*(5+mag*2)*dt;g.x+=dx/d*f;g.z+=dz/d*f}}}
}
function take(type,gold,x,y,z,o={}){ // put one present in the sack
  const v=valueOf(type,gold)*(1+Math.min(.5,PL.streak*.01));S.bag.n++;S.bag.val+=v;S.manual++;countLoot(type,1);
  if(!SIM&&!o.q){fly(x,y,z,()=>({x:PL.x-Math.sin(PL.yaw)*.6,y:1.7,z:PL.z-Math.cos(PL.yaw)*.6}),{dur:.28,arc:1.6,s:TYPES[type].s,wrap:gold?GOLD:undefined,delay:o.delay});
    if(gold){SFX.gold();floatText('GOLDEN '+TYPES[type].name+'!',x,2,z,'gold',1.8);sparks(x,1,z,26,['#ffd23f','#fff'],{v:5,life:1})}
    else if(TYPES[type].rar>=3){SFX.gold();floatText((type===9?pick(RELICS):TYPES[type].name)+'!',x,2,z,type===9?'legend':'epic',type===9?2.6:1.6);sparks(x,1,z,18,RARITY[TYPES[type].rar].c,{v:4})}
    else if(TYPES[type].rar===2)floatText(TYPES[type].name,x,1.6,z,'rare')}
  if(gold)S.golden++;
  if(v>S.bestSale){S.bestSale=v;S.bestItem=(gold?'Golden ':'')+(type===9?pick(RELICS):TYPES[type].name)}
}
// pick up ground present i, which may be a bundle; returns how many fit in the sack
function grabAt(i){const g=FX.G[i],n=Math.min(g.c||1,D.cap-S.bag.n);if(n<=0)return 0;if((g.c||1)>n)g.c-=n;else{if(g.inn)W.zones[g.zi].present++;removeGround(i)}take(g.type,g.gold,g.x,.4,g.z);for(let k=1;k<n;k++)take(rollType(g.zi,g.inn?1.5:1),false,g.x,.4+k*.1,g.z,{delay:k*.04,q:k>4});return n}
let jackAt=0;function jackpot(x,z){if(S.t<jackAt)return;jackAt=S.t+75/Math.pow(2,P('p_luck')*.5);const v=Math.max(ZONES[D.topZone].avg*30*D.price,autoIncome()*8);earn(v);S.jackpots++;const it=pick(JACKPOTS);if(SIM)return;SFX.big();toast('Jackpot! '+$$(v),it,'gold');floatText('JACKPOT '+$$(v),x,3,z,'legend',2.6);for(let i=0;i<50;i++)chunk(x,1.4,z,pick(['#ffc53d','#ffe28a','#fff']),{s:.24,v:7,flat:1,life:2.2});shake(.35)}
function bagFull(){if(S.bag.n>=D.cap){if(!SIM&&every('full',2200)){floatText('Sack full! Go sell',PL.x,3.2,PL.z,'warn',1.5);SFX.no();$id('sack').classList.add('jig');setTimeout(()=>$id('sack').classList.remove('jig'),500)}return true}return false}

function updatePlayer(dt){
  let ix=IN.x,iz=IN.z;
  if(AP.on){ix=AP.x;iz=AP.z}
  else if(!ix&&!iz&&PL.goto){const dx=PL.goto.x-PL.x,dz=PL.goto.z-PL.z,d=Math.hypot(dx,dz);if(d<.4){PL.goto=null}else{ix=dx/d;iz=dz/d}}
  const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
  PL.fresh=Math.max(0,(PL.fresh||0)-dt);let sp=Math.min(38,D.speed*(S.act.speed>0?1.9:1)*(evt('blizzard')?.68:1)*(L('mech')?1.15:1)*(PL.fresh>0?1.3:1));if(PL.inside)sp=Math.min(sp,11);if(PL.yoink>0){PL.yoink-=dt;sp=Math.max(sp*1.7,20);if(!ix&&!iz){ix=Math.sin(PL.yaw);iz=Math.cos(PL.yaw)}}
  const k=1-Math.exp(-14*dt);PL.vx=lerp(PL.vx,ix*sp,k);PL.vz=lerp(PL.vz,iz*sp,k);
  const ox=PL.x,oz=PL.z,R=.55;
  if(blocked(PL.x,PL.z,R)){const b=blocked(PL.x,PL.z,R);const px=b.ax+R-Math.abs(PL.x-b.x),pz=b.az+R-Math.abs(PL.z-b.z);if(px<pz)PL.x+=(PL.x>b.x?1:-1)*(px+.02);else PL.z+=(PL.z>b.z?1:-1)*(pz+.02)}
  // short steps, so top speed never skips through a wall
  for(let n=Math.max(1,Math.ceil(Math.hypot(PL.vx,PL.vz)*dt/.45)),i=0,hx=1,hz=1;i<n;i++){const nx=PL.x+PL.vx*dt/n*hx,nz=PL.z+PL.vz*dt/n*hz;if(!blocked(nx,PL.z,R)&&walkable(nx,PL.z))PL.x=nx;else if(hx){hx=0;PL.vx*=.2}if(!blocked(PL.x,nz,R)&&walkable(PL.x,nz))PL.z=nz;else if(hz){hz=0;PL.vz*=.2}}
  const mv=PL.mv=Math.hypot(PL.x-ox,PL.z-oz)/dt;PL.run=clamp(mv/6,0,1);
  if(PL.goto&&mv<.5){PL.gs=(PL.gs||0)+dt;if(PL.gs>.35){PL.goto=null;PL.gs=0}}else PL.gs=0;
  if(mv>.6){let q=Math.atan2(PL.vx,PL.vz)-PL.yaw;q=Math.atan2(Math.sin(q),Math.cos(q));PL.yaw+=q*Math.min(1,dt*13)}
  PL.yoinkCd=Math.max(0,PL.yoinkCd-dt);PL.streakT-=dt;if(PL.streakT<0)PL.streak=0;
  S.px=PL.x;S.pz=PL.z;
  // grabbing
  const rate=D.grab*D.multi*(S.act.speed>0?2:1)*(S.act.freeze>0?2:1)*(PL.yoink>0?6:1);PL.gAcc=Math.min((PL.gAcc??1)+dt*rate,Math.max(D.multi,rate*.12,1));
  const R2=D.reach*(PL.yoink>0?1.4:1);let got=0;
  while(PL.gAcc>=1){let b=-1,bd=R2*R2;for(let i=0;i<FX.G.length;i++){const g=FX.G[i];if(g.t<.35)continue;const dx=g.x-PL.x,dz=g.z-PL.z,d=dx*dx+dz*dz;if(d<bd){bd=d;b=i}}
    if(b<0)break;if(bagFull())break;const g=FX.G[b],gn=grabAt(b);PL.gAcc-=1;got+=gn;if(gn>1&&!SIM)floatText('+'+gn,g.x,1.8,g.z,'combo',.8);PL.streak=Math.min(50,PL.streak+1);PL.streakT=1.6;PL.grabA=1;
    if(!SIM){SFX.grab(PL.streak);if(PL.streak>=10&&PL.streak%10===0)floatText('Streak x'+PL.streak+'  +'+Math.min(50,PL.streak)+'%',PL.x,3.4,PL.z,'combo');burst(g.x,.2,g.z,4,['#fff','#dfe6ff'],{s:.14,v:2.4,life:.5})}
    if(Math.random()<.0022*D.luck*Math.pow(2,0))jackpot(g.x,g.z)}
  if(got){heckle('grab');tut('grab',got)}
  updateBreakIn(dt);
  // unload at the listing station
  PL.atDepot=near(DEPOT.x,DEPOT.z,DEPOT.r+.4);
  if(PL.atDepot&&S.bag.n>0){PL.uAcc=(PL.uAcc||0)+dt*Math.max(13,D.cap*1.1);const n=Math.min(S.bag.n,Math.floor(PL.uAcc));if(n>0){PL.uAcc-=n;const avg=S.bag.val/S.bag.n;S.bag.n-=n;S.bag.val-=avg*n;if(S.bag.n<=0){S.bag.n=0;S.bag.val=0}S.exp.n+=n;S.exp.val+=avg*n;tut('sell');
    if(!SIM){SFX.drop();for(let i=0;i<Math.min(n,4);i++)fly(PL.x,1.8,PL.z,HOP,{dur:.38,arc:2.4,s:.62,delay:i*.02,done:hopHit})}}}else PL.uAcc=0;
  if(L('app')&&S.bag.n>0&&!PL.atDepot){PL.aAcc=(PL.aAcc||0)+dt*(1.2+D.list*.3);const n=Math.min(S.bag.n,Math.floor(PL.aAcc));if(n>0){PL.aAcc-=n;const v=sell(S.bag,n);if(!SIM&&every('app',260))floatText('+'+$$(v),PL.x,2.9,PL.z,'cash')}}
}
function yoink(){if(PL.yoinkCd>0||MODE!=='play')return;PL.yoink=.32;PL.yoinkCd=1.5;PL.gAcc=6;SFX.whoosh();burst(PL.x,.2,PL.z,10,'#fff',{s:.2,v:4,life:.6});tut('yoink')}

function updateBreakIn(dt){
  let h=null;for(const q of W.houses)if(q.cool<=0&&!q.home&&zoneOpen(q.zi)&&near(q.door.x,q.door.z,2.5)){h=q;break}
  if(h&&S.bag.n>=D.cap){bagFull();h=null}
  if(h!==PL.house){PL.house=h;PL.prog=0}
  if(h){PL.prog+=dt/(S.act.freeze>0?.18:SIM?D.breakT+(L('house')?.5:.7+Math.min(10,ZONES[h.zi].loot*D.loot)/(D.grab*D.multi)):D.breakT)*(S.act.speed>0?2:1);if(!SIM){h.wob=.12;if(every('kn',170))SFX.thud();if(Math.random()<dt*14)burst(h.door.x,1.2,h.door.z,1,['#a86a3c','#fff'],{s:.14,v:2.5,life:.5})}
    if(PL.prog>=1){if(SIM||AP.on)robHouse(h);else openHome(h);PL.house=null;PL.prog=0}}
  for(const q of W.houses){if(q.cool>0&&!q.home){q.cool-=dt*(S.act.freeze>0?5:1);if(q.cool<=0)q.lit=0}q.wob=Math.max(0,q.wob-dt)}
  // trees
  if(L('treex')){for(const t of W.trees){if(t.gone>0){t.gone-=dt;if(t.gone<=0){t.gone=0;t.grow=0}continue}if(t.grow<1){t.grow=Math.min(1,t.grow+dt*.8);continue}
    if(zoneOpen(t.zi)&&near(t.x,t.z,3.1)&&S.bag.n<D.cap){t.pull+=dt/(S.act.freeze>0?.2:.75);if(!SIM&&every('tr',120))SFX.thud();if(t.pull>=1){t.pull=0;t.gone=42/D.restock;S.trees++;const n=Math.round((t.big?22:9)*(1+L('list1')*.2));let m=0;for(let i=0;i<n&&S.bag.n<D.cap;i++){take(rollType(t.zi,1.6),false,t.x+rand(-1,1),rand(1,t.h*.8),t.z+rand(-1,1),{delay:i*.02});m++}
      if(!SIM){SFX.suck();SFX.break_();shake(.3);floatText('Tree acquired  +'+m,t.x,t.h*.7,t.z,'big',1.6);burst(t.x,.5,t.z,26,['#fff','#2f9a66','#6d4630'],{s:.3,v:6});t.fx={t:0}}}}else t.pull=Math.max(0,t.pull-dt)}}
}
function robHouse(h,direct){
  let n=lootFor(h);h.cool=38/D.restock*rand(.9,1.15);h.wob=.8;S.broken++;let got=0;
  const src=L('house')?{x:h.x,y:h.top*.7,z:h.z}:{x:h.door.x,y:1.2,z:h.door.z};
  if(direct){n=Math.max(2,Math.round(n*.5));let v=0;for(let i=0;i<n;i++){const t=rollType(h.zi,1.5);v+=valueOf(t);countLoot(t,1)}S.exp.n+=n;S.exp.val+=v;if(!SIM)for(let i=0;i<Math.min(n,8);i++)fly(h.x+rand(-2,2),h.top*.6,h.z+rand(-2,2),HOP,{dur:rand(.9,1.4),arc:8,s:.7,delay:rand(.3),done:hopHit});return n}
  while(n>0&&S.bag.n<D.cap){take(rollType(h.zi,1.5),Math.random()<.012*D.luck,src.x+rand(-1,1),src.y+rand(0,1),src.z+rand(-1,1),{delay:Math.min(.6,got*.03)});n--;got++}
  for(let i=0;i<Math.min(n,8);i++)spawnGround(h.door.x+rand(-2.4,2.4),h.door.z+rand(.2,3),h.zi,{keep:1});
  if(Math.random()<.03*D.luck)jackpot(h.door.x,h.door.z);
  tut('house');if(!SIM){SFX.break_();if(L('house'))SFX.suck();shake(L('house')?.4:.18);floatText('+'+got+' presents',h.door.x,3.4,h.door.z,'big',1.5);burst(h.door.x,1.3,h.door.z,18,['#a86a3c','#fff','#ffd23f'],{s:.24,v:5});heckle('house')}
  return got;
}

// ---- selling
function sell(q,n){n=Math.min(n,q.n);if(n<=0)return 0;const avg=q.val/q.n;q.n-=n;q.val-=avg*n;if(q.n<1e-6){q.n=0;q.val=0}let v=avg*n*priceMult();
  if(n<12){let hit=0;for(let i=0;i<n;i++)if(Math.random()<D.auction)hit++;if(hit){v+=avg*hit*priceMult()*4;if(!SIM){W.hq.gp=1;if(every('auc',1400))floatText('SOLD! '+$$(avg*priceMult()*5),HOP.x+rand(-1,1),6.5,HOP.z,'bid',1.4)}}}else{v*=1+D.auction*4;if(!SIM&&L('auction')&&every('auc',900))W.hq.gp=1}
  earn(v);return v}
function updateSales(dt){
  const r=D.list*dt;S.eA=(S.eA||0)+r;S.sA=(S.sA||0)+r;let v=0;
  let n=Math.min(S.exp.n,Math.floor(S.eA));if(S.exp.n<1)S.eA=Math.min(S.eA,1);if(n>0){S.eA-=n;v+=sell(S.exp,n)}else if(S.exp.n>0&&S.exp.n<1&&S.eA>=1){v+=sell(S.exp,S.exp.n)}
  n=Math.min(S.stock.n,Math.floor(S.sA));if(S.stock.n<1)S.sA=Math.min(S.sA,1);if(n>0){S.sA-=n;v+=sell(S.stock,n)}
  if(v>0){tut('sold');if(!SIM){FX.vA=(FX.vA||0)+v;if(every('sale',420)){floatText('+'+$$(FX.vA),HOP.x+rand(-1.6,1.6),4,HOP.z+rand(-.5,.5),'cash');if(near(HOP.x,HOP.z,26))SFX.cash();burst(HOP.x,3.6,HOP.z,2,'#ffc53d',{s:.2,v:3,flat:1,life:.8});FX.vA=0}}}
}
function autoRate(){let r=D.auto;if(evt('strike'))r-=D.src.elf;if(evt('blizzard'))r-=D.src.drone*.5;return r}
function updateAuto(dt){
  if(S.act.freeze>0&&!D.auto)return;const want=autoRate()*dt,room=Math.max(0,D.ware-S.stock.n),n=Math.min(want,room);S.jam=want>0&&n<want*.7;
  if(n>0){S.stock.n+=n;S.stock.val+=n*D.zAvg;S.stolen+=n;S.allStolen+=n;RATE.p[0]+=n;for(let i=0;i<TYPES.length;i++)S.types[i]+=n*D.zP[i]}
}

// ---- abilities
function useAbility(id){
  const a=ABILITIES.find(q=>q.id===id);if(!a||!L(a.up)||MODE!=='play')return false;if((S.cd[id]||0)>0){SFX.no();return false}
  S.cd[id]=a.cd*D.cd;if(a.dur)S.act[id]=a.dur*D.dur;
  if(id==='speed'){SFX.whoosh();sparks(PL.x,1,PL.z,30,'#6cc8ff',{v:6})}
  if(id==='freeze'){SFX.freeze();wave(PL.x,PL.z,60,'#8fe8ff',1.1)}
  if(id==='double'){SFX.buy();floatText('Everything x2!',PL.x,3.6,PL.z,'big',1.6)}
  if(id==='miracle'){SFX.big();wave(PL.x,PL.z,50,'#ffd23f',1.2);floatText('It\u2019s a Christmas miracle!',PL.x,3.8,PL.z,'legend',2.2)}
  if(id==='tornado'){SFX.suck();W.tor=W.tor||makeTornado();W.tor.g.visible=true;W.tor.x=PL.x;W.tor.z=PL.z}
  if(id==='nuke'){wave(PL.x,PL.z,80,'#ff5a5f',1.2);SFX.big();SFX.suck();shake(.6);let c=0;
    for(let i=FX.G.length-1;i>=0;i--){if(FX.G[i].inn)continue;const g=removeGround(i),v=valueOf(g.type,g.gold);S.exp.n++;S.exp.val+=v;countLoot(g.type,1);c++;if(g.gold)S.golden++;fly(g.x,.5,g.z,HOP,{dur:rand(.7,1.4),arc:rand(5,10),s:g.s,delay:Math.hypot(g.x-PL.x,g.z-PL.z)*.012,wrap:g.gold?GOLD:undefined,done:hopHit})}
    for(const h of W.houses)if(zoneOpen(h.zi)&&h.cool<=0&&!h.home)c+=robHouse(h,true);floatText('+'+c+' presents!',PL.x,4,PL.z,'big',2.2)}
  return true}
function makeTornado(){const g=new T.Group(),m=[];for(let i=0;i<9;i++){const r=.5+i*.42,q=new T.Mesh(new T.TorusGeometry(r,.24+i*.03,5,16,TAU*.82),new T.MeshLambertMaterial({color:i%2?'#dfe6ff':'#b9c4f2',transparent:true,opacity:.75}));q.rotation.x=Math.PI/2;q.position.y=.4+i*.95;g.add(q);m.push(q)}scene.add(g);return{g,m,x:0,z:0,a:0}}
function updateAbilities(dt,t){
  for(const a of ABILITIES){if(S.act[a.id]>0){S.act[a.id]-=dt;if(S.act[a.id]<=0)S.act[a.id]=0}else if(S.cd[a.id]>0)S.cd[a.id]=Math.max(0,S.cd[a.id]-dt)}
  if(S.act.tornado>0){const r=Math.max(30,autoRate()*.8)*dt;S.tA=(S.tA||0)+r;const n=Math.floor(S.tA);S.tA-=n;S.exp.n+=n;S.exp.val+=n*D.zAvg*1.3;S.stolen+=n;S.allStolen+=n;RATE.p[0]+=n;for(let i=0;i<TYPES.length;i++)S.types[i]+=n*D.zP[i];
    const w=W.tor;if(w&&!SIM){w.a+=dt;const z=W.zones[openZones()[Math.floor(w.a/2.6)%openZones().length]],tx=z.cx+Math.sin(w.a*2)*10+4,tz=z.cz+Math.cos(w.a*1.6)*10+4;w.x=lerp(w.x,tx,dt*1.5);w.z=lerp(w.z,tz,dt*1.5);w.g.position.set(w.x,0,w.z);w.m.forEach((m,i)=>{m.rotation.z=t*(11-i*.7);m.position.x=Math.sin(t*3+i*.6)*i*.13;m.position.z=Math.cos(t*2.6+i*.6)*i*.13});w.eT=(w.eT||0)-dt;if(w.eT<=0){w.eT=.045;const a=rand(TAU),q=rand(3,9);fly(w.x+Math.cos(a)*q,.3,w.z+Math.sin(a)*q,()=>({x:w.x,y:8,z:w.z}),{dur:.8,arc:1,s:.8,done:()=>Math.random()<.6&&fly(w.x,8,w.z,HOP,{dur:1,arc:8,s:.7,done:hopHit})})}
      for(let i=FX.G.length-1;i>=0;i--){const g=FX.G[i];if(!g.inn&&Math.hypot(g.x-w.x,g.z-w.z)<5){removeGround(i);S.exp.n++;S.exp.val+=valueOf(g.type,g.gold);countLoot(g.type,1);fly(g.x,.4,g.z,()=>({x:w.x,y:7,z:w.z}),{dur:.6,arc:1,s:g.s})}}}}
  else if(W.tor)W.tor.g.visible=false;
}

// ---- buying
function buy(u,free){
  if(!free&&!canBuy(u)){SFX.no();return false}
  const c=upCost(u);if(!free){S.cash-=c;S.spent+=c}S.up[u.id]=L(u.id)+1;derive();S.seen=S.seen||{};
  if(u.zone!==undefined)openZone(u.zone);
  applyVisuals(u.id);if(!free)tut('buy');
  if(!SIM){SFX[u.zone!==undefined||u.max===1?'big':'buy']();toast(u.n+(u.max>1?' '+L(u.id):''),u.f,'ok');wave(PL.x,PL.z,7,BRANCHES.find(b=>b.id===u.b).c,.6);for(let i=0;i<16;i++)chunk(PL.x,2.6,PL.z,pick(XMAS),{s:.2,v:5,flat:1,life:1.4});if(u.id==='shoes'||u.id==='rocket'){PL.fresh=3;floatText('You run faster!',PL.x,3.8,PL.z,'legend',1.8)}else if(u.id==='hands')floatText('You grab faster!',PL.x,3.8,PL.z,'legend',1.8)}
  UI.dirty=true;return true}
function openZone(i){const z=W.zones[i];z.target=1;z.hidden=false;if(z.gate){z.gate.open=1;if(!SIM){burst(z.gate.x,1,z.gate.z,40,['#e5383b','#fff'],{s:.4,v:8});shake(.3)}z.gate.g.visible=false}for(let k=0;k<14;k++){const f=pick(z.free);spawnGround(f[0],f[1],i)}buildBelts();if(!SIM)setTimeout(()=>banner(ZONES[i].name,ZONES[i].tag),150)}
function applyVisuals(id){
  if(syncHQ(!SIM)&&!SIM)hqUp();
  if(['elf','bot','van','drone'].includes(id)||!id)buildWorkers();
  if(id==='tower'||!id)buildTowers();if(id==='belt'||!id)buildBelts();
  if(id==='shoes'||id==='mech'||!id)buildPlayer();else dressPlayer();
}
function hqUp(){const s=HQ_STAGES[W.hq.stage];SFX.big();shake(.4);banner('HQ expanded',s.n);for(let i=0;i<30;i++)chunk(rand(-16,16),.5,rand(-16,12),'#fff',{s:.4,v:4})}

// ---- events
function startEvent(id){
  const e=EVENTS.find(q=>q.id===id);if(!e)return;if(EVT.cur)endEvent();const cur=EVT.cur={id,e,t:e.dur*(e.good?1+.35*L('radar'):1),max:0,acc:0};cur.max=cur.t;S.events++;EVT.next=rand(95,150);
  const zs=openZones();
  if(id==='party'){cur.zi=zoneAt(PL.x,PL.z);if(!zs.includes(cur.zi))cur.zi=pick(zs);const z=W.zones[cur.zi];if(!SIM){const g=cur.g=new T.Group(),b=mb();b.ball(0,0,0,1.3,'#eef2ff',{lo:1}).cyl(0,1.2,0,.05,6,'#888',5);g.add(b.mesh(MAT.shiny));g.position.set(z.cx+10,8,z.cz+12);const c=[];for(let i=0;i<5;i++){const s=glowSprite(XMAS[i],7,.7);g.add(s);c.push(s)}cur.c=c;scene.add(g);popIn(g)}for(const h of z.houses)if(!h.home)h.cool=Math.min(h.cool,.1)}
  if(id==='santa')santaFly(1);
  if(id==='deer'){const z=W.zones[pick(zs)];cur.x=z.cx+6;cur.z=z.cz+16;cur.a=0;if(!SIM){cur.g=makeReindeer({gold:1});cur.gl=glowSprite('#ffc53d',7,.6);cur.gl.position.y=1.4;cur.g.add(cur.gl);scene.add(cur.g)}}
  if(!SIM){SFX[e.good?'big':'alarm']();eventCard(e)}
  UI.dirty=true}
function endEvent(){const c=EVT.cur;if(!c)return;if(c.g)scene.remove(c.g);EVT.cur=null;UI.dirty=true;$id('evt').classList.remove('on')}
function updateEvents(dt,t){
  if(S.act.freeze>0&&EVT.cur)return;
  if(!EVT.cur){EVT.next-=dt;if(EVT.next<=0){const ok=EVENTS.filter(e=>e.id!==EVT.last&&(e.id!=='strike'||L('elf')>1)&&(e.id!=='malf'||L('ware')>0));const e=pick(ok);EVT.last=e.id;startEvent(e.id)}return}
  const c=EVT.cur;c.t-=dt;c.acc+=dt;const pay=1+.25*L('radar');
  if(c.id==='santa'&&c.acc>.32&&c.t>2){c.acc=0;const zi=zoneOpen(zoneAt(PL.x,PL.z))&&zoneAt(PL.x,PL.z)>=0?zoneAt(PL.x,PL.z):D.topZone,f=pick(W.zones[zi].free);const g=spawnGround(f[0],f[1],zi,{gold:Math.random()<.12*pay,type:rollType(zi,3)});if(g)g.t=-.6}
  if(c.id==='malf'&&c.acc>.22&&c.t>2){c.acc=0;const zi=D.topZone,a=rand(TAU),r=rand(6,17);let x=PL.x*.5+Math.cos(a)*r,z=PL.z*.5+Math.sin(a)*r;if(!blocked(x,z,1)&&walkable(x,z)){const ty=rollType(zi,2);const land=()=>{const g=spawnGround(x,z,zi,{type:ty});if(g)g.t=.99};if(SIM)land();else{fly(-11,7,-10,{x,y:.2,z},{dur:1.3,arc:12,s:.9,done:land});if(every('ml',400)){SFX.thud();burst(-11,8,-10,8,['#fff','#ffc53d'],{s:.3,v:6})}}}}
  if(c.id==='strike'&&near(-3,13,5.5)){c.settle=(c.settle||0)+dt;if(c.settle>1){const v=Math.max(40,autoIncome()*8);earn(v);if(!SIM){toast('Strike settled','Extra marshmallows. Productivity bonus '+$$(v)+'.','ok');SFX.buy()}endEvent();return}}
  if(c.id==='deer'){c.a+=dt;const dx=c.x-PL.x,dz=c.z-PL.z,d=Math.hypot(dx,dz)||1,z=W.zones[Math.max(0,zoneAt(c.x,c.z))];let vx=Math.sin(c.a*1.3)*3,vz=Math.cos(c.a*1.1)*3;if(d<9){const sp=D.speed*.72;vx+=dx/d*sp;vz+=dz/d*sp}vx+=(z.cx+6-c.x)*.3;vz+=(z.cz+8-c.z)*.3;c.x+=vx*dt;c.z+=vz*dt;if(c.g){c.g.position.set(c.x,Math.abs(Math.sin(t*9))*.6,c.z);c.g.rotation.y=Math.atan2(vx,vz);spark(c.x+rand(-.6,.6),1,c.z+rand(-.6,.6),'#ffd23f',{v:1,s:1})}
    if(d<Math.max(2.4,D.reach*.8)){const v=Math.max(ZONES[D.topZone].avg*D.price*50,autoIncome()*15)*pay;earn(v);S.jackpots++;if(!SIM){SFX.big();toast('Reindeer caught! '+$$(v),'It coughed up a jackpot and trotted off.','gold');floatText('+'+$$(v),c.x,3,c.z,'legend',2.4);burst(c.x,1.4,c.z,60,['#ffc53d','#ffe28a','#fff'],{s:.26,v:8,flat:1,life:2})}endEvent();return}}
  if(c.id==='party'&&c.c)c.c.forEach((s,i)=>{const a=t*2+i*TAU/5;s.position.set(Math.cos(a)*6,-6.5,Math.sin(a)*6);c.g.children[0].rotation.y=t*2});
  if(c.t<=0)endEvent();
}
// ---- tutorial
const TUT=[
  { k:'move',  t:'Walk to the presents', d:()=>document.body.classList.contains('touch')?'Drag anywhere to walk. Or tap where you want to go.':'WASD or arrow keys. Or hold the mouse where you want to go.', at:()=>nearestG(), need:()=>PL.moved>4 },
  { k:'grab',  t:'Steal 5 presents', d:()=>'Just get close. Your hands do the rest.', at:()=>nearestG(), n:5 },
  { k:'sold',  t:'Sell them on SwipeSleigh', d:()=>'Bring your sack to the red and green circle at HQ.', at:()=>({x:DEPOT.x,y:2,z:DEPOT.z}) },
  { k:'buy',   t:'Buy your first upgrade', d:()=>document.body.classList.contains('touch')?'Tap Upgrades, then pick Faster Hands.':'Click Faster Hands on the right. It costs $5.', at:()=>S.cash<5?nearestG():null, ui:1 },
  { k:'house', t:'Rob a house', d:()=>'Stand at a door with a gold arrow. When it caves in, run inside and take everything.', at:()=>{let b=null,d=1e9;for(const h of W.houses)if(zoneOpen(h.zi)&&h.cool<=0){const q=(h.door.x-PL.x)**2+(h.door.z-PL.z)**2;if(q<d){d=q;b=h}}return b&&{x:b.door.x,y:2.6,z:b.door.z}} },
  { k:'yoink', t:'Try a Yoink', d:()=>document.body.classList.contains('touch')?'Tap the Yoink button to dive and grab everything nearby.':'Press Space to dive and grab everything nearby.', at:()=>null },
];
const nearestG=()=>{let b=null,d=1e9;for(const g of FX.G){const q=(g.x-PL.x)**2+(g.z-PL.z)**2;if(q<d){d=q;b=g}}return b&&{x:b.x,y:1.2,z:b.z}};
let tutN=0;
function tut(k,n=1){if(S.tut>=TUT.length)return;const q=TUT[S.tut];if(q.k!==k)return;tutN+=n;if(tutN>=(q.n||1)){tutN=0;S.tut++;if(S.tut===3&&L('hands'))S.tut++;if(S.tut===4&&S.broken)S.tut++;if(!SIM){SFX.buy();if(S.tut>=TUT.length)toast('Training complete','Now get to '+$$(goal())+' and ruin one man\u2019s evening.','ok')}UI.dirty=true}else UI.dirty=true}

// ---- main tick
function update(dt){
  GT+=dt;S.t+=dt;
  updatePlayer(dt);updateGround(dt);updateAuto(dt);updateSales(dt);updateAbilities(dt,GT);updateEvents(dt,GT);
  if(S.tut===0&&PL.run>.2){PL.moved=(PL.moved||0)+dt*6;if(PL.moved>4)tut('move')}
  RATE.t+=dt;if(RATE.t>=1){RATE.t-=1;const k=RATE.m.slice(1),q=RATE.p.slice(1);RATE.ms=(RATE.m[0]+k.slice(0,4).reduce((a,b)=>a+b,0))/5;RATE.ps=(RATE.p[0]+q.slice(0,4).reduce((a,b)=>a+b,0))/5;S.peak=Math.max(S.peak,RATE.ms);RATE.m=[0,RATE.m[0],...k.slice(0,4)];RATE.p=[0,RATE.p[0],...q.slice(0,4)];
    if(syncHQ(!SIM)&&!SIM)hqUp();
    if(!S.goalReached&&S.cash>=goal()){S.goalReached=true;if(!SIM){SFX.big();banner('You have '+$$(goal()),'The '+deviceName()+' is ready to buy.')}}}
}
const FZ={k:0};
function animate(dt,t){ // visuals only
  animPlayer(dt,t);updateNPCs(dt,t);if(!SIM)updateBalls(dt,t);updateWorkers(dt,t);if(!SIM)clearShot();animHQ(dt,t);updateSanta(dt,t);
  for(const z of W.zones){if(z.power!==z.target||z.first===undefined){z.first=1;z.power=clamp(z.power+Math.sign(z.target-z.power)*dt*.7,0,1);if(Math.abs(z.power-z.target)<.02)z.power=z.target;const p=z.power;z.pts.material.uniforms.power.value=p;z.dec.material.opacity=p;z.houses.forEach((h,i)=>{const q=clamp(p*2-i*.2,0,1);h.pw=q;h.lit=-1});z.trees.forEach(o=>{if(o.gl)o.gl.material.uniforms.power.value=p;o.g.children[1].visible=p>.4})}
    for(const h of z.houses){const want=h.pw>.5&&(h.cool<=0||h.home)?1:0;if(h.lit!==want){h.lit=want;h.wm.material=want?MAT.glow:MAT.off}h.gp.material.uniforms.power.value=h.pw;h.dec.material.opacity=h.pw*(want?1:.35);
      if(h.wob>0){const s=L('house')&&h.wob>.14?1:.25,k=Math.sin(h.wob*34)*h.wob*.13*s;h.g.scale.set(1-k,1+k*1.6,1-k)}else if(h.g.scale.x!==1)h.g.scale.set(1,1,1)}}
  if(!SIM)updateHomes(dt,t);
  for(const o of W.trees){if(o.fx){o.fx.t+=dt*1.7;const k=o.fx.t;if(k>=1){o.fx=null;o.g.visible=false}else{o.g.position.set(lerp(o.x,PL.x,k*k),Math.sin(k*Math.PI)*7,lerp(o.z,PL.z,k*k));o.g.scale.setScalar(1-k*.92);o.g.rotation.z=k*7}}
    else if(o.gone>0)o.g.visible=false;else{o.g.visible=true;o.g.position.set(o.x,0,o.z);o.g.rotation.z=o.pull>0?Math.sin(t*40)*.06*o.pull:0;o.g.scale.setScalar(o.grow<1?Math.max(.01,ease.elastic(o.grow)):1+o.pull*.08)}}
  // door arrows + break-in ring
  let n=0;for(const h of W.houses)if(h.cool<=0&&zoneOpen(h.zi)&&n<40){FX.arrows.setMatrixAt(n++,_m.compose(_p.set(h.door.x,4.1+Math.sin(t*4+h.x)*.25,h.door.z),_q.setFromEuler(_e.set(0,t*2,0)),_s.setScalar(1)))}FX.arrows.count=n;FX.arrows.instanceMatrix.needsUpdate=true;
  const h=PL.house;FX.ring.visible=!!h;if(h){FX.ring.position.set(h.door.x,.2,h.door.z);FX.ring.material.uniforms.p.value=PL.prog;const s=1.1+Math.sin(t*14)*.05;FX.ring.scale.setScalar(s)}
  domeProgress(S.won?1:clamp(S.cash/goal(),0,1));
  // atmosphere
  const bz=evt('blizzard')?1:0,fz=S.act.freeze>0?1:0,mi=S.act.miracle>0?1:0;FZ.b=lerp(FZ.b||0,bz,dt*1.5);FZ.k=lerp(FZ.k,fz,1-Math.exp(-5*dt));FZ.m=lerp(FZ.m||0,mi,dt*3);
  FZ.t=(FZ.t||0)+dt*(1-FZ.k)*(1+FZ.b*2.2);const u=snowPts.material.uniforms;u.t.value=FZ.t;u.wind.value=.8+FZ.b*2;u.amt.value=(QUALITY==='low'?.25:.5)+FZ.b*.5;u.gold.value=FZ.m;
  hemi.color.setRGB(lerp(.56,.45,FZ.k)+FZ.m*.25,lerp(.62,.85,FZ.k)+FZ.m*.08,1-FZ.m*.3);scene.fog.density=lerp(.0048,.0125,FZ.b);
  for(const g of GLOWS)g.uniforms.t.value=FZ.t*1.6;
}

// ---------- Input ----------
const IN={x:0,z:0,keys:{},ptr:null};
let TOUCH=matchMedia('(pointer:coarse)').matches;
const AP={on:false,x:0,z:0};
const ground=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster();
function screenToGround(x,y){ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1),camera);return ray.ray.intersectPlane(ground,new T.Vector3())}
const dirFromScreen=(sx,sy)=>({x:(sx+sy)*.7071,z:(-sx+sy)*.7071}); // screen right / down -> world
function readKeys(){const k=IN.keys;let sx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),sy=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0);
  if(IN.joy){sx=IN.joy.x;sy=IN.joy.y}const l=Math.hypot(sx,sy);if(l>1){sx/=l;sy/=l}const d=dirFromScreen(sx,sy);IN.x=d.x;IN.z=d.z;if(sx||sy)PL.goto=null;
  if(IN.mouse&&MODE==='play'){const p=screenToGround(IN.mouse.x,IN.mouse.y);if(p)PL.goto={x:p.x,z:p.z}}}
function bindInput(){
  const cv=renderer.domElement;
  addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const inp=/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)&&document.activeElement.type!=='range';if(inp)return;audioOn();
    if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)&&(MODE==='play'||MODE==='boss'))e.preventDefault();if(e.repeat)return;IN.keys[e.code]=1;
    if(MODE==='boss'){if(e.code==='Space'||e.code==='Enter')bossPress();return}
    if(e.code==='Escape'){if(MODE==='intro')endIntro();else if(UI.tree)closeTree();else if(UI.modal)closeModal();else if(MODE==='play')openPause();else if(MODE==='pause')closePause();return}
    if((MODE==='title'||MODE==='intro')&&(e.code==='Enter'||e.code==='Space')&&!UI.modal){if(document.activeElement?.tagName!=='BUTTON'){e.preventDefault();MODE==='title'?pressPlay():introStep(IV.n+1)}return}
    if(MODE!=='play')return;
    if(UI.modal)return;
    if(e.code==='KeyU'||e.code==='Tab'){UI.tree?closeTree():openTree();return}
    if(UI.tree)return;
    if(e.code==='Space')yoink();else if(e.code==='KeyF')throwSnow();else if(e.code==='KeyP')openPause();else if(e.code==='KeyE')interact();else if(e.code==='KeyM')toggleMute();else if(/^Digit[1-6]$/.test(e.code)){const l=ABILITIES.filter(a=>L(a.up));const a=ABILITIES[+e.code[5]-1];if(a)useAbility(a.id)}
    else if(e.code==='Backquote'&&!DESK){S.set.dev=!S.set.dev;UI.dirty=true;syncDev()}});
  addEventListener('keyup',e=>{IN.keys[e.code]=0});addEventListener('blur',()=>{IN.keys={};IN.mouse=null;IN.joy=null});
  const T2=new Map();let pinch=0;
  cv.addEventListener('pointerdown',e=>{audioOn();TOUCH=e.pointerType==='touch';document.body.classList.toggle('touch',TOUCH);if(MODE==='boss'){bossPress();return}if(MODE!=='play')return;if(e.pointerType!=='touch'&&santaAt(e.clientX,e.clientY)){throwSnow(true);return}try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(e.pointerType==='touch'){T2.set(e.pointerId,{x:e.clientX,y:e.clientY});if(T2.size===1){IN.js={x:e.clientX,y:e.clientY,t:performance.now(),m:0,id:e.pointerId};}else{IN.joy=null;IN.js=null;$id('joy').classList.remove('on');const p=[...T2.values()];pinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)/zoom}}
    else IN.mouse={x:e.clientX,y:e.clientY}});
  cv.addEventListener('pointermove',e=>{if(IN.mouse&&e.pointerType!=='touch'){IN.mouse={x:e.clientX,y:e.clientY};return}if(!T2.has(e.pointerId))return;T2.set(e.pointerId,{x:e.clientX,y:e.clientY});if(T2.size===2&&pinch){const p=[...T2.values()];zoom=clamp(Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)/pinch,.6,1.7);return}
    const j=IN.js;if(j&&j.id===e.pointerId){let dx=e.clientX-j.x,dy=e.clientY-j.y,d=Math.hypot(dx,dy);j.m=Math.max(j.m,d);if(j.m>10){const R=46;if(d>R){j.x+=dx*(1-R/d);j.y+=dy*(1-R/d);dx*=R/d;dy*=R/d}IN.joy={x:dx/R,y:dy/R};const el=$id('joy');el.classList.add('on');el.style.transform=`translate(${j.x}px,${j.y}px)`;el.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`}}});
  const up=e=>{if(e.pointerType!=='touch'){IN.mouse=null;return}const j=IN.js;if(j&&j.id===e.pointerId){if(j.m<=10&&performance.now()-j.t<350&&santaAt(e.clientX,e.clientY))throwSnow(true);else if(j.m<=10&&performance.now()-j.t<350){const p=screenToGround(e.clientX,e.clientY);if(p)PL.goto={x:p.x,z:p.z}}IN.js=null;IN.joy=null;$id('joy').classList.remove('on')}T2.delete(e.pointerId);if(T2.size<2)pinch=0};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.6,1.7)},{passive:false});
}
function gateNear(){for(let i=1;i<ZONES.length;i++){const z=W.zones[i];if(zoneOpen(i)||z.hidden)continue;if(near(z.gate.x,z.gate.z,7.5))return i}return -1}
function interact(){const i=gateNear();if(i>0){const u=UP['z'+i];if(canBuy(u))buy(u);else{SFX.no();toast(reqMet(u)?'Not enough cash':'Locked',reqMet(u)?ZONES[i].name+' costs '+$$(upCost(u))+'.':'Unlock the previous neighborhood first.')}}}
