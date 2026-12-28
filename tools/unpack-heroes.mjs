import {MeshoptDecoder as D} from 'three/addons/libs/meshopt_decoder.module.js'
import fs from 'fs'
await D.ready;
for(let hero of ['mara','adam']){
const base='public/assets/models/characters/',g=fs.readFileSync(base+fs.readdirSync(base).find(n=>n.startsWith(hero+'_')&&n.endsWith('.glb')));
let n=g.readUInt32LE(12),j=JSON.parse(g.slice(20,20+n)),b=g.slice(28+n)

let blocks=[],offset=0
for(let v of j.bufferViews){
 let e=v.extensions?.EXT_meshopt_compression,d=Buffer.alloc(v.byteLength+3&~3);
 if(e)D.decodeGltfBuffer(d,e.count,e.byteStride,b.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);
 else b.copy(d,0,v.byteOffset||0,(v.byteOffset||0)+v.byteLength)
 delete v.extensions; v.buffer=0;v.byteOffset=offset;blocks.push(d);offset+=d.length
}
j.buffers=[{byteLength:offset}];for(let k of ['extensionsUsed','extensionsRequired'])j[k]=j[k].filter(x=>x!=='EXT_meshopt_compression')
let s=JSON.stringify(j);s=s.padEnd(s.length+3&~3,' ')
let ints=(...a)=>Buffer.from(new Uint32Array(a).buffer)
fs.writeFileSync('/tmp/'+hero+'.glb',Buffer.concat([ints(0x46546c67,2,28+s.length+offset,s.length,0x4e4f534a),Buffer.from(s),ints(offset,0x004e4942),...blocks]))
}
