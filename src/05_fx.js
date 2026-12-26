// ---------- Effects: flying presents, confetti, sparks, floating text, sound ----------
let SIM=false; // true while fast-forwarding; skips visuals
const WRAPS=[['#e5383b','#fff6e6'],['#1f9a63','#ffd23f'],['#2f7be0','#ffffff'],['#ffc53d','#c81d2c'],['#b04fd6','#ffe28a'],['#ff7ab8','#ffffff'],['#19b5b0','#ff5a5f'],['#fff6e6','#e5383b']];
const GOLD=['#ffc21a','#fff4c0'];
const FX={ cap:1000, G:[], F:[], n:0 };
function initFX(){
  const [a,b]=makePresentGeo();
  FX.m1=new T.InstancedMesh(a,new T.MeshLambertMaterial({vertexColors:true}),FX.cap);FX.m2=new T.InstancedMesh(b,new T.MeshLambertMaterial({vertexColors:true}),FX.cap);
  for(const m of[FX.m1,FX.m2]){m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(FX.cap*3),3);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m)}
  // chunks (confetti, snow, coins)
  FX.ch=[];FX.chM=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({}),700);FX.chM.instanceColor=new T.InstancedBufferAttribute(new Float32Array(2100),3);FX.chM.frustumCulled=false;scene.add(FX.chM);
  // sparks
  const n=FX.sn=700,g=new T.BufferGeometry();FX.sp=new Float32Array(n*3).fill(-999);FX.sc=new Float32Array(n*3);FX.ss=new Float32Array(n);FX.sd=Array.from({length:n},()=>({l:0}));FX.si=0;
  g.setAttribute('position',new T.BufferAttribute(FX.sp,3));g.setAttribute('color',new T.BufferAttribute(FX.sc,3));g.setAttribute('s',new T.BufferAttribute(FX.ss,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:1}},vertexShader:`attribute vec3 color;attribute float s;uniform float px;varying vec3 c;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);c=color;gl_Position=projectionMatrix*mv;gl_PointSize=s*px/ -mv.z;}`,fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,0.,d);gl_FragColor=vec4(c*k*k+vec3(.8)*smoothstep(.3,0.,d)*step(.01,c.r+c.g+c.b),1.);
  #include <colorspace_fragment>
  }`});
  FX.spk=new T.Points(g,m);FX.spk.frustumCulled=false;FX.spk.renderOrder=9;scene.add(FX.spk);
  FX.goldGlow=[];for(let i=0;i<14;i++){const s=glowSprite('#ffc53d',3.6,.75);s.visible=false;scene.add(s);FX.goldGlow.push(s)}
  // ring used for break-in progress and shockwaves
  FX.ring=new T.Mesh(new T.RingGeometry(1.15,1.6,40),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{p:{value:0}},vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float p;void main(){float a=atan(v.x,v.y)/6.28318;if(a<0.)a+=1.;vec3 c=a<p?vec3(1.,.77,.24):vec3(.17,.1,.19);gl_FragColor=vec4(c,a<p?1.:.55);}`}));FX.ring.rotation.x=-Math.PI/2;FX.ring.visible=false;FX.ring.renderOrder=6;scene.add(FX.ring);
  FX.wave=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));FX.wave.rotation.x=-Math.PI/2;FX.wave.position.y=.4;scene.add(FX.wave);
  // arrows over lootable doors
  const ar=mb();ar.cone(0,-.45,0,.5,.9,'#ffffff',4,Math.PI);FX.arrows=new T.InstancedMesh(ar.geo(),new T.MeshBasicMaterial({color:'#ffc53d'}),40);FX.arrows.frustumCulled=false;scene.add(FX.arrows);
}
const wrapFor=(type,gold)=>gold?GOLD:TYPES[type]?.id==='mystery'?['#2a2438','#b45cff']:type===9?['#7a1fd0','#ffd23f']:pick(WRAPS);
function fly(fx,fy,fz,to,o={}){
  if(SIM){o.done&&o.done();return}
  if(FX.F.length>FX.cap-320){o.done&&o.done();return}
  const w=o.wrap||pick(WRAPS);
  FX.F.push({x:fx,y:fy,z:fz,to,t:-(o.delay||0),dur:o.dur||.5,arc:o.arc===undefined?3:o.arc,s:o.s||.6,c1:C(w[0]),c2:C(w[1]),done:o.done,spin:rand(-9,9),r:rand(TAU)});
}
function chunk(x,y,z,col,o={}){if(SIM)return;if(FX.ch.length>=700)FX.ch.shift();const s=o.s||.2,v=o.v||5;FX.ch.push({x,y,z,vx:rand(-v,v)*(o.hx??1),vy:rand(v*.6,v*1.6)*(o.up??1),vz:rand(-v,v)*(o.hx??1),c:C(col),s:s*rand(.6,1.3),flat:o.flat,l:0,max:o.life||1.4,g:o.g??16,r:rand(TAU),rv:rand(-10,10),drag:o.drag||0})}
function burst(x,y,z,n,cols,o){if(SIM)return;for(let i=0;i<n;i++)chunk(x,y,z,Array.isArray(cols)?pick(cols):cols,o)}
function spark(x,y,z,col,o={}){if(SIM)return;const i=FX.si=(FX.si+1)%FX.sn,d=FX.sd[i],v=o.v||2;d.l=d.m=o.life||.7;d.x=rand(-v,v);d.y=rand(0,v)*(o.up??1);d.z=rand(-v,v);d.g=o.g??-1;d.s=o.s||.8;_c.set(col);d.r=_c.r;d.gg=_c.g;d.b=_c.b;FX.sp[i*3]=x;FX.sp[i*3+1]=y;FX.sp[i*3+2]=z}
function sparks(x,y,z,n,col,o){for(let i=0;i<n;i++)spark(x,y,z,Array.isArray(col)?pick(col):col,o)}
function wave(x,z,r,col='#ffd23f',dur=.8){FX.wv={x,z,r,t:0,dur};FX.wave.material.color.set(col)}
let shakeT=0;const shake=a=>{if(S.set.shake&&!SIM)shakeT=Math.max(shakeT,a)};

function updateFX(dt,t){
  // flying
  let n=0;const put=(x,y,z,s,ry,rx,c1,c2,sy=1)=>{if(n>=FX.cap)return;_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,0)),_s.set(s,s*sy,s));FX.m1.setMatrixAt(n,_m);FX.m2.setMatrixAt(n,_m);FX.m1.instanceColor.setXYZ(n,c1.r,c1.g,c1.b);FX.m2.instanceColor.setXYZ(n,c2.r,c2.g,c2.b);n++};
  for(let i=FX.F.length-1;i>=0;i--){const f=FX.F[i];f.t+=dt;if(f.t<0)continue;const k=Math.min(1,f.t/f.dur),e=k*k*(1.6-.6*k),to=typeof f.to==='function'?f.to():f.to;
    if(k>=1){FX.F[i]=FX.F[FX.F.length-1];FX.F.pop();f.done&&f.done();continue}
    put(lerp(f.x,to.x,e),lerp(f.y,to.y,e)+Math.sin(k*Math.PI)*f.arc,lerp(f.z,to.z,e),f.s*(1-.45*e),f.r+f.spin*f.t,f.spin*f.t*.6,f.c1,f.c2)}
  // ground
  let gg=0;for(const g of FX.G){const s=g.s*ease.back(g.t);const bob=g.gold||g.type>=8?.25+Math.sin(t*3+g.x)*.16:0;
    put(g.x,g.y+bob+(1-g.t)*2.2,g.z,s,g.r+(g.gold?t*1.6:0),0,g.c1,g.c2,1+Math.sin(t*4+g.r*5)*.03);
    if((g.gold||g.type>=8)&&gg<FX.goldGlow.length){const q=FX.goldGlow[gg++];q.visible=true;q.position.set(g.x,.9+bob,g.z);q.material.color.set(g.gold?'#ffc53d':RARITY[TYPES[g.type].rar].c);if(Math.random()<dt*3)spark(g.x+rand(-.5,.5),.6,g.z+rand(-.5,.5),'#ffe28a',{v:.5,g:-1.5,s:.6,life:1})}}
  for(;gg<FX.goldGlow.length;gg++)FX.goldGlow[gg].visible=false;
  // presents riding the belts
  if(W.belts.length&&MODE!=='boss'){const r=clamp(D.auto/60,.35,1.6),v=S.act.freeze?0:1;FX.bt=(FX.bt||0)+dt*(5+D.auto*.01)*v;const gap=2.6/r;for(const b of W.belts){const m=Math.floor(b.len/gap);for(let i=0;i<m;i++){const d=(i*gap+FX.bt)%b.len,k=d/b.len,h=(Math.floor((i*gap+FX.bt)/b.len)*7+i*13+b.i*5);const w=WRAPS[h%8];put(lerp(b.a.x,b.e.x,k),lerp(b.a.y,b.e.y,k)+.12,lerp(b.a.z,b.e.z,k),.85,h,0,_c1.set(w[0]),_c2.set(w[1]))}}}
  FX.m1.count=FX.m2.count=n;for(const m of[FX.m1,FX.m2]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  // chunks
  for(let i=FX.ch.length-1;i>=0;i--){const c=FX.ch[i];c.l+=dt;if(c.l>c.max){FX.ch.splice(i,1);continue}c.vy-=c.g*dt;if(c.drag){const q=Math.exp(-c.drag*dt);c.vx*=q;c.vz*=q;if(c.vy<-2.5)c.vy=-2.5}c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;if(c.y<.08){c.y=.08;c.vy*=-.35;c.vx*=.6;c.vz*=.6}}
  FX.ch.forEach((c,i)=>{const s=c.s*Math.min(1,(c.max-c.l)*3);FX.chM.setMatrixAt(i,_m.compose(_p.set(c.x,c.y,c.z),_q.setFromEuler(_e.set(c.r+c.rv*c.l,c.rv*c.l,0)),_s.set(s,c.flat?s*.12:s,s)));FX.chM.instanceColor.setXYZ(i,c.c.r,c.c.g,c.c.b)});FX.chM.count=FX.ch.length;FX.chM.instanceMatrix.needsUpdate=true;FX.chM.instanceColor.needsUpdate=true;
  // sparks
  for(let i=0;i<FX.sn;i++){const d=FX.sd[i];if(d.l<=0)continue;d.l-=dt;const k=Math.max(0,d.l/d.m);d.y-=d.g*dt;FX.sp[i*3]+=d.x*dt;FX.sp[i*3+1]+=d.y*dt;FX.sp[i*3+2]+=d.z*dt;FX.sc[i*3]=d.r*k;FX.sc[i*3+1]=d.gg*k;FX.sc[i*3+2]=d.b*k;FX.ss[i]=d.s;if(d.l<=0)FX.sp[i*3+1]=-999}
  for(const k in FX.spk.geometry.attributes)FX.spk.geometry.attributes[k].needsUpdate=true;
  if(FX.wv){const w=FX.wv;w.t+=dt/w.dur;const r=ease.out(Math.min(1,w.t))*w.r;FX.wave.position.set(w.x,.4,w.z);FX.wave.scale.setScalar(Math.max(.01,r));FX.wave.material.opacity=Math.max(0,1-w.t);if(w.t>=1)FX.wv=null}
  for(let i=POPS.length-1;i>=0;i--){const p=POPS[i];p.t+=dt*1.3;const e=ease.elastic(Math.min(1,p.t));p.g.scale.set(1+(1-Math.min(1,p.t))*.1,Math.max(.01,e),1+(1-Math.min(1,p.t))*.1);if(p.t>=1){p.g.scale.set(1,1,1);POPS.splice(i,1)}}
}
const _c1=new T.Color(),_c2=new T.Color();
// floating DOM text pinned to world positions
const FT=[];
function floatText(txt,x,y,z,cls='',life=1.1){
  if(SIM)return;if(FT.length>26){const o=FT.shift();o.el.remove()}
  const el=document.createElement('div');el.className='ft '+cls;el.textContent=txt;$id('floats').append(el);FT.push({el,x,y,z,t:0,life,ox:rand(-14,14)});
}
function bubble(txt,obj,life=2.2){if(SIM)return;const el=document.createElement('div');el.className='ft bub';el.textContent=txt;$id('floats').append(el);FT.push({el,obj,t:0,life,bub:1})}
function project(x,y,z){_v.set(x,y,z).project(camera);return{x:(_v.x*.5+.5)*innerWidth,y:(-_v.y*.5+.5)*innerHeight,on:_v.z<1}}
function updateFT(dt){for(let i=FT.length-1;i>=0;i--){const f=FT[i];f.t+=dt;if(f.t>f.life){f.el.remove();FT.splice(i,1);continue}
  const k=f.t/f.life;let p;if(f.obj)p=project(f.obj.position.x,f.obj.position.y+3.6,f.obj.position.z);else p=project(f.x,f.y+ease.out(k)*2.2,f.z);
  const sc=f.t<.14?ease.back(f.t/.14):1;f.el.style.transform=`translate(${p.x+(f.ox||0)}px,${p.y}px) translate(-50%,-100%) scale(${sc})`;f.el.style.opacity=!p.on?0:k>.72?(1-k)/.28:1}}

// ---------- Sound: all synthesized ----------
const A={ctx:null,q:0,step:0,next:0,mode:'game'};
function audioOn(){if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return}try{const X=window.AudioContext||window.webkitAudioContext;A.ctx=new X();A.sfx=A.ctx.createGain();A.mus=A.ctx.createGain();const cp=A.ctx.createDynamicsCompressor();A.sfx.connect(cp);A.mus.connect(cp);cp.connect(A.ctx.destination);
  const n=A.ctx.createBuffer(1,A.ctx.sampleRate,A.ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.noise=n;vol()}catch(e){A.ctx=null}}
function vol(){if(!A.ctx)return;A.sfx.gain.value=S.set.sfx*.5;A.mus.gain.value=S.set.music*.22}
function tone(f,o={}){if(!A.ctx||SIM||S.set.sfx<=0&&!o.mus)return;const t=o.at||A.ctx.currentTime,g=A.ctx.createGain(),s=A.ctx.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.d||.12));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.3,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+(o.d||.12));s.connect(g);g.connect(o.mus?A.mus:A.sfx);s.start(t);s.stop(t+(o.d||.12)+.03)}
function hiss(o={}){if(!A.ctx||SIM)return;const t=o.at||A.ctx.currentTime,s=A.ctx.createBufferSource(),f=A.ctx.createBiquadFilter(),g=A.ctx.createGain();s.buffer=A.noise;f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1200,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+(o.d||.3));f.Q.value=o.q||1;g.gain.setValueAtTime(o.v||.3,t);g.gain.exponentialRampToValueAtTime(.0008,t+(o.d||.3));s.connect(f);f.connect(g);g.connect(o.mus?A.mus:A.sfx);s.start(t);s.stop(t+(o.d||.3)+.03)}
const thr={};const every=(k,ms)=>{const n=performance.now();if(n-(thr[k]||0)<ms)return false;thr[k]=n;return true};
const SFX={
  grab(k){if(every('g',38)){tone(420*Math.pow(1.0595,Math.min(k,24)),{type:'triangle',d:.11,v:.32,to:760*Math.pow(1.0595,Math.min(k,24))})}},
  cash(){if(every('c',85)){tone(1318,{d:.09,v:.12,type:'square'});tone(1760,{d:.2,v:.12,type:'square',at:A.ctx&&A.ctx.currentTime+.06})}},
  drop(){if(every('d',60))tone(240,{type:'triangle',d:.1,v:.25,to:130})},
  buy(){[523,659,784,1046].forEach((f,i)=>tone(f,{type:'triangle',d:.22,v:.3,at:A.ctx&&A.ctx.currentTime+i*.055}))},
  big(){[392,523,659,784,1046,1318].forEach((f,i)=>tone(f,{type:'sawtooth',d:.35,v:.13,at:A.ctx&&A.ctx.currentTime+i*.08}));hiss({f:300,to:5000,d:.6,v:.15})},
  no(){tone(190,{type:'square',d:.12,v:.13,to:120})},ui(){tone(700,{type:'triangle',d:.06,v:.16})},
  whoosh(){hiss({f:400,to:2600,d:.28,v:.35})},break_(){hiss({f:2200,to:500,d:.16,v:.4});tone(150,{type:'square',d:.12,v:.2,to:70})},
  suck(){hiss({f:300,to:3000,d:.7,v:.5,q:3})},gold(){[1046,1318,1568,2093,2637].forEach((f,i)=>tone(f,{d:.3,v:.2,at:A.ctx&&A.ctx.currentTime+i*.05}))},
  boom(){hiss({ft:'lowpass',f:900,to:60,d:1.1,v:1});tone(110,{d:.8,v:.7,to:32})},thud(){tone(120,{d:.25,v:.5,to:45});hiss({ft:'lowpass',f:500,d:.15,v:.4})},
  alarm(){for(let i=0;i<4;i++)tone(i%2?520:700,{type:'square',d:.26,v:.12,at:A.ctx&&A.ctx.currentTime+i*.26})},freeze(){[2093,1568,1175,880].forEach((f,i)=>tone(f,{d:.5,v:.18,at:A.ctx&&A.ctx.currentTime+i*.05}))},
  hoho(){[0,.24,.5].forEach((d,i)=>{const at=A.ctx&&A.ctx.currentTime+d;tone(170-i*12,{type:'sawtooth',d:.2,v:.22,to:120,at});tone(340-i*24,{type:'triangle',d:.2,v:.2,to:240,at})})},
  clang(){tone(1480,{type:'square',d:.1,v:.16,to:900});tone(2217,{d:.4,v:.18});tone(260,{type:'sawtooth',d:.22,v:.2,to:150,at:A.ctx&&A.ctx.currentTime+.08})},
  waah(v=1){if(!A.ctx||SIM||S.set.sfx<=0||v<=.05)return;const t=A.ctx.currentTime,p=rand(.9,1.3),d=rand(.5,.75),o=A.ctx.createOscillator(),l=A.ctx.createOscillator(),lg=A.ctx.createGain(),g=A.ctx.createGain(),f=A.ctx.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(390*p,t);o.frequency.linearRampToValueAtTime(610*p,t+d*.3);o.frequency.linearRampToValueAtTime(360*p,t+d);l.frequency.value=8;lg.gain.value=22;l.connect(lg);lg.connect(o.frequency);
    f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(600,t);f.frequency.linearRampToValueAtTime(1500,t+d*.3);f.frequency.linearRampToValueAtTime(850,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*v,t+.06);g.gain.setValueAtTime(.2*v,t+d*.6);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f);f.connect(g);g.connect(A.sfx);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02)},
  horn(){tone(220,{type:'sawtooth',d:.6,v:.14});tone(277,{type:'sawtooth',d:.6,v:.14})},
};
// "Deck the Halls" (traditional), in a sneaky minor key
const N={C:60,D:62,E:63,F:65,G:67,A:68,B:71,c:72,b:59,g:55,Q:66};
const TUNE='G3F1E2D2C2D2E2C2D1E1F1D1E3D1C2b2C4 G3F1E2D2C2D2E2C2D1E1F1D1E3D1C2b2C4 D3E1F2D2E3F1G2D2E1Q1G2A1B1c2B2A2G4 G3F1E2D2C2D2E2C2A1A1A1A1G3F1E2D2C4'.match(/[A-Ga-gQ]\d/g).map(s=>[N[s[0]],+s[1]]);
const BASS=[48,55,48,55,48,55,43,55, 48,55,48,55,48,55,43,48, 43,50,48,55,43,50,43,55, 48,55,48,55,53,56,43,48];
const EV=[];{let p=0;for(const [n,l] of TUNE){EV[p]=[n,l];p+=l}EV.len=p}
function music(){if(!A.ctx||A.ctx.state!=='running'||S.set.music<=0)return;const boss=A.mode==='boss',sp=boss?.105:.152;if(A.next<A.ctx.currentTime-.3)A.next=A.ctx.currentTime+.05;
  while(A.next<A.ctx.currentTime+.25){const i=A.step%EV.len,at=A.next,hz=m=>440*Math.pow(2,(m-69)/12),e=EV[i],big=W.hq.stage>=3||boss;
    if(e){tone(hz(e[0]+12),{mus:1,type:'triangle',d:Math.min(.42,.13*e[1]+.1),v:.5,at});tone(hz(e[0]+24),{mus:1,d:.5,v:.13,at});if(boss)tone(hz(e[0]),{mus:1,type:'sawtooth',d:.2,v:.22,at})}
    if(i%4===0)tone(hz(BASS[(i/4|0)%BASS.length]),{mus:1,type:boss?'sawtooth':'triangle',d:.24,v:boss?.34:.55,at});
    if(i%4===2)hiss({mus:1,f:6500,d:.05,v:.16,at});if(big&&i%8===4)hiss({mus:1,f:1800,d:.12,v:.26,at});if(boss&&i%4===0)tone(120,{mus:1,d:.14,v:.9,to:42,at});if(i%2===0)hiss({mus:1,f:9000,d:.03,v:.07,at});
    A.next+=sp*(i%2?.92:1.08);A.step++}}
