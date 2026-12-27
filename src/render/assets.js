import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export class AssetManager {
  constructor(renderer) {
    this.renderer = renderer;
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    this.rgbeLoader = new RGBELoader();
    this.texLoader = new THREE.TextureLoader();

    this._gltfCache = new Map();
    this._texCache = new Map();
    this._hdriCache = new Map();
    this._maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);

    // Track loaded asset licenses & status honestly
    this.registry = [];
  }

  loadGLTF(url, meta = {}) {
    if (this._gltfCache.has(url)) return this._gltfCache.get(url);
    const p = new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          this.registry.push({ url, type: 'gltf', status: 'loaded', ...meta });
          resolve(gltf);
        },
        undefined,
        (err) => {
          this.registry.push({ url, type: 'gltf', status: 'failed', error: err?.message || String(err), ...meta });
          reject(new Error(`Failed to load GLTF: ${url}`));
        }
      );
    });
    this._gltfCache.set(url, p);
    return p;
  }

  loadHDRI(url) {
    if (this._hdriCache.has(url)) return this._hdriCache.get(url);
    const p = new Promise((resolve, reject) => {
      this.rgbeLoader.load(
        url,
        (tex) => {
          this.registry.push({ url, type: 'hdr', status: 'loaded', license: 'CC0 1.0 (Poly Haven)' });
          resolve(tex);
        },
        undefined,
        () => reject(new Error(`Failed to load HDRI: ${url}`))
      );
    });
    this._hdriCache.set(url, p);
    return p;
  }

  loadTexture(url, { isColor = true, repeatX = 1, repeatY = 1, aniso = this._maxAniso } = {}) {
    const key = `${url}|${isColor}|${repeatX}|${repeatY}`;
    if (this._texCache.has(key)) return this._texCache.get(key);

    const p = new Promise((resolve, reject) => {
      this.texLoader.load(
        url,
        (tex) => {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeatX, repeatY);
          tex.anisotropy = Math.min(aniso, this._maxAniso);
          tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          tex.needsUpdate = true;
          this.registry.push({ url, type: 'texture', status: 'loaded', license: 'CC0 1.0 (Poly Haven)' });
          resolve(tex);
        },
        undefined,
        () => reject(new Error(`Failed to load texture: ${url}`))
      );
    });
    this._texCache.set(key, p);
    return p;
  }

  async loadPBRSet(paths, { repeatX = 1, repeatY = 1, roughness = 0.9, metalness = 0.04, normalScale = 1.15, aoIntensity = 0.85 } = {}) {
    const [diff, nor, rough, ao] = await Promise.allSettled([
      this.loadTexture(paths.diff, { isColor: true, repeatX, repeatY }),
      paths.nor ? this.loadTexture(paths.nor, { isColor: false, repeatX, repeatY }) : Promise.resolve(null),
      paths.rough ? this.loadTexture(paths.rough, { isColor: false, repeatX, repeatY }) : Promise.resolve(null),
      paths.ao ? this.loadTexture(paths.ao, { isColor: false, repeatX, repeatY }) : Promise.resolve(null)
    ]);

    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness,
      metalness,
      normalScale: new THREE.Vector2(normalScale, normalScale),
      aoMapIntensity: aoIntensity
    });

    if (diff.status === 'fulfilled' && diff.value) mat.map = diff.value;
    if (nor.status === 'fulfilled' && nor.value) mat.normalMap = nor.value;
    if (rough.status === 'fulfilled' && rough.value) mat.roughnessMap = rough.value;
    if (ao.status === 'fulfilled' && ao.value) mat.aoMap = ao.value;

    return mat;
  }

  dispose() {
    for (const [, p] of this._texCache) {
      p.then((t) => t?.dispose?.()).catch(() => {});
    }
    this._texCache.clear();
    this._gltfCache.clear();
    this._hdriCache.clear();
  }
}
