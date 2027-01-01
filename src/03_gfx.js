// ---------- Low-poly model kit. Everything on screen is built from code. ----------
const T=THREE, C=c=>new T.Color(c);
function rng(seed){let a=seed>>>0;const r=(x=1,y)=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;const v=((t^t>>>14)>>>0)/4294967296;return y===undefined?v*x:x+v*(y-x)};r.pick=l=>l[r(l.length)|0];return r}
const _wh=new T.Color('#fff'),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_v=new T.Vector3(),_v2=new T.Vector3(),_c=new T.Color();

const baseGeo={};
function raw(key,make){ if(!baseGeo[key]){let g=make();if(g.index||g.toNonIndexed!==T.BufferGeometry.prototype.toNonIndexed)g=g.toNonIndexed();baseGeo[key]={p:g.attributes.position.array,n:g.attributes.normal.array}} return baseGeo[key] }
class MB{ // mesh builder: merges coloured primitives into one geometry
  constructor(){this.p=[];this.n=[];this.c=[];this.M=new T.Matrix4();this.st=[]}
  push(x=0,y=0,z=0,ry=0,s=1,rx=0,rz=0){this.st.push(this.M.clone());_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(s,s,s));this.M.multiply(_m);return this}
  pop(){this.M=this.st.pop();return this}
  add(g,col,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,smooth=false,top=null){
    const m=new T.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)).premultiply(this.M);
    const e=m.elements,P=g.p,N=g.n,c=C(col),c2=top?C(top):null,nm=smooth?new T.Matrix3().getNormalMatrix(m):null;
    for(let i=0;i<P.length;i+=9){
      const q=[];
      for(let k=0;k<9;k+=3){const a=P[i+k],b=P[i+k+1],d=P[i+k+2];q.push(e[0]*a+e[4]*b+e[8]*d+e[12],e[1]*a+e[5]*b+e[9]*d+e[13],e[2]*a+e[6]*b+e[10]*d+e[14]);
        const t=c2?clamp(b+.5,0,1):0;this.c.push(c2?lerp(c.r,c2.r,t):c.r,c2?lerp(c.g,c2.g,t):c.g,c2?lerp(c.b,c2.b,t):c.b)}
      this.p.push(...q);
      if(smooth){for(let k=0;k<9;k+=3){_v.set(N[i+k],N[i+k+1],N[i+k+2]).applyMatrix3(nm).normalize();this.n.push(_v.x,_v.y,_v.z)}}
      else{const ux=q[3]-q[0],uy=q[4]-q[1],uz=q[5]-q[2],vx=q[6]-q[0],vy=q[7]-q[1],vz=q[8]-q[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(let k=0;k<3;k++)this.n.push(nx,ny,nz)}
    } return this }
  // box/cyl/cone sit on y (bottom); ball is centred
  box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0,top){return this.add(raw('box',()=>new T.BoxGeometry(1,1,1)),c,x,y+h/2,z,w,h,d,rx,ry,rz,false,top)}
  cyl(x,y,z,r,h,c,seg=10,r2=r,rx=0,ry=0,rz=0,top){return this.add(raw('cy'+seg+'_'+(r2/r).toFixed(2),()=>new T.CylinderGeometry(r2/r,1,1,seg)),c,x,y+h/2,z,r,h,r,rx,ry,rz,false,top)}
  cone(x,y,z,r,h,c,seg=8,rx=0,ry=0,rz=0,top){return this.add(raw('co'+seg,()=>new T.ConeGeometry(1,1,seg)),c,x,y+h/2,z,r,h,r,rx,ry,rz,false,top)}
  ball(x,y,z,r,c,o={}){return this.add(raw(o.lo?'ico':'sph',()=>o.lo?new T.IcosahedronGeometry(1,1):new T.SphereGeometry(1,14,10)),c,x,y,z,r*(o.sx||1),r*(o.sy||1),r*(o.sz||1),o.rx||0,o.ry||0,o.rz||0,!o.lo)}
  dome(x,y,z,r,c,sy=1){return this.add(raw('dome',()=>new T.SphereGeometry(1,16,7,0,TAU,0,Math.PI/2)),c,x,y,z,r,r*sy,r,0,0,0,true)}
  tor(x,y,z,r,t,c,rx=0,ry=0,rz=0){return this.add(raw('tor'+(t/r).toFixed(2),()=>new T.TorusGeometry(1,t/r,6,18)),c,x,y,z,r,r,r,rx,ry,rz,true)}
  prism(x,y,z,w,h,d,c,ry=0){ // gable roof, ridge along x
    return this.add(raw('pri',()=>{const g=new T.BufferGeometry(),a=[-.5,0,.5],b=[.5,0,.5],e=[-.5,0,-.5],f=[.5,0,-.5],u=[-.5,1,0],v=[.5,1,0];
      g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...v,...a,...v,...u,...f,...e,...u,...f,...u,...v,...e,...a,...u,...b,...f,...v,...a,...e,...f,...a,...f,...b],3));g.computeVertexNormals();return {toNonIndexed:()=>g}}),c,x,y,z,w,h,d,0,ry,0)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();return g}
  mesh(mat=MAT.std,shadow=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=shadow;m.receiveShadow=shadow;return m}
}
const mb=()=>new MB();
const MAT={};
function initMats(){
  MAT.std=new T.MeshLambertMaterial({vertexColors:true});
  MAT.glow=new T.MeshBasicMaterial({vertexColors:true});
  MAT.shiny=new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x8899cc});
  MAT.off=new T.MeshBasicMaterial({vertexColors:true,color:0x26264a});
  MAT.pl=new T.MeshLambertMaterial({vertexColors:true,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp});
  MAT.ghost=new T.MeshBasicMaterial({color:'#ffc53d',transparent:true,opacity:.55,depthFunc:T.GreaterDepth,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp});
  MAT.gtex=glowTex();
  const cloth={side:T.DoubleSide,alphaTest:.5,stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp};
  MAT.badge=new T.MeshBasicMaterial({map:canvasTex(128,128,drawBadge),...cloth});MAT.flag=new T.MeshBasicMaterial({map:canvasTex(384,248,drawFlag),...cloth});
  raw('horn',()=>new T.CylinderGeometry(1,.4,1,14,1,true));raw('half',()=>new T.CylinderGeometry(1,1,1,16,1,false,0,Math.PI));
}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const glowTex=()=>canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.5)');r.addColorStop(.6,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
// ---- the Grabistan Gift Force: purple and gold, with a hand grabbing a present
const ARMY={coat:'#6d3fc0',dark:'#43247f',gold:'#ffc53d'};
function drawGrab(g,x,y,s){ // about 2 units wide and tall
  const box=(a,b,w,h,r,c)=>{g.beginPath();g.roundRect(a,b,w,h,r);g.fillStyle=c;g.fill();g.stroke()};
  g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#2b1a2f';g.lineWidth=.1;g.lineJoin='round';
  box(-.74,-.12,1.48,1.06,.08,'#e5383b');g.fillStyle='#fff8ec';g.fillRect(-.13,-.07,.26,.96);
  box(-.36,-1,.72,.4,.08,ARMY.gold);box(-.54,-.72,1.08,.66,.2,'#fff8ec');for(let i=0;i<4;i++)box(-.6+i*.3,-.3,.3,.62,.14,'#fff8ec');g.restore();
}
function drawBadge(g,w){const c=w/2,ring=(r,f)=>{g.beginPath();g.arc(c,c,w*r,0,TAU);g.fillStyle=f;g.fill()};ring(.49,'#2b1a2f');ring(.455,ARMY.gold);ring(.37,ARMY.coat);drawGrab(g,c,c+w*.01,w*.27)}
function drawFlag(g,w,h){g.fillStyle=ARMY.coat;g.fillRect(0,0,w,h);g.fillStyle=ARMY.gold;g.fillRect(0,0,w,h*.15);g.fillRect(0,h*.85,w,h*.15);drawGrab(g,w/2,h/2,h*.3)}
const armyPic=(draw,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c.toDataURL()};
const DISPLAY='"Lilita One",ui-rounded,"Arial Rounded MT Bold","Arial Black",sans-serif';
function textSign(lines,o={}){
  const w=o.w||512,h=o.h||256;
  const tex=canvasTex(w,h,g=>{g.fillStyle=o.bg||'#fff6e6';g.fillRect(0,0,w,h);if(o.border){g.strokeStyle=o.border;g.lineWidth=18;g.strokeRect(9,9,w-18,h-18)}
    g.textAlign='center';g.textBaseline='middle';const n=lines.length;lines.forEach((l,i)=>{let s=(l.s||64);g.font=`${s}px ${DISPLAY}`;while(g.measureText(l.t).width>w-50&&s>12){s-=2;g.font=`${s}px ${DISPLAY}`}g.fillStyle=l.c||'#2b1a2f';g.fillText(l.t,w/2,h*(i+.5+(o.off||0))/n*.9+h*.05)})});
  const m=new T.Mesh(new T.PlaneGeometry(o.sw||4,(o.sw||4)*h/w),new T.MeshBasicMaterial({map:tex,side:o.two?T.DoubleSide:T.FrontSide}));return m;
}
// Twinkling light points with a shared shader
const GLOWS=[];
function glowPoints(list,scale=1){ // list of [x,y,z,color,size]
  const g=new T.BufferGeometry(),n=list.length,p=new Float32Array(n*3),c=new Float32Array(n*3),a=new Float32Array(n*2);
  list.forEach((l,i)=>{p.set(l.slice(0,3),i*3);_c.set(l[3]);c.set([_c.r,_c.g,_c.b],i*3);a[i*2]=(l[4]||1)*scale;a[i*2+1]=(i*7.13)%TAU});
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('a',new T.BufferAttribute(a,2));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},power:{value:1},px:{value:1}},
    vertexShader:`attribute vec3 color;attribute vec2 a;varying vec3 vc;uniform float t,power,px;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float tw=.72+.28*sin(t*2.6+a.y*3.);vc=color*tw*power;gl_PointSize=a.x*px*tw/ -mv.z;}`,
    fragmentShader:`varying vec3 vc;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,0.,d);float core=smoothstep(.34,.12,d);gl_FragColor=vec4(vc*(k*k*.75)+mix(vc,vec3(1.),.45)*core*step(.01,vc.r+vc.g+vc.b),1.);
      #include <colorspace_fragment>
    }`});
  const o=new T.Points(g,m);o.renderOrder=5;GLOWS.push(m);return o;
}
// Soft light pools on the snow
function decals(list){ // [x,z,size,color,strength]
  const p=[],u=[],c=[];
  for(const [x,z,s,col,k=1,y=.06] of list){_c.set(col).lerp(_wh,.22);const q=[[-1,1],[1,1],[1,-1],[-1,1],[1,-1],[-1,-1]];for(const [a,b] of q){p.push(x+a*s,y,z+b*s);u.push((a+1)/2,(b+1)/2);c.push(_c.r,_c.g,_c.b,Math.min(1,k*1.05))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,4));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:MAT.gtex,vertexColors:true,transparent:true,depthWrite:false,fog:false}));m.renderOrder=2;return m;
}
function glowSprite(color,s,op=.8){const m=new T.Sprite(new T.SpriteMaterial({map:MAT.gtex,color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(s,s,1);return m}

const XMAS=['#ff3b3b','#ffd23f','#39e07a','#4aa8ff','#ff7ad9','#ffffff'];
const SNOW='#e9eeff', SNOW2='#cfd8f8';

// ---------- characters ----------
function biped(o){
  const s=o.s||1, root=new T.Group(), body=new T.Group(); root.add(body); root.userData.body=body;
  const skin=o.skin||'#f2b48c', shirt=o.shirt||'#d33', pants=o.pants||'#335', boot=o.boot||'#2a2030';
  const b=mb();
  b.ball(0,1.12,0,.52,shirt,{sy:1.08,sz:.9});
  if(o.belt)b.cyl(0,.74,0,.5,.13,o.belt,14).box(0,.72,.47,.2,.17,.08,'#ffc53d');
  if(o.coat)b.cyl(0,.5,0,.56,.35,shirt,14,.5);
  if(o.scarf)b.tor(0,1.56,0,.3,.12,o.scarf,Math.PI/2).box(.18,1.08,.42,.17,.46,.1,o.scarf);
  if(o.beard)b.ball(0,1.72,.32,.4,'#fff',{sy:1.15,sz:.55});
  const head=mb(), hy=o.big?.56:.48;
  head.ball(0,hy*.92,0,hy,skin,{sy:.95});
  head.ball(-.18,hy,hy*.86,.085,'#fff').ball(.18,hy,hy*.86,.085,'#fff').ball(-.17,hy,hy*.98,.05,'#1b1426').ball(.17,hy,hy*.98,.05,'#1b1426');
  head.ball(0,hy*.76,hy*1.02,.1,o.nose||'#e88f6d');
  if(o.ears)head.cone(-hy*1.02,hy*.75,0,.11,.42,skin,6,0,0,1.25).cone(hy*1.02,hy*.75,0,.11,.42,skin,6,0,0,-1.25);
  if(o.mask)head.box(0,hy*.86,hy*.62,hy*1.7,.2,hy*.62,'#1b1426').ball(-.18,hy*1.02,hy*.98,.1,'#fff').ball(.18,hy*1.02,hy*.98,.1,'#fff').ball(-.16,hy*1.02,hy*1.13,.05,'#1b1426').ball(.16,hy*1.02,hy*1.13,.05,'#1b1426').ball(0,hy*.74,hy*1.12,.12,o.nose||'#e88f6d');
  if(o.stache)head.ball(-.15,hy*.52,hy*1.0,.15,o.stache,{sy:.45,rz:.35}).ball(.15,hy*.52,hy*1.0,.15,o.stache,{sy:.45,rz:-.35});
  if(o.beard)head.ball(0,hy*.3,hy*.62,hy*.78,'#fff',{sy:.9,sz:.6}).ball(-.15,hy*.55,hy*1.02,.15,'#fff',{sy:.5}).ball(.15,hy*.55,hy*1.02,.15,'#fff',{sy:.5});
  if(o.hat==='santa'||o.hat==='elf'){const hc=o.hatc||'#e5383b';head.cyl(0,hy*1.32,0,hy*.98,.2,o.hat==='elf'?'#ffc53d':'#fff',14).cone(0,hy*1.5,-.02,hy*.9,.75,hc,10,-.15).ball(0,hy*1.5+.78,-.14,.14,'#fff')}
  if(o.hat==='helmet')head.dome(0,hy*1.12,0,hy*1.14,o.hatc||'#4f6b3f',.92).cyl(0,hy*1.08,0,hy*1.26,.09,o.brim||o.hatc||'#4f6b3f',16);
  if(o.hat==='beanie')head.dome(0,hy*1.1,0,hy*1.06,o.hatc||'#3a7bd5').cyl(0,hy*1.05,0,hy*1.1,.16,'#fff',14).ball(0,hy*2.2,0,.15,'#fff');
  if(o.hair)head.ball(0,hy*1.18,-.1,hy*1.02,o.hair,{sy:.82});
  const H=head.mesh(); H.position.y=1.52;
  const arm=(side)=>{const m=mb();m.cyl(0,-.62,0,.15,.6,shirt,8,.17).ball(0,-.66,0,.18,o.glove||skin);if(o.cuff)m.cyl(0,-.56,0,.185,.12,o.cuff,8);const g=m.mesh();g.position.set(side*.52,1.45,0);g.rotation.z=side*.25;return g};
  const leg=(side)=>{const m=mb();m.cyl(0,-.5,0,.17,.5,pants,8,.2).ball(0,-.52,.1,.21,boot,{sy:.72,sz:1.45});const g=m.mesh();g.position.set(side*.24,.66,0);return g};
  if(o.lite){ // fewer draw calls for crowds
    const B=b.mesh(); body.add(B); body.add(H);
    root.userData.legs=[leg(-1),leg(1)]; root.userData.arms=[]; body.add(...root.userData.legs);
    const am=mb();for(const side of[-1,1])am.push(side*.52,1.45,0,0,1,-.25,side*.3).cyl(0,-.62,0,.15,.6,shirt,8,.17).ball(0,-.66,0,.18,o.glove||skin).pop();const A=am.mesh();body.add(A);root.userData.armsM=A;
  } else {
    body.add(b.mesh(),H); root.userData.arms=[arm(-1),arm(1)]; root.userData.legs=[leg(-1),leg(1)]; body.add(...root.userData.arms,...root.userData.legs);
  }
  root.userData.head=H; root.scale.setScalar(s); return root;
}
function animBiped(b,t,sp,o={}){ // sp 0..1 run amount
  const u=b.userData,a=Math.sin(t*(o.f||11))*sp;
  u.legs[0].rotation.x=a*1.05;u.legs[1].rotation.x=-a*1.05;
  if(u.arms.length&&!o.hold){u.arms[0].rotation.x=-a*.9;u.arms[1].rotation.x=a*.9}
  u.body.position.y=Math.abs(Math.cos(t*(o.f||11)))*.16*sp+(1-sp)*Math.sin(t*2.2)*.02;
  u.body.rotation.z=Math.sin(t*(o.f||11))*.07*sp;u.body.rotation.x=sp*.12;
  u.head.rotation.z=-Math.sin(t*(o.f||11))*.06*sp;
}
function makePresentGeo(){ // unit present, centred on its base
  const b=mb();b.box(0,0,0,1,.86,1,'#fff',0,0,0,'#fff').box(0,.8,0,1.08,.18,1.08,'#fff');
  const r=mb();r.box(0,0,0,.2,1.0,1.1,'#fff').box(0,0,0,1.1,1.0,.2,'#fff').ball(-.2,1.1,0,.2,'#fff',{sy:.75,sz:.6,rz:.4,lo:1}).ball(.2,1.1,0,.2,'#fff',{sy:.75,sz:.6,rz:-.4,lo:1}).ball(0,1.04,0,.11,'#fff',{lo:1});
  return [b.geo(),r.geo()];
}
// ---------- machines ----------
function makeBot(){const g=new T.Group(),b=mb();b.cyl(0,.18,0,.72,.42,'#dfe5f5',14,.62).cyl(0,.6,0,.5,.2,'#e5383b',14,.4).ball(0,1.02,0,.38,'#dfe5f5').box(0,.96,.26,.5,.2,.2,'#1b1426').cyl(0,1.36,0,.03,.35,'#888',6).cyl(-.62,0,0,.24,.2,'#2a2438',8,.24,0,0,Math.PI/2).cyl(.62,0,0,.24,.2,'#2a2438',8,.24,0,0,Math.PI/2);
  g.add(b.mesh());const e=mb();e.ball(-.12,1.06,.37,.07,'#6cf7ff').ball(.12,1.06,.37,.07,'#6cf7ff').ball(0,1.74,0,.09,'#ff5050');g.add(e.mesh(MAT.glow,false));
  const a=mb();a.box(0,0,0,.12,.12,1,'#6b7390').box(0,.05,.5,.6,.1,.5,'#ffc53d');const A=a.mesh();A.position.set(0,.8,-.3);g.add(A);g.userData.arm=A;return g}
function makeVan(){const g=new T.Group(),b=mb();b.box(0,.5,-.4,2.1,2.1,3.4,'#fff6e6').box(0,.5,1.8,2.1,1.35,1.2,'#e5383b').box(0,1.75,1.62,2,.75,.9,'#2b3a67').box(0,2.6,-.4,2.2,.16,3.5,SNOW).box(1.07,.9,-.4,.04,.9,2.6,'#1f8a5b').box(-1.07,.9,-.4,.04,.9,2.6,'#1f8a5b').box(0,.35,.4,2.2,.3,4.6,'#2a2438');
  for(const x of[-1,1])for(const z of[-1.3,1.5])b.cyl(x*1.0,.0,z,.45,.34,'#1b1426',12,.45,0,0,Math.PI/2);b.cyl(0,2.7,1.0,.32,.36,'#3a3350',10).tor(0,3.2,-.6,.5,.1,'#1f8a5b',0,0,0);
  g.add(b.mesh());const l=mb();l.box(-.65,.95,2.4,.35,.25,.06,'#fff3b0').box(.65,.95,2.4,.35,.25,.06,'#fff3b0').ball(0,3.15,1,.18,'#6cf7ff');g.add(l.mesh(MAT.glow,false));
  const d=decals([[0,5,3.4,'#ffe9a0',.55]]);g.add(d);return g}
function makeDrone(){const g=new T.Group(),b=mb();b.ball(0,0,0,.5,'#3b4a6b',{sy:.55}).box(0,-.05,0,2.2,.1,.16,'#5b6b90',Math.PI/4).box(0,-.05,0,2.2,.1,.16,'#5b6b90',-Math.PI/4).ball(0,.18,.1,.24,'#e5383b');
  for(const a of[1,3,5,7]){const x=Math.cos(a*Math.PI/4)*1.1,z=Math.sin(a*Math.PI/4)*1.1;b.cyl(x,0,z,.09,.2,'#222',6)}g.add(b.mesh());
  const r=mb();for(const a of[1,3,5,7]){const x=Math.cos(a*Math.PI/4)*1.1,z=Math.sin(a*Math.PI/4)*1.1;r.cyl(x,.2,z,.6,.03,'#c9d6ff',10)}
  const R=new T.Mesh(r.geo(),new T.MeshBasicMaterial({color:'#dfe8ff',transparent:true,opacity:.35,depthWrite:false}));g.add(R);
  const l=mb();l.ball(-.2,-.05,.45,.09,'#ff5050').ball(.2,-.05,.45,.09,'#39e07a');g.add(l.mesh(MAT.glow,false));return g}
function makeTower(){const g=new T.Group(),b=mb();b.cyl(0,0,0,2.2,.8,'#4a4e6d',8,1.8).cyl(0,.8,0,.9,7,'#e9e4f4',10,.7).cyl(0,2.2,0,.93,.7,'#e5383b',10,.9).cyl(0,4.2,0,.86,.7,'#e5383b',10,.84).cyl(0,6.2,0,.8,.7,'#e5383b',10,.78);
  for(const a of[0,1,2])b.box(Math.cos(a*TAU/3)*1.5,.5,Math.sin(a*TAU/3)*1.5,.3,2.4,.3,'#6b7390',0);g.add(b.mesh());
  const h=mb();h.cyl(0,0,0,.8,1.1,'#6b7390',10,.8).add(raw('horn',()=>new T.CylinderGeometry(1,.4,1,14,1,true)),'#ffc53d',0,.8,1.9,1.7,2.6,1.7,Math.PI/2+.35,0,0).add(raw('hornin',()=>{const q=new T.CylinderGeometry(1,.4,1,14,1,true);q.scale(-1,1,1);return q}),'#5a3a10',0,.8,1.9,1.6,2.6,1.6,Math.PI/2+.35,0,0);
  const H=h.mesh();H.position.y=7.8;g.add(H);g.userData.head=H;const s=glowSprite('#ffb84a',5,.5);s.position.set(0,8,0);g.add(s);return g}
function makeReindeer(o={}){const b=mb(),c=o.gold?'#ffcf40':'#9a6a43',d=o.gold?'#ffe28a':'#d9b48c';b.ball(0,1.15,0,.5,c,{sz:1.5,sy:.95});for(const x of[-.26,.26])for(const z of[-.45,.45])b.cyl(x,0,z,.1,.95,c,6,.13);
  b.cyl(0,1.35,.72,.2,.75,c,8,.16,.5).ball(0,2.1,1.05,.32,c,{sz:1.3}).ball(0,2.02,1.45,.16,o.red?'#ff3030':'#3a2430').ball(0,1.35,-.8,.17,'#fff').ball(-.2,2.24,1.24,.07,'#fff').ball(.2,2.24,1.24,.07,'#fff').ball(-.2,2.24,1.3,.045,'#111').ball(.2,2.24,1.3,.045,'#111');
  for(const s of[-1,1])b.cyl(s*.18,2.3,.95,.05,.7,d,5,.04,-.2,0,-s*.5).cyl(s*.42,2.65,.88,.04,.4,d,5,.03,.4,0,s*.4).cyl(s*.5,2.8,.8,.04,.4,d,5,.03,-.5,0,-s*.7);
  if(o.shades)b.box(0,2.18,1.3,.62,.16,.12,'#111');b.tor(0,1.62,.8,.24,.07,'#e5383b',1.1);
  const m=b.mesh(o.gold?MAT.shiny:MAT.std);return m}
function makeSanta(){return biped({skin:'#f6bd9b',shirt:'#d92b33',pants:'#d92b33',belt:'#1b1426',beard:1,hat:'santa',glove:'#fff',big:1,boot:'#1b1426',s:1.15})}
function makeSleigh(mega){ // faces +z
  const g=new T.Group(),b=mb(),R='#c81d2c';
  b.box(0,.7,-.2,2.2,.9,3.2,R).box(0,1.2,-1.6,2.3,1.5,.4,R,0,-.2).ball(0,1.15,1.5,.95,R,{sy:.8,sx:1.15}).box(0,1.55,-.2,2.35,.14,3.2,'#ffc53d');
  for(const x of[-1,1])b.box(x*.95,.15,0,.16,.16,4.4,'#ffc53d').cyl(x*.95,.2,1.2,.07,.7,'#ffc53d',6).cyl(x*.95,.2,-1.2,.07,.7,'#ffc53d',6).tor(x*.95,.55,2.2,.38,.08,'#ffc53d',0,Math.PI/2);
  b.ball(0,2.2,-1.1,1.15,'#7a4a2b',{lo:1,sy:1.05});for(const [x,y,z,c] of[[-.5,3.2,-1,'#39e07a'],[.4,3.3,-.8,'#4aa8ff'],[0,3.5,-1.4,'#ffd23f']])b.box(x,y-.2,z,.6,.55,.6,c,x);
  if(mega){
    b.box(0,.2,-1,4.6,.5,4.6,'#2a2438').box(0,.75,-3.2,6,.2,1.3,'#2a2438').box(-2.9,.75,-3.2,.2,1.8,1.6,R).box(2.9,.75,-3.2,.2,1.8,1.6,R).box(0,2.9,-3.6,5.6,.22,1.2,R).box(-2,.9,-3.6,.2,2.1,.5,'#3b3350').box(2,.9,-3.6,.2,2.1,.5,'#3b3350');
    for(const x of[-2.2,-1,1,2.2])b.cyl(x,.1,-3.9,.55,2.2,'#8c94b8',12,.75,Math.PI/2);
    for(const x of[-1,1]){b.cyl(x*2.4,.4,1.2,.42,2.8,'#fff',10,.42,Math.PI/2);for(const k of[0,1,2])b.cyl(x*2.4,1.1,.4+k*.9,.45,.4,R,10,.45,Math.PI/2);b.box(x*2,.9,-.8,1,1.5,1.4,'#1b1426').cyl(x*2.52,1.35,-.8,.45,.08,'#6b7390',14,.45,0,0,Math.PI/2)}
    b.ball(0,5,-2.4,.7,'#e8ecff',{lo:1}).cyl(0,3.6,-2.4,.08,1,'#888',6).box(0,1.3,2.3,1.6,.5,.5,'#8c94b8').cone(0,1.1,2.4,.4,1.6,'#ffc53d',8,Math.PI/2);
  }
  g.add(b.mesh(mega?MAT.shiny:MAT.std));
  const s=makeSanta();s.position.set(0,.75,.35);s.userData.legs.forEach(l=>l.visible=false);g.add(s);g.userData.santa=s;
  if(mega)s.position.y=1.2;
  const deer=[],n=mega?4:2;for(let r=0;r<n;r++)for(const x of[-1,1]){const d=makeReindeer({red:r===n-1&&x>0,shades:mega});d.position.set(x*1.05,.1,4.2+r*2.7);g.add(d);deer.push(d)}
  const rope=mb();for(const x of[-.45,.45])rope.box(x,1.2,2+n*1.35,.05,.05,n*2.7+1,'#7a4a2b');g.add(rope.mesh());g.userData.deer=deer;
  const nose=glowSprite('#ff3030',mega?3.2:2.2,.9);nose.position.set(1.05,2.1,4.2+(n-1)*2.7+1.5);g.add(nose);
  if(mega){const fl=[];for(const x of[-2.2,-1,1,2.2]){const f=mb();f.cone(0,-3,0,.55,3,'#ffb02e',8,0,0,0,'#ff5a1f').cone(0,-1.9,0,.32,1.9,'#fff3b0',8);const F=f.mesh(MAT.glow,false);F.rotation.x=-Math.PI/2;F.scale.y=-1;F.position.set(x,.8,-5);F.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});g.add(F);fl.push(F)}g.userData.flames=fl;
    const u=glowSprite('#ff2fd0',14,.55);u.position.set(0,0,-1);g.add(u);const db=glowSprite('#bfe6ff',5,.7);db.position.set(0,5,-2.4);g.add(db);g.userData.disco=db}
  return g}
function xmasTree(h,seed=1,star='#ffd94a'){ // decorated tree group with its own lights
  const r=rng(seed),g=new T.Group(),b=mb();b.cyl(0,0,0,h*.05,h*.16,'#6d4630',7);
  const n=4;for(let i=0;i<n;i++){const y=h*(.12+i*.2),rad=h*.33*(1-i*.21);b.cone(0,y,0,rad,h*.36,i%2?'#1c6b47':'#1f7a50',10,0,i*.4,0,'#2f9a66');b.tor(0,y+h*.045,0,rad*.88,h*.012,SNOW,Math.PI/2)}
  const pts=[];for(let i=0;i<h*9;i++){const t=r(),y=h*(.14+t*.76),rad=h*.33*(1-t)*.98+h*.02,a=i*2.4;const c=r.pick(XMAS);pts.push([Math.cos(a)*rad,y,Math.sin(a)*rad,c,1.0]);if(i%2)b.ball(Math.cos(a+1)*rad*.95,y,Math.sin(a+1)*rad*.95,h*.026,r.pick(['#e5383b','#ffc53d','#4aa8ff','#fff']),{lo:1})}
  g.add(b.mesh());
  const st=mb();st.push(0,h*.98,0);for(let i=0;i<5;i++)st.cone(Math.sin(i*TAU/5)*h*.045,Math.cos(i*TAU/5)*h*.045-h*.04,0,h*.035,h*.08,star,4,0,0,-i*TAU/5);st.ball(0,0,0,h*.04,star,{lo:1});st.pop();g.add(st.mesh(MAT.glow,false));
  pts.push([0,h*.98,0,star,5]);g.add(glowPoints(pts,.6*Math.max(1,h/8)));return g}
