// Exponentially thinning mist. Integrate along the eye ray so it stays
// continuous when looking from above the canopy toward the shaded pool.
export function heightMist(scene,gateLeaves){
  const wind={value:0},fade={value:1};
  const canopy=new Set(gateLeaves.children.map(o=>o.material));
  const seen=new Set();
  scene.traverse(object=>{
    const material=object.material;
    if(!material?.isMeshStandardMaterial||seen.has(material))return;
    seen.add(material);
    const gate=canopy.has(material);
    const compile=material.onBeforeCompile.bind(material);
    const key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-river-mist-'+gate;
    material.onBeforeCompile=(shader,renderer)=>{
      compile(shader,renderer);
      shader.vertexShader='varying vec3 riverWorld;\n'+shader.vertexShader.replace(
        '#include <worldpos_vertex>',`#include <worldpos_vertex>
        vec4 riverPoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          riverPoint=instanceMatrix*riverPoint;
        #endif
        riverWorld=(modelMatrix*riverPoint).xyz;`);
      shader.uniforms.windShadow=wind;
      shader.uniforms.coverage=fade;
      shader.fragmentShader='uniform float windShadow;uniform float coverage;varying vec3 riverWorld;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          ${gate?'if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))>coverage)discard;':''}
          // Irregular patches of light through the high canopy.
          vec2 b=riverWorld.xz-riverWorld.y*vec2(.55,.29);
          b+=.076*vec2(sin(windShadow*.94+b.y),cos(windShadow*1.17+b.x));
          float dapple=sin(3.2*b.x+1.6*sin(b.y*2.7))+cos(3.*b.y+sin(7.*b.x))+
            .58*sin(5.4*b.x+5.9*b.y)+.24*sin(19.*b.x-14.*b.y);
          float extent=smoothstep(16.,28.,riverWorld.z);
          float warm=smoothstep(.57,1.91,dapple)*extent;
          outgoingLight*=mix(vec3(1.),vec3(.62,.79,.84),extent)+warm*vec3(1.48,1.08,.54);
          outgoingLight+=vec3(.003,.018,.021)*smoothstep(15.,20.,riverWorld.z)*(1.-smoothstep(23.,31.,riverWorld.z));
          if(riverWorld.z< -8.&&riverWorld.y<2.1){
            float w=sin(b.x*5.+sin(b.y*4.+windShadow))+sin(b.y*7.+2.*sin(b.x*3.-windShadow));
            outgoingLight+=vec3(.007,.15,.16)*pow(max(0.,1.-abs(w)),6.)*(1.-smoothstep(0.,2.1,riverWorld.y));
          }
          #include <opaque_fragment>`)
        .replace('#include <fog_fragment>',`
          float dy=.38*(riverWorld.y-cameraPosition.y);
          float integral=abs(dy)<.001?1.-dy*.5:(1.-exp(-dy))/dy;
          float density=.013*exp(-.38*cameraPosition.y)*integral;
          float dist=length(riverWorld-cameraPosition);
          float opticalDepth=dist*density+dist*dist*.00051;
          vec3 fogTint=mix(fogColor,vec3(.84,.78,.56),.64*smoothstep(3.,16.,riverWorld.y));
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogTint,1.-exp(-opticalDepth));
        `);
    };
  });
  return (t,z)=>{
    wind.value=t;
    fade.value=Math.min(1,Math.max(0,(26-z)*.62),Math.max(0,(z+1)*.5));
  };
}
