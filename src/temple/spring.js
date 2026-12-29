import * as T from 'three';
import {rng} from './surfaces.js';

// Several curtains leave a common ledge. The vertical fall is quadratic in
// travel time while the horizontal travel is nearly uniform.
export function spring(parent,cave,low){
  const rand=rng(121),clock={value:0};
  const sheet=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{clock},
    vertexShader:`
    varying vec2 v;uniform float clock;
    void main(){
      v=uv;
      vec3 p=position;
      p.x+=.048*sin(22.*p.z+clock*3.-v.y*8.)*v.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    varying vec2 v;uniform float clock;
    float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(13.13,71.69)))*12531.87);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      float flow=v.y-clock*.71;
      float w=v.x+.009*sin(18.*flow+v.x*12.)+.013*sin(9.*flow-v.x*5.);
      float stripe=noise(vec2(w*26.,flow*4.));
      float air=noise(vec2(w*72.,flow*21.));
      float foam=smoothstep(.22,.96,.29*v.y+.51*stripe+.44*air);
      float rim=smoothstep(.0,.13,min(v.x,1.-v.x)+.124*(stripe-.5));
      vec3 mist=mix(vec3(.066,.24,.25),vec3(.89,1.,.98),foam);
      float light=.6+.22*sin(v.y*7.+.4)+.43*smoothstep(.73,1.,v.y);
      gl_FragColor=vec4(mist*light,rim*(.09+.65*foam));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  const jets=[[-1.58,.81,-.15],[-.65,1.66,0],[.31,.88,.11],[1.24,1.17,-.28],[1.9,.45,.07]];
  for(const [offset,width,drift] of jets){
    const g=new T.PlaneGeometry(1,1,low?5:9,low?10:17);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i);
      const dz=offset+width*(u-.5)*(1+.22*v);
      p.setXYZ(i,-5.56-.34*dz+(2.16+drift+.13*Math.cos(u*11+offset))*v+.08*Math.sin(u*19+offset),8.6-8.86*v*v,32.2+dz);
    }
    const water=new T.Mesh(g,sheet);water.renderOrder=2;parent.add(water);
  }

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
      uniforms:{clock},defines:{MODE:mode},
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
          size=1.32+t;opacity=.058*sin(t*3.14159);
        #else
          p+=vec3(t*seed.z*1.52,4.*t*(1.-t)*(.19+seed.y*.92),t*(seed.y-.5));
          size=.046;opacity=.52*(1.-t);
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
  return t=>{clock.value=t;};
}
