import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './surfaces.js';

// Tiled flow texture. Independent channels hold broad currents, fine strands
// and entrained air. Bake once so fragment cost stays fixed on mobile.
function flowTexture(){
  const rand=rng(3119),size=256;
  const pixels=new Uint8Array(size*size*4).fill(255);
  function layer(channel,nx,ny){
    const values=Float32Array.from({length:nx*ny},rand);
    const at=(x,y)=>values[(y%ny)*nx+x%nx];
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const u=i*nx/size,v=j*ny/size,x=Math.floor(u),y=Math.floor(v);
      const a=T.MathUtils.smoothstep(u-x,0,1),b=T.MathUtils.smoothstep(v-y,0,1);
      const top=T.MathUtils.lerp(at(x,y),at(x+1,y),a);
      const bottom=T.MathUtils.lerp(at(x,y+1),at(x+1,y+1),a);
      pixels[(j*size+i)*4+channel]=255*T.MathUtils.lerp(top,bottom,b);
    }
  }
  layer(0,13,7);layer(1,81,18);layer(2,106,108);
  const texture=new T.DataTexture(pixels,size,size);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// Several curtains leave a common ledge. The vertical fall is quadratic in
// travel time while the horizontal travel is nearly uniform.
export function spring(parent,cave,low){
  const rand=rng(121),clock={value:0};
  const sheet=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{clock,flowMap:{value:flowTexture()}},
    vertexShader:`
    varying vec2 v;varying float phase;uniform float clock;
    void main(){
      v=uv;phase=position.z*.48;
      vec3 p=position;
      float drop=v.y-clock*.76;
      p.x+=v.y*(.11*sin(8.*p.z+drop*12.)+.064*cos(19.*p.z+drop*26.));
      p.z+=.072*sin(12.*p.z+drop*14.)*v.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    varying vec2 v;varying float phase;uniform float clock;
    uniform sampler2D flowMap;
    void main(){
      float flow=v.y-clock*.76;
      vec2 uv=vec2(phase,flow);
      vec3 eddy=texture2D(flowMap,uv*vec2(.55,1.2)).rgb;
      float w=v.x+.09*(eddy.r-.5)+.024*sin(17.*flow+phase*9.);
      vec3 water=texture2D(flowMap,vec2(w*.59+phase,flow*1.6)).rgb;
      vec3 flakes=texture2D(flowMap,uv*vec2(1.7,2.4)+vec2(.04*water.r,clock*.18)).rgb;
      float spray=smoothstep(.55,1.,v.y);
      float body=.46*eddy.r+.28*water.r+.26*water.g;
      float bubbles=smoothstep(.29,.83,body+.22*spray+.19*(flakes.b-.5));
      float rim=smoothstep(.015,.22,min(w,1.-w)+.17*(flakes.g-.5));
      float broken=smoothstep(.16,.51,body+.16*water.b-.1*spray);
      vec3 c=mix(vec3(.026,.15,.155),vec3(.69,.94,.93),bubbles);
      c+=vec3(.34,.32,.28)*smoothstep(.59,.86,water.g*.5+flakes.b*.5);
      c*=.81+.38*eddy.r+.37*spray+.36*(1.-smoothstep(.0,.32,v.y));
      gl_FragColor=vec4(c,rim*broken*(.47+.4*bubbles));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const jets=[[-1.58,.81,-.15],[-.65,1.66,0],[.31,.88,.11],[1.24,1.17,-.28],[1.9,.45,.07]];
  const curtains=[];
  for(const [offset,width,drift] of jets){
    const g=new T.PlaneGeometry(1,1,low?8:13,low?15:24);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      const dz=offset+width*(u-.5)*(1+.22*v);
      p.setXYZ(i,-5.56-.34*dz+(2.16+drift+.13*Math.cos(u*11+offset))*v+.08*Math.sin(u*19+offset),8.6-8.86*v*v,32.2+dz);
    }
    curtains.push(g);
  }
  const water=new T.Mesh(mergeGeometries(curtains),sheet);
  curtains.forEach(g=>g.dispose());
  water.renderOrder=2;parent.add(water);

  // The drop field and mist use one draw each. Phases do not share a reset.
  function spray(count,group,mode){
    const positions=[],params=[];
    for(let i=0;i<count;i++){
      const x=rand()*2-1;
      if(mode===2)positions.push(2.34*x,3.98-x*x*1.35,18.3+rand()*6.7);
      else positions.push(-3.54-.71*x+rand()*.57,.09,32.2+2.06*x);
      params.push(rand(),rand(),rand());
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('seed',new T.Float32BufferAttribute(params,3));
    const mat=new T.ShaderMaterial({
      uniforms:{clock,flowMap:{value:flowTexture()}},defines:{MODE:mode},
      transparent:true,depthWrite:false,blending:T.NormalBlending,
      vertexShader:`
      attribute vec3 seed;uniform float clock;varying float opacity;
      void main(){
        float t=fract(seed.x+clock*(.68+seed.z*.47));
        vec3 p=position;
        float size;
        #if MODE==2
          p.y-=4.2*t*t;size=.045;opacity=.58*t;
        #elif MODE==1
          p+=vec3(seed.y*1.64,.35+seed.z*1.34,seed.x-.5)*t;
          size=1.42+t;opacity=.118*sin(t*3.14159);
        #else
          p+=vec3(t*seed.z*1.52,4.*t*(1.-t)*(.19+seed.y*.92),t*(seed.y-.5));
          size=.073;opacity=.62*(1.-t);
        #endif
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(620.*size/max(.1,-mv.z),1.,185.);
      }`,
      fragmentShader:`
      varying float opacity;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        #if MODE==2
          p.x*=4.;
        #endif
        float a=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(.74,.97,1.,a*a*opacity);
      }`
    });
    const cloud=new T.Points(g,mat);cloud.renderOrder=3;cloud.frustumCulled=false;group.add(cloud);
  }
  spray(low?110:310,parent,0);spray(low?29:64,parent,1);spray(low?24:48,cave,2);
  return Object.assign(t=>{clock.value=t;},{
    dispose(){sheet.uniforms.flowMap.value.dispose();}
  });
}
