// ---------- Interface ----------
const $id=id=>document.getElementById(id);
const K='#2b1a2f',R_='#e5383b',G_='#23a06a',Y_='#ffc53d',B_='#3f86e0',W_='#fff8ec',P_='#a855d8';
const ICON={
  hand:`<path d="M9 17V8.5a2 2 0 014 0V14 5.5a2 2 0 014 0V14 7a2 2 0 014 0v8l1.5-2.5a2 2 0 013.4 2L22 23c-1.500 3-4 5-7.500 5C11 28 8 25 8 21z" fill="${W_}"/><path d="M9 26h12" stroke="${R_}" stroke-width="3"/>`,
  hands2:`<path d="M4 18v-7a2 2 0 013.500 0V8a2 2 0 013.500 0v3a2 2 0 013.500 1v8c0 4-2.500 6-5 6s-5.500-2-5.500-8z" fill="${W_}"/><path d="M28 18v-7a2 2 0 00-3.500 0V8A2 2 0 0021 8v3a2 2 0 00-3.500 1v8c0 4 2.500 6 5 6s5.500-2 5.500-8z" fill="${Y_}"/>`,
  shoe:`<path d="M4 12c2 2 5 2 7 0l5 5c3 2 8 1.500 11 4v4H4z" fill="${R_}"/><path d="M4 25h23v3H4z" fill="${W_}"/><path d="M14 17l3-2M17 19l3-2"/>`,
  sack:`<path d="M12 9c-5 4-7 9-7 13 0 5 5 6 11 6s11-1 11-6c0-4-2-9-7-13z" fill="#b98148"/><path d="M11 5l2 4h6l2-4c-3 1.500-7 1.500-10 0z" fill="#d9a15e"/><path d="M11 9.500h10" stroke="${R_}" stroke-width="3"/>`,
  crowbar:`<path d="M8 27L20 10c2-3 6-2 6 1" stroke="${K}" stroke-width="7" fill="none"/><path d="M8 27L20 10c2-3 6-2 6 1" stroke="${W_}" stroke-width="4" fill="none"/><path d="M8 27L20 10c2-3 6-2 6 1" stroke="${R_}" stroke-width="4" stroke-dasharray="3 4" fill="none" stroke-linecap="butt"/>`,
  scroll:`<path d="M8 6h16v20H8z" fill="${W_}"/><rect x="6" y="4" width="20" height="4" rx="2" fill="${Y_}"/><rect x="6" y="24" width="20" height="4" rx="2" fill="${Y_}"/><path d="M12 12h8M12 16h8M12 20h5" stroke="${R_}"/>`,
  magnet:`<path d="M7 6h6v11a3 3 0 006 0V6h6v11a9 9 0 01-18 0z" fill="${R_}"/><path d="M7 6h6v5H7zM19 6h6v5h-6z" fill="${W_}"/>`,
  tree:`<path d="M14 24h4v5h-4z" fill="#8a5a3c"/><path d="M16 5l6 8h-3l5 6h-3l4 6H7l4-6H8l5-6h-3z" fill="${G_}"/><circle cx="16" cy="5" r="2.500" fill="${Y_}"/><circle cx="14" cy="16" r="1" fill="${R_}"/><circle cx="19" cy="21" r="1" fill="${R_}"/>`,
  vacuum:`<rect x="4" y="13" width="13" height="13" rx="5" fill="${Y_}"/><path d="M14 13c0-7 11-8 11 0v8" fill="none"/><path d="M20 21h10l-2 6h-6z" fill="${B_}"/><circle cx="8" cy="27" r="2" fill="${W_}"/>`,
  rocket:`<path d="M9 5h8v12c0 2 8 2 9 7H9z" fill="${B_}"/><path d="M10 24l2 6 3-4 3 4 2-6z" fill="${Y_}"/><path d="M9 10h8" stroke="${W_}"/>`,
  portal:`<circle cx="16" cy="16" r="11" fill="#2a1a4a"/><path d="M16 8a8 8 0 018 8 6 6 0 01-6 6 5 5 0 01-5-5 3.500 3.500 0 013.500-3.500" fill="none" stroke="#d58bff" stroke-width="2.600"/>`,
  house:`<path d="M6 15v12h20V15" fill="${W_}"/><path d="M3 16L16 5l13 11z" fill="${R_}"/><rect x="13" y="19" width="6" height="8" fill="${G_}"/><path d="M22 3c3 1 5 3 6 6M25 1c3 1 5 4 6 6" stroke="${B_}"/>`,
  elf:`<circle cx="16" cy="19" r="8" fill="#f6cdb0"/><path d="M8 16L3 14l5 6zM24 16l5-2-5 6z" fill="#f6cdb0"/><path d="M7.500 15C8 8 14 6 20 3c0 4 4 7 4.500 12z" fill="${G_}"/><path d="M13 19v1M19 19v1M13 23.500c2 1.500 4 1.500 6 0"/>`,
  cocoa:`<path d="M6 13h17v9c0 4-3 6-8.500 6S6 26 6 22z" fill="${R_}"/><path d="M23 15h3a3 3 0 010 7h-3" fill="none"/><rect x="9" y="9.500" width="5" height="5" rx="1" fill="${W_}"/><rect x="15" y="8.500" width="5" height="5" rx="1" fill="${W_}"/><path d="M11 6c0-2 2-2 2-4M17 6c0-2 2-2 2-4"/>`,
  robot:`<rect x="7" y="11" width="18" height="14" rx="4" fill="#dfe5f5"/><path d="M16 11V6"/><circle cx="16" cy="5" r="2" fill="${R_}"/><circle cx="12.500" cy="17" r="2" fill="${B_}"/><circle cx="19.500" cy="17" r="2" fill="${B_}"/><path d="M12 21.500h8M4 16v5M28 16v5"/>`,
  warehouse:`<path d="M3 13L16 5l13 8v14H3z" fill="#8fa0d6"/><rect x="8" y="16" width="16" height="11" fill="${Y_}"/><path d="M8 20h16M8 23.500h16"/>`,
  chip:`<rect x="8" y="8" width="16" height="16" rx="2" fill="${G_}"/><path d="M12 4v4M20 4v4M12 24v4M20 24v4M4 12h4M4 20h4M24 12h4M24 20h4"/><path d="M16 20c-3-2-4-3.500-4-5 0-2 3-2.500 4-.5 1-2 4-1.500 4 .5 0 1.500-1 3-4 5z" fill="${R_}"/>`,
  van:`<path d="M3 9h16v14H3z" fill="${W_}"/><path d="M19 13h6l4 5v5H19z" fill="${R_}"/><circle cx="9" cy="24" r="3" fill="#777"/><circle cx="23" cy="24" r="3" fill="#777"/><path d="M8 5a5 5 0 016 0" stroke="${B_}"/>`,
  belt:`<rect x="3" y="19" width="26" height="7" rx="3.500" fill="#59628f"/><circle cx="7" cy="22.500" r="1" /><circle cx="16" cy="22.500" r="1"/><circle cx="25" cy="22.500" r="1"/><rect x="5" y="10" width="9" height="9" fill="${R_}"/><path d="M9.500 10v9" stroke="${Y_}"/><rect x="18" y="12" width="7" height="7" fill="${G_}"/><path d="M21.500 12v7" stroke="${W_}"/>`,
  drone:`<path d="M7 9l18 9M25 9L7 18"/><ellipse cx="7" cy="8" rx="5" ry="2" fill="#cfe0ff"/><ellipse cx="25" cy="8" rx="5" ry="2" fill="#cfe0ff"/><rect x="11" y="10" width="10" height="7" rx="3" fill="${B_}"/><rect x="12" y="20" width="8" height="8" fill="${R_}"/><path d="M16 17v11" stroke="${Y_}"/>`,
  swarm:`<g fill="${B_}"><rect x="4" y="7" width="7" height="5" rx="2"/><rect x="20" y="5" width="7" height="5" rx="2"/><rect x="12" y="14" width="8" height="6" rx="2" fill="${R_}"/><rect x="4" y="22" width="7" height="5" rx="2"/><rect x="21" y="22" width="7" height="5" rx="2"/></g><path d="M11 11l2 3M21 10l-2 4M11 23l2-3M21 23l-2-3"/>`,
  tower:`<path d="M12 28l2-15h4l2 15z" fill="${W_}"/><path d="M13 21h6" stroke="${R_}" stroke-width="3"/><path d="M8 4l4 9h8l4-9z" fill="${Y_}"/><path d="M4 4l1.500 4M28 4l-1.500 4"/>`,
  ufo:`<ellipse cx="16" cy="13" rx="13" ry="6" fill="${R_}"/><path d="M9 10c0-7 14-7 14 0" fill="#bfe6ff"/><path d="M11 19l-4 10h18l-4-10z" fill="#9effcf"/>`,
  bolt:`<path d="M18 3L6 18h8l-2 11 13-16h-8z" fill="${Y_}"/>`,
  camera:`<rect x="3" y="10" width="26" height="17" rx="3" fill="#6b7390"/><path d="M11 10l2-4h6l2 4z" fill="#6b7390"/><circle cx="16" cy="18" r="6" fill="#bfe6ff"/><circle cx="16" cy="18" r="2.500" fill="${K}"/><rect x="23" y="12.500" width="3" height="2" fill="${Y_}"/>`,
  phone:`<rect x="9" y="3" width="14" height="26" rx="3" fill="${K}"/><rect x="11" y="6" width="10" height="18" fill="#7ff0c0"/><path d="M16 9v12M19 12c-1-1.500-6-1.500-6 .8 0 2.700 6 1.700 6 4.200 0 2.300-5 2.300-6 .5" stroke-width="1.600"/>`,
  badge:`<path d="M16 3l3.500 3 4.500-.5 1 4.500 4 2.500-2 4 2 4-4 2.500-1 4.500-4.500-.5L16 30l-3.500-3-4.500.5-1-4.500-4-2.500 2-4-2-4L7 10l1-4.500 4.500.5z" fill="${B_}"/><path d="M11 16.500l3.500 3.500L21 13" stroke="${W_}" stroke-width="3" fill="none"/>`,
  gavel:`<path d="M13 6l9 9-5 5-9-9z" fill="#a86a3c"/><path d="M17 15l10 11" stroke-width="4" stroke="#a86a3c"/><path d="M4 28h14" stroke-width="3.500"/>`,
  truck:`<rect x="2" y="7" width="18" height="16" fill="#a8703c"/><path d="M20 12h6l4 6v5H20z" fill="#7a4c28"/><circle cx="8" cy="24" r="3" fill="${W_}"/><circle cx="24" cy="24" r="3" fill="${W_}"/><path d="M7 12h8M7 16h8" stroke="${Y_}"/>`,
  sign:`<rect x="3" y="5" width="26" height="15" rx="2" fill="${R_}"/><path d="M11 20v9M21 20v9"/><path d="M13 10l3-2v9M12 17h8" stroke="${W_}" stroke-width="2.600" fill="none"/>`,
  gem:`<path d="M9 6h14l6 8-13 14L3 14z" fill="#8ff0ff"/><path d="M3 14h26M9 6l3 8 4 14 4-14 3-8" fill="none"/>`,
  tag:`<path d="M4 5h11l13 13-10 10L4 15z" fill="${Y_}"/><circle cx="9.500" cy="10" r="2" fill="${W_}"/><path d="M18 14c-2-1-4 1-2 3s4 0 4 3-3 2-4 1" stroke="${R_}" fill="none"/>`,
  speed:`<circle cx="21" cy="6" r="3" fill="#f2b48c"/><path d="M19 10l-6 5 5 4-2 8M19 10l3 5 5 1M13 15l-3-1M18 19l-6 2-3 4" stroke-width="3"/><path d="M2 9h7M1 15h5M2 21h6" stroke="${B_}"/>`,
  freeze:`<g stroke="#2aa3d0" stroke-width="3"><path d="M16 3v26M5 9.500l22 13M27 9.500l-22 13"/><path d="M12 5l4 4 4-4M12 27l4-4 4 4" fill="none"/></g>`,
  x2:`<circle cx="16" cy="16" r="13" fill="${G_}"/><path d="M7 12l6 8M13 12l-6 8M17 14c0-4 7-4 7 0 0 3-7 4-7 7h7.500" stroke="${W_}" stroke-width="2.800" fill="none"/>`,
  burst:`<path d="M16 2l3 7 7-3-3 7 7 3-7 3 3 7-7-3-3 7-3-7-7 3 3-7-7-3 7-3-3-7 7 3z" fill="${R_}"/><rect x="12" y="12" width="8" height="8" fill="${Y_}"/><path d="M16 12v8M12 16h8" stroke="${R_}"/>`,
  snowball:`<circle cx="18" cy="15" r="10" fill="#fff"/><path d="M12 19c2 3 7 4 11 1" stroke="#a9c4ee"/><path d="M14 10c1-1 2-1.500 4-1.500" stroke="#dbe8ff"/><path d="M3 22h5M2 27h9M8 17H5" stroke="#7fb2f0"/>`,
  star:`<path d="M16 3l4 9 9.500 1-7 6.500 2 9.500L16 24l-8.500 5 2-9.500-7-6.500 9.500-1z" fill="${Y_}"/>`,
  tornado:`<g stroke-width="3.600"><path d="M4 6h24" stroke="${P_}"/><path d="M7 11.500h19" stroke="#8b6fd8"/><path d="M11 17h13" stroke="${P_}"/><path d="M13 22h8" stroke="#8b6fd8"/><path d="M15 27h4" stroke="${P_}"/></g>`,
  clock:`<circle cx="16" cy="17" r="11" fill="${W_}"/><path d="M16 10v7l5 3"/><path d="M6 6l4-3M26 6l-4-3" stroke="${R_}" stroke-width="3"/>`,
  battery:`<rect x="4" y="10" width="22" height="13" rx="2" fill="${W_}"/><rect x="26" y="14" width="3" height="5" fill="${K}"/><rect x="7" y="13" width="12" height="7" fill="${G_}" stroke="none"/>`,
  key:`<circle cx="10" cy="11" r="6" fill="${Y_}"/><circle cx="10" cy="11" r="2" fill="${W_}"/><path d="M14.500 15.500L26 27l3-3-3-3 2-2-3-3-2 2-4.500-6.500z" fill="${Y_}"/>`,
  mistletoe:`<path d="M16 5v8M16 13C9 11 5 15 4 21c6 2 11-1 12-8zM16 13c7-2 11 2 12 8-6 2-11-1-12-8z" fill="${G_}"/><circle cx="14" cy="20" r="2.500" fill="${W_}"/><circle cx="19" cy="21" r="2.500" fill="${W_}"/><path d="M12 5c1-3 7-3 8 0-2 1.500-6 1.500-8 0z" fill="${R_}"/>`,
  mail:`<rect x="3" y="8" width="26" height="17" rx="2" fill="${W_}"/><path d="M3 9l13 10L29 9" fill="none"/><circle cx="25" cy="8" r="4.500" fill="${R_}"/>`,
  moon:`<path d="M20 4a12 12 0 108 17A10 10 0 0120 4z" fill="${Y_}"/><path d="M22 7h5l-5 6h5" stroke="${B_}" fill="none"/>`,
  radar:`<circle cx="16" cy="16" r="12" fill="#123c2c"/><path d="M16 16L25 8" stroke="#6cffb0"/><circle cx="16" cy="16" r="6.500" fill="none" stroke="#3fae7a"/><circle cx="21" cy="19" r="1.800" fill="${R_}"/>`,
  mech:`<path d="M10 13L5 4M5 8L2 6M22 13l5-9M27 8l3-2"/><rect x="9" y="11" width="14" height="11" rx="4" fill="#a86a3c"/><circle cx="16" cy="19" r="2.500" fill="${R_}"/><path d="M11 22v7M21 22v7" stroke="#6b7390" stroke-width="4"/>`,
  laser:`<rect x="10" y="3" width="12" height="8" rx="2" fill="#8c94b8"/><path d="M4 7h6M22 7h6" stroke-width="4" stroke="${B_}"/><path d="M14 11l-5 18h14l-5-18z" fill="#9effe0"/>`,
  cash:`<rect x="3" y="9" width="26" height="15" rx="2" fill="${G_}"/><circle cx="16" cy="16.500" r="4.500" fill="${W_}"/><path d="M7 13v7M25 13v7" stroke="${W_}"/>`,
  medal:`<path d="M10 3h12l-3 10h-6z" fill="${R_}"/><circle cx="16" cy="20" r="8" fill="${Y_}"/><path d="M16 16v8M12.500 20h7" stroke="${W_}"/>`,
  dome:`<path d="M4 22a12 12 0 0124 0z" fill="${R_}"/><path d="M16 10a12 12 0 0112 12H16z" fill="${W_}"/><rect x="3" y="22" width="26" height="6" rx="1.500" fill="#8c94b8"/><circle cx="25" cy="6" r="4" fill="#fff"/>`,
  gift:`<rect x="5" y="13" width="22" height="15" fill="${R_}"/><rect x="3" y="9" width="26" height="6" fill="${R_}"/><path d="M16 9v19" stroke="${Y_}" stroke-width="4"/><path d="M16 9c-6 0-8-6-4-6 3 0 4 6 4 6s1-6 4-6c4 0 2 6-4 6z" fill="${Y_}"/>`,
  pause:`<path d="M11 8v16M21 8v16" stroke-width="5"/>`, sound:`<path d="M5 12h5l7-6v20l-7-6H5z" fill="${K}"/><path d="M21 12c2 2 2 6 0 8M24.500 9c4 4 4 10 0 14" fill="none"/>`, mute:`<path d="M5 12h5l7-6v20l-7-6H5z" fill="${K}"/><path d="M22 13l6 6M28 13l-6 6"/>`,
  dive:`<path d="M4 21c3-9 11-13 20-12" fill="none" stroke-width="3" stroke="${B_}"/><path d="M19 4l8 5-8 6z" fill="${B_}"/><rect x="14" y="19" width="9" height="9" fill="${R_}"/><path d="M18.500 19v9" stroke="${Y_}"/>`,
  lock:`<rect x="7" y="14" width="18" height="13" rx="3" fill="#b9b3c4"/><path d="M11 14v-3a5 5 0 0110 0v3" fill="none"/>`,
};
const ic=n=>`<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]||ICON.gift}</svg>`;
const UI={dirty:true,tree:false,modal:null,branch:'theft',aff:new Set(),shown:0};
const set=(el,t)=>{if(el._t!==t){el._t=t;el.textContent=t}};
const cls=(el,c,on)=>{if(!!el['_c'+c]!==!!on){el['_c'+c]=!!on;el.classList.toggle(c,!!on)}};
const wid=(el,f)=>{const v=(clamp(f,0,1)*100).toFixed(1);if(el._w!==v){el._w=v;el.style.transform=`scaleX(${v/100})`}};

function initUI(){
  $id('abil').innerHTML=ABILITIES.map((a,i)=>`<button class="ab" data-a="${a.id}" style="--c:${a.c}" aria-label="${a.n}">${ic(a.i)}<i class="cd"></i><b></b><kbd>${i+1}</kbd><span>${a.n}</span></button>`).join('');
  $id('abil').onclick=e=>{const b=e.target.closest('.ab');if(b){audioOn();useAbility(b.dataset.a)}};
  UI.ab=[...document.querySelectorAll('.ab')];
  $id('mission').onclick=()=>{audioOn();missionClick()};$id('missionIc').innerHTML=ic('dome');
  $id('bPause').innerHTML=ic('pause');$id('bPause').onclick=()=>{audioOn();openPause()};$id('bSound').onclick=()=>{audioOn();toggleMute()};
  $id('bTree').onclick=$id('bShop').onclick=()=>{audioOn();SFX.ui();openTree()};$id('bShopIc').innerHTML=ic('gift');
  $id('bYoink').innerHTML=ic('dive')+'<span>Yoink</span>';$id('bYoink').onpointerdown=e=>{e.preventDefault();audioOn();yoink()};
  $id('snowIc').innerHTML=ic('snowball');$id('snow').onpointerdown=e=>{e.preventDefault();audioOn();throwSnow()};
  $id('inNext').onclick=()=>introStep(IV.n+1);$id('inSkip').onclick=endIntro;
  $id('prompt').onclick=()=>{audioOn();interact()};
  $id('shop').onclick=e=>{const b=e.target.closest('[data-u]');if(b){audioOn();buy(UP[b.dataset.u]);if(e.detail)document.activeElement?.blur()}};
  $id('tutSkip').onclick=()=>{S.tut=TUT.length;UI.dirty=true;SFX.ui()};
  $id('tree').onclick=e=>{const t=e.target.closest('[data-b]');if(t){UI.branch=t.dataset.b;SFX.ui();renderTree();return}const b=e.target.closest('[data-u]');if(b){audioOn();const u=UP[b.dataset.u];if(buy(u))renderTree();else{b.classList.add('jig');setTimeout(()=>b.classList.remove('jig'),400)}}};
  $id('treeX').onclick=closeTree;$id('hudIcG').innerHTML=ic('gift');$id('hudIcS').innerHTML=ic('sack');$id('hudIcW').innerHTML=ic('warehouse');
  document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b){audioOn();SFX.ui();DO[b.dataset.do]?.(b)}});
  addEventListener('resize',()=>{if(UI.tree)renderTree()});
  soundIcon();
}
function soundIcon(){$id('bSound').innerHTML=ic(S.set.sfx||S.set.music?'sound':'mute')}
let muted=null;function toggleMute(){if(S.set.sfx||S.set.music){muted=[S.set.music,S.set.sfx];S.set.music=S.set.sfx=0}else{[S.set.music,S.set.sfx]=muted||[.5,.7]}vol();soundIcon()}

function toast(t,sub='',c=''){if(SIM)return;const h=$id('toasts');while(h.children.length>2)h.firstChild.remove();const d=document.createElement('div');d.className='toast '+c;const b=document.createElement('b');b.textContent=t;d.append(b);if(sub){const s=document.createElement('span');s.textContent=sub;d.append(s)}h.append(d);setTimeout(()=>d.classList.add('out'),3200);setTimeout(()=>d.remove(),3600)}
let banT;function banner(t,s){if(SIM)return;const b=$id('banner');b.innerHTML='<b></b><span></span>';b.children[0].textContent=t;b.children[1].textContent=s||'';b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),3400)}
function eventCard(e){const b=$id('evt');$id('evtN').textContent=e.n;$id('evtT').textContent=e.t;b.classList.add('on')}

const quick=()=>UPS.filter(u=>visible(u)&&reqMet(u)&&!maxed(u)).sort((a,b)=>upCost(a)-upCost(b));
function updateHUD(dt){
  UI.shown+=(S.cash-UI.shown)*(1-Math.exp(-12*dt));if(Math.abs(UI.shown-S.cash)<.5||S.cash<20)UI.shown=S.cash;
  set($id('cash'),UI.shown<1e6?(S.cash<20&&S.cash%1?'$'+S.cash.toFixed(2):full$(UI.shown)):'$'+Math.floor(UI.shown).toLocaleString('en-US'));
  UI.ht=(UI.ht||0)-dt;const g=goal(),f=S.cash/g;wid($id('mFill'),f);
  // cooldown faces every frame
  UI.ab.forEach((b,i)=>{const a=ABILITIES[i],on=L(a.up)>0,act=S.act[a.id]||0,cd=S.cd[a.id]||0;cls(b,'have',on);if(!on)return;cls(b,'act',act>0);cls(b,'ready',!act&&cd<=0);const k=act>0?act/(a.dur*D.dur):cd>0?cd/(a.cd*D.cd):0;const q=b.children[1],v=Math.round(k*100);if(q._v!==v){q._v=v;q.style.setProperty('--p',v+'%')}set(b.children[2],act>0?Math.ceil(act)+'s':cd>0?Math.ceil(cd)+'':'')});
  if(UI.ht>0&&!UI.dirty)return;UI.ht=.12;
  set($id('perS'),'$'+fmt(RATE.ms,1));set($id('presS'),fmt(RATE.ps,1));
  set($id('mPct'),f>=1?'Buy it now for '+$$(g):$$(Math.min(S.cash,g))+' of '+$$(g));set($id('mName'),deviceName().replace('of Christmas Mk','Mk'));cls($id('mission'),'rdy',f>=1);cls($id('mission'),'done',S.won);if(S.won)set($id('mPct'),'Santa neutralized. Start Next Christmas');
  set($id('nPres'),fmt(S.stolen));set($id('nSack'),fmt(S.bag.n)+' / '+fmt(D.cap));wid($id('sFill'),S.bag.n/D.cap);cls($id('sack'),'full',S.bag.n>=D.cap);
  const w=D.auto>0;cls($id('wareRow'),'on',w);if(w){set($id('nWare'),fmt(S.stock.n)+' / '+fmt(D.ware));wid($id('wFill'),S.stock.n/D.ware);const j=D.auto>D.list*1.03;cls($id('wareRow'),'jam',j);set($id('wNote'),j?'Listings can\u2019t keep up. Upgrade listing speed.':'Listing '+fmt(D.list,1)+' per second')}
  const m=multipliers(),ms=m.map(x=>x[0]+(m.length>1?' +'+Math.round((x[1]-1)*100)+'%':' x'+(+x[1].toFixed(2)))).concat(m.length>1?['Total x'+(+boost().toFixed(2))]:[]).concat(S.prestige?['Christmas #'+(S.prestige+1)+' x'+(+Math.pow(1.5,S.prestige).toFixed(2))]:[]);const key=ms.join('|');if(UI.mk!==key){UI.mk=key;$id('mults').replaceChildren(...ms.map(x=>{const s=document.createElement('span');s.textContent=x;return s}))}
  // shop
  const q=quick(),aff=q.filter(u=>S.cash>=upCost(u));const slots=innerHeight<620?3:innerHeight<760?4:5,list=q.slice(0,slots),lk=list.map(u=>u.id+L(u.id)).join()+S.spent;
  if(UI.lk!==lk){UI.lk=lk;$id('cards').innerHTML=list.map(u=>`<button class="card" data-u="${u.id}">${ic(u.i)}<span><b>${u.n}${u.max>1?` <small>${L(u.id)}/${u.max}</small>`:''}</b>${(x=>(x&&(u.b!=='auto'||L(u.id))?'':`<em>${u.d}</em>`)+(x?`<q>${x}</q>`:''))(statLine(u))}</span><strong>${$$(upCost(u))}</strong><i></i></button>`).join('')||'<div class="card none"><span><b>You own everything</b><em>There is nothing left to buy but the Dome.</em></span></div>'}
  [...$id('cards').children].forEach((c,i)=>{const u=list[i];if(!u)return;const k=S.cash/upCost(u);cls(c,'ok',k>=1);wid(c.lastElementChild,k)});
  for(const el of[$id('nAff'),$id('nAff2')]){set(el,String(aff.length));cls(el,'on',aff.length>0)}
  for(const u of aff)if(!UI.aff.has(u.id+L(u.id))){UI.aff.add(u.id+L(u.id));if(S.t>25&&every('aff',5000)&&u.id!=='hands'){toast(u.n+' is affordable',u.d);SFX.ui()}}
  if(UI.tree)refreshTree();
  // event
  if(EVT.cur){wid($id('evtF'),EVT.cur.t/EVT.cur.max);set($id('evtC'),Math.ceil(EVT.cur.t)+'s')}
  // tutorial
  const T_=TUT[S.tut],tu=$id('tut');cls(tu,'on',!!T_&&MODE==='play');if(T_){set($id('tutT'),T_.t+(T_.n?`  ${Math.min(tutN,T_.n)}/${T_.n}`:''));set($id('tutD'),T_.d());set($id('tutN'),(S.tut+1)+' of '+TUT.length)}
  // zone prompt + zone name
  const gi=MODE==='play'?gateNear():-1,pr=$id('prompt');cls(pr,'on',gi>0);if(gi>0){const u=UP['z'+gi];set($id('prT'),'Unlock '+ZONES[gi].name);set($id('prC'),$$(upCost(u)));cls(pr,'ok',canBuy(u))}
  const zi=zoneAt(PL.x,PL.z);if(zi!==UI.zi){UI.zi=zi;UI.seen=UI.seen||{};if(zi>=0&&zoneOpen(zi)&&MODE==='play'&&S.t>20&&!UI.seen[zi]&&!SIM){UI.seen[zi]=1;banner(ZONES[zi].name,ZONES[zi].tag)}}
  UI.dirty=false;syncDevVals();
}
// objective arrow at the screen edge
function updatePointer(t){
  const el=$id('ptr');let o=null,lab='';if(MODE==='play'){const q=TUT[S.tut];if(q){o=q.at()}if(!o&&S.bag.n>=D.cap){o={x:DEPOT.x,y:2,z:DEPOT.z};lab='Sell'}
    if(EVT.cur&&EVT.cur.id==='deer'){o={x:EVT.cur.x,y:2,z:EVT.cur.z};lab='Reindeer'}if(EVT.cur&&EVT.cur.id==='strike'&&!o){o={x:-3,y:2,z:13};lab='Elves'}if(EVT.cur&&EVT.cur.id==='party'&&!o){const z=W.zones[EVT.cur.zi];if(!near(z.cx,z.cz,22)){o={x:z.cx+6,y:2,z:z.cz+5};lab='Party'}}}
  if(!o){el.style.opacity=0;return}const p=project(o.x,o.y,o.z),m=54,top=innerWidth<760?150:110,bx=innerWidth>=900?innerWidth-330:innerWidth-m,by=innerHeight-130;const off=p.x<m||p.x>bx||p.y<top||p.y>by;
  el.style.opacity=1;let x=p.x,y=p.y-34+Math.sin(t*6)*7,r=90;if(off){const cx=innerWidth/2,cy=innerHeight/2;x=clamp(p.x,m,bx);y=clamp(p.y,top,by);r=Math.atan2(p.y-cy,p.x-cx)*180/Math.PI}
  el.style.transform=`translate(${x}px,${y}px)`;el.firstElementChild.style.transform=`rotate(${r}deg)`;set($id('ptrL'),off?lab:'');
}
// ---- upgrade tree
function openTree(){if(MODE!=='play')return;UI.tree=true;$id('tree').classList.add('on');IN.keys={};IN.mouse=null;renderTree()}
function closeTree(){UI.tree=false;$id('tree').classList.remove('on');if(document.activeElement)document.activeElement.blur()}
const reqText=u=>Object.entries(u.req||{}).filter(([k,v])=>L(k)<v).map(([k,v])=>UP[k].n+(v>1?' '+v:'')).join(' + ');
function renderTree(){
  const b=BRANCHES.find(x=>x.id===UI.branch),list=UPS.filter(u=>u.b===b.id),sm=innerWidth<700,cols=Math.max(...list.map(u=>u.at[0]))+1,gx=sm?26:34,gy=16,avail=$id('scr').clientWidth-42,cw=clamp(Math.floor((avail+gx)/cols)-gx,sm?164:172,236),ch=sm?158:cw<190?164:148;
  $id('tabs').innerHTML=BRANCHES.map(x=>{const l=UPS.filter(u=>u.b===x.id&&visible(u)),n=l.reduce((a,u)=>a+L(u.id),0),t=l.reduce((a,u)=>a+u.max,0),a=l.filter(canBuy).length;return `<button data-b="${x.id}" class="${x.id===b.id?'on':''}" style="--c:${x.c}"><b>${x.name}</b><small>${n} of ${t}</small>${a?`<u>${a}</u>`:''}</button>`}).join('');
  const w=cols*(cw+gx)-gx,h=3*(ch+gy)-gy,pos=u=>[u.at[0]*(cw+gx),u.at[1]*(ch+gy)];
  let ln='';for(const u of list)for(const k in u.req||{}){const a=UP[k];if(a.b!==b.id)continue;const p=pos(a),q=pos(u),x1=p[0]+cw,y1=p[1]+ch/2,x2=q[0],y2=q[1]+ch/2,on=L(k)>=u.req[k];const mx=x2-gx/2;ln+=`<path d="M${x1} ${y1}H${mx}V${y2}H${x2}" stroke="${on?b.c:'#cdbfae'}" stroke-width="${on?5:4}" fill="none" stroke-linejoin="round"/>`}
  $id('nodes').style.cssText=`width:${w}px;height:${h}px;--c:${b.c}`;
  $id('nodes').innerHTML=`<svg width="${w}" height="${h}">${ln}</svg>`+list.map(u=>{const p=pos(u),lk=!reqMet(u),hid=!visible(u),mx=maxed(u);
    return `<button class="node ${hid?'hid':lk?'lk':mx?'mx':''}" ${hid?'disabled':`data-u="${u.id}"`} style="left:${p[0]}px;top:${p[1]}px;width:${cw}px;height:${ch}px"><span class="nh">${ic(hid?'lock':u.i)}<b>${hid?'???':u.n}</b></span><em>${hid?'Wins '+u.prestige+' Christmas'+(u.prestige>1?'es':'')+' to unlock.':u.d}</em>${(x=>x?`<q>${x}</q>`:`<i class="nf">${hid?'':u.f}</i>`)(hid?'':statLine(u))}<span class="nb">${u.max>1&&!hid?`<span class="pips">${Array.from({length:u.max},(_,i)=>`<i class="${i<L(u.id)?'on':''}"></i>`).join('')}</span>`:'<span></span>'}<strong>${hid?'':mx?(u.max>1?'Maxed':'Owned'):lk?'Needs '+reqText(u):$$(upCost(u))}</strong></span></button>`}).join('');
  refreshTree();
}
function refreshTree(){set($id('treeCash'),full$(S.cash));for(const n of $id('nodes').querySelectorAll('[data-u]')){const u=UP[n.dataset.u];n.classList.toggle('ok',canBuy(u))}}

// ---- modals
function modal(html,c=''){UI.modal=true;const m=$id('modal');m.className='on '+c;$id('mbody').innerHTML=html;$id('mbody').scrollTop=0;setTimeout(()=>$id('mbody').querySelector('button,.focus')?.focus?.({preventScroll:true}),30)}
function closeModal(){UI.modal=null;$id('modal').className='';if(UI.onClose){const f=UI.onClose;UI.onClose=null;f()}}
function openPause(){if(MODE!=='play')return;closeTree();MODE='pause';save();
  modal(`<h2>Paused</h2><p class="sub">The neighborhood holds its breath.</p><div class="stack"><button class="btn big" data-do="resume">Keep stealing</button><button class="btn alt" data-do="settings">Settings</button><button class="btn alt" data-do="stats">Heist report</button><button class="btn alt" data-do="help">How to play</button>${S.won?'<button class="btn gold" data-do="prestige">Next Christmas</button>':''}<button class="btn ghost" data-do="quit">Save and exit to title</button>${DESK?'<button class="btn ghost" data-do="exit">Save and quit game</button>':''}</div>`);UI.onClose=()=>{if(MODE==='pause')MODE='play'}}
function closePause(){closeModal()}
const back=()=>`<button class="btn alt" data-do="${MODE==='title'?'close':'pauseMenu'}">Back</button>`;
function openSettings(){const s=S.set;modal(`<h2>Settings</h2><div class="rows">
  <label for="sMus">Music<input id="sMus" type="range" min="0" max="1" step="0.05" value="${s.music}"></label>
  <label for="sSfx">Sound effects<input id="sSfx" type="range" min="0" max="1" step="0.05" value="${s.sfx}"></label>
  <label for="sQ">Graphics<select id="sQ"><option value="auto">Automatic</option><option value="high">High</option><option value="med">Medium</option><option value="low">Low (fastest)</option></select></label>
  <label for="sSh">Screen shake<input id="sSh" type="checkbox" ${s.shake?'checked':''}></label>
  ${DESK||document.fullscreenEnabled?`<label for="sFs">Full screen<input id="sFs" type="checkbox" ${(DESK?DESK.isFull():document.fullscreenElement)?'checked':''}></label>`:''}
  ${DESK?'':`<label for="sDev">Developer testing mode<input id="sDev" type="checkbox" ${s.dev?'checked':''}></label>`}</div>
  <div class="stack two">${back()}<button class="btn danger" data-do="reset">Erase save</button></div>`);
  $id('sQ').value=s.quality;$id('sMus').oninput=e=>{s.music=+e.target.value;vol();soundIcon()};$id('sSfx').oninput=e=>{s.sfx=+e.target.value;vol();soundIcon()};$id('sSfx').onchange=()=>SFX.cash();
  $id('sQ').onchange=e=>{s.quality=e.target.value;setQuality()};$id('sSh').onchange=e=>s.shake=e.target.checked;if($id('sDev'))$id('sDev').onchange=e=>{s.dev=e.target.checked;syncDev();save()};
  if($id('sFs'))$id('sFs').onchange=e=>{const on=e.target.checked;if(DESK)DESK.setFull(on);else (on?document.documentElement.requestFullscreen():document.exitFullscreen()).catch(()=>{e.target.checked=!on})}}
function openHelp(){modal(`<h2>How to play</h2><div class="help">
  <p><b>Steal.</b> Walk near presents to grab them. Stand at a door with a gold arrow to kick it in, then run inside and clean the place out.</p>
  <p><b>Santa.</b> When he flies over, throw snowballs at him. Presents fall out. Eight hits earns a bonus.</p>
  <p><b>Sell.</b> Carry your sack to the red and green circle at HQ. The bots on SwipeSleigh handle the rest.</p>
  <p><b>Upgrade.</b> Five branches: theft, automation, resale, abilities and operations. If listings can\u2019t keep up with your warehouse, buy listing speed.</p>
  <p><b>Win.</b> Save ${$$(goal())} for the ${deviceName()}. Every upgrade sets you back, so spend like you mean it.</p>
  <table><tr><td>Move</td><td>${DESK?'WASD, arrows, or hold the mouse':'WASD, arrows, hold mouse, or drag on a phone'}</td></tr><tr><td>Yoink (dive grab)</td><td>Space, or the Yoink button</td></tr><tr><td>Throw a snowball</td><td>F, click Santa, or tap the button</td></tr><tr><td>Abilities</td><td>1 to 6, or tap them</td></tr><tr><td>Upgrade tree</td><td>U or Tab</td></tr><tr><td>Unlock a gate</td><td>E, or tap the sign</td></tr><tr><td>Zoom</td><td>Scroll or pinch</td></tr><tr><td>Pause, mute</td><td>P or Esc, M</td></tr>${DESK?'<tr><td>Full screen</td><td>F11</td></tr>':''}</table></div><div class="stack">${back()}</div>`)}
function statTable(){const top=TYPES.map((t,i)=>[t.name,S.types[i],RARITY[t.rar].c]).filter(t=>t[1]>=1),mx=Math.max(1,...top.map(t=>Math.log10(t[1]+1)));
  return `<div class="kv"><div><b>${fmt(S.stolen)}</b><span>Presents stolen</span></div><div><b>${$$(S.life)}</b><span>Money earned</span></div><div><b>${time(S.won?S.winTime||S.t:S.t)}</b><span>${S.won?'Mission time':'Time on the job'}</span></div>
  <div><b>${fmt(S.broken)}</b><span>Houses robbed</span></div><div><b>${S.trees}</b><span>Trees extracted</span></div><div><b>${S.golden}</b><span>Golden presents</span></div><div><b>${fmt(S.kids||0)}</b><span>Children crying</span></div><div><b>${S.santaHits||0}</b><span>Snowballs that hit Santa</span></div><div><b>${S.eights||0}</b><span>Eight-hit bonuses</span></div><div><b>${S.jackpots}</b><span>Jackpots</span></div><div><b>${$$(S.peak)}/s</b><span>Best income</span></div><div><b>${S.shots?Math.round(S.hits/S.shots*100)+'%':'\u2013'}</b><span>Snow Dome accuracy</span></div></div>
  ${S.bestItem?`<p class="sub">Finest thing you personally stole: <b>${S.bestItem}</b></p>`:''}<div class="bars">${top.map(t=>`<div><span>${t[0]}</span><i><u style="width:${(Math.log10(t[1]+1)/mx*100).toFixed(1)}%;background:${t[2]}"></u></i><b>${fmt(t[1])}</b></div>`).join('')}</div>`}
function openStats(){modal(`<h2>Heist report</h2>${statTable()}<div class="stack">${back()}</div>`,'wide')}
function openVictory(){MODE='pause';UI.win=1;const n=spirit();modal(`<div class="vic"><h2>Christmas is cancelled!</h2><p class="sub">Santa is fine. Santa is furious. You did it in ${time(S.winTime)}.</p></div>${statTable()}<div class="stack"><button class="btn gold big" data-do="prestige">Next Christmas (+${n} Holiday Spirit)</button><button class="btn alt" data-do="keep">Keep stealing in this one</button></div>`,'wide win');UI.onClose=()=>{MODE='play';UI.win=0};for(let i=0;i<160;i++)setTimeout(()=>chunk(PL.x+rand(-14,14),rand(10,16),PL.z+rand(-14,14),pick(XMAS),{s:.3,v:3,flat:1,life:4,g:5,drag:.6}),i*30)}
function openPrestige(){const gain=S.won?spirit():0;if(!UI.pre){UI.pre={gain}}const pool=S.stars+gain;
  modal(`<h2>Next Christmas</h2><p class="sub">One year later. The presents are back. So are you.</p><div class="spirit">${ic('star')}<b>${pool}</b> Holiday Spirit to spend</div>
  <p class="note">You keep: Holiday Spirit perks and x${(1.5**(S.prestige+1)).toFixed(2)} resale prices. You lose: cash, upgrades and dignity. New this time: ${S.prestige===0?'Celebrity Gulch, the Reindeer Mech and the Black Hole Stocking':S.prestige===1?'the North Pole Suburbs and the Orbital Tinsel Laser':'an even angrier Santa'}. Inflation nearly doubles upgrade prices. The ${'Snow Dome Mk '+(['II','III','IV','V','VI','VII','VIII','IX'][Math.min(S.prestige,7)])} costs ${$$(GOAL_BASE*5**Math.min(S.prestige+1,8))}.</p>
  <div class="perks">${PERMS.map(p=>{const l=P(p.id),c=p.c*(l+1),m=l>=p.max;return `<button class="perk ${m?'mx':pool>=c?'ok':''}" data-do="perk" data-p="${p.id}">${ic(p.i)}<span><b>${p.n} <small>${l}/${p.max}</small></b><em>${p.d}</em></span><strong>${m?'Maxed':c+' spirit'}</strong></button>`}).join('')}</div>
  <div class="stack two"><button class="btn alt" data-do="keepP">Not yet</button><button class="btn gold big" data-do="goNext">Start Christmas #${S.prestige+2}</button></div>`,'wide')}
function missionClick(){if(MODE!=='play')return;if(S.won){UI.pre=null;openPrestige();MODE='pause';UI.onClose=()=>MODE='play';return}const g=goal(),ok=S.cash>=g;const eta=RATE.ms>0?(g-S.cash)/RATE.ms:0;MODE='pause';
  modal(`<div class="ms">${ic('dome')}<h2>${deviceName()}</h2></div><p>A completely fictional, deeply unnecessary anti-Santa defense system. It fires one enormous snowball at one enormous sleigh.</p><div class="mbar"><i style="width:${Math.min(100,S.cash/g*100)}%"></i><b>${full$(Math.min(S.cash,g))} / ${full$(g)}</b></div>${ok?'<p class="sub">Funds confirmed. There is no going back. (There is, actually. It is a video game.)</p>':`<p class="sub">${eta>0&&eta<36000?'At your current income: about '+time(eta)+' to go.':'You need more money. So much more money.'}</p>`}<div class="stack two"><button class="btn alt" data-do="close">${ok?'Wait, not yet':'Back to stealing'}</button>${ok?`<button class="btn danger big" data-do="launch">Buy it for ${$$(g)}</button>`:''}</div>`);UI.onClose=()=>{if(MODE==='pause')MODE='play'}}
function openReset(){modal(`<h2>Erase everything?</h2><p>This deletes your cash, upgrades, Holiday Spirit and statistics for good. The neighbors will be thrilled.</p><div class="stack two"><button class="btn alt big" data-do="settings">Keep my save</button><button class="btn danger" data-do="resetYes">Erase it all</button></div>`)}
const DO={
  resume:closePause,settings:()=>openSettings(),stats:()=>openStats(),help:()=>openHelp(),close:()=>closeModal(),
  pauseMenu:()=>{MODE='play';UI.onClose=null;openPause()},keep:()=>closeModal(),keepP:()=>{UI.pre=null;UI.onClose=null;closeModal();if(MODE!=='title')MODE='play'},prestige:()=>{MODE='pause';UI.win=0;UI.pre=null;UI.onClose=()=>MODE='play';openPrestige()},
  launch:()=>{UI.onClose=null;closeModal();MODE='play';buyDome()},reset:()=>openReset(),resetYes:()=>{const k=S.set;store.del();S=freshSave();S.set=k;rateReset();UI.onClose=null;closeModal();rebuild();save();showTitle()},
  exit:()=>{save();DESK&&DESK.quit()},quit:()=>{UI.onClose=null;closeModal();save();showTitle()},play:()=>pressPlay(),intro:()=>startIntro(),
  perk:b=>{const p=PERMS.find(x=>x.id===b.dataset.p),l=P(p.id),c=p.c*(l+1),gain=UI.pre?UI.pre.gain:0;if(l>=p.max||S.stars+gain<c){SFX.no();return}
    S.stars-=c;S.perm[p.id]=l+1;SFX.buy();derive();openPrestige()},
  goNext:()=>nextChristmas(),
};
function nextChristmas(){const gain=UI.pre?UI.pre.gain:0;const keep={prestige:S.prestige+1,stars:Math.max(0,S.stars+gain),perm:S.perm,set:S.set,wins:S.wins,bestTime:S.bestTime,allStolen:S.allStolen,allMoney:S.allMoney,tut:99,met:S.met,shots:0,hits:0};
  S={...freshSave(),...keep};rateReset();S.cash=[0,500,5000,50000][P('p_money')];if(P('p_elves'))S.up.elf=2;UI.pre=null;UI.onClose=null;closeModal();rebuild();save();MODE='play';banner('Christmas #'+(S.prestige+1),'Everything restocked. Nobody learned anything.');SFX.big()}
