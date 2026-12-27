import * as THREE from 'three';

export function firAssets(){
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 4.8, 7);
  trunkGeo.translate(0, 2.4, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.95 });
  // Interim procedural fir silhouette: irregular layered branch whorls,
  // still a development asset until licensed tree meshes are integrated.
  const firProfile = [
    [0.12, 2.0], [1.95, 2.35], [1.48, 2.8], [0.55, 3.65],
    [1.75, 3.5], [1.22, 4.1], [0.42, 4.95],
    [1.35, 4.8], [0.92, 5.45], [0.28, 6.25],
    [0.98, 6.1], [0.58, 6.85], [0.04, 8.6]
  ];
  const foliageGeo = new THREE.LatheGeometry(firProfile.map(([r, y]) => new THREE.Vector2(r, y)), 15);
  const fp = foliageGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const x = fp.getX(i), y = fp.getY(i), z = fp.getZ(i);
    const a = Math.atan2(z, x);
    const variation = 1 + 0.17 * Math.cos(a * 5 + y * 1.8) + 0.08 * Math.sin(a * 9 - y);
    fp.setXYZ(i, x * variation, y, z * variation);
  }
  fp.needsUpdate = true;
  foliageGeo.computeVertexNormals();
  const foliageColors=new Float32Array(fp.count*3);
  const needleTint=new THREE.Color();
  for(let i=0;i<fp.count;i++){
    const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i);
    const radius=Math.hypot(x,z);
    const light=THREE.MathUtils.clamp(0.72+0.15*(y/8.6)+0.13*Math.min(1,radius)+0.05*Math.sin(y*7+Math.atan2(z,x)*5),0.65,1);
    needleTint.setRGB(light,light,light*0.97);
    foliageColors.set([needleTint.r,needleTint.g,needleTint.b],i*3);
  }
  foliageGeo.setAttribute('color',new THREE.BufferAttribute(foliageColors,3));
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f4331, vertexColors:true, roughness: 0.92, metalness: 0.02 });

  return {trunkGeo,trunkMat,foliageGeo,foliageMat};
}
