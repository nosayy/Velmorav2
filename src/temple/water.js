import * as T from 'three';
import {bed} from './sanctuary.js';
export function pool(scene,renderer,low,bedMap){
  const target=new T.WebGLRenderTarget(low?320:640,low?192:384);
  const mirror=new T.PerspectiveCamera(),look=new T.Vector3(),matrix=new T.Matrix4();
  const clock={value:0};
  const geo=new T.PlaneGeometry(15,49,low?22:40,low?48:100).rotateX(-Math.PI/2).translate(0,0,24.5);
  const p=geo.attributes.position,depth=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    depth.push(Math.max(0,-bed(x,z)));
  }
  geo.setAttribute('bedDepth',new T.Float32BufferAttribute(depth,1));
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{wake:{value:new T.Vector3()},bedMap:{value:bedMap},mirrorTex:{value:target.texture},mirrorMatrix:{value:matrix},clock},
    vertexShader:`
    uniform mat4 mirrorMatrix;uniform float clock;attribute float bedDepth;
    varying float depth;varying vec3 wp;varying vec4 proj;
    void main(){
      vec3 p=position;
      depth=bedDepth;
      p.y+=.018*sin(p.z*4.2+clock*1.7+p.x)+.013*sin(p.x*3.1-p.z*2.6+clock*2.);
      wp=p;proj=mirrorMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    uniform vec3 wake;uniform sampler2D mirrorTex,bedMap;uniform float clock;
    varying float depth;varying vec3 wp;varying vec4 proj;
    float waves(vec2 p){
      return sin(p.x*2.7+sin(p.y*6.4+clock)+p.y*7.+clock)*.42+
        sin(p.x*6.9-p.y*12.3+clock*1.63)*.18+sin(p.y*21.+sin(p.x*7.9+clock)*2.-clock*1.8)*.16;
    }
    void main(){
      vec2 p=wp.xz;
      float h=waves(p);
      vec2 n=vec2(waves(p+vec2(.04,0.))-h,waves(p+vec2(0.,.04))-h);
      vec2 uv=proj.xy/proj.w*.5+.5+n*vec2(.05,.13);
      vec3 reflected=texture2D(mirrorTex,clamp(uv,.002,.998)).rgb;
      float fres=pow(1.-abs(normalize(cameraPosition-wp).y),3.);
      vec3 c=mix(vec3(.037,.37,.31),vec3(.005,.066,.073),smoothstep(.0,1.24,depth));
      vec3 ray=refract(normalize(wp-cameraPosition),normalize(vec3(-n.x*.34,1.,-n.y*.34)),.752);
      vec2 bottom=p+ray.xz*(depth/max(.25,-ray.y));
      float ripple=waves(bottom*.66)+waves(bottom.yx*.9);
      float caustic=pow(1.-min(1.,abs(ripple)),9.);
      vec3 floorLight=texture2D(bedMap,bottom*.3).rgb*(.45+caustic*1.9);
      c+=floorLight*vec3(.21,.56,.45)*exp(-depth*.73);
      float distanceFade=smoothstep(8.,23.,length(cameraPosition-wp));
      c=mix(c,reflected,(.25+.56*fres)*(1.-.91*distanceFade));
      c=mix(c,vec3(.032,.16,.154),.43*distanceFade);
      float edge=min(depth, length(max(vec2(abs(p.x)-2.87,p.y-6.92),0.)));
      float foam=(1.-smoothstep(.015,.23,edge+.09*h))*smoothstep(-.4,.36,h);
      if(p.y<0.)foam=(1.-smoothstep(.01,.36,depth+.13*h))*smoothstep(-.4,.36,h);
      vec2 spray=p-vec2(-3.28,32.2);
      float impact=length(vec2(spray.x+.34*spray.y,spray.y*.36));
      float wash=1.-smoothstep(.22,1.43,impact+.39*h);
      // Turbulent whitewater breaks into streaks aligned with the impact line.
      float churn=waves(spray*2.2+vec2(-clock*.41,0.));
      float lace=smoothstep(.26,.65,abs(churn)+.24*h);
      float rings=.5+.5*cos(18.*impact-clock*6.3+3.*h+churn);
      c+=vec3(.61,.8,.74)*(wash*(.88+.38*h+.67*lace)+
        (.37*rings+.4*lace)*exp(-impact*1.1));
      float shade=smoothstep(16.,20.,p.y)*(1.-smoothstep(24.,29.,p.y));
      float rippleLight=.5+.5*cos(p.x*3.+p.y*2.6+sin(p.y*6.));
      c*=mix(1.,.36+.2*rippleLight,shade);
      float glint=pow(max(0.,1.-abs(n.y-.20)*7.),6.);
      c+=vec3(.45,.63,.54)*foam+vec3(.14,.18,.16)*glint*(1.-shade);
      if(p.y<0.){
        float reach=smoothstep(6.,10.,-cameraPosition.z);
        vec3 wet=vec3(.004,.045,.054)+floorLight*vec3(.07,.18,.16);
        c=mix(wet,c*vec3(.17,.28,.39)+reflected*(.32+.34*fres),reach);
        vec2 bowl=vec2(3.18,-18.6);
        float rim=min(length(vec2(abs(p.x),p.y)-bowl),length(vec2(abs(p.x),p.y)-vec2(4.08,-26.4)));
        c+=vec3(.21,.42,.39)*smoothstep(.4,.96,rim)*(1.-smoothstep(.87,1.18,rim+h*.145));
        c+=vec3(.009,.17,.22)*caustic*exp(-abs(p.x)*.47);
      }
      if(wake.z>0.){
        float r=distance(p,wake.xy);
        float front=sin(21.*r-clock*9.+h*.9);
        c+=vec3(.11,.29,.26)*wake.z*max(0.,front)*smoothstep(.1,.32,r)*(1.-smoothstep(.34,1.56,r));
      }
      gl_FragColor=vec4(c,.62+min(depth*.21,.22)+.12*fres);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const water=new T.Mesh(geo,mat);scene.add(water);
  const below=new T.PlaneGeometry(23,39,low?20:36,low?42:78).rotateX(-Math.PI/2).translate(0,0,-19.5);
  const coords=below.attributes.position,under=[];
  for(let i=0;i<coords.count;i++)under.push(Math.max(0,-bed(coords.getX(i),coords.getZ(i))));
  below.setAttribute('bedDepth',new T.Float32BufferAttribute(under,1));
  const flooded=new T.Mesh(below,mat);scene.add(flooded);
  const clip=new T.Plane(new T.Vector3(0,1,0),.03);
  const saved=new T.Matrix4();let initialized=false;
  let refresh=-1,passes=0;
  function update(camera,t,inside,upriver,wake){
    if(wake)mat.uniforms.wake.value.copy(wake);
    flooded.visible=inside;water.visible=upriver||camera.position.z>0;
    clock.value=t;
    camera.updateMatrixWorld();
    if(initialized&&saved.equals(camera.matrixWorld)&&t<refresh)return;
    // Keep flames and the waterfall alive in stationary reflections, at 5 or 10 Hz.
    refresh=t+(low?.2:.1);passes++;
    mirror.copy(camera);mirror.layers.set(1);mirror.position.y=-camera.position.y;
    camera.getWorldDirection(look);look.y*=-1;
    mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
    matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    const previous=renderer.clippingPlanes;
    water.visible=flooded.visible=false;
    try{
      renderer.clippingPlanes=[clip];
      renderer.setRenderTarget(target);renderer.render(scene,mirror);
      saved.copy(camera.matrixWorld);initialized=true;
    }finally{
      renderer.setRenderTarget(null);renderer.clippingPlanes=previous;water.visible=upriver||camera.position.z>0;flooded.visible=inside;
    }
  }
  return {update,get resolution(){return target.width;},
    setResolution(width){target.setSize(width,Math.round(width*.6));initialized=false;},
    get passes(){return passes;},resize(){initialized=false;},dispose(){target.dispose();}};
}
