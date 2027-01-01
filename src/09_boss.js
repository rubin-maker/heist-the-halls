// ---------- The Snow Dome of Christmas: boss fight and ending ----------
const BS={};
const camGo=(p,l,k=1)=>{BS.cp.lerp(_v.set(...p),k);BS.cl.lerp(_v2.set(...l),k)};
// hide clutter between the camera and the sky while the cinematic plays
function stageClear(on){for(const b of W.belts)b.g.visible=!on;for(const k of['gouge','scarce','radar'])W.hq.props[k].g.visible=!on&&W.hq.props[k].built;if(!on){W.hq.stages[5].g.visible=W.hq.stages[5].built;for(const k of['bulk','auction','night'])W.hq.props[k].g.visible=W.hq.props[k].built}(W.hq.beams||[]).forEach(b=>b.visible=!on);PL.halo.visible=PL.reach.visible=!on}
const say=t=>set($id('sub'),t||'');
function buyDome(){
  if(S.cash<goal()||S.won||MODE==='boss')return;S.cash-=goal();S.spent+=goal();S.winTime=S.t;startBoss();
}
function startBoss(){
  if(EVT.cur)endEvent();closeHomes();for(const q of BALLS)scene.remove(q.s);BALLS.length=0;for(const k in S.act)S.act[k]=0;closeTree();MODE='boss';$id('snow').classList.remove('on');document.body.classList.remove('santa');A.mode='boss';A.step=0;$id('hud').classList.remove('on');$id('boss').classList.add('on');$id('aim').classList.remove('on');$id('bhp').classList.remove('on');$id('review').classList.remove('on');say('');
  domeProgress(1);Object.assign(BS,{ph:'intro',t:0,hp:3,shots:0,miss:0,ball:null,cp:camera.position.clone(),cl:new T.Vector3(PL.x,0,PL.z),done:false,cool:0,slow:1,st:{}});
  const h=W.hq;h.shell.forEach(s=>{s.visible=true;s.rotation.z=0;s.position.set(0,3,0)});h.cannon.visible=true;h.cannon.position.y=-1.5;h.cannon.quaternion.identity();h.cannon.scale.setScalar(.8);
  if(!BS.sl){BS.sl=makeSleigh(true);BS.sl.scale.setScalar(1.25);scene.add(BS.sl);BS.sh=new T.Mesh(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:'#7fd8ff',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));scene.add(BS.sh);
    const b=mb();b.ball(0,0,0,1,'#ffffff',{lo:1});BS.bm=b.mesh();BS.bm.visible=false;scene.add(BS.bm)}
  BS.sl.visible=false;BS.sl.rotation.set(0,0,0);BS.sl.userData.santa.visible=true;SFX.alarm();[...$id('bhp').querySelectorAll('i')].forEach(i=>i.classList.remove('off'));
  stageClear(true);FX.F.length=0;
  PL.x=20.5;PL.z=-5.5;PL.yaw=-2.5;PL.goto=null;PL.vx=PL.vz=0;PL.run=0;
}
const muzzle=()=>{const c=W.hq.cannon;return c.localToWorld(new T.Vector3(0,6.2,0))};
function aimCannon(p,k){const c=W.hq.cannon,w=c.getWorldPosition(new T.Vector3()),d=p.clone().sub(w).normalize();_q.setFromUnitVectors(new T.Vector3(0,1,0),d);c.quaternion.slerp(_q,k)}
function sleighPath(t){const s=1+(3-BS.hp)*.22;const a=t*.55*s;return new T.Vector3(-14+Math.sin(a)*25,25+Math.sin(a*2.3)*4.5,-44+Math.cos(a)*9)}
function once(k,f){if(!BS.st[k]){BS.st[k]=1;f()}}
function flyDeer(t){BS.sl.userData.deer.forEach((d,i)=>{d.position.y=.1+Math.sin(t*10+i)*.3;d.rotation.x=Math.sin(t*10+i)*.14});(BS.sl.userData.flames||[]).forEach(f=>{f.scale.set(1,-rand(.7,1.4),1)});if(BS.sl.userData.disco)BS.sl.userData.disco.material.color.setHSL((t*.4)%1,.8,.7)}
function zoneSetup(){const n=3-BS.hp,w=Math.min(.5,[.27,.21,.16][n]*Math.pow(.92,Math.min(6,S.prestige))+BS.miss*.035);BS.zw=w;BS.zx=rand(.1,.9-w);BS.nv=[.62,.82,1.05][n]*(1+.08*Math.min(8,S.prestige));$id('zone').style.left=BS.zx*100+'%';$id('zone').style.width=w*100+'%';BS.nt=0;set($id('aimT'),TOUCH?'Tap when the needle hits green':'Press Space or click when the needle hits green')}
function bossPress(){
  if(BS.ph!=='fight'||BS.ball||BS.cool>0)return;const x=BS.nx,hit=x>=BS.zx&&x<=BS.zx+BS.zw,perf=hit&&Math.abs(x-BS.zx-BS.zw/2)<BS.zw*.15;BS.shots++;S.shots++;if(hit)S.hits++;
  const from=muzzle(),tt=.85,to=sleighPath(BS.t+tt*1);if(!hit)to.add(new T.Vector3(x<BS.zx?-15:15,7,-8));BS.ball={f:from,to,t:0,d:tt,hit,perf,s:1.5+(3-BS.hp)*.8};BS.bm.visible=true;SFX.boom();shake(.7);const m=from;burst(m.x,m.y,m.z,34,['#fff','#dfe6ff'],{s:.5,v:10});W.hq.recoil=1;$id('aim').classList.remove('on');say(perf?'PERFECT SHOT!':hit?'Good aim!':'');
}
const TAUNT=['\u201cMissed! That\u2019s coal for you!\u201d','\u201cI\u2019ve dodged chimneys tighter than that!\u201d','\u201cHo ho NO!\u201d','\u201cMrs. Claus throws harder than that!\u201d'];
const HURT=['\u201cMy shields! Those were custom!\u201d','\u201cDo you know what this does to my insurance?!\u201d'];
function bossUpdate(dt,t){
  dt*=BS.slow;BS.t+=dt;BS.pt=(BS.pt||0);const h=W.hq,b=BS,sl=BS.sl;W.hq.recoil=Math.max(0,(W.hq.recoil||0)-dt*3);h.cannon.scale.set(.8,.8*(1-(h.recoil||0)*.22),.8);flyDeer(t);
  if(b.ph==='intro'){const q=b.t;
    if(q<4.4){camGo([29,8,6],[12,5.5,-12],1-Math.exp(-2.6*dt));say(q>.5?'The '+deviceName()+' is online.':'');const k=ease.io(clamp((q-1.1)/1.5,0,1));h.shell[0].rotation.z=-k*1.5;h.shell[1].rotation.z=k*1.5;h.shell[0].position.set(k*3.2,3-k*2,0);h.shell[1].position.set(-k*3.2,3-k*2,0);h.cannon.position.y=lerp(-1.5,3.2,ease.back(clamp((q-2.2)/1.4,0,1)));if(q>1.1)once('op',()=>{SFX.horn();shake(.4)});if(q>2.3)once('up',()=>SFX.thud())}
    else if(q<7){once('al',()=>SFX.alarm());camGo([26.5,3.4,8],[2,17,-34],1-Math.exp(-2*dt));say('Radar contact. It appears to be jolly.');aimCannon(new T.Vector3(-14,28,-44),dt*2)}
    else if(q<11.6){once('en',()=>{sl.visible=true;SFX.hoho()});const k=(q-7)/4.6,e=k*k*(3-2*k);sl.position.set(lerp(-150,34,e),lerp(56,16,Math.sin(e*Math.PI*.7)),lerp(-150,-22,e));sl.rotation.set(.05,Math.atan2(184,128)+k*.2,-.18);camGo([26.5,3.4,8],[sl.position.x,sl.position.y,sl.position.z],1-Math.exp(-5*dt));say(q>8.2?'Santa has been upgrading, too.':'');if(q>9.6)once('jet',()=>{SFX.boom();shake(.5)});aimCannon(sl.position,dt*3)}
    else{b.ph='fight';b.t=0;b.cool=1.2;zoneSetup();$id('bhp').classList.add('on');say('\u201cYou stole Christmas. Now I steal... the SKY!\u201d')}
  }
  else if(b.ph==='fight'){
    const p=sleighPath(b.t),n=sleighPath(b.t+.12);sl.position.copy(p);sl.rotation.set(0,Math.atan2(n.x-p.x,n.z-p.z),Math.sin(b.t*1.4)*.2);b.sh.position.copy(p).y+=2;b.sh.material.opacity=Math.max(b.hp>1?.07+Math.sin(t*5)*.02:0,(b.flash=Math.max(0,(b.flash||0)-dt*1.6))*.6);
    camGo([26.5,3.4,8],[lerp(3,p.x,.3),13.5,-34],1-Math.exp(-3*dt));aimCannon(sleighPath(b.t+.85),1-Math.exp(-8*dt));
    if(Math.random()<dt*2.2)fly(p.x,p.y,p.z,{x:p.x+rand(-8,8),y:0,z:p.z+rand(4,18)},{dur:1.6,arc:0,s:1.1});
    if(b.cool>0){b.cool-=dt;if(b.cool<=0){$id('aim').classList.add('on');say('')}}
    else if(!b.ball){b.nt+=dt*b.nv;const u=b.nt%2;b.nx=u<1?u:2-u;b.nx=b.nx*b.nx*(3-2*b.nx);$id('ndl').style.left=b.nx*100+'%'}
    if(b.ball){const q=b.ball;q.t+=dt/q.d;const k=Math.min(1,q.t),to=q.hit?sl.position:q.to;b.bm.position.set(lerp(q.f.x,to.x,k),lerp(q.f.y,to.y+1,k)+Math.sin(k*Math.PI)*6,lerp(q.f.z,to.z,k));b.bm.scale.setScalar(q.s);b.bm.rotation.x+=dt*9;for(let i=0;i<2;i++)spark(b.bm.position.x,b.bm.position.y,b.bm.position.z,'#dff0ff',{v:2,s:2.4,life:.6});
      if(k>=1){b.ball=null;b.bm.visible=false;if(q.hit){b.hp--;b.miss=0;b.flash=1;[...$id('bhp').querySelectorAll('i')][b.hp].classList.add('off');SFX.boom();shake(1);burst(p.x,p.y,p.z,80,['#fff','#dfe6ff','#bfe6ff'],{s:.9,v:15,life:2});for(let i=0;i<14;i++)fly(p.x,p.y,p.z,{x:p.x+rand(-26,26),y:0,z:p.z+rand(0,40)},{dur:rand(1.2,2.2),arc:rand(3,10),s:1.1});
          if(b.hp<=0){finale();return}say(HURT[2-b.hp]);SFX.hoho()}
        else{b.miss++;say(pick(TAUNT));SFX.hoho()}b.cool=1.7;zoneSetup()}}
  }
  else if(b.ph==='boom'){const q=b.t;b.slow=q<.5?.28:1;b.sp.y-=dt*7;sl.position.addScaledVector(b.sp,dt);sl.rotation.x+=dt*2.2;sl.rotation.z+=dt*3.4;for(let i=0;i<5;i++)spark(sl.position.x+rand(-2,2),sl.position.y,sl.position.z+rand(-2,2),pick(['#ff8a2b','#ffd23f','#a9a4c0']),{v:3,s:4,life:1.3});
    camGo([26.5,3.4,8],[lerp(sl.position.x,b.sa.position.x,.4),Math.max(8,sl.position.y*.8),-34],1-Math.exp(-3*dt));say('DIRECT HIT!');if(Math.random()<dt*40)burst(rand(-20,40),rand(14,26),rand(-40,4),3,XMAS,{s:.4,v:4,flat:1,life:4,g:5,drag:.5});
    b.sa.position.y+=dt*(q<1?9:-1);b.sa.rotation.y+=dt*5;if(sl.position.y<1&&!b.st.cr){b.st.cr=1;sl.visible=false;SFX.boom();shake(1.2);burst(sl.position.x,2,sl.position.z,90,['#fff','#ffc53d','#e5383b','#dfe6ff'],{s:1,v:16,life:2.4})}
    if(q>3.6){b.ph='chute';b.t=0;b.sa.rotation.set(0,.9,0);b.ch.visible=true;b.sa.position.set(-4,30,6);W.hq.stages[5].g.visible=false;for(const k of['bulk','auction','night'])W.hq.props[k].g.visible=false}}
  else if(b.ph==='chute'){const q=b.t,k=clamp(q/6,0,1);b.sa.position.set(lerp(-6,3,k)+Math.sin(q*1.6)*1.4*(1-k),lerp(27,1.1,k),lerp(4,16.5,k));b.sa.rotation.z=Math.sin(q*1.6)*.22*(1-k);camGo([19,lerp(13,6,k),35],[b.sa.position.x,b.sa.position.y+1.6,b.sa.position.z],1-Math.exp(-3*dt));
    say(q<3?'Santa deploys the emergency peppermint parachute.':'The reindeer are fine. They have a union.');if(Math.random()<dt*22)burst(b.sa.position.x+rand(-14,14),b.sa.position.y+rand(4,14),b.sa.position.z+rand(-12,8),2,XMAS,{s:.3,v:2,flat:1,life:4,g:5,drag:.6});
    PL.x=lerp(PL.x,8.2,dt);PL.z=lerp(PL.z,17,dt);PL.run=k<1?.6:0;PL.yaw=-1.6;
    if(k>=1){b.ph='talk';b.t=0;b.ch.visible=false;PL.x=7.4;PL.z=16.8;PL.yaw=-1.57;PL.run=0;SFX.thud();shake(.5);burst(3,1,16.5,60,'#fff',{s:.45,v:8});b.sa.rotation.set(0,1.4,0);animBiped(b.sa,0,0)}}
  else if(b.ph==='talk'){const q=b.t;camGo([12.5,3.6,25.5],[5.2,2.2,16.6],1-Math.exp(-3*dt));const sa=b.sa;sa.position.set(3,q<1.4?lerp(-.7,.75,ease.back(clamp(q/1.2,0,1))):.75,16.5);sa.userData.body.rotation.z=Math.sin(q*20)*.08*Math.max(0,1.4-q);
    const lines=[[0,1.6,''],[1.6,4.6,'Santa: \u201cYou know, you were on the list this year.\u201d'],[4.6,6.8,'Santa: \u201cThe GOOD list.\u201d'],[6.8,8.8,'\u2026'],[8.8,11.4,'Santa: \u201cAnyway. I already wrapped yours.\u201d'],[11.4,14,'It is socks.'],[14,17,'You: \u201cI can get four dollars for these.\u201d'],[17,99,'']];say((lines.find(l=>q>=l[0]&&q<l[1])||[])[2]||'');
    sa.userData.arms[1].rotation.x=q>8.8&&q<11.6?-1.4:q>1.6&&q<6.8?-.5+Math.sin(q*6)*.3:0;PL.g.userData.head.rotation.x=q>6.6&&q<9?.5:0;
    if(q>9.6)once('gift',()=>fly(sa.position.x+.8,1.9,16.6,{x:PL.x-.9,y:1.6,z:PL.z},{dur:.9,arc:1.6,s:.8,wrap:['#1f9a63','#ffd23f'],done:()=>{SFX.gold();sparks(PL.x-.8,2,PL.z,30,['#ffd23f','#fff'],{v:3});const m=mb();for(const x of[-.22,.22])m.push(x,0,0).cyl(0,0,0,.14,.55,'#e5383b',8).box(0,-.06,.12,.26,.2,.46,'#fff').cyl(0,.42,0,.16,.14,'#fff',8).pop();b.sock=m.mesh();b.sock.position.set(PL.x-.75,2.05,PL.z+.35);scene.add(b.sock);popIn(b.sock)}}));
    if(q>17)once('rev',()=>{$id('revT').textContent='\u201cItem exactly as described: stolen. Shipping was fast, straight down. Would not be robbed again.\u201d';$id('review').classList.add('on');SFX.cash()});
    if(q>22)endBoss()}
}
function finale(){BS.ph='boom';BS.t=0;BS.sp=new T.Vector3(4,9,6);BS.sl.userData.santa.visible=false;BS.sh.material.opacity=0;$id('bhp').classList.remove('on');$id('aim').classList.remove('on');SFX.big();makeChute();BS.sa.visible=true;BS.sa.position.copy(BS.sl.position);BS.ch.visible=false;
  $id('fade').style.transition='none';$id('fade').style.opacity=S.set.shake?.85:.3;requestAnimationFrame(()=>{$id('fade').style.transition='opacity .7s';$id('fade').style.opacity=0});
  const p=BS.sl.position;burst(p.x,p.y,p.z,160,XMAS,{s:.8,v:18,life:3.4,g:7,flat:1,drag:.5});for(let i=0;i<150;i++){const z=W.zones[pick(openZones())],o={x:z.cx+rand(-20,20),y:0,z:z.cz+rand(-20,20)};fly(p.x,p.y,p.z,o,{dur:rand(1.4,4.2),arc:rand(6,22),s:rand(.8,1.4)})}}
function makeChute(){if(BS.sa){scene.remove(BS.sa);}BS.sa=makeSanta();scene.add(BS.sa);const g=new T.Group(),b=mb();for(let i=0;i<10;i++){const geo=raw('gore'+i,()=>new T.SphereGeometry(1,3,6,i*TAU/10,TAU/10,0,Math.PI/2.1));b.add(geo,i%2?'#fff':'#e5383b',0,5,0,3.6,2.6,3.6,0,0,0,true)}for(let i=0;i<5;i++){const a=i*TAU/5;b.cyl(Math.cos(a)*1.7,1.9,Math.sin(a)*1.7,.03,3.6,'#fff',4,.03,Math.sin(a)*.72,0,-Math.cos(a)*.72)}const m=b.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));g.add(m);BS.ch=g;BS.sa.add(g);
  if(!BS.bank){const k=mb();k.ball(3,0,16.5,2.3,'#fff',{sy:.42,lo:1}).ball(4.6,0,17.4,1.4,'#eef2ff',{sy:.4,lo:1}).ball(1.6,0,17.3,1.5,'#eef2ff',{sy:.4,lo:1});BS.bank=k.mesh();scene.add(BS.bank)}BS.bank.visible=true}
function endBoss(){if(BS.done)return;BS.done=true;S.won=true;S.wins++;S.bestTime=S.bestTime?Math.min(S.bestTime,S.winTime):S.winTime;A.mode='game';MODE='play';BS.slow=1;stageClear(false);$id('boss').classList.remove('on');$id('review').classList.remove('on');say('');for(const k of['sl','sh','bm','sa','bank','ch'])if(BS[k])BS[k].visible=false;if(BS.sock){scene.remove(BS.sock);BS.sock=null}
  PL.x=7;PL.z=16;$id('hud').classList.add('on');UI.dirty=true;UI.zi=undefined;save();openVictory();SFX.big()}
function domeSettled(){const h=W.hq;h.shell.forEach((s,i)=>{s.visible=true;s.rotation.z=i?1.5:-1.5;s.position.set(i?-3.2:3.2,1,0)});h.cannon.visible=true;h.cannon.position.y=3.2;h.cannon.scale.setScalar(.8);h.cannon.rotation.set(-.6,0,.4)}
