import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export class AssetManager {
  constructor(renderer, initialAniso = null) {
    this.renderer = renderer;
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    this.rgbeLoader = new RGBELoader();
    this.texLoader = new THREE.TextureLoader();

    this._gltfCache = new Map();
    this._texCache = new Map();
    this._resolvedTex = new Set();
    this._imageCache = new Map();
    this._hdriCache = new Map();
    this._disposed = false;
    this._maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
    this._targetAniso = this._clampAniso(initialAniso ?? this._maxAniso);

    // Track loaded asset licenses & status honestly
    this.registry = [];
  }

  _clampAniso(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 1;
    return Math.max(1, Math.min(this._maxAniso, Math.round(n)));
  }

  setAnisotropy(targetAniso) {
    const next = this._clampAniso(targetAniso);
    if (next === this._targetAniso) return next;
    this._targetAniso = next;
    for (const tex of this._resolvedTex) {
      if (tex.anisotropy !== next) {
        tex.anisotropy = next;
        tex.needsUpdate = true;
      }
    }
    return next;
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

  loadHDRI(url, meta = {}) {
    if (this._hdriCache.has(url)) return this._hdriCache.get(url);
    const p = new Promise((resolve, reject) => {
      this.rgbeLoader.load(
        url,
        (tex) => {
          if (this._disposed) {
            tex?.dispose?.();
            reject(new Error(`AssetManager disposed before HDRI loaded: ${url}`));
            return;
          }
          this.registry.push({
            url,
            type: 'hdr',
            status: 'loaded',
            license: meta.license || 'Poly Haven (CC0 1.0 — verify upstream)',
            ...meta
          });
          resolve(tex);
        },
        undefined,
        (err) => {
          this.registry.push({ url, type: 'hdr', status: 'failed', error: err?.message || String(err), ...meta });
          reject(new Error(`Failed to load HDRI: ${url}`));
        }
      );
    });
    this._hdriCache.set(url, p);
    return p;
  }

  loadTexture(url, { isColor = true, repeatX = 1, repeatY = 1, aniso = null, license = 'Poly Haven (CC0 1.0 — verify upstream)' } = {}) {
    const key = `${url}|${isColor}|${repeatX}|${repeatY}`;
    if (this._texCache.has(key)) return this._texCache.get(key);

    const sourceKey = `${url}|${isColor}`;
    if (!this._imageCache.has(sourceKey)) {
      const source = this.texLoader.loadAsync(url).then((tex) => {
        if (this._disposed) {
          tex?.dispose?.();
          throw new Error(`AssetManager disposed before texture loaded: ${url}`);
        }
        tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        this.registry.push({ url, type: 'texture', status: 'loaded', license });
        return tex;
      }).catch((err) => {
        this._imageCache.delete(sourceKey);
        if (!this._disposed) {
          this.registry.push({ url, type: 'texture', status: 'failed', error: String(err) });
        }
        throw err;
      });
      this._imageCache.set(sourceKey, source);
    }
    const p = this._imageCache.get(sourceKey).then((source) => {
      if (this._disposed) {
        throw new Error(`AssetManager disposed before cloning texture: ${url}`);
      }
      const tex = source.clone();
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      tex.anisotropy = aniso == null ? this._targetAniso : Math.min(this._clampAniso(aniso), this._targetAniso);
      tex.needsUpdate = true;
      this._resolvedTex.add(tex);
      return tex;
    }).catch((err) => {
      this._texCache.delete(key);
      throw err;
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

  getStats() {
    return {
      gltf: this._gltfCache.size,
      hdri: this._hdriCache.size,
      sources: this._imageCache.size,
      textures: this._texCache.size,
      anisoCap: this._targetAniso,
      maxAniso: this._maxAniso,
      failed: this.registry.filter((a) => a.status === 'failed').length
    };
  }

  dispose() {
    this._disposed = true;
    for (const tex of this._resolvedTex) tex?.dispose?.();
    this._resolvedTex.clear();
    for (const [, p] of this._texCache) {
      p.then((t) => t?.dispose?.()).catch(() => {});
    }
    this._texCache.clear();
    for (const p of this._imageCache.values()) p.then((t) => t?.dispose?.()).catch(() => {});
    this._imageCache.clear();
    for (const p of this._hdriCache.values()) p.then((t) => t?.dispose?.()).catch(() => {});
    this._hdriCache.clear();
    this._gltfCache.clear();
  }
}
