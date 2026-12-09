import * as THREE from 'three';

// Shared CC0 1K PBR Texture & Material Library (Poly Haven CC0 assets in /assets/textures/)
const texLoader = new THREE.TextureLoader();
const baseTexCache = new Map();
const variantTexCache = new Map();

function loadBaseTex(file, isColor = false) {
  if (baseTexCache.has(file)) return baseTexCache.get(file);
  const tex = texLoader.load(`/assets/textures/${file}`);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  baseTexCache.set(file, tex);
  return tex;
}

export function getPBRTex(file, rx = 1, ry = rx, isColor = false) {
  const key = `${file}|${rx}|${ry}|${isColor ? 1 : 0}`;
  if (variantTexCache.has(key)) return variantTexCache.get(key);
  const base = loadBaseTex(file, isColor);
  if (rx === 1 && ry === 1) {
    variantTexCache.set(key, base);
    return base;
  }
  const clone = base.clone();
  clone.wrapS = THREE.RepeatWrapping;
  clone.wrapT = THREE.RepeatWrapping;
  clone.repeat.set(rx, ry);
  clone.anisotropy = 8;
  clone.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (base.image) clone.needsUpdate = true;
  // Ensure cloned texture updates once underlying image finishes loading
  if (!base.image) {
    const check = setInterval(() => {
      if (base.image) {
        clone.image = base.image;
        clone.needsUpdate = true;
        clearInterval(check);
      }
    }, 60);
    setTimeout(() => clearInterval(check), 8000);
  }
  variantTexCache.set(key, clone);
  return clone;
}

// Seamless periodic procedural tangent-space water ripple normal map
let sharedWaterNormalA = null;
let sharedWaterNormalB = null;
function buildWaterNormalTexture(seed = 0, repeat = 2.4) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const PI2 = Math.PI * 2;
  const heightAt = (u, v) => {
    let h = 0;
    h += Math.sin((u * 2 + v * 1) * PI2 + seed) * 0.32;
    h += Math.cos((u * 3 - v * 2) * PI2 + seed * 1.7) * 0.22;
    h += Math.sin((u * 5 + v * 4) * PI2 + seed * 2.3) * 0.14;
    h += Math.cos((u * 7 - v * 6) * PI2 + seed * 0.9) * 0.08;
    h += Math.sin((u * 1 - v * 4) * PI2 + seed * 3.1) * 0.18;
    return h;
  };
  const eps = 1 / size;
  const strength = 2.1;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const hx = (heightAt(u + eps, v) - heightAt(u - eps, v)) * strength;
      const hy = (heightAt(u, v + eps) - heightAt(u, v - eps)) * strength;
      let nx = -hx, ny = -hy, nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len; ny /= len; nz /= len;
      const idx = (y * size + x) * 4;
      d[idx]     = Math.round((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function getWaterNormalTex(variant = 0) {
  if (variant === 0) {
    if (!sharedWaterNormalA) sharedWaterNormalA = buildWaterNormalTexture(0.4, 2.4);
    return sharedWaterNormalA;
  }
  if (!sharedWaterNormalB) sharedWaterNormalB = buildWaterNormalTexture(2.8, 1.8);
  return sharedWaterNormalB;
}

// ============================================================
// Curated Physical Material Factories (Architecture + Craft)
// ============================================================

export function makePlasterMat(color, repeat = 2.0, opts = {}) {
  const nScale = opts.normalScale ?? 0.52;
  return new THREE.MeshPhysicalMaterial({
    color,
    normalMap: getPBRTex('plaster_nor.jpg', repeat, repeat, false),
    normalScale: new THREE.Vector2(nScale, nScale),
    roughnessMap: getPBRTex('plaster_rough.jpg', repeat, repeat, false),
    roughness: opts.roughness ?? 0.88,
    metalness: opts.metalness ?? 0.03,
    clearcoat: opts.clearcoat ?? 0.14,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.45,
    envMapIntensity: opts.envMapIntensity ?? 0.95,
    ...opts.extra,
  });
}

export function makeMarbleMat(color, repeat = 1.6, opts = {}) {
  const nScale = opts.normalScale ?? 0.36;
  const useDiff = opts.useDiff !== false;
  return new THREE.MeshPhysicalMaterial({
    color,
    ...(useDiff ? { map: getPBRTex('marble_diff.jpg', repeat, repeat, true) } : {}),
    normalMap: getPBRTex('marble_nor.jpg', repeat, repeat, false),
    normalScale: new THREE.Vector2(nScale, nScale),
    roughnessMap: getPBRTex('marble_rough.jpg', repeat, repeat, false),
    roughness: opts.roughness ?? 0.68,
    metalness: opts.metalness ?? 0.04,
    clearcoat: opts.clearcoat ?? 0.36,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.24,
    envMapIntensity: opts.envMapIntensity ?? 1.15,
    ...opts.extra,
  });
}

export function makeStoneMat(color, repeat = 2.0, opts = {}) {
  const nScale = opts.normalScale ?? 0.95;
  const useDiff = opts.useDiff !== false;
  return new THREE.MeshPhysicalMaterial({
    color,
    ...(useDiff ? { map: getPBRTex('stone_diff.jpg', repeat, repeat, true) } : {}),
    normalMap: getPBRTex('stone_nor.jpg', repeat, repeat, false),
    normalScale: new THREE.Vector2(nScale, nScale),
    roughnessMap: getPBRTex('stone_rough.jpg', repeat, repeat, false),
    roughness: opts.roughness ?? 0.92,
    metalness: opts.metalness ?? 0.06,
    clearcoat: opts.clearcoat ?? 0.06,
    clearcoatRoughness: 0.65,
    envMapIntensity: opts.envMapIntensity ?? 0.85,
    ...opts.extra,
  });
}

export function makeWoodMat(color, repeat = 1.5, opts = {}) {
  const nScale = opts.normalScale ?? 0.58;
  const useDiff = opts.useDiff !== false;
  return new THREE.MeshPhysicalMaterial({
    color,
    ...(useDiff ? { map: getPBRTex('wood_diff.jpg', repeat, repeat, true) } : {}),
    normalMap: getPBRTex('wood_nor.jpg', repeat, repeat, false),
    normalScale: new THREE.Vector2(nScale, nScale),
    roughnessMap: getPBRTex('wood_rough.jpg', repeat, repeat, false),
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.02,
    clearcoat: opts.clearcoat ?? 0.24,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.36,
    envMapIntensity: opts.envMapIntensity ?? 0.95,
    ...opts.extra,
  });
}

export function makeMetalMat(color, opts = {}) {
  const repeat = opts.repeat ?? 1.6;
  const nScale = opts.normalScale ?? 0.34;
  return new THREE.MeshPhysicalMaterial({
    color,
    normalMap: getPBRTex('metal_nor.jpg', repeat, repeat, false),
    normalScale: new THREE.Vector2(nScale, nScale),
    roughnessMap: getPBRTex('metal_rough.jpg', repeat, repeat, false),
    metalness: opts.metalness ?? 0.86,
    roughness: opts.roughness ?? 0.48,
    clearcoat: opts.clearcoat ?? 0.18,
    clearcoatRoughness: 0.22,
    envMapIntensity: opts.envMapIntensity ?? 1.45,
    ...opts.extra,
  });
}

export function makeCeramicMat(color, opts = {}) {
  const repeat = opts.repeat ?? 1.5;
  const nScale = opts.normalScale ?? 0.16;
  return new THREE.MeshPhysicalMaterial({
    color,
    normalMap: getPBRTex('plaster_nor.jpg', repeat, repeat, false),
    normalScale: new THREE.Vector2(nScale, nScale),
    roughness: opts.roughness ?? 0.28,
    metalness: opts.metalness ?? 0.06,
    clearcoat: opts.clearcoat ?? 0.92,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.11,
    envMapIntensity: opts.envMapIntensity ?? 1.35,
    ...opts.extra,
  });
}

export function makeWaterMat(color = 0x4ca8c8, opts = {}) {
  const normalMap = getWaterNormalTex(opts.variant ?? 0);
  return new THREE.MeshPhysicalMaterial({
    color,
    normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.06,
    metalness: 0.10,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
    envMapIntensity: 1.85,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1.0,
    ...opts.extra,
  });
}
