import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const WORLD_STYLES = [
  { id: 'all',      name: '全部风格' },
  { id: 'kyoto',    name: '🇯🇵 京都和风' },
  { id: 'nordic',   name: '🇸🇪 北欧极简' },
  { id: 'jiangnan', name: '🇨🇳 新中式江南' },
  { id: 'future',   name: '🚀 未来工坊' },
];

// 4x4 micro-grid on each 3.6 x 3.6 island tile
export const SLOT_COORDS = [-1.06, -0.36, 0.36, 1.06];

// Phase 1 World Furniture Catalog: 4 World Styles x 8 Pieces = 32 Collectible 3D Items!
export const FURNITURE_CATALOG = [
  // ============ 1. 京都和风 (Kyoto Zen — 8 items) ============
  { id: 'kyoto_sakura',    name: '京都樱花树',   icon: '🌸', style: 'kyoto', styleName: '京都和风', cat: 'botanical', cost: 0,  defaultSlot: [0, 0], desc: '飘落吉卜力粉樱花瓣的切面樱树' },
  { id: 'kyoto_lantern',   name: '暖光石灯笼',   icon: '🏮', style: 'kyoto', styleName: '京都和风', cat: 'lighting',  cost: 0,  defaultSlot: [3, 0], desc: '任务临近 30 分钟时自动转红报警' },
  { id: 'kyoto_pool',      name: '镜面天池',     icon: '💧', style: 'kyoto', styleName: '京都和风', cat: 'botanical', cost: 0,  defaultSlot: [3, 0], desc: '倒映天空云影的浅蓝水池与动态涟漪' },
  { id: 'kyoto_crane',     name: '展翅折纸鹤',   icon: '🕊️', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 0,  defaultSlot: [3, 1], desc: '凌空轻拍羽翼的白色千纸鹤' },
  { id: 'kyoto_postbox',   name: '复古红邮筒',   icon: '📮', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 0,  defaultSlot: [0, 0], desc: '插着白信封与金色小旗的海岸邮筒' },
  { id: 'kyoto_bamboo',    name: '鹿威竹筒添水', icon: '🎋', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 25, defaultSlot: [3, 0], desc: '日式庭院竹制添水装置' },
  { id: 'kyoto_teatable',  name: '茶室矮桌坐垫', icon: '🍵', style: 'kyoto', styleName: '京都和风', cat: 'furniture', cost: 35, defaultSlot: [1, 1], desc: '原木榻榻米茶几配抹茶碗与坐垫' },
  { id: 'kyoto_torii',     name: '朱红小鸟居',   icon: '⛩️', style: 'kyoto', styleName: '京都和风', cat: 'landmark',  cost: 0,  achId: 'ach_inbox_zero', achName: '收件箱清零大师', defaultSlot: [1, 0], desc: '京都山道标志性朱红鸟居门楼' },
  { id: 'kyoto_windchime', name: '玻璃风铃架',   icon: '🎐', style: 'kyoto', styleName: '京都和风', cat: 'curio',     cost: 0,  achId: 'ach_news_hunter', achName: '前沿信息捕手', defaultSlot: [2, 0], desc: '随云端轻风摇曳的透明玻璃风铃' },

  // ============ 2. 北欧极简 (Nordic Hygge — 8 items) ============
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
// Procedural Handcrafted 3D Builders for All 32 World Pieces
// ============================================================
function makeFacetedTree(cols, scale = 1.0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.09, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0x725543, roughness: 0.88, flatShading: true }));
  trunk.position.y = 0.42; trunk.castShadow = true; g.add(trunk);
  [[0,1.06,0,0.42,0],[0.26,0.90,0.14,0.28,1],[-0.25,0.94,-0.10,0.31,2],[0.05,0.88,-0.23,0.26,1],[-0.12,1.22,0.08,0.22,2]].forEach(([x,y,z,r,ci]) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: cols[ci], roughness: 0.78, flatShading: true }));
    m.position.set(x,y,z); m.scale.y = 0.85; m.rotation.set(ci*0.45, ci*0.9, 0); m.castShadow = true; m.receiveShadow = true; g.add(m);
  });
  g.scale.setScalar(scale); return g;
}

function makeRoundedBox(w, h, d, color, roughness = 0.75, metalness = 0.04) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness, metalness }));
  m.castShadow = true; m.receiveShadow = true; return m;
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

  // Otherwise build refined Ghibli / Sael handcrafted 3D geometry
  switch (id) {
    case 'kyoto_sakura':
      g.add(makeFacetedTree([0xf8bed1, 0xe89ab4, 0xfdd5e2], 1.0));
      break;
    case 'kyoto_lantern': {
      const st = new THREE.MeshStandardMaterial({ color: 0x86929e, roughness: 0.82, flatShading: true });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.12, 6), st); base.position.y = 0.06; base.castShadow = true;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.46, 6), st); post.position.y = 0.34; post.castShadow = true;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xfff0ca, emissive: 0xffb854, emissiveIntensity: 0.55, roughness: 0.25 })); glass.position.y = 0.62;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0x52616e, roughness: 0.72, flatShading: true })); roof.position.y = 0.75; roof.castShadow = true;
      g.add(base, post, glass, roof);
      g.userData.lanternGlass = glass.material;
      break;
    }
    case 'kyoto_pool': {
      const frame = makeRoundedBox(1.18, 0.06, 1.18, 0xa2ccca, 0.62); frame.position.y = 0.03;
      const water = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), new THREE.MeshPhysicalMaterial({ color: 0x6ec0dc, roughness: 0.06, metalness: 0.05, clearcoat: 1.0 }));
      water.rotation.x = -Math.PI / 2; water.position.y = 0.064;
      const rip = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.16, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
      rip.rotation.x = -Math.PI / 2; rip.position.y = 0.07;
      g.add(frame, water, rip);
      animatedProps.push({ type: 'waterRipple', obj: rip });
      break;
    }
    case 'kyoto_crane': {
      const mat = new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.5, side: THREE.DoubleSide });
      const cg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat); body.scale.set(0.68, 0.58, 1.48);
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0,0,0, 0.32,0.12,-0.03, 0.04,0,-0.16]), 3)); wg.computeVertexNormals();
      const wL = new THREE.Mesh(wg, mat), wR = new THREE.Mesh(wg, mat); wR.scale.x = -1;
      cg.add(body, wL, wR); cg.position.y = 0.55; cg.userData = { wL, wR }; g.add(cg);
      animatedProps.push({ type: 'crane', obj: cg, baseY: 0.55 });
      break;
    }
    case 'kyoto_postbox': {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.70, 6), new THREE.MeshStandardMaterial({ color: 0x7c5a40, roughness: 0.85, flatShading: true })); post.position.y = 0.35; post.castShadow = true;
      const box = makeRoundedBox(0.30, 0.21, 0.42, 0xcf5646, 0.56); box.position.y = 0.74;
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 14, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0xb94738, roughness: 0.56 })); roof.rotation.set(0, Math.PI/2, Math.PI/2); roof.position.y = 0.85;
      const env = makeRoundedBox(0.20, 0.024, 0.16, 0xfffcf6, 0.5); env.position.set(0, 0.75, 0.24);
      const flag = makeRoundedBox(0.025, 0.20, 0.07, 0xf2b84b, 0.45); flag.position.set(0.17, 0.86, 0.04);
      g.add(post, box, roof, env, flag);
      break;
    }
    case 'kyoto_bamboo': {
      const bam = new THREE.MeshStandardMaterial({ color: 0x7ea66c, roughness: 0.62 });
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.42, 8), bam); stand.position.y = 0.21; stand.castShadow = true;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.48, 8), bam); pipe.position.set(-0.1, 0.36, 0.06); pipe.rotation.set(0, 0.4, 1.15); pipe.castShadow = true;
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0x89949c, roughness: 0.85, flatShading: true })); basin.position.set(-0.22, 0.06, 0.12);
      g.add(stand, pipe, basin);
      break;
    }
    case 'kyoto_teatable': {
      const tbl = makeRoundedBox(0.56, 0.05, 0.42, 0x9c724d, 0.78); tbl.position.y = 0.18;
      [[-0.22,-0.15],[0.22,-0.15],[-0.22,0.15],[0.22,0.15]].forEach(([x,z]) => {
        const l = makeRoundedBox(0.04, 0.18, 0.04, 0x845e3d); l.position.set(x, 0.09, z); g.add(l);
      });
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: 0x455a56, roughness: 0.45 })); pot.scale.y = 0.75; pot.position.set(-0.08, 0.24, 0);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0xcfe3d2, roughness: 0.35 })); cup.position.set(0.12, 0.23, 0.05);
      [-0.36, 0.36].forEach(cx => {
        const mat = makeRoundedBox(0.24, 0.04, 0.24, 0x769f7d, 0.85); mat.position.set(cx, 0.02, 0); g.add(mat);
      });
      g.add(tbl, pot, cup);
      break;
    }
    case 'kyoto_torii': {
      const red = new THREE.MeshStandardMaterial({ color: 0xc94a3d, roughness: 0.62 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x2d3742, roughness: 0.72 });
      [-0.30, 0.30].forEach(px => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.88, 10), red); col.position.set(px, 0.44, 0); col.castShadow = true; g.add(col);
        const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.12, 10), dark); ft.position.set(px, 0.06, 0); g.add(ft);
      });
      const b1 = makeRoundedBox(0.82, 0.055, 0.065, 0xc94a3d, 0.62); b1.position.y = 0.73;
      const b2 = makeRoundedBox(1.00, 0.075, 0.10, 0xc94a3d, 0.62); b2.position.y = 0.90;
      const cap = makeRoundedBox(1.06, 0.038, 0.12, 0x2d3742, 0.72); cap.position.y = 0.95;
      g.add(b1, b2, cap);
      break;
    }
    case 'kyoto_windchime': {
      const wood = new THREE.MeshStandardMaterial({ color: 0x8e6645, roughness: 0.82 });
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.82, 8), wood); p.position.y = 0.41; p.castShadow = true;
      const arm = makeRoundedBox(0.32, 0.03, 0.03, 0x8e6645); arm.position.set(0.12, 0.80, 0);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), new THREE.MeshPhysicalMaterial({ color: 0xaadcf5, roughness: 0.1, transmission: 0.6, transparent: true, opacity: 0.85 }));
      bell.position.set(0.24, 0.68, 0);
      const strip = makeRoundedBox(0.045, 0.18, 0.008, 0xf7b9cc, 0.6); strip.position.set(0.24, 0.50, 0);
      g.add(p, arm, bell, strip);
      animatedProps.push({ type: 'sway', obj: strip });
      break;
    }

    // ============ NORDIC HYGGE ============
    case 'nordic_tree':
      g.add(makeFacetedTree([0xa6c85e, 0x7ba74e, 0xc4da72], 0.98));
      break;
    case 'nordic_bench': {
      const seat = makeRoundedBox(0.66, 0.055, 0.26, 0xcaa47a, 0.80); seat.position.y = 0.20;
      const l1 = makeRoundedBox(0.055, 0.20, 0.22, 0x9c724d); l1.position.set(-0.23, 0.10, 0);
      const l2 = l1.clone(); l2.position.x = 0.23;
      g.add(seat, l1, l2);
      break;
    }
    case 'nordic_desk': {
      const top = makeRoundedBox(0.68, 0.045, 0.36, 0xd9b892, 0.76); top.position.y = 0.34;
      [[-0.28,-0.13],[0.28,-0.13],[-0.28,0.13],[0.28,0.13]].forEach(([x,z]) => {
        const lg = makeRoundedBox(0.035, 0.34, 0.035, 0xb8936c); lg.position.set(x, 0.17, z); g.add(lg);
      });
      const lapBase = makeRoundedBox(0.22, 0.014, 0.15, 0xd8dee4, 0.3, 0.6); lapBase.position.set(-0.04, 0.37, 0.02);
      const lapScr = makeRoundedBox(0.22, 0.14, 0.012, 0x2d3c4a, 0.25, 0.5); lapScr.position.set(-0.04, 0.43, -0.05); lapScr.rotation.x = -0.22;
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.055, 10), new THREE.MeshStandardMaterial({ color: 0xf7f3eb, roughness: 0.4 })); mug.position.set(0.20, 0.39, 0.04);
      g.add(top, lapBase, lapScr, mug);
      break;
    }
    case 'nordic_lamp': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.025, 16), new THREE.MeshStandardMaterial({ color: 0xc9a362, metalness: 0.65, roughness: 0.3 })); base.position.y = 0.015;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.78, 8), new THREE.MeshStandardMaterial({ color: 0xc9a362, metalness: 0.65, roughness: 0.3 })); pole.position.y = 0.40; pole.castShadow = true;
      const shadeMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, emissive: 0xffcf80, emissiveIntensity: 0.42, roughness: 0.45 });
      const s1 = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.08, 18), shadeMat); s1.position.y = 0.82; s1.castShadow = true;
      const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.07, 18), shadeMat); s2.position.y = 0.75;
      g.add(base, pole, s1, s2);
      break;
    }
    case 'nordic_cottage': {
      const wall = makeRoundedBox(0.60, 0.42, 0.50, 0xfaf4e8, 0.8); wall.position.y = 0.21;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.50, 0.35, 4), new THREE.MeshStandardMaterial({ color: 0xc8634d, roughness: 0.68, flatShading: true })); roof.position.y = 0.59; roof.rotation.y = Math.PI/4; roof.castShadow = true;
      const chim = makeRoundedBox(0.09, 0.22, 0.09, 0xa05a48, 0.8); chim.position.set(0.15, 0.64, -0.08);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshStandardMaterial({ color: 0xfff0be, emissive: 0xffc163, emissiveIntensity: 0.55 })); win.position.set(-0.13, 0.23, 0.255);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.21), new THREE.MeshStandardMaterial({ color: 0x7c583c, roughness: 0.85 })); door.position.set(0.11, 0.105, 0.255);
      g.add(wall, roof, chim, win, door);
      break;
    }
    case 'nordic_parasol': {
      const wood = new THREE.MeshStandardMaterial({ color: 0x8e6748, roughness: 0.8 });
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 14), wood); tbl.position.y = 0.24; tbl.castShadow = true;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.86, 8), wood); pole.position.y = 0.43; pole.castShadow = true;
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.18, 8), new THREE.MeshStandardMaterial({ color: 0xf4a58a, roughness: 0.65, flatShading: true })); canopy.position.y = 0.84; canopy.castShadow = true;
      g.add(tbl, pole, canopy);
      break;
    }
    case 'nordic_coffee': {
      const bar = makeRoundedBox(0.58, 0.36, 0.28, 0xcba67e, 0.78); bar.position.y = 0.18;
      const top = makeRoundedBox(0.62, 0.035, 0.32, 0xf7f2ea, 0.5); top.position.y = 0.37;
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.10, 12), new THREE.MeshStandardMaterial({ color: 0x4b382c, roughness: 0.25 })); pot.position.set(-0.12, 0.44, 0);
      const drip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.3 })); drip.rotation.x = Math.PI; drip.position.set(-0.12, 0.52, 0);
      const grinder = makeRoundedBox(0.09, 0.14, 0.09, 0x3b4856, 0.4, 0.4); grinder.position.set(0.14, 0.46, 0);
      g.add(bar, top, pot, drip, grinder);
      break;
    }
    case 'nordic_fireplace': {
      const body = makeRoundedBox(0.56, 0.56, 0.30, 0xf7f4ee, 0.82); body.position.y = 0.28;
      const hearth = makeRoundedBox(0.32, 0.24, 0.12, 0x2c343d, 0.9); hearth.position.set(0, 0.16, 0.11);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff6e3b, emissiveIntensity: 0.9, flatShading: true }));
      flame.scale.set(0.85, 1.35, 0.85); flame.position.set(0, 0.16, 0.15);
      const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.38, 12), new THREE.MeshStandardMaterial({ color: 0xeae5dc, roughness: 0.78 })); flue.position.y = 0.74; flue.castShadow = true;
      g.add(body, hearth, flame, flue);
      animatedProps.push({ type: 'campfire', obj: { userData: { flame } } });
      break;
    }
    case 'nordic_windmill': {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 0.88, 10), new THREE.MeshStandardMaterial({ color: 0xf7f1e5, roughness: 0.78 })); tower.position.y = 0.44; tower.castShadow = true;
      const dome = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0xc96b53, roughness: 0.65, flatShading: true })); dome.position.y = 1.00; dome.castShadow = true;
      const hub = new THREE.Group(); hub.position.set(0, 0.76, 0.18);
      const wood = new THREE.MeshStandardMaterial({ color: 0x8b6446, roughness: 0.8 });
      const sailMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.6, side: THREE.DoubleSide });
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
      const bm = new THREE.MeshStandardMaterial({ color: 0x629c68, roughness: 0.65 });
      const lm = new THREE.MeshStandardMaterial({ color: 0x7eb87a, roughness: 0.72, flatShading: true });
      [[-0.14,-0.08,0.95],[0.02,0.06,1.15],[0.16,-0.05,0.84],[-0.04,-0.16,0.72]].forEach(([x,z,h]) => {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.030, h, 7), bm); stalk.position.set(x, h/2, z); stalk.castShadow = true; g.add(stalk);
        const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), lm); leaf.scale.set(1.4, 0.55, 0.9); leaf.position.set(x+0.05, h-0.08, z); leaf.castShadow = true; g.add(leaf);
      });
      break;
    }
    case 'jiangnan_lotus': {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.24, 16), new THREE.MeshStandardMaterial({ color: 0xeaf2f8, roughness: 0.35 })); pot.position.y = 0.12; pot.castShadow = true;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 20), new THREE.MeshStandardMaterial({ color: 0x3b6ca8, roughness: 0.4 })); band.rotation.x = Math.PI/2; band.position.y = 0.16;
      const water = new THREE.Mesh(new THREE.CircleGeometry(0.21, 16), new THREE.MeshStandardMaterial({ color: 0x6bb8c9, roughness: 0.15 })); water.rotation.x = -Math.PI/2; water.position.y = 0.235;
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), new THREE.MeshStandardMaterial({ color: 0x4f9962, roughness: 0.7 })); pad.rotation.x = -Math.PI/2; pad.position.set(-0.06, 0.242, 0.03);
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.11, 7), new THREE.MeshStandardMaterial({ color: 0xf7a8c2, roughness: 0.55, flatShading: true })); lotus.position.set(0.05, 0.30, -0.02);
      g.add(pot, band, water, pad, lotus);
      break;
    }
    case 'jiangnan_rock': {
      const rk = new THREE.MeshStandardMaterial({ color: 0x8f9aa3, roughness: 0.88, flatShading: true });
      [[0,0.22,0,0.24,1.45],[-0.16,0.12,0.08,0.16,0.9],[0.15,0.16,-0.05,0.17,1.15]].forEach(([x,y,z,r,sy]) => {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rk); m.position.set(x,y,z); m.scale.set(0.85, sy, 0.78); m.castShadow = true; g.add(m);
      });
      break;
    }
    case 'jiangnan_screen': {
      const wood = 0x6e4e3a;
      [-0.24, 0, 0.24].forEach((px, i) => {
        const panel = makeRoundedBox(0.22, 0.64, 0.026, wood, 0.78); panel.position.set(px, 0.32, i === 1 ? -0.04 : 0);
        panel.rotation.y = i === 0 ? 0.28 : (i === 2 ? -0.28 : 0);
        const paper = makeRoundedBox(0.17, 0.52, 0.030, 0xf7f1e3, 0.88); paper.position.copy(panel.position); paper.rotation.copy(panel.rotation);
        g.add(panel, paper);
      });
      break;
    }
    case 'jiangnan_bridge': {
      for (let i = -3; i <= 3; i++) {
        const plank = makeRoundedBox(0.11, 0.03, 0.42, 0xa6744f, 0.78);
        plank.position.set(i * 0.11, 0.06 + (1 - (i * i) / 11) * 0.14, 0);
        plank.rotation.z = -i * 0.11; g.add(plank);
      }
      break;
    }
    case 'jiangnan_moongate': {
      const wallM = new THREE.MeshStandardMaterial({ color: 0xf7f4ec, roughness: 0.86 });
      const tileM = new THREE.MeshStandardMaterial({ color: 0x3b4754, roughness: 0.72 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.10, 12, 28, Math.PI * 1.45), wallM);
      ring.position.y = 0.46; ring.rotation.z = -Math.PI * 0.225; ring.castShadow = true;
      const cap = makeRoundedBox(1.06, 0.07, 0.18, 0x3b4754, 0.72); cap.position.y = 0.92;
      const lP = makeRoundedBox(0.14, 0.88, 0.14, 0xf7f4ec, 0.86); lP.position.set(-0.44, 0.44, 0);
      const rP = lP.clone(); rP.position.x = 0.44;
      g.add(ring, cap, lP, rP);
      break;
    }
    case 'jiangnan_pavilion': {
      const colM = new THREE.MeshStandardMaterial({ color: 0x994238, roughness: 0.68 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.10, 6), new THREE.MeshStandardMaterial({ color: 0xdcd6cb, roughness: 0.85 })); base.position.y = 0.05; base.castShadow = true;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.56, 8), colM); c.position.set(Math.cos(a)*0.32, 0.36, Math.sin(a)*0.32); c.castShadow = true; g.add(c);
      }
      const roof1 = new THREE.Mesh(new THREE.ConeGeometry(0.54, 0.24, 6), new THREE.MeshStandardMaterial({ color: 0x3c4b59, roughness: 0.72, flatShading: true })); roof1.position.y = 0.74; roof1.castShadow = true;
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), new THREE.MeshStandardMaterial({ color: 0xd9b35c, metalness: 0.7, roughness: 0.3 })); finial.position.y = 0.89;
      g.add(base, roof1, finial);
      break;
    }

    // ============ SOLARPUNK FUTURE ============
    case 'future_observatory': {
      const brass = new THREE.MeshStandardMaterial({ color: 0xc9a362, metalness: 0.72, roughness: 0.30 });
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.65 })); ped.position.y = 0.12; ped.castShadow = true;
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.022, 10, 32), brass); r1.position.y = 0.60; r1.rotation.set(0.45, 0.4, 0);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 10, 28), brass); r2.position.y = 0.60; r2.rotation.set(-0.55, 0.9, 0.3);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshStandardMaterial({ color: 0x76c4e8, roughness: 0.2, metalness: 0.3 })); core.position.y = 0.60;
      g.add(ped, r1, r2, core);
      animatedProps.push({ type: 'obs', obj: { userData: { r1, r2, core } } });
      break;
    }
    case 'future_prism': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.10, 16), new THREE.MeshStandardMaterial({ color: 0xe5eaef, roughness: 0.5 })); base.position.y = 0.05;
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), new THREE.MeshPhysicalMaterial({ color: 0x99dcff, roughness: 0.08, metalness: 0.15, clearcoat: 1.0 }));
      prism.scale.set(0.8, 1.45, 0.8); prism.position.y = 0.52; prism.castShadow = true;
      g.add(base, prism);
      animatedProps.push({ type: 'floatSpin', obj: prism, baseY: 0.52 });
      break;
    }
    case 'future_desk': {
      const top = makeRoundedBox(0.72, 0.045, 0.38, 0xf8fafc, 0.35, 0.15); top.position.y = 0.36;
      const glow = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.22, 24), new THREE.MeshBasicMaterial({ color: 0x78c7eb, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
      glow.rotation.x = -Math.PI/2; glow.position.y = 0.03;
      const screen = makeRoundedBox(0.36, 0.20, 0.014, 0x263849, 0.2, 0.5); screen.position.set(0, 0.54, -0.08);
      g.add(top, glow, screen);
      break;
    }
    case 'future_solar': {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.96, 12), new THREE.MeshStandardMaterial({ color: 0xf2f5f8, roughness: 0.4 })); mast.position.y = 0.48; mast.castShadow = true;
      const hub = new THREE.Group(); hub.position.set(0, 0.92, 0.06);
      const bladeM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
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
      const cab = makeRoundedBox(0.36, 0.68, 0.34, 0x2e3b47, 0.45, 0.35); cab.position.y = 0.34;
      for (let i = 0; i < 4; i++) {
        const led = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.025), new THREE.MeshBasicMaterial({ color: i === 0 ? 0x6ce5b1 : 0x75c6eb }));
        led.position.set(0, 0.18 + i * 0.12, 0.174); g.add(led);
      }
      g.add(cab);
      break;
    }
    case 'future_holo': {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xdde4ec, roughness: 0.4, metalness: 0.25 })); pad.position.y = 0.04;
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 32), new THREE.MeshBasicMaterial({ color: 0x5cc4f0, transparent: true, opacity: 0.78 })); r1.position.y = 0.46; r1.rotation.x = 1.1;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.010, 8, 28), new THREE.MeshBasicMaterial({ color: 0x8be6c8, transparent: true, opacity: 0.78 })); r2.position.y = 0.46; r2.rotation.y = 0.8;
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 1), new THREE.MeshBasicMaterial({ color: 0xa8e8ff, wireframe: true })); core.position.y = 0.46;
      g.add(pad, r1, r2, core);
      animatedProps.push({ type: 'obs', obj: { userData: { r1, r2, core } } });
      break;
    }
    case 'future_weather_orb': {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0xe6ecf2, roughness: 0.45 })); st.position.y = 0.09;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), new THREE.MeshPhysicalMaterial({ color: 0x7bc2eb, roughness: 0.15, clearcoat: 1.0 })); orb.position.y = 0.50; orb.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.014, 8, 32), new THREE.MeshStandardMaterial({ color: 0xd9b36c, metalness: 0.7, roughness: 0.3 })); ring.position.y = 0.50; ring.rotation.set(1.2, 0.3, 0);
      g.add(st, orb, ring);
      animatedProps.push({ type: 'floatSpin', obj: orb, baseY: 0.50 });
      break;
    }
    case 'future_ecopod': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.14, 20), new THREE.MeshStandardMaterial({ color: 0xeff3f7, roughness: 0.5 })); base.position.y = 0.07; base.castShadow = true;
      const miniTree = makeFacetedTree([0x7bc47f, 0x5ea66a, 0x9cd68d], 0.46); miniTree.position.y = 0.12;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.35, 22, 16, 0, Math.PI*2, 0, Math.PI*0.55), new THREE.MeshPhysicalMaterial({ color: 0xdff5ff, roughness: 0.08, transparent: true, opacity: 0.42, clearcoat: 1.0 }));
      dome.position.y = 0.13;
      g.add(base, miniTree, dome);
      break;
    }
    default:
      g.add(makeFacetedTree([0xa6c85e, 0x7ba74e, 0xc4da72], 0.85));
  }
  return g;
}
