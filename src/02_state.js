// ---------- State, saving, derived stats ----------
const SAVE_KEY = 'heist-the-halls-v1';
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0], TAU=Math.PI*2;
const ease={out:t=>1-(1-t)**3,inn:t=>t*t*t,io:t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,back:t=>{const c=1.7;return 1+(c+1)*(t-1)**3+c*(t-1)**2},
  elastic:t=>t<=0?0:t>=1?1:2**(-10*t)*Math.sin((t*10-.75)*TAU/3)+1};
function fmt(n,d=0){
  if(!isFinite(n))return '0';
  const a=Math.abs(n);
  if(a<1000)return d?n.toFixed(a<10?d:a<100?1:0):Math.floor(n).toString();
  if(a<1e5)return Math.floor(n).toLocaleString('en-US');
  const u=[[1e15,'Qa'],[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']].find(u=>a>=u[0]);
  const x=n/u[0]; return (x<10?x.toFixed(2):x<100?x.toFixed(1):x.toFixed(0))+u[1];
}
const $$=n=>'$'+fmt(n,n<10&&n%1?2:0);
const full$=n=>'$'+Math.floor(n).toLocaleString('en-US');
const time=t=>{t=Math.max(0,Math.floor(t));const h=t/3600|0,m=(t%3600)/60|0,s=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};

let S;
const freshRun=()=>({ cash:0, life:0, bag:{n:0,val:0}, exp:{n:0,val:0}, stock:{n:0,val:0}, up:{}, t:0, stolen:0, manual:0,
  types:TYPES.map(()=>0), golden:0, jackpots:0, broken:0, trees:0, bestSale:0, bestItem:'', peak:0, events:0, cd:{}, act:{}, won:false, winTime:0, spent:0, goalReached:false, px:3, pz:14 });
const freshSave=()=>({ v:1, ...freshRun(), prestige:0, stars:0, perm:{}, tut:0, wins:0, bestTime:0, allStolen:0, allMoney:0, shots:0, hits:0,
  set:{ music:.5, sfx:.7, quality:'auto', shake:true, dev:false }, last:Date.now() });

// The desktop app hands us window.desktop (see desktop/preload.js); in a browser it is not there
const DESK=window.desktop||null;
const store=DESK?{get:()=>DESK.load(),set:v=>DESK.save(v),del:()=>DESK.erase()}:{ get(){try{return localStorage.getItem(SAVE_KEY)}catch(e){return null}}, set(v){try{localStorage.setItem(SAVE_KEY,v);return true}catch(e){return false}}, del(){try{localStorage.removeItem(SAVE_KEY)}catch(e){}} };
let noSave=false;
function save(){ if(noSave||!S)return; S.last=Date.now(); store.set(JSON.stringify(S)); }
function load(){
  const f=freshSave(); let j=null;
  try{ j=JSON.parse(store.get()||'null') }catch(e){}
  if(j&&j.v===1){ S={...f,...j,set:{...f.set,...j.set}}; while(S.types.length<TYPES.length)S.types.push(0); }
  else S=f;
  if(S.starHits){S.santaHits=S.starHits;S.eights=S.miracles||0;delete S.starHits;delete S.miracles} // counters from older saves
  if(DESK)S.set.dev=false;
  return !!j;
}
const L=id=>S.up[id]||0, P=id=>S.perm[id]||0;
const goal=()=>GOAL_BASE*(S.prestige?Math.pow(5,Math.min(S.prestige,8)):1);
const deviceName=()=>'Snow Dome of Christmas'+(S.prestige?' Mk '+['','II','III','IV','V','VI','VII','VIII','IX'][Math.min(S.prestige,8)]:'');
const inflation=()=>Math.pow(1.8,S.prestige);
const upCost=u=>Math.round(u.c*Math.pow(u.g||1,L(u.id))*inflation());
const visible=u=>!u.prestige||S.prestige>=u.prestige;
const reqMet=u=>!u.req||Object.entries(u.req).every(([k,v])=>L(k)>=v);
const maxed=u=>L(u.id)>=u.max;
const canBuy=u=>visible(u)&&reqMet(u)&&!maxed(u)&&S.cash>=upCost(u);
const zoneOpen=i=>i===0||L('z'+i)>0;
const openZones=()=>ZONES.map((z,i)=>i).filter(zoneOpen);

let D={};
function derive(){
  const mech=L('mech'), ph=1+.5*P('p_hands');
  D.grab=1.9*Math.pow(1.32,L('hands'))*(L('vac')?3:1)*(mech?3:1)*ph;
  D.multi=1+L('double');
  D.reach=2+.16*L('hands')+L('magnet')*1.15+(L('vac')?2:0)+(mech?1.5:0);
  D.speed=8*(1+.24*L('shoes'))*(1+.3*L('rocket'));
  D.cap=Math.floor(8*Math.pow(1.65,L('bag'))*Math.pow(5,L('pocket'))*(mech?2:1)*ph);
  D.breakT=L('house')?.45:1.7/Math.pow(1.5,L('crow'));
  D.loot=(1+.35*L('list1'))*(L('house')?3:1);
  D.luck=(1+.45*L('luck'))*Math.pow(2,P('p_luck'));
  D.restock=Math.pow(1.3,L('restock'));
  const au=Math.pow(1.15,L('belt'))*(L('mother')?1.6:1)*(1+.6*L('hole'))*(1+.2*P('p_elves'));
  D.src={ elf:.5*L('elf')*Math.pow(1.6,L('espresso'))*au, bot:1.6*L('bot')*Math.pow(1.7,L('ml'))*au, van:5*L('van')*au,
          drone:5*L('drone')*Math.pow(1.5,L('swarm'))*au, tower:20*L('tower')*au };
  D.auto=Object.values(D.src).reduce((a,b)=>a+b,0);
  D.list=2.4*Math.pow(1.6,L('fast'))*Math.pow(2.2,L('bulk'))*Math.pow(1.2,L('ware'));
  D.ware=Math.floor(60*Math.pow(4,L('ware')));
  D.price=(1+.15*L('photo'))*(L('prem')?1.3:1)*(1+.2*L('scarce'))*(1+.22*L('gouge'))*(1+.75*L('laser'))*(1+.3*P('p_price'))*(P('p_skin')?1.25:1)*Math.pow(1.5,S.prestige);
  D.rare=Math.pow(1.5,L('collect'));
  D.auction=.01+.02*L('auction');
  D.cd=Math.pow(.82,L('cool'))*Math.pow(.8,P('p_time'));
  D.dur=1+.25*L('dur');
  D.off={ rate:Math.min(1,(.2+.12*L('night'))*Math.pow(2,P('p_sleep'))), hours:2+2*L('night') };
  const z=openZones();
  // average base value of automated loot, collector pricing included
  D.zAvg=z.reduce((a,i)=>a+ZONES[i].p.reduce((q,p,k)=>q+p*(TYPES[k].v||MYSTERY_AVG)*(TYPES[k].rar>=2?D.rare:1),0),0)/z.length*.5; // machines are not picky, so half value
  D.zP=TYPES.map((_,k)=>z.reduce((a,i)=>a+ZONES[i].p[k],0)/z.length);
  D.topZone=z[z.length-1];
}
// What an upgrade changes, shown as "now > next" on its card
const STAT={hands:['Pick up',D=>D.grab*D.multi,' per sec'],double:['Grabs',D=>D.grab*D.multi,' per sec'],vac:['Grabs',D=>D.grab*D.multi,' per sec'],shoes:['Run speed',D=>D.speed*1.25,' mph'],rocket:['Run speed',D=>D.speed*1.25,' mph'],bag:['Sack holds',D=>D.cap,''],pocket:['Sack holds',D=>D.cap,''],crow:['Break-in',D=>D.breakT,' sec'],magnet:['Reach',D=>D.reach*3,' ft'],fast:['Sells',D=>D.list,' per sec'],bulk:['Sells',D=>D.list,' per sec']};
for(const k of['elf','espresso','bot','ml','van','drone','swarm','tower','belt','hole'])STAT[k]=['Crew steals',D=>D.auto,' per sec'];
function statLine(u){const s=STAT[u.id];if(!s||maxed(u))return'';const a=s[1](D),o=S.up[u.id];S.up[u.id]=(o||0)+1;derive();const b=s[1](D);if(o)S.up[u.id]=o;else delete S.up[u.id];derive();if(a===b)return'';const f=v=>{const r=Math.round(v);return Math.abs(v-r)<.05?fmt(r):fmt(v,1)};return`${s[0]} ${f(a)} \u2192 ${f(b)}${s[2]}`}
// Expected cash per second from automation with nobody at the wheel
const autoIncome=()=>Math.min(D.auto,D.list)*D.zAvg*D.price*(1+D.auction*4);
const spirit=()=>3+S.prestige+Math.floor(Math.sqrt(S.life/goal()));
