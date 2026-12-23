import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import skyline from "../assets/edition/panorama.png";
import decals from "../assets/edition/workshop.png";
import finishes from "../assets/edition/surfaces.png";
import foliage from "../assets/edition/leaves.png";
import symbols from "../assets/edition/instruments.png";

export const PI=Math.PI, sin=Math.sin, cos=Math.cos, V=T.Vector3;
export const ink=0x193b41, shell=0xffefdc, metal=0x3b434c, maple=0xca8b56, gold=0xe79a3a, turquoise=0x257574;
export function group(parent,x=0,y=0,z=0,ry=0) {
  const a=new T.Group();a.position.set(x,y,z);a.rotation.y=ry;parent.add(a);return a;
}
const colors=new Map(), unit=new T.BoxGeometry(1,1,1), round=new Map();
function paint(c) {
  if(c?.isMaterial) return c;
  if(!colors.has(c)) colors.set(c,new T.MeshStandardMaterial({color:c,roughness:.63}));
  return colors.get(c)
}
export function add(g,geo,c,x,y,z) {
  const a=new T.Mesh(geo,paint(c));a.position.set(x,y,z);
  a.castShadow=a.receiveShadow=!a.material.isMeshBasicMaterial;g.add(a);return a
}
export function box(g,x,y,z,w,h,d,c,r=0) {
  if(!r){let a=add(g,unit,c,x,y,z);a.scale.set(w,h,d);return a}
  const k=[w,h,d,r].join();
  if(!round.has(k)) round.set(k,new RoundedBoxGeometry(w,h,d,r>.049?3:1,Math.min(w/2,h/2,d/2,r)));
  return add(g,round.get(k),c,x,y,z)
}
const spheres=new Map();
export function ball(g,x,y,z,rx,ry,rz,c,n=14){
  if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(1,n,Math.max(6,Math.floor(n*.69))));
  const a=add(g,spheres.get(n),c,x,y,z);a.scale.set(rx,ry,rz);return a
}
export function cyl(g,x,y,z,r,h,c,rb=r,n=18) {
  return add(g,new T.CylinderGeometry(r,rb,h,n),c,x,y,z)
}
export function tube(g,points,r,c,n=10) {
  return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),n,r,7,false),c,0,0,0)
}
export function ring(g,x,y,z,r,t,c){
  return add(g,new T.TorusGeometry(r,t,7,24),c,x,y,z)
}
export function link(g,p,q,r,c,rb=r){
  const a=new V(...p),b=new V(...q),m=a.clone().lerp(b,.5);
  const o=cyl(g,m.x,m.y,m.z,r,a.distanceTo(b),c,rb,10);
  o.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize());return o
}
export function canvasMap(w,h,draw){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  const ctx=a.getContext("2d");if(draw)draw(ctx,w,h);
  const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function flat(map,alpha=false){
  return new T.MeshBasicMaterial({map,transparent:alpha,depthWrite:!alpha})
}
export function panel(g,x,y,z,w,h,c,rx=0,ry=0) {
  const m=add(g,new T.PlaneGeometry(w,h),c,x,y,z);m.rotation.set(rx,ry,0,"YXZ");m.castShadow=false;return m
}
const loader=new T.TextureLoader();
const [city,prints,surfaces,botany,marks]=[skyline,decals,finishes,foliage,symbols].map(src=>{
  const m=loader.load(src);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
});
function square(map,n,k,pad=.012){
  return [map,(k%n+pad)/n,1-(Math.floor(k/n)+1-pad)/n,(1-pad*2)/n,(1-pad*2)/n]
}
const print=id=>square(prints,3,id,.014),surface=id=>square(surfaces,2,id,.009);
const catalogue={
  0:[city,.015,.084,.426,.909],1:print(2),2:print(0),3:surface(1),
  4:print(1),5:print(4),6:print(5),7:print(6),8:print(7),9:print(8),
  10:surface(0),11:surface(2),12:surface(3),13:[city,.555,.084,.426,.909],
  14:print(3),15:square(marks,3,0),16:square(marks,3,6)
}
const maps=new Map()
function fabric(id,shade=0xffffff) {
  const key=id+':'+shade;
  if(maps.has(key))return maps.get(key);
  const map=catalogue[id][0],mat=map===city?new T.MeshBasicMaterial({map,color:shade}):
    new T.MeshStandardMaterial({map,color:shade,roughness:id===11||id===12?.96:.62,alphaTest:map===marks?.37:0});
  maps.set(key,mat);return mat
}
export function applyPanelUV(geo,id) {
  const [,x,y,w,h]=catalogue[id],uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,x+w*uv.getX(i),y+h*uv.getY(i))
  return geo
}
export function art(g,x,y,z,w,h,id,rx=0,ry=0,shade=0xffffff) {
  const o=panel(g,x,y,z,w,h,fabric(id,shade),rx,ry);
  applyPanelUV(o.geometry,id);o.receiveShadow=id!==0&&id!==13
  return o
}
export function roundArt(g,x,y,z,r,id,shade=0xffffff) {
  const obj=add(g,applyPanelUV(new T.CircleGeometry(r,72),id),fabric(id,shade),x,y,z);
  obj.rotation.x=-PI/2;obj.castShadow=false;return obj
}
export function upholstered(g,x,y,z,w,h,d,r,bright=1){
  const geo=new RoundedBoxGeometry(w,h,d,4,r);
  // Round over the back and tuck both sides of the cushion towards the sitter.
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)/w,v=pos.getY(i)/h;
    if(h>d){
      pos.setX(i,pos.getX(i)*(.934+.09*v))
      pos.setZ(i,pos.getZ(i)+.224*u*u-.031*v*v)
    }else pos.setY(i,pos.getY(i)+.074*u*u)
  }
  geo.computeVertexNormals();applyPanelUV(geo,11);
  const mat=fabric(11).clone();mat.color.setRGB(bright,bright,bright)
  const a=add(g,geo,mat,x,y,z);return a
}
const green=new T.MeshStandardMaterial({map:botany,alphaTest:.44,side:T.DoubleSide,roughness:.86,vertexColors:true})
export function leaf(p,x,y,z,angle,tilt,length,width,type,roll,brightness){
  const geo=new T.PlaneGeometry(1,1,5,8),pos=geo.attributes.position,uv=geo.attributes.uv;
  const rgb=[],[,left,top,w,h]=square(botany,2,type,.012);
  for(let i=0;i<pos.count;i++) {
    const u=uv.getX(i),v=uv.getY(i),t=u-.5;
    pos.setXYZ(i,t*width,v*length,length*(.22*v*v+.21*t*t-.075*sin(PI*v)));
    // The monstera's midrib starts at the notched end, the other leaves point up.
    uv.setXY(i,left+u*w,top+(type===0?1-v:v)*h);
    const s=brightness*(.81+v*.33);rgb.push(s,s,s)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const l=add(p,geo,green,x,y,z);l.rotation.set(tilt,angle,roll,'YXZ');return l
}
export function collectLeaves(g){
  const parts=[],originals=[];
  g.updateWorldMatrix(true,true);
  const inv=g.matrixWorld.clone().invert();
  g.traverse(o=>{
    if(o.material!==green)return;
    parts.push(o.geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)));
    originals.push(o)
  })
  if(parts.length){
    for(const mesh of originals)mesh.removeFromParent();
    const all=add(g,mergeGeometries(parts),green,0,0,0);all.castShadow=true;
    for(const geo of parts)geo.dispose()
  }
}
const baseMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.63});
// Collapse all solid, immobile parts of a model into a single draw call.
export function batch(g) {
  const a=[],nodes=[];
  g.updateWorldMatrix(true,true);
  const inv=g.matrixWorld.clone().invert();
  g.traverse(o=>{
    if(!o.isMesh||o.material.map||o.material.transparent||o.material.vertexColors||o.material.isMeshBasicMaterial)return;
    const m=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    m.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
    const {position:p}=m.attributes,cs=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++)o.material.color.toArray(cs,i*3);
    m.setAttribute("color",new T.BufferAttribute(cs,3));m.deleteAttribute('uv');
    a.push(m);nodes.push(o)
  });
  if(!a.length)return;
  const mesh=add(g,mergeGeometries(a),baseMat,0,0,0);
  for(const o of nodes)o.removeFromParent();
  return mesh
}
const aoMap=canvasMap(128,128,c=>{
  const gradient=c.createRadialGradient(64,64,0,64,64,64);
  [[0,1],[.28,.84],[.55,.48],[.82,.12],[1,0]].forEach(([a,b])=>gradient.addColorStop(a,"rgba(54,23,11,"+b+")"));
  c.fillStyle=gradient;c.fillRect(0,0,128,128)
});
const aoMats=new Map();
export function ao(g,x,y,z,w,d,opacity=.28,rx=-PI/2) {
  if(!aoMats.has(opacity))aoMats.set(opacity,new T.MeshBasicMaterial({map:aoMap,transparent:true,opacity,depthWrite:false}));
  let a=panel(g,x,y,z,w,d,aoMats.get(opacity),rx);a.renderOrder=1;return a
}
export function rulerTexture(draw,w=512,h=384){return flat(canvasMap(w,h,draw))}
export function noise(seed) {
  let i=seed;
  return ()=>{i=(i*1664525+1013904223)>>>0;return i/4294967296}
}

