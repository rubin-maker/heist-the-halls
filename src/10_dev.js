// ---------- Developer testing mode + autopilot used for balance testing ----------
const DEV={log:[]};
function syncDev(){const on=!!S.set.dev;document.body.classList.toggle('dev',on);const d=$id('dev');d.classList.toggle('on',on);if(on&&!d.dataset.r){d.dataset.r=1;
  const B=[['+$1K',()=>earn(1e3)],['+$100K',()=>earn(1e5)],['Fund the Dome',()=>{S.cash=Math.max(S.cash,goal())}],['Random upgrade',()=>{const u=pick(quick());u&&buy(u,true)}],['Max upgrades',()=>{for(let i=0;i<8;i++)for(const u of UPS)while(visible(u)&&reqMet(u)&&!maxed(u))quietBuy(u);finishQuiet()}],['Ready abilities',()=>{S.cd={}}],['Speed x1','s1'],['Speed x5','s5'],['Speed x20','s20'],['Autopilot',()=>{AP.on=!AP.on}],['Skip 5 min',()=>{simulate(300);toast('Skipped 5 minutes','The autopilot worked while you were gone.')}],['Santa fly-by',()=>santaFly(0)],['Boss fight',()=>{S.cash=Math.max(S.cash,goal());buyDome()}],['Ending',()=>{S.cash=Math.max(S.cash,goal());buyDome();BS.ph='fight';BS.t=1;BS.hp=1;BS.sl.visible=true;BS.sl.position.copy(sleighPath(1));zoneSetup();BS.hp=0;finale()}],['Win now',()=>{S.winTime=S.t;BS.done=false;endBoss()}]];
  d.innerHTML='<b>Developer mode</b><div class="g">'+B.map((b,i)=>`<button data-i="${i}">${b[0]}</button>`).join('')+'</div><select id="devE" aria-label="Trigger event"><option value="">Trigger an event\u2026</option>'+EVENTS.map(e=>`<option value="${e.id}">${e.n}</option>`).join('')+'</select><pre id="devV"></pre>';
  d.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||MODE!=='play')return;const f=B[b.dataset.i][1];if(typeof f==='string')timeScale=+f.slice(1);else f();UI.dirty=true};$id('devE').onchange=e=>{if(e.target.value)startEvent(e.target.value);e.target.value='';e.target.blur()}}
  if(!on){timeScale=1;AP.on=false}}
function quietBuy(u){S.up[u.id]=L(u.id)+1;derive();if(u.zone!==undefined){const z=W.zones[u.zone];z.target=1;z.hidden=false;if(z.gate)z.gate.g.visible=false}}
function finishQuiet(){syncHQ(false);applyVisuals();if(SANTA.t>1)SANTA.t=-1;UI.dirty=true}
function syncDevVals(){if(!S.set.dev||!$id('devV'))return;$id('devV').textContent=`${FPS.v|0} fps  ${renderer.info.render.calls} draws  ${(renderer.info.render.triangles/1000)|0}k tris\nx${timeScale}${AP.on?'  autopilot on':''}  t ${time(S.t)}\nauto ${fmt(D.auto,1)}/s  list ${fmt(D.list,1)}/s\nprice x${D.price.toFixed(2)}  sack ${fmt(D.cap)}`}
// The autopilot plays roughly like a person: grabs, robs, sells, buys what pays back soon.
function autopilot(dt){
  AP.t=(AP.t||0)-dt;AP.b=(AP.b||0)-dt;AP.age=(AP.age||0)+dt;
  if(AP.b<=0){AP.b=1;const inc=Math.max(RATE.ms,AP.inc||.5);AP.inc=lerp(AP.inc||inc,Math.max(.5,RATE.ms),.03);const left=goal()-S.cash,now=estIncome();let best=null,bs=0;
    for(const u of quick()){const c=upCost(u);S.up[u.id]=L(u.id)+1;derive();const g=(estIncome()-now)/now;S.up[u.id]--;if(!S.up[u.id])delete S.up[u.id];
      const v=(g+(u.b==='power'||g<=0?.012:0))*AP.inc/c;if(c/AP.inc>400)continue;if(left/AP.inc<1/v*1.0&&left<goal()*.8)continue;if(v>bs){bs=v;best=u}}derive();
    if(best&&S.cash>=upCost(best)){const c=upCost(best);if(buy(best))DEV.log.push([+(S.t/60).toFixed(2),best.id+L(best.id),c]);AP.b=.6}
    for(const a of ABILITIES)if(L(a.up)&&!(S.cd[a.id]>0)&&MODE==='play')useAbility(a.id)}
  if(AP.casual&&S.t%10<AP.casual){AP.x=AP.z=0;return}
  const v=D.speed;
  if(!AP.tg||AP.t<=0||AP.age>9){AP.t=.4;AP.age=0;const need=quick()[0],worth=S.bag.val*priceMult();
    if(S.bag.n>=D.cap*.92||(S.bag.n>2&&need&&S.cash<upCost(need)&&S.cash+worth>=upCost(need)&&S.life<400)||(AP.sell&&S.bag.n>0))AP.tg={x:DEPOT.x,z:DEPOT.z,k:'sell'},AP.sell=true;
    else{AP.sell=false;let b=null,bs=0;for(const h of W.houses)if(zoneOpen(h.zi)&&h.cool<=0){const d=Math.hypot(h.door.x-PL.x,h.door.z-PL.z),s=ZONES[h.zi].loot*D.loot*ZONES[h.zi].avg/(d/v+D.breakT+.4);if(s>bs){bs=s;b={x:h.door.x,z:h.door.z,k:'house',h}}}
      for(let i=0;i<FX.G.length;i++){const g=FX.G[i],d=Math.hypot(g.x-PL.x,g.z-PL.z),s=(g.gold?10:1)*Math.max(ZONES[g.zi].avg*1.6,1)/(d/v+.35);if(s>bs){bs=s;b={x:g.x,z:g.z,k:'g'}}}AP.tg=b}}
  if(EVT.cur&&EVT.cur.id==='deer')AP.tg={x:EVT.cur.x,z:EVT.cur.z,k:'g'};
  const g=AP.tg;if(!g){AP.x=AP.z=0;return}if(g.k==='sell'&&S.bag.n<=0){AP.sell=false;AP.tg=null;AP.x=AP.z=0;return}
  let dx=g.x-PL.x,dz=g.z-PL.z,d=Math.hypot(dx,dz);const stop=g.k==='house'?1.2:g.k==='sell'?2.4:.5;if(d<stop){AP.x=AP.z=0;if(g.k==='g')AP.tg=null;else if(g.k==='house'&&g.h.cool>0)AP.tg=null;else AP.t=.4;return}
  dx/=d;dz/=d;const mv=Math.hypot(PL.x-(AP.lx??0),PL.z-(AP.lz??0));AP.lx=PL.x;AP.lz=PL.z;if(mv<dt*v*.35)AP.st=(AP.st||0)+dt;else AP.st=Math.max(0,(AP.st||0)-dt*.5);if(AP.st>.25){AP.side=(AP.side||1)*(Math.random()<.35?-1:1);AP.sd=.7;AP.st=0}if(AP.sd>0){AP.sd-=dt;const s=AP.side;[dx,dz]=[dx*.25-dz*s,dz*.25+dx*s]}AP.x=dx;AP.z=dz;
}
// Rough income model used only by the autopilot to decide what is worth buying
function estIncome(){const z=ZONES[D.topZone],n=z.loot*D.loot,sp=D.speed,cyc=(13/sp+D.breakT+.5)/n,avail=5*n/(38/D.restock),trip=L('app')?0:90/sp/D.cap,pick_=1/Math.max(.35,5/sp+1/(D.grab*D.multi)),h=Math.min(1/(cyc+trip),avail*1.2),m=h+Math.min(pick_*.4,1.6*D.restock);return m*z.avg*(1+(D.rare-1)*.3)*D.price*Math.min(1,D.list/m)+autoIncome()+.3}
function simulate(sec,o={}){const was=AP.on,dt=1/20;SIM=true;AP.on=true;const end=S.t+sec;while(S.t<end){autopilot(dt);update(dt);if(o.stopAtGoal&&S.cash>=goal())break;if(o.each)o.each()}SIM=false;AP.on=was;FX.G.forEach(g=>g.t=1);finishQuiet();return S.t}
