import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  makePlasterMat,
  makeMarbleMat,
  makeStoneMat,
  makeWoodMat,
  makeMetalMat,
  makeCeramicMat,
  makeWaterMat,
} from './pbr.mjs';

export const WORLD_STYLES = [
  { id: 'all',      name: '全部风格' },
  { id: 'kyoto',    name: '🇯🇵 京都和风' },
  { id: 'nordic',   name: '🇸🇪 北欧极简' },
  { id: 'jiangnan', name: '🇨🇳 新中式江南' },
  { id: 'future',   name: '🚀 未来工坊' },
];

// 4x4 micro-grid on each 3.6 x 3.6 island tile
export const SLOT_COORDS = [-1.06, -0.36, 0.36, 1.06];

// Phase 1 World Furniture Catalog: 4 World Styles x 8+ Pieces = 33 Collectible 3D Items!
export const FURNITURE_CATALOG = [
  // ============ 1. 京都和风 (Kyoto Zen — 9 items) ============
  { id: 'kyoto_sakura',    name: '京都樱花树',   icon: '🌸', style: 'kyoto', styleName: '京都和风', cat: 'botanical', cost: 0,  defaultSlot: [0, 0], desc: '飘落吉卜力粉樱花瓣的切面樱树' },
  { id: 'kyoto_lantern',   name: '暖光石灯笼',   icon: '🏮', style: 'kyoto', styleName: '京都和风', cat: 'lighting',  cost: 0,  defaultSlot: [3, 0], desc: '任务临近 30 分钟时自动转红报警' },
  { id: 'kyoto_pool',      name: '镜面天池',     icon: '💧', style: 'kyoto', styleName: '京都和风', cat: 'botanical', cost: 0,  defaultSlot: [3, 0], desc: '倒映天空云影的浅蓝水池与动态涟漪' },
  { id: 'kyoto_crane',     name: '展翅折纸鹤',   icon: '🕊️', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 0,  defaultSlot: [3, 1], desc: '凌空轻拍羽翼的白色千纸鹤' },
  { id: 'kyoto_postbox',   name: '复古红邮筒',   icon: '📮', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 0,  defaultSlot: [0, 0], desc: '插着白信封与金色小旗的海岸邮筒' },
  { id: 'kyoto_bamboo',    name: '鹿威竹筒添水', icon: '🎋', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 25, defaultSlot: [3, 0], desc: '日式庭院竹制添水装置' },
  { id: 'kyoto_teatable',  name: '茶室矮桌坐垫', icon: '🍵', style: 'kyoto', styleName: '京都和风', cat: 'furniture', cost: 35, defaultSlot: [1, 1], desc: '原木榻榻米茶几配抹茶碗与坐垫' },
  { id: 'kyoto_torii',     name: '朱红小鸟居',   icon: '⛩️', style: 'kyoto', styleName: '京都和风', cat: 'landmark',  cost: 0,  achId: 'ach_inbox_zero', achName: '收件箱清零大师', defaultSlot: [1, 0], desc: '京都山道标志性朱红鸟居门楼' },
  { id: 'kyoto_windchime', name: '玻璃风铃架',   icon: '🎐', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 0,  achId: 'ach_news_hunter', achName: '前沿信息捕手', defaultSlot: [2, 0], desc: '随云端轻风摇曳的透明玻璃风铃' },

  // ============ 2. 北欧极简 (Nordic Hygge — 9 items) ============
  { id: 'nordic_tree',     name: '春草切面树',   icon: '🌳', style: 'nordic', styleName: '北欧极简', cat: 'botanical', cost: 0,  defaultSlot: [0, 0], desc: 'Tinyfarer 风格阳光暖绿低多面体双树' },
  { id: 'nordic_bench',    name: '原木长椅',     icon: '🪑', style: 'nordic', styleName: '北欧极简', cat: 'furniture', cost: 0,  defaultSlot: [2, 0], desc: '温润浅橡木公园长椅' },
  { id: 'nordic_desk',     name: '橡木极简书桌', icon: '🖥️', style: 'nordic', styleName: '北欧极简', cat: 'furniture', cost: 30, defaultSlot: [1, 0], desc: '北欧工作室风浅木书桌配笔记本电脑' },
  { id: 'nordic_lamp',     name: 'PH 暖光落地灯',icon: '💡', style: 'nordic', styleName: '北欧极简', cat: 'lighting',  cost: 30, defaultSlot: [2, 1], desc: '经典三层柔光灯罩北欧落地灯' },
  { id: 'nordic_cottage',  name: '红顶北欧小屋', icon: '🏡', style: 'nordic', styleName: '北欧极简', cat: 'landmark',  cost: 55, defaultSlot: [0, 0], desc: '奶油白墙配红瓦斜顶与暖光小窗' },
  { id: 'nordic_parasol',  name: '条纹遮阳茶桌', icon: '⛱️', style: 'nordic', styleName: '北欧极简', cat: 'furniture', cost: 40, defaultSlot: [3, 2], desc: '珊瑚橙遮阳伞与户外咖啡小圆桌' },
  { id: 'nordic_coffee',   name: '手冲咖啡吧台', icon: '☕', style: 'nordic', styleName: '北欧极简', cat: 'curio',     cost: 0,  achId: 'ach_inbox_zero', achName: '收件箱清零大师', defaultSlot: [2, 0], desc: '北欧原木手冲架与玻璃分享壶' },
  { id: 'nordic_fireplace',name: '白色暖光壁炉', icon: '🔥', style: 'nordic', styleName: '北欧极简', cat: 'lighting',  cost: 0,  achId: 'ach_daily_clear', achName: '今日事今日毕', defaultSlot: [1, 0], desc: '极简奶油白壁炉配跳动暖金火苗' },
  { id: 'nordic_windmill', name: '旋转木风车',   icon: '🌬️', style: 'nordic', styleName: '北欧极简', cat: 'landmark',  cost: 0,  achId: 'ach_architect', achName: '云端架构师', defaultSlot: [0, 2], desc: '迎风徐徐旋转的北欧风车塔' },

  // ============ 3. 新中式江南 (Jiangnan Courtyard — 7 items) ============
  { id: 'jiangnan_bamboo',   name: '翠竹雅丛',     icon: '🎋', style: 'jiangnan', styleName: '新中式江南', cat: 'botanical', cost: 20, defaultSlot: [0, 1], desc: '修长挺拔的江南青竹林小景' },
  { id: 'jiangnan_lotus',    name: '青花瓷缸荷花', icon: '🌺', style: 'jiangnan', styleName: '新中式江南', cat: 'botanical', cost: 30, defaultSlot: [3, 1], desc: '釉里青花大缸配粉荷与翠叶' },
  { id: 'jiangnan_rock',     name: '太湖石假山',   icon: '⛰️', style: 'jiangnan', styleName: '新中式江南', cat: 'botanical', cost: 35, defaultSlot: [0, 0], desc: '瘦皱漏透的微缩江南园林叠石' },
  { id: 'jiangnan_screen',   name: '中式博古屏风', icon: '🖼️', style: 'jiangnan', styleName: '新中式江南', cat: 'furniture', cost: 40, defaultSlot: [2, 0], desc: '胡桃木格栅配宣纸山水屏风' },
  { id: 'jiangnan_bridge',   name: '木拱小桥',     icon: '🌉', style: 'jiangnan', styleName: '新中式江南', cat: 'landmark',  cost: 45, defaultSlot: [2, 2], desc: '弧度优雅的江南园林曲木小桥' },
  { id: 'jiangnan_moongate', name: '粉墙月洞门',   icon: '⭕', style: 'jiangnan', styleName: '新中式江南', cat: 'landmark',  cost: 0,  achId: 'ach_daily_clear', achName: '今日事今日毕', defaultSlot: [1, 0], desc: '经典白墙黛瓦江南圆形月洞门' },
  { id: 'jiangnan_pavilion', name: '黛瓦六角微亭', icon: '🏯', style: 'jiangnan', styleName: '新中式江南', cat: 'landmark',  cost: 0,  achId: 'ach_ontime_hero', achName: '零超时守约者', defaultSlot: [0, 0], desc: '飞檐翘角的微缩中式赏云小亭' },

  // ============ 4. 未来工坊 (Solarpunk Future — 8 items) ============
  { id: 'future_observatory',name: '黄铜星象仪',   icon: '🔭', style: 'future', styleName: '未来工坊', cat: 'curio',     cost: 0,  defaultSlot: [3, 0], desc: '双环自转的精密黄铜天体观测仪' },
  { id: 'future_prism',      name: '光棱镜雕塑',   icon: '💎', style: 'future', styleName: '未来工坊', cat: 'curio',     cost: 25, defaultSlot: [2, 1], desc: '悬浮缓慢自转的晶莹几何光棱柱' },
  { id: 'future_desk',       name: '悬浮磁力书桌', icon: '🛸', style: 'future', styleName: '未来工坊', cat: 'furniture', cost: 35, defaultSlot: [1, 0], desc: 'Sael 风格纯白流线悬浮办公桌' },
  { id: 'future_solar',      name: '太阳风翼塔',   icon: '⚡', style: 'future', styleName: '未来工坊', cat: 'landmark',  cost: 40, defaultSlot: [0, 2], desc: '洁白流线太阳朋克风能采集翼' },
  { id: 'future_server',     name: '微缩算力机柜', icon: '🗄️', style: 'future', styleName: '未来工坊', cat: 'furniture', cost: 45, defaultSlot: [3, 0], desc: '带柔和青绿指示灯的个人 AI 节点柜' },
  { id: 'future_holo',       name: '全息数据投影', icon: '🌐', style: 'future', styleName: '未来工坊', cat: 'lighting',  cost: 0,  achId: 'ach_ontime_hero', achName: '零超时守约者', defaultSlot: [2, 1], desc: '底座投射柔和旋转星轨数据环' },
  { id: 'future_weather_orb',name: '轨道气象球',   icon: '🪐', style: 'future', styleName: '未来工坊', cat: 'curio',     cost: 0,  achId: 'ach_news_hunter', achName: '前沿信息捕手', defaultSlot: [0, 0], desc: '悬浮在云端的微缩行星轨道仪' },
  { id: 'future_ecopod',     name: '透明生态植物舱',icon: '🌱', style: 'future', styleName: '未来工坊', cat: 'landmark',  cost: 0,  achId: 'ach_architect', achName: '云端架构师', defaultSlot: [3, 0], desc: '玻璃穹顶保护的未来微缩绿洲舱' },
];

export const CATALOG_MAP = new Map(FURNITURE_CATALOG.map(it => [it.id, it]));

const glbLoader = new GLTFLoader();
const glbCache = new Map();
let availableGlbSet = new Set();

export function setAvailableFurnitureGlbs(list = []) {
  availableGlbSet = new Set(list);
}

// ============================================================
// Cached Shared PBR Materials for Crisp Craft & Zero Texture Waste
// ============================================================
const matCache = new Map();
function cachedMat(key, factory) {
  if (!matCache.has(key)) matCache.set(key, factory());
  return matCache.get(key);
}

const MAT = {
  bark:        () => cachedMat('bark',       () => makeWoodMat(0x8e6b54, 1.8, { normalScale: 0.92, roughness: 0.92, clearcoat: 0.04 })),
  woodLight:   () => cachedMat('woodLight',  () => makeWoodMat(0xf0cfa8, 1.5, { normalScale: 0.52, roughness: 0.72, clearcoat: 0.28 })),
  woodWarm:    () => cachedMat('woodWarm',   () => makeWoodMat(0xcfa074, 1.5, { normalScale: 0.58, roughness: 0.74, clearcoat: 0.25 })),
  woodWalnut:  () => cachedMat('woodWalnut', () => makeWoodMat(0x9a7356, 1.6, { normalScale: 0.62, roughness: 0.76, clearcoat: 0.22 })),
  stoneLight:  () => cachedMat('stoneLight', () => makeStoneMat(0xcbd3da, 1.8, { normalScale: 0.95, roughness: 0.92 })),
  stoneSlate:  () => cachedMat('stoneSlate', () => makeStoneMat(0x748594, 1.8, { normalScale: 1.05, roughness: 0.88 })),
  stoneDark:   () => cachedMat('stoneDark',  () => makeStoneMat(0x4c5a68, 1.6, { normalScale: 0.95, roughness: 0.84 })),
  marbleCream: () => cachedMat('marbleCrm',  () => makeMarbleMat(0xfbf8f2, 1.4, { normalScale: 0.34, roughness: 0.62, clearcoat: 0.42 })),
  marbleCool:  () => cachedMat('marbleCool', () => makeMarbleMat(0xeef3f8, 1.4, { normalScale: 0.32, roughness: 0.56, clearcoat: 0.46 })),
  plasterCream:() => cachedMat('plasterCrm', () => makePlasterMat(0xfcf7ee, 1.8, { normalScale: 0.48, roughness: 0.86, clearcoat: 0.10 })),
  brass:       () => cachedMat('brass',      () => makeMetalMat(0xe5bf72, { metalness: 0.90, roughness: 0.36, normalScale: 0.28, envMapIntensity: 1.65 })),
  aluminum:    () => cachedMat('aluminum',   () => makeMetalMat(0xe4ebf2, { metalness: 0.84, roughness: 0.34, normalScale: 0.24, envMapIntensity: 1.55 })),
  darkMetal:   () => cachedMat('darkMetal',  () => makeMetalMat(0x3a4958, { metalness: 0.78, roughness: 0.46, normalScale: 0.34, envMapIntensity: 1.40 })),
  redEnamel:   () => cachedMat('redEnamel',  () => makeCeramicMat(0xd64f3e, { roughness: 0.22, clearcoat: 0.95, clearcoatRoughness: 0.08 })),
  redLacquer:  () => cachedMat('redLacquer', () => makeCeramicMat(0xcc4638, { roughness: 0.26, clearcoat: 0.85, clearcoatRoughness: 0.12 })),
  terracotta:  () => cachedMat('terracotta', () => makePlasterMat(0xcf654d, 1.8, { normalScale: 0.62, roughness: 0.80, clearcoat: 0.12 })),
  porcelain:   () => cachedMat('porcelain',  () => makeCeramicMat(0xf7fafd, { roughness: 0.18, clearcoat: 0.98, clearcoatRoughness: 0.06 })),
  cobaltGlaze: () => cachedMat('cobalt',     () => makeCeramicMat(0x2f65a8, { roughness: 0.20, clearcoat: 0.96, clearcoatRoughness: 0.08 })),
  celadon:     () => cachedMat('celadon',    () => makeCeramicMat(0xbfe0d0, { roughness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.10 })),
  bamboo:      () => cachedMat('bamboo',     () => makeWoodMat(0x88bc74, 1.4, { normalScale: 0.38, roughness: 0.54, clearcoat: 0.48, clearcoatRoughness: 0.22, useDiff: false })),
  tatami:      () => cachedMat('tatami',     () => makePlasterMat(0x7ca682, 2.6, { normalScale: 0.56, roughness: 0.90, clearcoat: 0.02 })),
  fabricCoral: () => cachedMat('fabCoral',   () => makePlasterMat(0xf49d80, 2.4, { normalScale: 0.44, roughness: 0.86, clearcoat: 0.04 })),
  fabricSail:  () => cachedMat('fabSail',    () => makePlasterMat(0xfffaf0, 2.2, { normalScale: 0.36, roughness: 0.88, clearcoat: 0.02, extra: { side: THREE.DoubleSide } })),
  washiPaper:  () => cachedMat('washi',      () => makePlasterMat(0xf9f3e4, 2.0, { normalScale: 0.30, roughness: 0.92, clearcoat: 0.02 })),
  waterPool:   () => cachedMat('waterPool',  () => makeWaterMat(0x3a9ec4, { variant: 0 })),
  waterLotus:  () => cachedMat('waterLotus', () => makeWaterMat(0x45a3b8, { variant: 1 })),
};

function makeBox(w, h, d, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}

// Organic botanical tree with wood-grained trunk, curved root flare, and soft layered foliage
function makeOrganicTree(cols, scale = 1.0, isSakura = false) {
  const g = new THREE.Group();
  const barkMat = MAT.bark();

  // Root flare + tapered trunk + subtle side branch
  const root = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.125, 0.16, 10), barkMat);
  root.position.y = 0.08; root.castShadow = true; root.receiveShadow = true;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.082, 0.78, 12), barkMat);
  trunk.position.y = 0.46; trunk.rotation.z = 0.03; trunk.castShadow = true; trunk.receiveShadow = true;
  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, 0.34, 8), barkMat);
  branch.position.set(0.11, 0.72, 0.05); branch.rotation.set(0.15, 0, -0.58); branch.castShadow = true;
  g.add(root, trunk, branch);

  // Soft painterly foliage clusters (smooth normals + organic plaster micro-texture + soft sheen)
  const clusters = [
    [ 0.00, 1.05,  0.00, 0.39, 0, 0.86],
    [ 0.25, 0.90,  0.14, 0.27, 1, 0.84],
    [-0.24, 0.94, -0.09, 0.29, 2, 0.82],
    [ 0.06, 0.87, -0.22, 0.25, 1, 0.84],
    [-0.12, 1.21,  0.08, 0.23, 2, 0.86],
    [ 0.17, 1.13, -0.10, 0.21, 0, 0.82],
    [-0.17, 0.86,  0.17, 0.22, 1, 0.80],
  ];
  const leafMats = cols.map((hex, i) =>
    cachedMat(`leaf_${hex}_${i}`, () =>
      makePlasterMat(hex, 2.2, {
        normalScale: 0.38,
        roughness: 0.82,
        clearcoat: isSakura ? 0.14 : 0.10,
        clearcoatRoughness: 0.55,
        extra: { sheen: 0.45, sheenRoughness: 0.72, sheenColor: new THREE.Color(hex).offsetHSL(0, 0.04, 0.14) },
      })
    )
  );
  clusters.forEach(([x, y, z, r, ci, sy]) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), leafMats[ci % leafMats.length]);
    m.position.set(x, y, z); m.scale.set(1.04, sy, 1.0);
    m.rotation.set(ci * 0.45, ci * 0.9, 0);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  });

  // Delicate luminous petal / blossom accents on sakura crown
  if (isSakura) {
    const blMat = cachedMat('sakuraBlossom', () => new THREE.MeshStandardMaterial({
      color: 0xffeef4, emissive: 0xffb7cf, emissiveIntensity: 0.22, roughness: 0.45,
    }));
    [[0.22, 1.06, 0.24], [-0.26, 1.08, 0.12], [0.06, 1.32, 0.14], [-0.08, 0.98, -0.26], [0.28, 0.88, -0.05]].forEach(([bx, by, bz]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), blMat);
      b.position.set(bx, by, bz); g.add(b);
    });
  }

  g.scale.setScalar(scale);
  return g;
}

export function buildFurnitureMesh(id, animatedProps) {
  const g = new THREE.Group();

  // If user dropped a custom Hunyuan 3D .glb into assets/furniture/<id>.glb, hot-swap seamlessly!
  if (availableGlbSet.has(id)) {
    const loadPromise = glbCache.has(id)
      ? Promise.resolve(glbCache.get(id).clone())
      : glbLoader.loadAsync(`/assets/furniture/${id}.glb`).then(gltf => {
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const sz = new THREE.Vector3(), ct = new THREE.Vector3();
          box.getSize(sz); box.getCenter(ct);
          const sc = 0.95 / Math.max(0.01, Math.max(sz.x, sz.y, sz.z));
          model.scale.setScalar(sc);
          model.position.set(-ct.x * sc, -box.min.y * sc, -ct.z * sc);
          model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
          glbCache.set(id, model);
          return model.clone();
        });
    loadPromise.then(clone => g.add(clone)).catch(() => {});
    return g;
  }

  // Handcrafted PBR 3D architecture & diorama furniture (with real CC0 normal/roughness maps & night lighting)
  switch (id) {
    case 'kyoto_sakura':
      g.add(makeOrganicTree([0xf9c2d5, 0xeb9eb9, 0xfed8e5], 1.0, true));
      break;

    case 'kyoto_lantern': {
      const st = MAT.stoneLight();
      const capMat = MAT.stoneDark();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.16, 0.12, 6), st); base.position.y = 0.06; base.castShadow = true; base.receiveShadow = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.45, 6), st); post.position.y = 0.34; post.castShadow = true; post.receiveShadow = true;
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.085, 0.05, 6), st); tray.position.y = 0.55; tray.castShadow = true;
      const glassMat = new THREE.MeshStandardMaterial({ color: 0xfff3d4, emissive: 0xffb854, emissiveIntensity: 0.72, roughness: 0.22 });
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.074, 0.14, 6), glassMat); glass.position.y = 0.63;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.14, 6), capMat); roof.position.y = 0.76; roof.castShadow = true;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), capMat); finial.position.y = 0.84;
      const warmLight = new THREE.PointLight(0xffbe66, 0.35, 3.8, 1.9); warmLight.position.set(0, 0.65, 0);
      g.add(base, post, tray, glass, roof, finial, warmLight);
      g.userData.lanternGlass = glassMat;
      animatedProps.push({ type: 'nightGlow', light: warmLight, dayInt: 0.22, nightAdd: 2.35, flicker: true, phase: 0.7 });
      break;
    }

    case 'kyoto_pool': {
      const curbMat = MAT.marbleCool();
      // Recessed stone basin perimeter (4 beveled coping stones + dark deep bed + animated shimmering mirror water)
      const bed = makeBox(1.06, 0.03, 1.06, MAT.stoneDark()); bed.position.y = 0.016;
      const nWall = makeBox(1.22, 0.075, 0.09, curbMat); nWall.position.set(0, 0.038, -0.565);
      const sWall = makeBox(1.22, 0.075, 0.09, curbMat); sWall.position.set(0, 0.038,  0.565);
      const wWall = makeBox(0.09, 0.075, 1.04, curbMat); wWall.position.set(-0.565, 0.038, 0);
      const eWall = makeBox(0.09, 0.075, 1.04, curbMat); eWall.position.set( 0.565, 0.038, 0);
      const water = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), MAT.waterPool());
      water.rotation.x = -Math.PI / 2; water.position.y = 0.062; water.receiveShadow = true;
      const rip = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.145, 32), new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }));
      rip.rotation.x = -Math.PI / 2; rip.position.y = 0.068;
      // Two small mossy river pebbles inside the basin edge
      const p1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 1), MAT.stoneSlate()); p1.scale.set(1.2, 0.55, 0.9); p1.position.set(-0.34, 0.055, -0.32);
      const p2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 1), MAT.stoneLight()); p2.scale.set(1.1, 0.5, 1.0); p2.position.set(-0.24, 0.05, -0.38);
      g.add(bed, nWall, sWall, wWall, eWall, water, rip, p1, p2);
      animatedProps.push({ type: 'waterRipple', obj: rip });
      break;
    }

    case 'kyoto_crane': {
      const mat = makePlasterMat(0xfffdf8, 1.2, { normalScale: 0.18, roughness: 0.52, clearcoat: 0.16, extra: { side: THREE.DoubleSide } });
      const cg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat); body.scale.set(0.68, 0.58, 1.48); body.castShadow = true;
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0, 0.32,0.12,-0.03, 0.04,0,-0.16]), 3)); wg.computeVertexNormals();
      const wL = new THREE.Mesh(wg, mat), wR = new THREE.Mesh(wg, mat); wR.scale.x = -1; wL.castShadow = true; wR.castShadow = true;
      cg.add(body, wL, wR); cg.position.y = 0.55; cg.userData = { wL, wR }; g.add(cg);
      animatedProps.push({ type: 'crane', obj: cg, baseY: 0.55 });
      break;
    }

    case 'kyoto_postbox': {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.060, 0.70, 12), MAT.woodWalnut()); post.position.y = 0.35; post.castShadow = true; post.receiveShadow = true;
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.07, 10), MAT.stoneLight()); plinth.position.y = 0.035; plinth.castShadow = true;
      const redMat = MAT.redEnamel();
      const box = makeBox(0.30, 0.21, 0.42, redMat); box.position.y = 0.74;
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 18, 1, false, 0, Math.PI), redMat); roof.rotation.set(0, Math.PI/2, Math.PI/2); roof.position.y = 0.845; roof.castShadow = true;
      const slotTrim = makeBox(0.22, 0.036, 0.02, MAT.brass()); slotTrim.position.set(0, 0.76, 0.212);
      const env = makeBox(0.19, 0.022, 0.15, MAT.washiPaper()); env.position.set(0, 0.755, 0.245);
      const flag = makeBox(0.024, 0.20, 0.07, MAT.brass()); flag.position.set(0.168, 0.86, 0.04);
      g.add(plinth, post, box, roof, slotTrim, env, flag);
      break;
    }

    case 'kyoto_bamboo': {
      const bam = MAT.bamboo();
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.036, 0.42, 12), bam); stand.position.y = 0.21; stand.castShadow = true;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.030, 0.48, 12), bam); pipe.position.set(-0.10, 0.36, 0.06); pipe.rotation.set(0, 0.4, 1.15); pipe.castShadow = true;
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.13, 14), MAT.stoneSlate()); basin.position.set(-0.22, 0.065, 0.12); basin.castShadow = true; basin.receiveShadow = true;
      const pool = new THREE.Mesh(new THREE.CircleGeometry(0.155, 16), MAT.waterLotus()); pool.rotation.x = -Math.PI/2; pool.position.set(-0.22, 0.132, 0.12);
      g.add(stand, pipe, basin, pool);
      break;
    }

    case 'kyoto_teatable': {
      const tbl = makeBox(0.56, 0.052, 0.42, MAT.woodWarm()); tbl.position.y = 0.18;
      [[-0.22,-0.15],[0.22,-0.15],[-0.22,0.15],[0.22,0.15]].forEach(([x,z]) => {
        const l = makeBox(0.042, 0.18, 0.042, MAT.woodWalnut()); l.position.set(x, 0.09, z); g.add(l);
      });
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), MAT.darkMetal()); pot.scale.y = 0.74; pot.position.set(-0.08, 0.24, 0); pot.castShadow = true;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.052, 14), MAT.celadon()); cup.position.set(0.12, 0.23, 0.05); cup.castShadow = true;
      [-0.36, 0.36].forEach(cx => {
        const mat = makeBox(0.24, 0.042, 0.24, MAT.tatami()); mat.position.set(cx, 0.021, 0); g.add(mat);
      });
      g.add(tbl, pot, cup);
      break;
    }

    case 'kyoto_torii': {
      const red = MAT.redLacquer();
      const dark = MAT.stoneDark();
      [-0.30, 0.30].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.052, 0.88, 14), red); col.position.set(px, 0.44, 0); col.castShadow = true; g.add(col);
        const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.12, 12), dark); ft.position.set(px, 0.06, 0); ft.castShadow = true; g.add(ft);
      });
      const b1 = makeBox(0.82, 0.055, 0.065, red); b1.position.y = 0.73;
      const b2 = makeBox(1.00, 0.075, 0.10, red); b2.position.y = 0.90;
      const cap = makeBox(1.06, 0.040, 0.125, dark); cap.position.y = 0.95;
      const plaque = makeBox(0.11, 0.13, 0.03, MAT.brass()); plaque.position.set(0, 0.81, 0.04);
      g.add(b1, b2, cap, plaque);
      break;
    }

    case 'kyoto_windchime': {
      const wood = MAT.woodWalnut();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.82, 10), wood); p.position.y = 0.41; p.castShadow = true;
      const arm = makeBox(0.32, 0.03, 0.03, wood); arm.position.set(0.12, 0.80, 0);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 14), new THREE.MeshPhysicalMaterial({
        color: 0xaadcf5, roughness: 0.06, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.04, transparent: true, opacity: 0.72, envMapIntensity: 1.8,
      }));
      bell.position.set(0.24, 0.68, 0);
      const strip = makeBox(0.045, 0.18, 0.008, makePlasterMat(0xf7b9cc, 1.0, { normalScale: 0.2 })); strip.position.set(0.24, 0.50, 0);
      g.add(p, arm, bell, strip);
      animatedProps.push({ type: 'sway', obj: strip });
      break;
    }

    // ============ NORDIC HYGGE ============
    case 'nordic_tree':
      g.add(makeOrganicTree([0x9cc758, 0x71a249, 0xbed86e], 0.98, false));
      break;

    case 'nordic_bench': {
      // Slat-detailed oak park bench with brushed dark-metal brackets
      const seat1 = makeBox(0.68, 0.042, 0.125, MAT.woodLight()); seat1.position.set(0, 0.21, -0.068);
      const seat2 = makeBox(0.68, 0.042, 0.125, MAT.woodLight()); seat2.position.set(0, 0.21,  0.068);
      const l1 = makeBox(0.056, 0.20, 0.23, MAT.woodWarm()); l1.position.set(-0.23, 0.10, 0);
      const l2 = l1.clone(); l2.position.x = 0.23;
      const brace = makeBox(0.44, 0.028, 0.035, MAT.darkMetal()); brace.position.set(0, 0.12, 0);
      g.add(seat1, seat2, l1, l2, brace);
      break;
    }

    case 'nordic_desk': {
      const top = makeBox(0.68, 0.046, 0.36, MAT.woodLight()); top.position.y = 0.34;
      [[-0.28,-0.13],[0.28,-0.13],[-0.28,0.13],[0.28,0.13]].forEach(([x,z]) => {
        const lg = makeBox(0.036, 0.34, 0.036, MAT.woodWarm()); lg.position.set(x, 0.17, z); g.add(lg);
      });
      const lapBase = makeBox(0.22, 0.014, 0.15, MAT.aluminum()); lapBase.position.set(-0.04, 0.37, 0.02);
      const scrMat = new THREE.MeshStandardMaterial({ color: 0x243444, emissive: 0x6ab4e8, emissiveIntensity: 0.35, roughness: 0.16, metalness: 0.4 });
      const lapScr = makeBox(0.22, 0.14, 0.012, scrMat); lapScr.position.set(-0.04, 0.43, -0.05); lapScr.rotation.x = -0.22;
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.028, 0.056, 14), MAT.porcelain()); mug.position.set(0.20, 0.39, 0.04); mug.castShadow = true;
      g.add(top, lapBase, lapScr, mug);
      animatedProps.push({ type: 'nightGlow', mat: scrMat, dayEm: 0.25, nightEmAdd: 0.95, phase: 1.4 });
      break;
    }

    case 'nordic_lamp': {
      const brass = MAT.brass();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.028, 20), brass); base.position.y = 0.015; base.receiveShadow = true;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.019, 0.78, 12), brass); pole.position.y = 0.40; pole.castShadow = true;
      const shadeMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8eb, emissive: 0xffc872, emissiveIntensity: 0.55, roughness: 0.28, clearcoat: 0.65, clearcoatRoughness: 0.18 });
      const s1 = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.08, 22), shadeMat); s1.position.y = 0.82; s1.castShadow = true;
      const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.07, 22), shadeMat); s2.position.y = 0.75;
      const lampLight = new THREE.PointLight(0xffcf82, 0.25, 3.6, 1.9); lampLight.position.set(0, 0.72, 0);
      g.add(base, pole, s1, s2, lampLight);
      animatedProps.push({ type: 'nightGlow', light: lampLight, mat: shadeMat, dayInt: 0.20, nightAdd: 2.1, dayEm: 0.42, nightEmAdd: 1.5, phase: 2.1 });
      break;
    }

    case 'nordic_cottage': {
      const wall = makeBox(0.60, 0.42, 0.50, MAT.plasterCream()); wall.position.y = 0.21;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.51, 0.36, 4), MAT.terracotta()); roof.position.y = 0.59; roof.rotation.y = Math.PI/4; roof.castShadow = true;
      const chim = makeBox(0.09, 0.22, 0.09, MAT.stoneSlate()); chim.position.set(0.15, 0.64, -0.08);
      const winMat = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffb954, emissiveIntensity: 0.62, roughness: 0.2 });
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), winMat); win.position.set(-0.13, 0.23, 0.254);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.21), MAT.woodWalnut()); door.position.set(0.11, 0.105, 0.254);
      const winLight = new THREE.PointLight(0xffc266, 0.18, 3.0, 2.0); winLight.position.set(-0.13, 0.24, 0.36);
      g.add(wall, roof, chim, win, door, winLight);
      animatedProps.push({ type: 'nightGlow', light: winLight, mat: winMat, dayInt: 0.14, nightAdd: 1.75, dayEm: 0.45, nightEmAdd: 1.65, phase: 0.3 });
      break;
    }

    case 'nordic_parasol': {
      const wood = MAT.woodWarm();
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.032, 18), MAT.marbleCream()); tbl.position.y = 0.24; tbl.castShadow = true; tbl.receiveShadow = true;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.86, 10), wood); pole.position.y = 0.43; pole.castShadow = true;
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.18, 10), MAT.fabricCoral()); canopy.position.y = 0.84; canopy.castShadow = true;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), MAT.brass()); tip.position.y = 0.94;
      g.add(tbl, pole, canopy, tip);
      break;
    }

    case 'nordic_coffee': {
      const bar = makeBox(0.58, 0.36, 0.28, MAT.woodLight()); bar.position.y = 0.18;
      const top = makeBox(0.62, 0.036, 0.32, MAT.marbleCream()); top.position.y = 0.37;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.060, 0.10, 14), makeCeramicMat(0x4b3526, { roughness: 0.14, clearcoat: 1.0 })); pot.position.set(-0.12, 0.44, 0);
      const drip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.06, 14), MAT.porcelain()); drip.rotation.x = Math.PI; drip.position.set(-0.12, 0.52, 0);
      const grinder = makeBox(0.09, 0.14, 0.09, MAT.darkMetal()); grinder.position.set(0.14, 0.46, 0);
      g.add(bar, top, pot, drip, grinder);
      break;
    }

    case 'nordic_fireplace': {
      const body = makeBox(0.56, 0.56, 0.30, MAT.plasterCream()); body.position.y = 0.28;
      const hearth = makeBox(0.32, 0.24, 0.12, MAT.stoneDark()); hearth.position.set(0, 0.16, 0.11);
      const flameMat = new THREE.MeshStandardMaterial({ color: 0xffc052, emissive: 0xff6e32, emissiveIntensity: 1.15, roughness: 0.2 });
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flameMat);
      flame.scale.set(0.85, 1.35, 0.85); flame.position.set(0, 0.16, 0.15);
      const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.38, 16), MAT.marbleCool()); flue.position.y = 0.74; flue.castShadow = true;
      const fireLight = new THREE.PointLight(0xff8c42, 0.45, 3.8, 1.9); fireLight.position.set(0, 0.22, 0.32);
      g.add(body, hearth, flame, flue, fireLight);
      animatedProps.push({ type: 'campfire', obj: { userData: { flame } } });
      animatedProps.push({ type: 'nightGlow', light: fireLight, mat: flameMat, dayInt: 0.35, nightAdd: 2.3, dayEm: 0.95, nightEmAdd: 1.6, flicker: true, phase: 3.1 });
      break;
    }

    case 'nordic_windmill': {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 0.88, 14), MAT.plasterCream()); tower.position.y = 0.44; tower.castShadow = true; tower.receiveShadow = true;
      const dome = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.26, 12), MAT.terracotta()); dome.position.y = 1.00; dome.castShadow = true;
      const hub = new THREE.Group(); hub.position.set(0, 0.76, 0.18);
      const wood = MAT.woodWalnut();
      const sailMat = MAT.fabricSail();
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI) / 2;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.40, 0.02), wood); spar.position.y = 0.20;
        const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.28), sailMat); sail.position.set(0.062, 0.24, 0.005);
        arm.add(spar, sail); hub.add(arm);
      }
      g.add(tower, dome, hub);
      animatedProps.push({ type: 'windmill', obj: { userData: { hub } } });
      break;
    }

    // ============ JIANGNAN COURTYARD ============
    case 'jiangnan_bamboo': {
      const bm = MAT.bamboo();
      const lm = cachedMat('bambooLeaf', () => makePlasterMat(0x78b874, 2.0, { normalScale: 0.35, roughness: 0.74, clearcoat: 0.15 }));
      [[-0.14,-0.08,0.95],[0.02,0.06,1.15],[0.16,-0.05,0.84],[-0.04,-0.16,0.72]].forEach(([x,z,h]) => {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.030, h, 10), bm); stalk.position.set(x, h/2, z); stalk.castShadow = true; g.add(stalk);
        const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), lm); leaf.scale.set(1.4, 0.55, 0.9); leaf.position.set(x+0.05, h-0.08, z); leaf.castShadow = true; g.add(leaf);
      });
      break;
    }

    case 'jiangnan_lotus': {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.24, 20), MAT.porcelain()); pot.position.y = 0.12; pot.castShadow = true; pot.receiveShadow = true;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.022, 10, 24), MAT.cobaltGlaze()); band.rotation.x = Math.PI/2; band.position.y = 0.16;
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.21, 20), MAT.waterLotus()); water.rotation.x = -Math.PI/2; water.position.y = 0.236;
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), makePlasterMat(0x4b9960, 1.5, { roughness: 0.65, clearcoat: 0.2 })); pad.rotation.x = -Math.PI/2; pad.position.set(-0.06, 0.243, 0.03);
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.11, 9), makeCeramicMat(0xf8acc6, { roughness: 0.35, clearcoat: 0.45 })); lotus.position.set(0.05, 0.30, -0.02);
      g.add(pot, band, water, pad, lotus);
      break;
    }

    case 'jiangnan_rock': {
      const rk = MAT.stoneLight();
      [[0,0.22,0,0.24,1.45],[-0.16,0.12,0.08,0.16,0.9],[0.15,0.16,-0.05,0.17,1.15]].forEach(([x,y,z,r,sy]) => {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), rk); m.position.set(x,y,z); m.scale.set(0.85, sy, 0.78); m.castShadow = true; m.receiveShadow = true; g.add(m);
      });
      break;
    }

    case 'jiangnan_screen': {
      [-0.24, 0, 0.24].forEach((px, i) => {
        const panel = makeBox(0.22, 0.64, 0.026, MAT.woodWalnut()); panel.position.set(px, 0.32, i === 1 ? -0.04 : 0);
        panel.rotation.y = i === 0 ? 0.28 : (i === 2 ? -0.28 : 0);
        const paper = makeBox(0.17, 0.52, 0.030, MAT.washiPaper()); paper.position.copy(panel.position); paper.rotation.copy(panel.rotation);
        g.add(panel, paper);
      });
      break;
    }

    case 'jiangnan_bridge': {
      for (let i = -3; i <= 3; i++) {
        const plank = makeBox(0.11, 0.032, 0.42, MAT.woodWarm());
        plank.position.set(i * 0.11, 0.06 + (1 - (i * i) / 11) * 0.14, 0);
        plank.rotation.z = -i * 0.11; g.add(plank);
      }
      break;
    }

    case 'jiangnan_moongate': {
      const wallM = MAT.plasterCream();
      const tileM = MAT.stoneDark();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.10, 14, 32, Math.PI * 1.45), wallM);
      ring.position.y = 0.46; ring.rotation.z = -Math.PI * 0.225; ring.castShadow = true; ring.receiveShadow = true;
      const cap = makeBox(1.06, 0.07, 0.18, tileM); cap.position.y = 0.92;
      const lP = makeBox(0.14, 0.88, 0.14, wallM); lP.position.set(-0.44, 0.44, 0);
      const rP = lP.clone(); rP.position.x = 0.44;
      g.add(ring, cap, lP, rP);
      break;
    }

    case 'jiangnan_pavilion': {
      const colM = MAT.redLacquer();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.10, 6), MAT.marbleCream()); base.position.y = 0.05; base.castShadow = true; base.receiveShadow = true;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.56, 10), colM); c.position.set(Math.cos(a)*0.32, 0.36, Math.sin(a)*0.32); c.castShadow = true; g.add(c);
      }
      const roof1 = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.24, 6), MAT.stoneDark()); roof1.position.y = 0.74; roof1.castShadow = true;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 12), MAT.brass()); finial.position.y = 0.89;
      g.add(base, roof1, finial);
      break;
    }

    // ============ SOLARPUNK FUTURE ============
    case 'future_observatory': {
      const brass = MAT.brass();
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.24, 16), MAT.marbleCool()); ped.position.y = 0.12; ped.castShadow = true; ped.receiveShadow = true;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.026, 16), brass); collar.position.y = 0.24;
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.022, 12, 36), brass); r1.position.y = 0.60; r1.rotation.set(0.45, 0.4, 0); r1.castShadow = true;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 12, 32), brass); r2.position.y = 0.60; r2.rotation.set(-0.55, 0.9, 0.3); r2.castShadow = true;
      const coreMat = new THREE.MeshPhysicalMaterial({ color: 0x76d4ff, emissive: 0x389ce8, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.2, clearcoat: 1.0 });
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), coreMat); core.position.y = 0.60;
      const obsLight = new THREE.PointLight(0x70cbff, 0.18, 3.2, 2.0); obsLight.position.set(0, 0.60, 0);
      g.add(ped, collar, r1, r2, core, obsLight);
      animatedProps.push({ type: 'obs', obj: { userData: { r1, r2, core } } });
      animatedProps.push({ type: 'nightGlow', light: obsLight, mat: coreMat, dayInt: 0.12, nightAdd: 1.45, dayEm: 0.42, nightEmAdd: 1.65, phase: 4.2 });
      break;
    }

    case 'future_prism': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.10, 18), MAT.marbleCool()); base.position.y = 0.05; base.receiveShadow = true;
      const prismMat = new THREE.MeshPhysicalMaterial({ color: 0x99dcff, emissive: 0x46b8f5, emissiveIntensity: 0.35, roughness: 0.06, metalness: 0.15, clearcoat: 1.0, envMapIntensity: 1.8 });
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), prismMat);
      prism.scale.set(0.8, 1.45, 0.8); prism.position.y = 0.52; prism.castShadow = true;
      const pLight = new THREE.PointLight(0x7cd8ff, 0.18, 3.2, 2.0); pLight.position.set(0, 0.52, 0);
      g.add(base, prism, pLight);
      animatedProps.push({ type: 'floatSpin', obj: prism, baseY: 0.52 });
      animatedProps.push({ type: 'nightGlow', light: pLight, mat: prismMat, dayInt: 0.12, nightAdd: 1.5, dayEm: 0.30, nightEmAdd: 1.4, phase: 1.9 });
      break;
    }

    case 'future_desk': {
      const top = makeBox(0.72, 0.045, 0.38, MAT.porcelain()); top.position.y = 0.36;
      const glow = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 28), new THREE.MeshBasicMaterial({ color: 0x78c7eb, transparent: true, opacity: 0.62, side: THREE.DoubleSide }));
      glow.rotation.x = -Math.PI/2; glow.position.y = 0.03;
      const scrMat = new THREE.MeshStandardMaterial({ color: 0x203242, emissive: 0x5cc4f5, emissiveIntensity: 0.42, roughness: 0.14, metalness: 0.45 });
      const screen = makeBox(0.36, 0.20, 0.014, scrMat); screen.position.set(0, 0.54, -0.08);
      g.add(top, glow, screen);
      animatedProps.push({ type: 'nightGlow', mat: scrMat, dayEm: 0.32, nightEmAdd: 1.1, phase: 2.5 });
      break;
    }

    case 'future_solar': {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.056, 0.96, 14), MAT.aluminum()); mast.position.y = 0.48; mast.castShadow = true;
      const hub = new THREE.Group(); hub.position.set(0, 0.92, 0.06);
      const bladeM = MAT.porcelain();
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.012), bladeM);
        const pivot = new THREE.Group(); pivot.rotation.z = (i * Math.PI * 2) / 3;
        b.position.y = 0.19; pivot.add(b); hub.add(pivot);
      }
      g.add(mast, hub);
      animatedProps.push({ type: 'windmill', obj: { userData: { hub } } });
      break;
    }

    case 'future_server': {
      const cab = makeBox(0.36, 0.68, 0.34, MAT.darkMetal()); cab.position.y = 0.34;
      for (let i = 0; i < 4; i++) {
        const led = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.025), new THREE.MeshBasicMaterial({ color: i === 0 ? 0x6ce5b1 : 0x75c6eb }));
        led.position.set(0, 0.18 + i * 0.12, 0.174); g.add(led);
      }
      const sLight = new THREE.PointLight(0x64d8c8, 0.15, 2.8, 2.0); sLight.position.set(0, 0.42, 0.28);
      g.add(cab, sLight);
      animatedProps.push({ type: 'nightGlow', light: sLight, dayInt: 0.10, nightAdd: 1.25, phase: 5.0 });
      break;
    }

    case 'future_holo': {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 18), MAT.aluminum()); pad.position.y = 0.04; pad.receiveShadow = true;
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 32), new THREE.MeshBasicMaterial({ color: 0x5cc4f0, transparent: true, opacity: 0.85 })); r1.position.y = 0.46; r1.rotation.x = 1.1;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.010, 8, 28), new THREE.MeshBasicMaterial({ color: 0x8be6c8, transparent: true, opacity: 0.85 })); r2.position.y = 0.46; r2.rotation.y = 0.8;
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 1), new THREE.MeshBasicMaterial({ color: 0xa8e8ff, wireframe: true })); core.position.y = 0.46;
      const hLight = new THREE.PointLight(0x62d2ff, 0.22, 3.2, 2.0); hLight.position.set(0, 0.46, 0);
      g.add(pad, r1, r2, core, hLight);
      animatedProps.push({ type: 'obs', obj: { userData: { r1, r2, core } } });
      animatedProps.push({ type: 'nightGlow', light: hLight, dayInt: 0.16, nightAdd: 1.65, phase: 0.9 });
      break;
    }

    case 'future_weather_orb': {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.18, 16), MAT.marbleCool()); st.position.y = 0.09;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 22, 18), new THREE.MeshPhysicalMaterial({ color: 0x7bc2eb, roughness: 0.10, metalness: 0.1, clearcoat: 1.0, envMapIntensity: 1.7 })); orb.position.y = 0.50; orb.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.014, 10, 36), MAT.brass()); ring.position.y = 0.50; ring.rotation.set(1.2, 0.3, 0);
      g.add(st, orb, ring);
      animatedProps.push({ type: 'floatSpin', obj: orb, baseY: 0.50 });
      break;
    }

    case 'future_ecopod': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.14, 22), MAT.marbleCool()); base.position.y = 0.07; base.castShadow = true; base.receiveShadow = true;
      const miniTree = makeOrganicTree([0x7bc47f, 0x5ea66a, 0x9cd68d], 0.46, false); miniTree.position.y = 0.12;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18, 0, Math.PI*2, 0, Math.PI*0.55), new THREE.MeshPhysicalMaterial({ color: 0xdff5ff, roughness: 0.06, transparent: true, opacity: 0.36, clearcoat: 1.0, envMapIntensity: 1.9 }));
      dome.position.y = 0.13;
      g.add(base, miniTree, dome);
      break;
    }

    default:
      g.add(makeOrganicTree([0x9cc758, 0x71a249, 0xbed86e], 0.85, false));
  }
  return g;
}
