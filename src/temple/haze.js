// Exponentially thinning mist. Integrate along the eye ray so it stays
// continuous when looking from above the canopy toward the shaded pool.
export function heightMist(scene){
  const seen=new Set();
  scene.traverse(object=>{
    const material=object.material;
    if(!material?.isMeshStandardMaterial||seen.has(material))return;
    seen.add(material);
    const compile=material.onBeforeCompile.bind(material);
    const key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+'-river-mist';
    material.onBeforeCompile=(shader,renderer)=>{
      compile(shader,renderer);
      shader.vertexShader='varying vec3 riverWorld;\n'+shader.vertexShader.replace(
        '#include <worldpos_vertex>',`#include <worldpos_vertex>
        vec4 riverPoint=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          riverPoint=instanceMatrix*riverPoint;
        #endif
        riverWorld=(modelMatrix*riverPoint).xyz;`);
      shader.fragmentShader='varying vec3 riverWorld;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          // Irregular patches of light through the high canopy.
          vec2 b=riverWorld.xz-riverWorld.y*vec2(.55,.29);
          float dapple=sin(3.2*b.x+1.6*sin(b.y*2.7))+cos(3.*b.y+sin(7.*b.x))+
            .58*sin(5.4*b.x+5.9*b.y)+.24*sin(19.*b.x-14.*b.y);
          float extent=smoothstep(16.,28.,riverWorld.z)+
            smoothstep(67.,71.,-riverWorld.z)*(1.-smoothstep(80.,85.,-riverWorld.z))+
            .54*smoothstep(99.,110.,-riverWorld.z);
          float warm=smoothstep(.57,1.91,dapple)*extent;
          outgoingLight*=mix(vec3(1.),vec3(.62,.79,.84),extent)+warm*vec3(1.48,1.08,.54);
          outgoingLight+=vec3(.003,.018,.021)*smoothstep(15.,20.,riverWorld.z)*(1.-smoothstep(23.,31.,riverWorld.z));
          #include <opaque_fragment>`)
        .replace('#include <fog_fragment>',`
          float dy=.38*(riverWorld.y-cameraPosition.y);
          float integral=abs(dy)<.001?1.-dy*.5:(1.-exp(-dy))/dy;
          float density=.013*exp(-.38*cameraPosition.y)*integral;
          float dist=length(riverWorld-cameraPosition);
          float opticalDepth=dist*density+dist*dist*.00051;
          vec3 fogTint=mix(fogColor,vec3(.84,.78,.56),.64*smoothstep(3.,16.,riverWorld.y));
          float valley=smoothstep(80.,110.,-riverWorld.z)*(1.-smoothstep(90.,113.,-cameraPosition.z));
          opticalDepth+=valley*dist*.025;
          fogTint=mix(fogTint,vec3(.69,.78,.72),valley*.86);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogTint,1.-exp(-opticalDepth));
        `);
    };
  });
}
