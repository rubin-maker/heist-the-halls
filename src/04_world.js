// ---------- The neighborhood ----------
const CELL=48, WORLD=CELL*1.5;
let scene,camera,renderer,sun,hemi;
const W={ zones:[], houses:[], trees:[], blocks:[], hq:{stage:-1,stages:[],props:{}}, gates:[], belts:[], towers:[] };

const STYLE=[
  { w:7.4,d:6,h:3.4,fl:1, walls:['#c8586a','#6f8fc4','#d9a55a','#7aa37a','#b98bc0'], roof:['#4b3a5e','#3d4a6e','#5a3b4a'] },
  { w:8.4,d:6.6,h:5.4,fl:2, walls:['#e0c9a6','#8fb0d6','#c9716b','#9fc0a0','#d8b4c8'], roof:['#4a3550','#374766','#59424a'], garage:1 },
  { w:8.8,d:7,h:6,fl:2, walls:['#f0e6d8','#5d7ea8','#a4564e','#c7d2e6'], roof:['#33304f','#2f3f5e'], garage:1, porch:1 },
  { w:9.6,d:7.4,h:6.8,fl:2, walls:['#f4ecdf','#d8d2ea','#e6d3c2'], roof:['#2d2a4a','#38304a'], columns:1, wing:1 },
  { w:10,d:7.8,h:8.4,fl:3, walls:['#fbf3e4','#efe3f5','#f6e6c8'], roof:['#28243f','#3a2747'], columns:1, turret:1, gold:1 },
  { w:10,d:7.8,h:7.2,fl:2, walls:['#2b2f4a','#3a2550','#1f3a4a'], roof:['#1b1a30'], modern:1, gold:1 },
  { w:9,d:7.4,h:6,fl:2, walls:['#f7d3dc','#d6f0e4','#fbe8c8','#d9e4ff'], roof:['#e5383b','#1f8a5b'], candy:1, turret:1 },
];
const HOUSE_SPOTS=[[-13,-15,0],[0,-15,0],[13,-15,0],[-15,0,1],[-15,13,1]]; // x,z,facing(0:+z,1:+x)

function buildHouse(zi,hi,wx,wz,face){
  const st=STYLE[zi],r=rng(zi*97+hi*31+5),g=new T.Group(),b=mb(),win=mb(),pts=[],dec=[];
  const w=st.w,d=st.d,h=st.h*(1+r(.12)),wall=r.pick(st.walls),roof=r.pick(st.roof),trim=st.gold?'#e8bf5a':'#fff8ee';
  const warm=()=>r()<.5?'#ffd27a':'#ffb95c';
  b.box(0,0,0,w+.5,.4,d+.5,'#8b86a8').box(0,.3,0,w,h,d,wall,0,0,0,undefined);
  for(const x of[-w/2,w/2])for(const z of[-d/2,d/2])b.box(x,.3,z,.35,h,.35,trim);
  const windowAt=(x,y,ww=1.15,hh=1.35)=>{b.box(x,y-.12,d/2+.04,ww+.34,hh+.3,.14,trim);const c=warm();win.box(x,y,d/2+.09,ww,hh,.1,c);b.box(x,y,d/2+.16,.09,hh,.06,trim).box(x,y+hh/2,d/2+.16,ww,.09,.06,trim).box(x,y-.24,d/2+.22,ww+.44,.16,.34,SNOW);if(r()<.45)b.tor(x,y+hh*.62,d/2+.24,.28,.09,'#2f9a66').ball(x,y+hh*.62-.28,d/2+.3,.1,'#e5383b')};
  const sideWin=(z,y)=>{b.box(w/2+.04,y-.12,z,.14,1.6,1.45,trim);win.box(w/2+.09,y,z,.1,1.3,1.1,warm());b.box(w/2+.16,y,z,.06,1.3,.09,trim)};
  const fh=h/st.fl;
  for(let f=0;f<st.fl;f++){for(const x of[-w*.31,w*.31])windowAt(x,.3+f*fh+fh*.32);if(f)windowAt(0,.3+f*fh+fh*.32);for(const z of[-d*.24,d*.24])sideWin(z,.3+f*fh+fh*.32)}
  // door
  const dc=r.pick(['#a3212e','#1f6b4a','#274b8a','#6b3a7a']);
  b.box(0,.3,d/2+.02,1.75,2.5,.2,trim).box(0,.3,d/2+.1,1.35,2.25,.16,dc).ball(.45,1.35,d/2+.24,.09,'#ffc53d').tor(0,1.75,d/2+.24,.36,.12,'#2f9a66').ball(0,1.42,d/2+.32,.13,'#e5383b').box(0,0,d/2+.8,2.6,.3,1.5,'#a7a2c4').box(0,.28,d/2+.8,2.4,.08,1.3,SNOW2);
  pts.push([-1.2,2.6,d/2+.4,'#ffd27a',2.6],[1.2,2.6,d/2+.4,'#ffd27a',2.6]);b.box(-1.2,2.3,d/2+.2,.2,.5,.2,'#2a2438').box(1.2,2.3,d/2+.2,.2,.5,.2,'#2a2438');
  const ry=.3+h,ov=.7;
  const rh=st.modern?0:d*.46+r(.5);
  if(st.modern){b.box(0,ry,0,w+1,.4,d+1,roof).box(0,ry+.4,0,w+.6,.35,d+.6,SNOW).box(w*.2,ry+.7,-1,w*.45,2.4,d*.5,'#3d4468').box(w*.2,ry+3.1,-1,w*.45+.4,.35,d*.5+.4,SNOW);win.box(w*.2,ry+1.2,-1+d*.25+.05,w*.36,1.3,.1,'#9fe8ff')}
  else{b.prism(0,ry-.05,0,w+ov+.5,rh,d+ov*1.6+.5,roof).prism(0,ry+.3,0,w+ov-.1,rh-.02,d+ov*1.6-.75,SNOW);for(let i=0;i<4;i++){const s=r()<.6?1:-1,t=r(.25,.8);b.ball(r(-w*.4,w*.4),ry+rh*t+.32,s*(d/2+.2)*(1-t),r(.5,.9),'#f6f8ff',{sy:.35,lo:1})}
    b.box(0,ry-.12,(d+ov*1.6)/2+.1,w+ov+.4,.26,.2,trim);
    b.box(-w*.28,ry+rh*.35,-d*.12,1.1,rh*.95+.6,1.1,'#9a5a55').box(-w*.28,ry+rh*1.3+.5,-d*.12,1.35,.3,1.35,SNOW);
    if(st.fl>1||r()<.5){const gx=w*.24;b.push(gx,ry+rh*.22,d*.27);b.box(0,0,0,1.9,1.4,2.4,wall).push(0,1.35,0,Math.PI/2).prism(0,0,0,2.9,1.1,2.5,roof).prism(0,.2,0,3,1.1,2.6,SNOW).pop();win.push(gx,ry+rh*.22,d*.27).box(0,.35,1.22,.95,.85,.1,warm()).pop();b.pop()}}
  // string lights along eaves + icicles
  const mono=r()<.35?r.pick(XMAS):null,ez=st.modern?(d+1)/2:(d+ov*1.6)/2+.3,n=Math.round(w*1.5);
  for(let i=0;i<=n;i++){const x=-w/2-.3+i*(w+.6)/n,y=ry-.12-Math.abs(Math.sin(i*Math.PI/3))*.24;pts.push([x,y,ez,mono||XMAS[(i+hi)%5],.9]);b.ball(x,y,ez,.09,mono||XMAS[(i+hi)%5],{lo:1})}
  if(!st.modern)for(const s of[-1,1])for(let i=1;i<7;i++){const t=i/7;pts.push([s*(w+ov)/2,ry+rh*t,ez*(1-t),mono||XMAS[(i+hi)%5],.9])}
  for(let i=0;i<5;i++)b.cone(-w*.4+i*w*.2+r(.4),ry-.75-r(.3),ez-.05,.09,.5+r(.3),'#dff0ff',5,Math.PI);
  if(st.columns)for(const x of[-w*.36,-w*.15,w*.15,w*.36])b.cyl(x,.3,d/2+1.6,.24,h*.62,'#fffaf0',10).box(x,.2,d/2+1.6,.7,.25,.7,'#fffaf0');
  if(st.columns)b.box(0,.3+h*.62,d/2+.9,w*.86,.4,1.9,trim).box(0,.7+h*.62,d/2+.9,w*.9,.22,2,SNOW);
  if(st.porch)b.box(0,3,d/2+.9,3.6,.22,1.9,roof).box(0,3.2,d/2+.9,3.8,.2,2,SNOW).cyl(-1.5,.3,d/2+1.6,.12,2.7,trim,6).cyl(1.5,.3,d/2+1.6,.12,2.7,trim,6);
  if(st.turret){const c=st.candy?'#fff':wall;b.cyl(w/2-.2,0,d/2-.4,1.5,h+1.6,c,10);if(st.candy)for(let i=0;i<4;i++)b.cyl(w/2-.2,.8+i*2,d/2-.4,1.54,.7,'#e5383b',10);b.cone(w/2-.2,h+1.6,d/2-.4,2,2.8,st.candy?'#1f8a5b':roof,10).cone(w/2-.2,h+2.5,d/2-.4,1.42,1.95,SNOW,10);win.box(w/2-.2,h-.6,d/2+1.08,.8,1.3,.12,warm());pts.push([w/2-.2,h+4.5,d/2-.4,'#ffd94a',3])}
  if(st.gold)b.box(0,ry-.3,d/2+.08,w+.1,.22,.14,'#ffc53d');
  if(st.candy)for(const x of[-w/2-.1,w/2+.1])for(let i=0;i<6;i++)b.cyl(x,.3+i*h/6,d/2+.1,.26,h/6,i%2?'#fff':'#e5383b',8);
  dec.push([0,d/2+1.8,4.6,'#ff7a1f',.9],[-w*.31,d/2+1.4,3,'#ff7a1f',.5],[w*.31,d/2+1.4,3,'#ff7a1f',.5]);
  const body=b.mesh(),wm=win.mesh(MAT.off,false);g.add(body,wm);
  const gp=glowPoints(pts,.75);g.add(gp);const dc2=decals(dec);g.add(dc2);
  g.position.set(wx,0,wz);g.rotation.y=face?Math.PI/2:0;scene.add(g);
  const dx=face?1:0,dz=face?0:1,off=d/2+2.1;
  const H={zi,hi,g,wm,gp,dec:dc2,x:wx,z:wz,door:{x:wx+dx*off,z:wz+dz*off},top:ry+rh,cool:0,wob:0,lit:0,h:ry+rh,
    chim:{x:wx+(face?-d*.12:-w*.28),y:ry+rh*1.4,z:wz+(face?w*.28:-d*.12)},ax:face?d/2+.5:w/2+.5,az:face?w/2+.5:d/2+.5,face,w,d,wall};
  W.houses.push(H);H.blk={x:wx,z:wz,ax:H.ax,az:H.az};W.blocks.push(H.blk);return H;
}
const TREE_SPOTS=[[6,5],[17,-6],[-4,18]];
function buildZone(i){
  const z=ZONES[i],cx=z.cell[0]*CELL,cz=z.cell[1]*CELL,r=rng(i*77+3);
  const Z={i,cx,cz,power:zoneOpen(i)?1:0,target:zoneOpen(i)?1:0,houses:[],trees:[],present:0,spawnT:0,free:[]};W.zones.push(Z);
  for(let k=0;k<5;k++)Z.houses.push(buildHouse(i,k,cx+HOUSE_SPOTS[k][0],cz+HOUSE_SPOTS[k][1],HOUSE_SPOTS[k][2]));
  const b=mb(),pts=[],dec=[],win=mb();b.push(cx,0,cz);
  // plaza + paths
  b.cyl(6,.0,5,6.4,.07,'#a9b0d4',20).cyl(6,.0,5,4.3,.11,'#dfe6fb',20);
  for(const s of HOUSE_SPOTS){const a=s[2]?[s[0]+4,s[1]]:[s[0],s[1]+4],t=[6,5],dx=t[0]-a[0],dz=t[1]-a[1],l=Math.hypot(dx,dz);b.box((a[0]+t[0])/2,.0,(a[1]+t[1])/2,1.5,.05,l,'#b4badb',Math.atan2(dx,dz))}
  for(const [x,zz] of [[23-4,19],[-9,20],[19,8],[-8,6],[7,-8]]){ // lamps
    b.cyl(x,0,zz,.28,.3,'#2a2747',8).cyl(x,.2,zz,.1,3.9,'#2a2747',6).box(x,4.05,zz,.6,.75,.6,'#ffd68a').cone(x,4.75,zz,.6,.5,'#2a2747',4,0,Math.PI/4).ball(x,5.2,zz,.16,SNOW,{lo:1}).cyl(x,2.7,zz,.14,.14,'#e5383b',6).cyl(x,3.0,zz,.14,.14,'#fff',6);
    pts.push([x,4.4,zz,'#ff9a3a',2.7]);dec.push([x,zz,6.4,'#ff7f1f',.85])}
  for(let k=0;k<7;k++){const x=-7+k*4.4;if(k!==3)b.push(x,0,21.4).cyl(0,0,0,.13,1.5,'#fff',7).cyl(0,.3,0,.15,.25,'#e5383b',7).cyl(0,.85,0,.15,.25,'#e5383b',7).tor(.24,1.5,0,.24,.13,'#e5383b').pop()}
  // snowmen, mailboxes, bushes, cars, props per wealth
  const snowman=(x,zz,q)=>{b.push(x,0,zz,q).ball(0,.6,0,.8,'#fff',{sy:.9}).ball(0,1.6,0,.58,'#fff').ball(0,2.4,0,.42,'#fff').cone(0,2.3,.55,.09,.5,'#ff8a2b',6,Math.PI/2).ball(-.14,2.5,.36,.06,'#111').ball(.14,2.5,.36,.06,'#111').tor(0,2.05,0,.4,.11,r.pick(['#e5383b','#1f8a5b','#2f6fd0']),Math.PI/2).cyl(0,2.7,0,.5,.07,'#2a2438',12).cyl(0,2.75,0,.32,.5,'#2a2438',12).box(-.85,1.7,0,1,.07,.07,'#6d4630',0,0,.5).box(.85,1.7,0,1,.07,.07,'#6d4630',0,0,-.5).pop()};
  snowman(14,14,.6);if(i%2===0)snowman(0,-4,.9);
  const car=(x,zz,q,c)=>{b.push(x,0,zz,q).box(0,.35,0,2,.75,4,c).box(0,1.05,-.2,1.75,.7,2.1,'#28304f').box(0,1.72,-.2,1.8,.25,2.2,SNOW).box(0,1.08,1.45,1.8,.12,1,SNOW).cyl(-.95,.0,1.25,.38,.25,'#17131f',10,.38,0,0,Math.PI/2).cyl(1.15,.0,1.25,.38,.25,'#17131f',10,.38,0,0,Math.PI/2).cyl(-.95,.0,-1.25,.38,.25,'#17131f',10,.38,0,0,Math.PI/2).cyl(1.15,.0,-1.25,.38,.25,'#17131f',10,.38,0,0,Math.PI/2).pop()};
  if(i>=1)car(6.6,-13.5,0,r.pick(['#d9534f','#3f7fd0','#e6e6ef','#2d2a4a']));if(i>=2)car(18.5,1,Math.PI/2+.1,r.pick(['#e8bf5a','#a62639','#1f6b4a']));if(i>=4)car(18.5,-2,Math.PI/2,'#f7c948');
  if(i===3||i===4||i===5){b.cyl(-6,0,12,2.4,.5,'#d8d2ea',14).cyl(-6,.5,12,2.1,.06,'#7fc4ff',14).cyl(-6,.5,12,.4,1.3,'#d8d2ea',8).cyl(-6,1.7,12,1.1,.2,'#d8d2ea',12).cyl(-6,1.9,12,.25,.9,'#bfe6ff',6);W.blocks.push({x:cx-6,z:cz+12,ax:2.4,az:2.4});dec.push([-6,12,5,'#4aa8ff',.5])}
  for(const k of Z.houses){const lx=k.door.x-cx,lz=k.door.z-cz;b.box(lx+(k.hi<3?2.4:.6),0,lz+(k.hi<3?.8:2.4),.12,1,.12,'#6d4630').box(lx+(k.hi<3?2.4:.6),.95,lz+(k.hi<3?.8:2.4),.42,.42,.62,'#2f6fd0').box(lx+(k.hi<3?2.4:.6),1.36,lz+(k.hi<3?.8:2.4),.5,.12,.7,SNOW)}
  for(let k=0;k<9;k++){const x=r(-20,20),zz=r(-19,20);if(blocked(cx+x,cz+zz,1.6)||Math.hypot(x-6,zz-5)<8)continue;b.ball(x,.05,zz,.9+r(.9),SNOW,{sy:.42,lo:1})}
  if(i===6){for(const [x,zz] of[[-7,16],[18,16],[12,-8]])b.cyl(x,0,zz,.45,4.4,'#fff',10).cyl(x,.7,zz,.47,.7,'#e5383b',10).cyl(x,2.1,zz,.47,.7,'#e5383b',10).cyl(x,3.5,zz,.47,.7,'#e5383b',10).ball(x,5,zz,1,'#ff7ad9',{lo:1})}
  if(i===5){for(const [x,zz] of[[-6,-6],[17,16]]){b.box(x,0,zz,.3,5,.3,'#888');dec.push([x,zz,6,'#ff2fd0',.7]);pts.push([x,5,zz,'#ff2fd0',5])}}
  b.pop();
  Z.stat=b.mesh();scene.add(Z.stat);
  Z.pts=glowPoints(pts,.95);Z.pts.position.set(cx,0,cz);scene.add(Z.pts);
  dec.push([6,5,11,'#7a8cff',.28]);Z.dec=decals(dec);Z.dec.position.set(cx,0,cz);scene.add(Z.dec);
  TREE_SPOTS.forEach((s,k)=>{const h=k===0?8.5+i*.7:4.6+i*.25,t=xmasTree(h,i*10+k,i>=4?'#fff2b0':'#ffd94a');t.position.set(cx+s[0],0,cz+s[1]);scene.add(t);const o={g:t,x:cx+s[0],z:cz+s[1],h,zi:i,gone:0,grow:1,pull:0,big:k===0,gl:t.children.find(c=>c.isPoints)};Z.trees.push(o);W.trees.push(o);W.blocks.push({x:o.x,z:o.z,ax:.7,az:.7,tree:o})});
  // valid loot spots
  for(let n=0;n<900&&Z.free.length<80;n++){const x=r(-20,20.5),zz=r(-10,20.5);if(!blocked(cx+x,cz+zz,1.1)&&!Z.free.some(f=>Math.hypot(f[0]-cx-x,f[1]-cz-zz)<1.6))Z.free.push([cx+x,cz+zz])}
  // gate + fence for locked zones
  if(i>0){const g=new T.Group(),f=mb(),dir=z.cell;const gx=dir[0]*24,gz=dir[1]*24;
    const line=(x,zz,alongX,len)=>{for(let k=-len/2;k<=len/2;k+=2.4){const px=x+(alongX?k:0),pz=zz+(alongX?0:k);f.cyl(px,0,pz,.16,1.6,'#fff',6).cyl(px,.35,pz,.19,.3,'#e5383b',6).cyl(px,1,pz,.19,.3,'#e5383b',6).ball(px,1.7,pz,.22,SNOW,{lo:1})}f.box(x,.95,zz,alongX?len:.12,.16,alongX?.12:len,'#fff').box(x,.45,zz,alongX?len:.12,.16,alongX?.12:len,'#e5383b')};
    const bx=cx-dir[0]*20.6,bz=cz-dir[1]*20.6;
    if(dir[0])line(cx-dir[0]*21,cz,false,41);if(dir[1])line(cx,cz-dir[1]*21,true,41);
    g.add(f.mesh());
    const sign=textSign(z.prestige&&S.prestige<z.prestige?[{t:z.name,s:58},{t:z.prestige===1?'Opens next Christmas':'Opens in 2 Christmases',s:50,c:'#c81d2c'}]:[{t:z.name,s:58},{t:full$(z.cost*inflation()),s:92,c:'#c81d2c'}],{bg:'#fff6e6',border:'#c81d2c',sw:6.4,w:512,h:240});
    const sp=mb();sp.box(-2.6,0,0,.25,3.4,.25,'#6d4630').box(2.6,0,0,.25,3.4,.25,'#6d4630').box(0,3.2,-.12,6.8,3.2,.18,'#6d4630').box(0,6.35,-.12,7,.25,.5,SNOW);const sg=new T.Group();sg.add(sp.mesh(),sign);sign.position.y=4.8;
    sg.position.set(bx+(dir[0]&&dir[1]?0:0),0,bz);sg.rotation.y=Math.PI/4;if(dir[0]&&dir[1])sg.position.set(gx+dir[0]*2,0,gz+dir[1]*2);g.add(sg);
    scene.add(g);Z.gate={g,x:gx,z:gz,open:zoneOpen(i)?1:0};g.visible=!zoneOpen(i)}
  if(z.prestige&&S.prestige<z.prestige)Z.hidden=true;
  return Z;
}
function blocked(x,z,r){for(const b of W.blocks){if(b.off||(b.tree&&b.tree.gone>0))continue;if(Math.abs(x-b.x)<b.ax+r&&Math.abs(z-b.z)<b.az+r)return b}return null}
const cellOf=(x,z)=>[Math.round(x/CELL),Math.round(z/CELL)];
const zoneAt=(x,z)=>{const c=cellOf(x,z);return ZONES.findIndex(q=>q.cell[0]===c[0]&&q.cell[1]===c[1])};
function walkable(x,z){
  if(Math.abs(x)>WORLD-3||Math.abs(z)>WORLD-3)return false;
  // roads are always open; interiors of locked cells are not
  const c=cellOf(x,z),i=zoneAt(x,z);if(i<0)return true;
  if(zoneOpen(i))return true;
  return Math.abs(x-c[0]*CELL)>21.6||Math.abs(z-c[1]*CELL)>21.6;
}
function buildGround(){
  const g=new T.PlaneGeometry(420,420,70,70);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[],a=C('#c3cdf2'),b2=C('#e3e9ff'),r=rng(9);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),out=Math.max(Math.abs(x),Math.abs(z));if(out>WORLD+8)p.setY(i,Math.max(0,(out-WORLD-8)*.12)*(1+Math.sin(x*.11)*Math.cos(z*.13)*.8)+r(1.2));else p.setY(i,-.02);_c.copy(a).lerp(b2,r());c.push(_c.r,_c.g,_c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;scene.add(m);
  const b=mb();
  for(const s of[-1,1])for(const ax of[0,1]){const q=s*24;const bx=(x,y,z,w,h,d,c)=>ax?b.box(z,y,x,d,h,w,c):b.box(x,y,z,w,h,d,c);
    bx(0,-.02,q,144,.07,5.2,'#565c86');bx(0,-.02,q-2.9,144,.2,.7,'#eef2ff');bx(0,-.02,q+2.9,144,.2,.7,'#eef2ff');
    for(let k=-70;k<=70;k+=4)if(Math.abs(Math.abs(k)-24)>3.5)bx(k,.055,q,1.7,.02,.2,'#cfd6f5')}
  for(const x of[-24,24])for(const z of[-24,24])b.box(x,.0,z,5.3,.08,5.3,'#565c86');
  const road=b.mesh();road.castShadow=false;scene.add(road);
  // frozen pond in the free corner park
  const k=mb();k.cyl(48,-.02,48,12,.07,'#8fd0f5',26).cyl(48,-.02,48,12.7,.05,'#f4f8ff',26);for(let i=0;i<9;i++){const a=r(TAU),d=r(9);k.box(48+Math.cos(a)*d,.05,48+Math.sin(a)*d,r(1,4),.012,.07,'#dff4ff',r(3))}
  for(const [x,z,q] of[[34,44,Math.PI/2],[44,33.5,0]])k.push(x,0,z,q).box(0,.55,0,2.6,.14,.8,'#8a5a3c').box(0,.75,-.4,2.6,.8,.12,'#8a5a3c').box(-1,0,0,.14,.55,.7,'#2a2747').box(1,0,0,.14,.55,.7,'#2a2747').box(0,.68,0,2.5,.1,.7,SNOW).pop();
  scene.add(k.mesh());scene.add(decals([[48,48,16,'#4aa8ff',.35]]));
  // forest
  const t=mb();t.cyl(0,0,0,.32,1.2,'#5a3b32',6);[[1.9,2.3,.8],[1.5,2.1,2.1],[1.05,2,3.4]].forEach(([rr,h,y],i)=>{t.cone(0,y,0,rr,h,'#1d5a4a',7,0,i,0).cone(0,y+h*.42,0,rr*.66,h*.62,SNOW,7,0,i,0)});
  const spots=[];for(let i=0;i<1500&&spots.length<620;i++){const x=r(-128,122),z=r(-128,122),o=Math.max(Math.abs(x),Math.abs(z));if(o<WORLD+2)continue;if((x>WORLD||z>WORLD)&&o>WORLD+26)continue;spots.push([x,Math.max(0,(o-WORLD-8)*.12),z,r(.9,1.7)])}
  for(const [cx,cz] of[[48,48]])for(let i=0;i<16;i++){const a=r(TAU),d=r(15,20);spots.push([cx+Math.cos(a)*d,0,cz+Math.sin(a)*d,r(.7,1.1)])}
  const im=new T.InstancedMesh(t.geo(),MAT.std,spots.length);spots.forEach((s,i)=>{im.setMatrixAt(i,_m.compose(_p.set(s[0],s[1]-.1,s[2]),_q.setFromEuler(_e.set(0,s[0]*3,0)),_s.setScalar(s[3])))});im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
}
function buildSky(){
  const g=new T.SphereGeometry(330,32,20),m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0},red:{value:0}},
    vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform float t,red;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){float y=d.y;vec3 c=mix(vec3(.10,.10,.30),vec3(.018,.022,.10),smoothstep(0.,.6,y));c=mix(vec3(.32,.20,.42),c,smoothstep(-.05,.22,y));
    float a=atan(d.x,d.z);float w=sin(a*3.+t*.15)*.06+sin(a*7.-t*.1)*.03;float b=smoothstep(.13,0.,abs(y-.34-w))*(.5+.5*sin(a*26.+t*.6+sin(a*9.)*2.));float b2=smoothstep(.1,0.,abs(y-.5+w))*(.5+.5*sin(a*18.-t*.5));
    c+=vec3(.05,.55,.36)*b*.55*(1.-red)+vec3(.35,.12,.55)*b2*.5;c=mix(c,c+vec3(.35,.02,.05)*(1.-y),red);
    vec3 q=floor(d*160.);float s=h(q);c+=vec3(1.)*step(.9965,s)*smoothstep(.05,.3,y)*(.55+.45*sin(t*2.+s*900.));
    float mo=distance(d,normalize(vec3(-.5,.42,-.8)));c+=vec3(1.,.96,.84)*smoothstep(.075,.07,mo)+vec3(.5,.5,.8)*smoothstep(.4,.0,mo)*.35;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`});
  W.sky=new T.Mesh(g,m);W.sky.renderOrder=-10;scene.add(W.sky);
}
let snowPts;
function buildSnow(){
  const n=2600,g=new T.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random()*80;p[i*3+1]=Math.random()*36;p[i*3+2]=Math.random()*80;a[i]=Math.random()}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.BufferAttribute(a,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:new T.Vector3()},px:{value:1},wind:{value:1},amt:{value:.5},gold:{value:0}},
    vertexShader:`attribute float a;uniform float t,px,wind,amt;uniform vec3 o;varying float v;void main(){vec3 p=position;p.y-=t*(2.2+a*2.);p.x+=sin(t*.7+a*40.)*1.2-t*wind;p.z+=cos(t*.6+a*50.)*1.;p=mod(p-o,vec3(80.,36.,80.))+o-vec3(40.,0.,40.);
      vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;v=step(fract(a*17.3),amt);gl_PointSize=v*(.13+.17*fract(a*9.))*px/ -mv.z;}`,
    fragmentShader:`varying float v;uniform float gold;void main(){float d=length(gl_PointCoord-.5);if(d>.5||v<.5)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.75,.2),gold),smoothstep(.5,.2,d)*.85);}`});
  snowPts=new T.Points(g,m);snowPts.frustumCulled=false;snowPts.renderOrder=8;scene.add(snowPts);
}
// ---------- Headquarters ----------
const DEPOT={x:2,z:8,r:4.2}, HOP={x:2,y:3.2,z:2.6}, PAD={x:12,z:-12};
const block=(x,z,ax,az)=>{const b={x,z,ax,az};W.blocks.push(b);return b};
function buildHQ(){
  const hq=W.hq,G=hq.g=new T.Group();scene.add(G);
  const b=mb();b.cyl(DEPOT.x,.0,DEPOT.z,DEPOT.r,.08,'#e5383b',28).cyl(DEPOT.x,.0,DEPOT.z,DEPOT.r-.45,.11,'#fff6e6',28).cyl(DEPOT.x,.0,DEPOT.z,DEPOT.r-1.4,.13,'#1f8a5b',28).cyl(DEPOT.x,.0,DEPOT.z,DEPOT.r-1.8,.15,'#fff6e6',28);
  // the SwipeSleigh listing station: hopper, laptop desk, sign
  b.box(HOP.x,0,HOP.z,3.4,2,2.6,'#b98a5a').box(HOP.x,.3,HOP.z+1.31,3.2,.35,.06,'#e9d3a8').box(HOP.x,1.2,HOP.z+1.31,3.2,.35,.06,'#e9d3a8').add(raw('hop',()=>{const g=new T.CylinderGeometry(1,.55,1,4,1,true);g.rotateY(Math.PI/4);return g}),'#5b6b90',HOP.x,2.6,HOP.z,2.1,1.3,1.7);
  b.box(HOP.x+3.4,0,HOP.z+.3,2.2,1.1,1.2,'#8a5a3c').box(HOP.x+3.4,1.1,HOP.z+.3,.95,.06,.65,'#3b3350').box(HOP.x+3.4,1.15,HOP.z+.0,.95,.62,.06,'#3b3350',0,-.2).cyl(HOP.x+4.2,1.1,HOP.z+.5,.12,.28,'#fff',8);
  G.add(b.mesh());W.blocks.push({x:HOP.x+1,z:HOP.z,ax:2.9,az:1.2});
  const scr=mb();scr.box(HOP.x+3.4,1.19,HOP.z+.05,.85,.5,.05,'#9fe8ff',0,-.2);G.add(scr.mesh(MAT.glow,false));
  const sg=new T.Group(),sp=mb();sp.box(-1.9,0,-.1,.18,3.9,.18,'#6d4630').box(1.9,0,-.1,.18,3.9,.18,'#6d4630').box(0,3.7,-.12,4.5,1.7,.14,'#6d4630').box(0,5.38,-.12,4.7,.2,.4,SNOW);const t=textSign([{t:'SwipeSleigh',s:92,c:'#c81d2c'},{t:'SELL HERE. 100% LEGIT.',s:40}],{sw:4.2,w:512,h:190});t.position.y=4.55;sg.add(sp.mesh(),t);sg.position.set(HOP.x,0,HOP.z-1.6);G.add(sg);
  G.add(decals([[DEPOT.x,DEPOT.z,7.5,'#ff8a2a',.7],[HOP.x,HOP.z,6,'#ff8a2a',.5]]));
  G.add(glowPoints([[HOP.x-2,5.6,HOP.z-1.5,'#ff3b3b',1.3],[HOP.x,5.7,HOP.z-1.5,'#39e07a',1.3],[HOP.x+2,5.7,HOP.z-1.5,'#ffd23f',1.3]],1));
  hq.hop=glowSprite('#ffd27a',5,.0);hq.hop.position.set(HOP.x,3.4,HOP.z);G.add(hq.hop);
  const add=(fn,blocks=[])=>{const g=new T.Group();g.visible=false;G.add(g);hq.stages.push({fn,g,blocks,built:false})};
  const camo=(b,x,y,z,w,h,d)=>{b.box(x,y,z,w,h,d,'#5d7350');const r=rng(w*10+h);for(let i=0;i<w*h*.35;i++)b.box(x-w/2+r(.6,w-.6),y+r(.2,h-.8),z+d/2,r(.5,1.5),r(.3,.7),.06,r.pick(['#46593d','#7d8f63','#3c4a38']))};
  // 0 tent
  add(g=>{const b=mb();b.prism(-9,0,4,5.2,3.4,4.6,'#6b7a4f',Math.PI/2).prism(-9,.12,4,5.3,3.4,4.7,SNOW2,Math.PI/2).prism(-9,0,4.1,4.9,2.5,4.5,'#3a4530',Math.PI/2).box(-5.4,0,7,1.6,.9,1.1,'#b98a5a').box(-5.2,.9,7,1.1,.7,.9,'#c99a68',.3);for(const a of[0,1,2,3])b.box(-4.5,.0,10.5,1.3,.22,.24,'#6d4630',a*.8);g.add(b.mesh());
    const f=mb();f.cone(-4.5,.2,10.5,.45,1.1,'#ff8a2b',7,0,0,0,'#ffd23f');W.hq.fire=f.mesh(MAT.glow,false);g.add(W.hq.fire,decals([[-4.5,10.5,5,'#ff7a2a',.9]]));},[]);
  // 1 garage
  add(g=>{const b=mb();b.box(-12,0,-3,8,3.6,6,'#8c6a5a').box(-12,.2,.04,5.6,2.9,.12,'#d8d2ea');for(let i=1;i<5;i++)b.box(-12,.2+i*.58,.12,5.6,.06,.06,'#8b86a8');b.prism(-12,3.5,-3,9,2.2,7.2,'#4b3a5e').prism(-12,3.72,-3,9.2,2.2,7.3,SNOW);for(const [x,z,c]of[[-6.8,-.5,'#b98a5a'],[-6.6,-2,'#c99a68'],[-7,-3.6,'#b98a5a']])b.box(x,0,z,1.3,1.2,1.3,c,x);b.box(-6.8,1.2,-1.2,1.1,1,1.1,'#d6ab78',.4);g.add(b.mesh(),decals([[-12,2,6,'#ffb84a',.45]]))},[[-12,-3,4.2,3.2]]);
  // 2 warehouse
  add(g=>{const b=mb(),w=mb();b.box(-11,0,-14.5,16,7,9,'#7b86b5');for(let i=0;i<16;i++)b.box(-18.6+i,0,-9.95,.12,7,.1,'#6873a3');b.add(raw('half',()=>new T.CylinderGeometry(1,1,1,16,1,false,0,Math.PI)),'#59628f',-11,7,-14.5,3.2,16.4,4.8,0,0,Math.PI/2).add(raw('half',()=>0),SNOW,-11,7.25,-14.5,3.2,16.6,4.85,0,0,Math.PI/2);
    b.box(-15,0,-9.9,4.4,4.6,.2,'#3b3f63').box(-7,0,-9.9,4.4,4.6,.2,'#3b3f63').box(-15,4.6,-9.4,5,.25,1.2,'#e5383b').box(-7,4.6,-9.4,5,.25,1.2,'#e5383b');w.box(-15,.1,-9.78,3.8,4,.1,'#ffcf7a').box(-7,.1,-9.78,3.8,4,.1,'#ffcf7a');for(let i=0;i<7;i++)b.box(-17+i*.9,0,-9+(i%2),.8,.8,.8,XMAS[i%5],i);g.add(b.mesh(),w.mesh(MAT.glow,false),decals([[-15,-6,6,'#ffb84a',.7],[-7,-6,6,'#ffb84a',.7]]));
    const s=textSign([{t:'TOTALLY NORMAL WAREHOUSE',s:60}],{sw:9,w:768,h:110,bg:'#ffc53d'});s.position.set(-11,5.9,-9.85);g.add(s)},[[-11,-14.5,8.3,4.8]]);
  // 3 fortified compound
  add(g=>{const b=mb();for(const [x,z]of[[-19,19],[19.5,-20]]){for(const a of[-1,1])for(const c of[-1,1])b.box(x+a*1.1,0,z+c*1.1,.25,6,.25,'#6d4630');b.box(x,5.8,z,3.4,.3,3.4,'#8a5a3c').box(x,6.1,z+1.6,3.4,1,.15,'#8a5a3c').box(x+1.6,6.1,z,.15,1,3.4,'#8a5a3c').prism(x,8.2,z,4,1.5,4,'#5d7350').prism(x,8.35,z,4.1,1.5,4.1,SNOW);for(const a of[-1,1])for(const c of[-1,1])b.box(x+a*1.5,6,z+c*1.5,.16,2.3,.16,'#6d4630')}
    for(let i=0;i<9;i++)for(let k=0;k<2;k++)b.ball(-19+i*1.25+k*.6,.3+k*.5,20.6,.62,'#c9b48a',{sy:.55,sz:.7,lo:1});for(let i=0;i<8;i++)for(let k=0;k<2;k++)b.ball(20.6,.3+k*.5,8+i*1.25+k*.6,.62,'#c9b48a',{sy:.55,sx:.7,lo:1});
    b.cyl(-18.5,0,14,.1,8,'#cfd6f5',6);g.add(b.mesh());const f=textSign([{t:'STEAL. SELL. REPEAT.',s:60,c:'#fff'}],{bg:'#c81d2c',sw:3.6,w:400,h:220,two:1});f.position.set(-16.6,7,14);g.add(f);W.hq.flag=f;
    W.hq.beams=[[-19,19],[19.5,-20]].map(([x,z],i)=>{const q=new T.Mesh(raw('beamgeo',()=>new T.BoxGeometry())&&new T.ConeGeometry(3.4,22,18,1,true),new T.MeshBasicMaterial({color:'#fff2c0',transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));q.geometry.translate(0,-11,0);const p=new T.Group();p.position.set(x,7,z);q.rotation.x=-1.15;p.add(q);g.add(p);p.userData.i=i;return p})},[[-19,19,1.6,1.6],[19.5,-20,1.6,1.6]]);
  // 4 forward operating base
  add(g=>{const b=mb();camo(b,-15.5,0,8.8,8,3.4,5);b.add(raw('half',()=>0),'#5d7350',-15.5,3.4,8.8,1.5,8.2,2.6,0,0,Math.PI/2).add(raw('half',()=>0),SNOW,-15.5,3.6,8.8,1.5,8.3,2.55,0,0,Math.PI/2).box(-15.5,0,11.35,1.5,2.3,.15,'#3a2430');b.cyl(-.5,0,-17,1.6,3.6,'#59628f',10,1.2).cyl(-.5,3.6,-17,.4,1.2,'#8c94b8',8);g.add(b.mesh());
    const r=mb();r.add(raw('dish',()=>new T.SphereGeometry(1,16,6,0,TAU,0,1.05)),'#eef2ff',0,1.2,-.9,3.4,3.4,3.4,Math.PI/2+.5,0,0,true).add(raw('dishin',()=>{const q=new T.SphereGeometry(1,16,6,0,TAU,0,1.05);q.scale(-1,1,1);return q}),'#aab4dd',0,1.2,-.85,3.3,3.3,3.3,Math.PI/2+.5,0,0).box(0,1.4,1.2,.12,.12,2.2,'#e5383b',0,-.4).ball(0,1.9,2.2,.28,'#e5383b');const D2=r.mesh();D2.position.set(-.5,5,-17);g.add(D2);W.hq.dish=D2;
    const s=textSign([{t:'ELF BARRACKS',s:70}],{sw:3.6,w:420,h:90,bg:'#ffc53d'});s.position.set(-15.5,2.8,11.45);g.add(s)},[[-15.5,8.8,4.1,2.7],[-.5,-17,1.8,1.8]]);
  // 5 tanks
  add(g=>{const tank=(x,z,q,c)=>{const b=mb();b.push(x,0,z,q).box(0,.45,0,2.7,1,4.4,c).box(-1.45,.1,0,.75,1.1,4.8,'#2a2438').box(1.45,.1,0,.75,1.1,4.8,'#2a2438').cyl(0,1.45,-.3,1.2,.85,c,10,1).box(0,1.4,2.3,2.7,.1,.4,SNOW).ball(0,2.35,-.5,.7,SNOW,{sy:.3,lo:1});for(let i=0;i<7;i++)b.cyl(0,1.5,.9+i*.5,.24,.5,i%2?'#e5383b':'#fff',9,.24,Math.PI/2);b.tor(0,1.1,2.35,.5,.16,'#2f9a66').pop();for(const s of[-1,1])for(let i=0;i<4;i++)b.push(x,0,z,q).cyl(s*1.85,.25,-1.7+i*1.1,.36,.1,'#8c94b8',10,.36,0,0,Math.PI/2).pop();g.add(b.mesh());g.add(glowPoints([[x,2.4,z,'#ff3b3b',1.6]],1))};
    tank(15.5,16.5,.7,'#5d7350');tank(9.5,18.5,.45,'#6b7f55');const b=mb();for(let i=0;i<5;i++)b.box(5+i*.0,.0,18+i*.01,1.8,.0,.0,'#fff');b.cyl(14,.02,2,3.6,.06,'#6b7390',22).cyl(14,.02,2,3.1,.09,'#59628f',22).box(13.1,.1,2,.5,.04,3,'#fff').box(14.9,.1,2,.5,.04,3,'#fff').box(14,.1,2,1.6,.04,.5,'#fff');g.add(b.mesh())},[[15.5,16.5,2.2,2.2],[9.5,18.5,2,2.2]]);
  // 6 command
  add(g=>{const b=mb();for(let i=0;i<3;i++){const x=4.5+i*0,z=-20+i*0;}for(const [x,z]of[[3.4,-20],[6.2,-20.5],[5,-17.4]]){b.cyl(x,0,z,1.05,.7,'#4a4e6d',10,.95).cyl(x,.7,z,.72,4.6,'#f4f7ff',12).cone(x,5.3,z,.72,1.6,'#e5383b',12).cyl(x,2,z,.75,.4,'#e5383b',12);for(const a of[0,1,2])b.box(x+Math.cos(a*2.1)*.9,.7,z+Math.sin(a*2.1)*.9,.1,1.3,.8,'#e5383b',-a*2.1+Math.PI/2)}
    b.cyl(-19.5,0,1.5,1.6,.9,'#d8d2ea',8);g.add(b.mesh());
    const st=biped({shirt:'#ffc53d',pants:'#e0a020',skin:'#ffd76a',boot:'#d99a1a',hat:'helmet',hatc:'#e0a020',nose:'#ffc53d',stache:'#d99a1a',glove:'#ffd76a',big:1,s:2.1,lite:1});st.position.set(-19.5,.9,1.5);st.rotation.y=.8;st.traverse(o=>{if(o.isMesh)o.material=MAT.shiny});g.add(st);const gl=glowSprite('#ffc53d',8,.35);gl.position.set(-19.5,4,1.5);g.add(gl)},[[-19.5,1.5,1.7,1.7],[4.8,-19.3,2.7,2.4]]);
  // the Snow Dome pad: always there, grows with cash
  const p=mb();p.cyl(PAD.x,.0,PAD.z,6.6,.14,'#59628f',26).cyl(PAD.x,.0,PAD.z,5.9,.2,'#7b86b5',26);for(let i=0;i<14;i++){const a=i*TAU/14;p.box(PAD.x+Math.cos(a)*6.2,.12,PAD.z+Math.sin(a)*6.2,.9,.08,.45,i%2?'#ffc53d':'#1b1426',-a+.5)}G.add(p.mesh());
  hq.dome=[];hq.domeG=new T.Group();hq.domeG.position.set(PAD.x,.2,PAD.z);G.add(hq.domeG);
  const parts=[g=>g.cyl(0,0,0,4.6,1.2,'#8c94b8',16,4.2),g=>{for(let i=0;i<8;i++){const a=i*TAU/8;g.box(Math.cos(a)*4.2,1.2,Math.sin(a)*4.2,.45,2,.45,'#e5383b',-a)}},g=>g.cyl(0,1.2,0,3.6,1.8,'#e9e4f4',16,3.4),g=>{for(let i=0;i<16;i++){const a=i*TAU/16;g.ball(Math.cos(a)*4.35,3.3,Math.sin(a)*4.35,.32,XMAS[i%5],{lo:1})}g.tor(0,3.2,0,4.3,.22,'#ffc53d',Math.PI/2)},g=>g.cyl(-3.4,1.2,-3.4,.2,6,'#6b7390',6).cyl(3.4,1.2,-3.4,.2,6,'#6b7390',6).box(0,7,-3.4,7.4,.3,.4,'#ffc53d')];
  for(const f of parts){const b=mb();f(b);const m=b.mesh(MAT.shiny);m.visible=false;hq.domeG.add(m);hq.dome.push(m)}
  hq.cannon=new T.Group();const cb=mb();cb.ball(0,0,0,2,'#59628f').cyl(0,.8,0,1.5,5.4,'#e9e4f4',16,1.75).cyl(0,2,0,1.62,.7,'#e5383b',16,1.64).cyl(0,3.6,0,1.7,.7,'#e5383b',16,1.72).cyl(0,5.6,0,2,.7,'#ffc53d',16,2);hq.cannon.add(cb.mesh(MAT.shiny));hq.cannon.position.y=2.9;hq.cannon.visible=false;hq.domeG.add(hq.cannon);
  hq.shell=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(4.3,20,10,s>0?-Math.PI/2:Math.PI/2,Math.PI,0,Math.PI/2),new T.MeshPhongMaterial({color:s>0?'#e5383b':'#f4f7ff',shininess:80,side:T.DoubleSide}));m.castShadow=true;m.position.y=3;m.visible=false;hq.domeG.add(m);return m});
  W.blocks.push({x:PAD.x,z:PAD.z,ax:4.4,az:4.4});
  buildProps();
}
// props that appear when a specific upgrade is bought
const PROP={
  photo:g=>{const b=mb();b.box(-7.5,0,14.5,3,3,.2,'#fff').box(-7.5,0,15.6,3,.12,2.2,'#fff').box(-7.5,.12,15.4,.9,.8,.9,'#e5383b').box(-7.5,.12,15.4,.98,.84,.2,'#ffc53d').cyl(-5.6,0,17,.06,2,'#222',5).box(-5.6,2,17,.7,.5,.5,'#2a2438').cyl(-9.4,0,16.6,.06,2.6,'#222',5).box(-9.4,2.6,16.6,.9,.7,.2,'#fff',.6);g.add(b.mesh());W.hq.flash=glowSprite('#fff',9,0);W.hq.flash.position.set(-7.5,1.8,16);g.add(W.hq.flash)},
  prem:g=>{const b=mb();b.push(HOP.x,6.7,HOP.z-1.6);for(let i=0;i<5;i++)b.cone(Math.sin(i*TAU/5)*.42,Math.cos(i*TAU/5)*.42-.4,0,.36,.85,'#ffc53d',4,0,0,-i*TAU/5);b.ball(0,0,0,.44,'#ffd94a').pop();g.add(b.mesh(MAT.shiny));const s=glowSprite('#ffc53d',5,.5);s.position.set(HOP.x,6.7,HOP.z-1.6);g.add(s)},
  app:g=>{const b=mb();b.box(8.2,0,4.2,1.9,3.6,.3,'#1b1426',.5);g.add(b.mesh());const s=mb();s.box(8.29,.25,4.36,1.6,3,.1,'#7ff0c0',.5);g.add(s.mesh(MAT.glow,false))},
  auction:g=>{const b=mb();b.cyl(9,0,9.4,1.5,.5,'#8a5a3c',14).box(9,.5,9.4,1.3,1.5,.9,'#6d4630').cyl(9,2,9.4,.45,.2,'#c99a68',12);g.add(b.mesh());const h=mb();h.cyl(0,0,-.55,.3,1.1,'#a86a3c',10,.3,Math.PI/2).cyl(.0,-.1,0,.1,1.7,'#c99a68',8,.1,0,0,Math.PI/2+.0);const H=h.mesh();H.position.set(9,2.6,9.4);g.add(H);W.hq.gavel=H},
  bulk:g=>{const v=mb();v.push(-2,0,20,Math.PI/2).box(0,.7,-1.2,2.6,3,5.6,'#8a5a3c').box(0,.7,2.5,2.5,1.9,1.7,'#6b4428').box(0,1.7,3.38,2.1,.8,.1,'#9fd8ff').box(0,3.7,-1.2,2.7,.22,5.7,SNOW);for(const x of[-1.2,1.2])for(const z of[-3,-.4,2.4])v.cyl(x,.0,z,.55,.35,'#17131f',12,.55,0,0,Math.PI/2);v.pop();g.add(v.mesh());const s=textSign([{t:'SHADY PARCEL SERVICE',s:54,c:'#ffc53d'}],{bg:'#5a3820',sw:5,w:512,h:120});s.position.set(-3.2,2.4,21.36);g.add(s);block(-2,20,4.4,1.5)},
  scarce:g=>{const b=mb();b.box(17.5,0,8.6,.3,4,.3,'#6d4630').box(20.2,0,8.6,.3,4,.3,'#6d4630');g.add(b.mesh());const s=textSign([{t:'ONLY 1 LEFT!',s:80,c:'#fff'},{t:'(39,999 in back)',s:40,c:'#ffe28a'}],{bg:'#c81d2c',sw:5,w:512,h:240});s.position.set(18.9,4.6,8.8);g.add(s)},
  collect:g=>{const b=mb();b.cyl(-9.5,0,19.2,.9,1.1,'#5a3a7a',10).box(-9.5,1.1,19.2,1.5,.12,1.5,'#ffc53d');g.add(b.mesh());const d=mb();d.cone(0,-.6,0,.55,.6,'#9ff0ff',7,Math.PI).cyl(0,0,0,.55,.25,'#d8fbff',7,.35);const D2=d.mesh(MAT.glow,false);D2.position.set(-9.5,2.1,19.2);g.add(D2);W.hq.gem=D2;const s=glowSprite('#7fe8ff',5,.5);s.position.copy(D2.position);g.add(s)},
  gouge:g=>{const s=textSign([{t:'WAS $5',s:70},{t:'NOW $500',s:120,c:'#c81d2c'},{t:'a steal!',s:44}],{bg:'#ffc53d',border:'#c81d2c',sw:5.6,w:512,h:384});const b=mb();b.cyl(18.6,0,-3.4,.2,7,'#6b7390',6);g.add(b.mesh());s.position.set(18.6,8,-3.2);g.add(s);W.hq.gouge=s},
  belt:g=>{}, luck:g=>{const b=mb();b.push(HOP.x+2.6,5,HOP.z-1.4).ball(0,0,0,.4,'#2f9a66',{lo:1}).ball(-.4,.2,0,.35,'#2f9a66',{lo:1}).ball(.4,.2,0,.35,'#3cab74',{lo:1}).ball(-.1,-.3,.2,.13,'#fff').ball(.15,-.35,.1,.13,'#fff').ball(0,.5,0,.18,'#e5383b').pop();g.add(b.mesh())},
  restock:g=>{const b=mb();b.box(6.6,0,13.8,1.3,1.6,1,'#2f6fd0').cyl(6.6,1.6,13.3,.65,1,'#2f6fd0',12,.65,Math.PI/2).box(6.6,1.35,14.32,.8,.16,.05,'#1b1426');for(let i=0;i<5;i++)b.box(6.2+i*.3,.0+i*.02,15+i*.2,.6,.03,.42,'#fff',i);g.add(b.mesh())},
  night:g=>{const b=mb(),q=mb();b.cyl(-3.4,0,16,.08,3.2,'#222',6);q.ball(-3.4,3.5,16,.5,'#fff3b0');g.add(b.mesh(),q.mesh(MAT.glow,false),decals([[-3.4,16,5,'#fff3b0',.5]]))},
  radar:g=>{const b=mb();b.cyl(17,0,13,.9,.5,'#4a4e6d',10).cyl(17,.5,13,.16,2.6,'#8c94b8',8);g.add(b.mesh());const r=mb();r.box(0,0,0,3,.9,.2,'#eef2ff').box(0,.3,.2,.2,.2,.8,'#e5383b');const R=r.mesh();R.position.set(17,3,13);g.add(R);W.hq.radar2=R},
  ware:g=>{const b=mb();for(let k=0;k<3;k++)for(let i=0;i<4-k;i++)b.box(-3.2+i*1.25+k*.6,k*1.1,-7.6,1.1,1.05,1.1,k%2?'#c99a68':'#b98a5a',(i+k)*.15);b.box(-4.8,0,-6.5,1.2,1,1.8,'#ffc53d').box(-4.8,1,-7,1.1,1.1,.12,'#3b3350').box(-5.2,0,-5.4,.16,.12,1.3,'#444').box(-4.4,0,-5.4,.16,.12,1.3,'#444');g.add(b.mesh());block(-1.4,-7.6,2.6,.7)},
  hole:g=>{const s=new T.Mesh(new T.SphereGeometry(1.1,20,14),new T.MeshBasicMaterial({color:'#000'}));s.position.set(-7,9.5,3);const r=new T.Mesh(new T.TorusGeometry(1.9,.28,8,30),new T.MeshBasicMaterial({color:'#ff7ad9'}));r.position.copy(s.position);r.rotation.x=1.2;W.hq.ring=r;const l=glowSprite('#b45cff',9,.8);l.position.copy(s.position);g.add(s,r,l)},
  laser:g=>{const m=new T.Mesh(new T.CylinderGeometry(.5,.5,80,10,1,true),new T.MeshBasicMaterial({color:'#7fffd0',transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(0,40,-44);W.hq.laser=m;g.add(m)},
};
function buildProps(){for(const k in PROP){const g=new T.Group();g.visible=false;W.hq.g.add(g);W.hq.props[k]={g,built:false}}}
function syncHQ(pop=true){ // match HQ look to save data
  const hq=W.hq;let st=0;HQ_STAGES.forEach((s,i)=>{if(S.life>=s.at)st=i});
  for(let i=0;i<hq.stages.length;i++){const q=hq.stages[i];if(i<=st&&!q.built){q.built=true;q.fn(q.g);for(const b of q.blocks)block(...b);q.g.visible=true;if(pop&&i>0)popIn(q.g)}}
  const changed=st>hq.stage&&hq.stage>=0;hq.stage=st;
  for(const k in PROP)if(L(k)>0&&!hq.props[k].built){const q=hq.props[k];q.built=true;PROP[k](q.g);q.g.visible=true;if(pop)popIn(q.g)}
  return changed;
}
const POPS=[];
function popIn(g){POPS.push({g,t:0});g.scale.set(1,.01,1)}
function domeProgress(f){const n=W.hq.dome.length;W.hq.dome.forEach((m,i)=>{const on=f>=(i+1)/(n+1);if(on&&!m.visible){m.visible=true;popIn(m)}else if(!on&&m.visible&&!S.won)m.visible=false})}
function buildBelts(){ // sky conveyors from each open zone to the hopper
  for(const b of W.belts)if(b.g.parent)scene.remove(b.g);W.belts=[];if(!L('belt'))return;
  for(const i of openZones()){const z=W.zones[i],a=new T.Vector3(z.cx+(z.cell?0:0)+6,6.4,z.cz-4),e=new T.Vector3(HOP.x,4.6,HOP.z);const d=e.clone().sub(a),len=d.length(),b=mb(),yaw=Math.atan2(d.x,d.z),pit=-Math.asin(d.y/len);
    const g=new T.Group();b.box(0,0,len/2,1.5,.22,len,'#3b3f63').box(-.8,0,len/2,.16,.42,len,'#e5383b').box(.8,0,len/2,.16,.42,len,'#fff6e6');g.add(b.mesh());g.position.copy(a);g.rotation.set(pit,yaw,0,'YXZ');
    const l=mb();for(let k=3;k<len-4;k+=9){const p=a.clone().addScaledVector(d,k/len);l.box(p.x,0,p.z,.26,p.y,.26,'#59628f')}const lm=l.mesh();const w=new T.Group();w.add(g,lm);scene.add(w);W.belts.push({g:w,a,e,len,i})}
}
function buildTowers(){while(W.towers.length<L('tower')){const i=W.towers.length,z=W.zones[openZones()[i%openZones().length]];const t=makeTower();const off=[[14.5,-6],[-8,16],[17,13],[-8,0]][Math.floor(i/openZones().length)%4];t.position.set(z.cx+off[0],0,z.cz+off[1]);scene.add(t);popIn(t);W.towers.push({g:t,x:t.position.x,z:t.position.z,zi:z.i})}}
