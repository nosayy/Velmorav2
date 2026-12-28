import * as T from 'three';

// Curled streams of incandescent gas. One shared quad, varied phase per bowl.
const shape=new T.PlaneGeometry(1,1);
export function fire(parent,x,y,z,width,height,phase){
  const time={value:0};
  const mat=new T.ShaderMaterial({
    uniforms:{time},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;
    void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec2 v;uniform float time;
    float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(12.99,85.32)))*7853.26);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      float y=v.y,t=time;
      float x=(v.x-.5)*2.+.17*y*sin(5.*t-9.*y)+.09*sin(2.2*t-7.*y);
      float flow=noise(vec2(5.*x,6.*y-t*5.))*.45+noise(vec2(11.*x-t,13.*y-t*8.))*.22;
      float heat=1.04-abs(x)*1.23-y*1.28+flow-.32;
      vec3 color=mix(vec3(1.,.22,.025),vec3(1.,.77,.16),smoothstep(.0,.56,heat));
      color=mix(color,vec3(1.,1.,.77),smoothstep(.52,.92,heat));
      gl_FragColor=vec4(color,smoothstep(.0,.17,heat)*smoothstep(.0,.09,y));
    }`
  });
  const flame=new T.Mesh(shape,mat);flame.position.set(x,y+height*.45,z);
  flame.scale.set(width,height,1);flame.layers.enable(1);flame.renderOrder=4;parent.add(flame);
  return t=>{time.value=t+phase;};
}
