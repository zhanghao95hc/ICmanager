import * as T from 'three'

// Every surface receives the same projection of the two windows. Positions
// are in room space, so the light stays on the floor as the camera rotates.
const day={value:0}
const lighting=/* glsl */`
  vec3 wn = inverseTransformDirection(normal, viewMatrix);
  vec3 pos = vRoomPoint;
  float side = pos.z + 4.02;
  vec2 atWall = vec2(pos.x + side*(.522-.09*afterglow),pos.y + side*(.42-.099*afterglow));
  vec2 split = vec2(min(abs(atWall.x-.12),abs(atWall.x-3.94)),abs(atWall.y-2.26));
  float penumbra=.016+.011*max(side,0.);
  vec2 outerMask = 1.0-smoothstep(vec2(1.465,1.09)-penumbra,vec2(1.465,1.09)+penumbra,split);
  vec2 glassMask = smoothstep(vec2(.055,.039)-penumbra, vec2(.055,.039)+penumbra,split);
  float windows = outerMask.x*outerMask.y*mix(.164,1.0,glassMask.x*glassMask.y)*smoothstep(.15,1.2,side);
  float sun = windows * max(0.,dot(wn,normalize(vec3(.522,.612,-1.))));
  vec3 edgeTint = mix(vec3(1.0,.76,.50),vec3(1.,.51,.21),afterglow);
  float viewRim = 1.0-clamp(normal.z,0.,1.);
  float upper = smoothstep(-.85,.9,wn.y);
  float rim = viewRim*viewRim*(.042+.098*upper)*(.48+max(0.,-.92*wn.z));
  outgoingLight += rim*edgeTint*(.79+.68*windows);
  outgoingLight += sun*edgeTint*(1.31*diffuseColor.rgb+vec3(.042));
  outgoingLight *= .94 + smoothstep(.0,2.6,pos.y)*.065;
  // Subtle warm bounce from the oak, and cooler edge light at the windows.
  outgoingLight += vec3(.105,.052,.027)*diffuseColor.rgb*max(0.,-wn.y);
  outgoingLight += smoothstep(2.54,3.95,-pos.z)*vec3(.031,.045,.054)*upper;
  outgoingLight += vec3(.025,.023,.021) * max(0., dot(wn,vec3(.14,.78,-.6)))*upper;
`
const finished=new WeakSet()
export function finishMaterials(scene) {
 const done = finished
 scene.traverse(mesh=>{
  const mat=mesh.material
  if(!mat?.isMeshStandardMaterial||done.has(mat))return
  done.add(mat)
  mat.onBeforeCompile = program=>{
   program.uniforms.afterglow=day
   program.vertexShader='varying vec3 vRoomPoint;\n'+program.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n vRoomPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
   program.fragmentShader='varying vec3 vRoomPoint;\nuniform float afterglow;\n'+program.fragmentShader.replace('#include <opaque_fragment>',lighting+'\n#include <opaque_fragment>')
  }
  mat.customProgramCacheKey=()=> 'studioSun-v1'
  mat.needsUpdate=true
 })
}

// Orthographic depth in this scene is linear. Radius follows the world scale
// rather than screen pixels. Use the nearer derivative on each side of a
// depth break to avoid halos around faces, loose papers and chair backs.
const fragment=/* glsl */`
uniform sampler2D plate;
uniform sampler2D zmap;
uniform vec2 pixel;
uniform float pixelsPerUnit;
uniform float depthRange;
uniform float warmth;
varying vec2 tex;
float depthAt(vec2 uv) {return textureLod(zmap,uv,0.).r;}
float derivative(float l,float r){return abs(l)<abs(r)?l:-r;}
float grain(vec2 p) {
 return fract(52.982*fract(dot(floor(p),vec2(.06711056,.00583715))));
}
float ambient(float center) {
 float dx=derivative(depthAt(tex-vec2(pixel.x,0.))-center,depthAt(tex+vec2(pixel.x,0.))-center);
 float dy=derivative(depthAt(tex-vec2(0.,pixel.y))-center,depthAt(tex+vec2(0.,pixel.y))-center);
 vec3 n=normalize(vec3(-dx*depthRange*pixelsPerUnit,-dy*depthRange*pixelsPerUnit,1.));
 float ao=0.;
 float seed=grain(gl_FragCoord.xy);
 float ang=seed*6.2831853;
 vec2 v=vec2(cos(ang),sin(ang));
 const mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
 for(int j=0;j<16;j++){
    float k=(float(j)+seed)*.0625;
    float radius = .016 + .43*k*k;
    vec2 p=round(v*max(1.1,pixelsPerUnit*radius));
    float h=(center-depthAt(tex+p*pixel))*depthRange;
    vec3 d=vec3(p/pixelsPerUnit,h);
    float len = dot(d,d)+.00001;
    ao+=max(0.,(dot(n,d)-.004)*inversesqrt(len)-.07)*(1.-smoothstep(.024,.31,len));
    v=turn*v;
 }
 return min(.56,ao*.096);
}
void main(){
 vec4 lit = texture2D(plate,tex);
 float depth = depthAt(tex);
 if(depth>.99998 && lit.a<.002){gl_FragColor=vec4(0.);return;}
 float ao = depth<.99998? ambient(depth):0.;
 vec3 c = lit.rgb/max(lit.a,.01);
 c *= vec3(1.,.997,.993)-ao*vec3(.87,1.04,1.08);
 float luma=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(luma),c,1.09);
 c*=vec3(1.034,1.011,1.002);
 c=pow(max(c,vec3(.0)),vec3(1.058,1.048,1.039));
 c+=vec3(.002,.002,.004);
 c*=1.0-.056*dot(tex-.5,tex-.5);
 gl_FragColor=vec4(clamp(c,0.,1.),lit.a);
 #include <colorspace_fragment>
 gl_FragColor.rgb *= gl_FragColor.a;
}`
export function createFinish(renderer,scene,camera) {
 finishMaterials(scene)
 const pass=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const size=new T.Vector2(),r=renderer.capabilities.maxSamples>=4?4:0
 const target=new T.WebGLRenderTarget(2,2,{
    depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),
    type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,
    depthBuffer:true,stencilBuffer:false,samples:r
 })
 const uniforms={plate:{value:target.texture},zmap:{value:target.depthTexture},pixel:{value:new T.Vector2()},
   pixelsPerUnit:{value:90},depthRange:{value:camera.far-camera.near},warmth:day}
 const material=new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 tex; void main(){ tex=uv; gl_Position=vec4(position.xy,0.,1.); }',
   fragmentShader:fragment,depthWrite:false,depthTest:false})
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;pass.add(quad)
 let enabled=!!r
 return {
  draw(warmth){
   day.value=warmth
   if(!enabled){renderer.render(scene,camera);return}
   renderer.getDrawingBufferSize(size)
   if(target.width!==size.x||target.height!==size.y){
     target.setSize(size.x,size.y);uniforms.pixel.value.set(1/size.x,1/size.y)
     renderer.setRenderTarget(target)
     const gl=renderer.getContext()
     if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
       enabled=false;renderer.setRenderTarget(null);renderer.render(scene,camera);return
     }
   }else renderer.setRenderTarget(target)
   uniforms.pixelsPerUnit.value=size.x/(camera.right-camera.left)
   renderer.render(scene,camera)
   renderer.setRenderTarget(null)
   renderer.render(pass,ortho)
  },
  dispose(){quad.geometry.dispose();material.dispose();target.dispose()}
 }
}

