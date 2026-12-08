import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ============================================================
// 1. Authentic Normal-Hamster Animalese Voice Engine (Web Audio Formant Synth!)
//    Tuned to Flurry (雪美): sweet, high-pitched, bubbly Normal hamster timbre (~660-840 Hz)
// ============================================================
let voiceCtx = null;
function getCtx() {
  if (!voiceCtx) voiceCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (voiceCtx.state === 'suspended') voiceCtx.resume();
  return voiceCtx;
}

const VOWEL_FORMANTS = [
  [780, 1450], // a
  [540, 2100], // e
  [420, 2400], // i
  [580, 1100], // o
  [460, 1050], // u
];

const MOOD_VOICE = {
  happy:     { pitch: 1.12, speed: 0.068, vib: 18 },
  shy:       { pitch: 1.18, speed: 0.074, vib: 12 },
  surprised: { pitch: 1.26, speed: 0.060, vib: 24 },
  proud:     { pitch: 1.15, speed: 0.065, vib: 20 },
  thinking:  { pitch: 0.98, speed: 0.082, vib: 8  },
  worried:   { pitch: 1.06, speed: 0.070, vib: 28 },
  sleepy:    { pitch: 0.86, speed: 0.095, vib: 6  },
  neutral:   { pitch: 1.04, speed: 0.072, vib: 12 },
};

export function playAnimaleseChar(ch, mood = 'neutral', enabled = true) {
  if (!enabled || !ch || /[\s，。！？,.!?~…\-—()（）\[\]]/.test(ch)) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const cfg = MOOD_VOICE[mood] || MOOD_VOICE.neutral;
    const code = ch.charCodeAt(0);
    const vowel = VOWEL_FORMANTS[code % VOWEL_FORMANTS.length];

    // Cute hamster pitch contour per syllable
    const baseFreq = (650 + (code % 11) * 19) * cfg.pitch;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * (mood === 'surprised' ? 1.22 : 1.08), now + cfg.speed * 0.7);
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(vowel[1] * 0.9, now);
    formant.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.010);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.speed);

    osc.connect(formant);
    osc2.connect(formant);
    formant.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now); osc2.start(now);
    osc.stop(now + cfg.speed + 0.02);
    osc2.stop(now + cfg.speed + 0.02);
  } catch {}
}

export function playFlurryReactionSound(mood = 'happy', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const patterns = {
      happy:     [[784, 0.09], [988, 0.09], [1175, 0.16]],
      proud:     [[659, 0.08], [880, 0.08], [1046, 0.10], [1318, 0.20]],
      shy:       [[880, 0.11], [1046, 0.16]],
      surprised: [[720, 0.06], [1280, 0.14]],
      thinking:  [[660, 0.12], [620, 0.14]],
      worried:   [[740, 0.10], [660, 0.10], [587, 0.16]],
      sleepy:    [[587, 0.18], [523, 0.24]],
      neutral:   [[784, 0.10]],
    };
    const notes = patterns[mood] || patterns.happy;
    let offset = 0;
    for (const [f, dur] of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + offset);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(0.06, now + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now + offset); osc.stop(now + offset + dur + 0.02);
      offset += dur * 0.78;
    }
  } catch {}
}

// ============================================================
// 1B. Tactile Vintage Mechanical Typewriter SFX + Celebration Fanfare
// ============================================================
let noiseBufCache = null;
function getNoiseBuf(ctx) {
  if (noiseBufCache && noiseBufCache.sampleRate === ctx.sampleRate) return noiseBufCache;
  const len = Math.floor(ctx.sampleRate * 0.045);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
  }
  noiseBufCache = buf;
  return buf;
}

export function playTypewriterKey(kind = 'char', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    // 1) Crisp mechanical keycap strike (bandpass filtered impulse noise)
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuf(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(
      (kind === 'space' ? 1450 : kind === 'backspace' ? 1950 : kind === 'enter' ? 2300 : 2850) * jitter,
      now
    );
    bp.Q.setValueAtTime(kind === 'space' ? 1.2 : 2.1, now);

    const nGain = ctx.createGain();
    const clickVol = kind === 'space' ? 0.14 : kind === 'backspace' ? 0.085 : 0.115;
    nGain.gain.setValueAtTime(clickVol, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'space' ? 0.038 : 0.024));
    src.connect(bp); bp.connect(nGain); nGain.connect(ctx.destination);
    src.start(now); src.stop(now + 0.045);

    // 2) Warm woody mechanical "thock" body resonance
    const bodyOsc = ctx.createOscillator();
    const bGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    const baseHz = (kind === 'space' ? 132 : kind === 'backspace' ? 172 : 238) * jitter;
    bodyOsc.frequency.setValueAtTime(baseHz, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(baseHz * 0.42, now + 0.028);
    bGain.gain.setValueAtTime(kind === 'space' ? 0.095 : 0.062, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    bodyOsc.connect(bGain); bGain.connect(ctx.destination);
    bodyOsc.start(now); bodyOsc.stop(now + 0.036);

    // 3) Classic typewriter carriage-return "ding!" on Enter
    if (kind === 'enter') {
      [2349.3, 3520.0].forEach((hz, idx) => {
        const bell = ctx.createOscillator();
        const bg = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(hz, now + 0.015);
        bg.gain.setValueAtTime(0.0001, now + 0.015);
        bg.gain.exponentialRampToValueAtTime(idx === 0 ? 0.048 : 0.018, now + 0.022);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + (idx === 0 ? 0.48 : 0.26));
        bell.connect(bg); bg.connect(ctx.destination);
        bell.start(now + 0.015); bell.stop(now + 0.52);
      });
    }
  } catch {}
}

export function playUnlockFanfare(enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const notes = [[523.25, 0.08], [659.25, 0.08], [783.99, 0.09], [1046.5, 0.24]];
    let off = 0;
    for (const [hz, dur] of notes) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(hz, now + off);
      g.gain.setValueAtTime(0.0001, now + off);
      g.gain.exponentialRampToValueAtTime(0.072, now + off + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + off); o.stop(now + off + dur + 0.03);
      off += dur * 0.72;
    }
  } catch {}
}

// ============================================================
// 2. 8-Expression Facial Atlas for 3D Flurry (雪美)
//    neutral | blink | happy | shy | surprised | thinking | proud | worried | sleepy
// ============================================================
function paintFlurryFace(expr = 'neutral') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#faf6f2'; ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.32)' : 'rgba(230,214,205,0.14)';
    ctx.beginPath(); ctx.arc(Math.random()*1024, Math.random()*512, 2+Math.random()*4.5, 0, Math.PI*2); ctx.fill();
  }

  const cx = 512;

  // Cheek blush for happy / shy / proud
  if (expr === 'shy' || expr === 'happy' || expr === 'proud') {
    const alpha = expr === 'shy' ? 0.75 : 0.42;
    [cx - 122, cx + 122].forEach(bx => {
      const cg = ctx.createRadialGradient(bx, 294, 4, bx, 294, 42);
      cg.addColorStop(0, `rgba(255, 130, 158, ${alpha})`);
      cg.addColorStop(1, 'rgba(255, 130, 158, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(bx, 294, 42, 26, 0, 0, Math.PI*2); ctx.fill();
      if (expr === 'shy') {
        ctx.strokeStyle = 'rgba(240, 100, 130, 0.7)'; ctx.lineWidth = 4;
        [-14, 0, 14].forEach(dx => {
          ctx.beginPath(); ctx.moveTo(bx + dx - 6, 304); ctx.lineTo(bx + dx + 6, 284); ctx.stroke();
        });
      }
    });
  }

  // Soft rosy-peach muzzle blush
  const mz = ctx.createRadialGradient(cx, 332, 12, cx, 332, 82);
  mz.addColorStop(0, 'rgba(244, 168, 152, 0.90)');
  mz.addColorStop(0.65, 'rgba(244, 178, 164, 0.65)');
  mz.addColorStop(1, 'rgba(250, 246, 242, 0)');
  ctx.fillStyle = mz; ctx.beginPath(); ctx.ellipse(cx, 332, 76, 56, 0, 0, Math.PI*2); ctx.fill();

  // Mouth by expression
  ctx.strokeStyle = '#6c4239'; ctx.fillStyle = '#d96b75'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  if (expr === 'surprised') {
    ctx.beginPath(); ctx.ellipse(cx, 338, 18, 23, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  } else if (expr === 'happy' || expr === 'proud') {
    ctx.beginPath(); ctx.arc(cx, 322, 30, 0.10*Math.PI, 0.90*Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (expr === 'worried') {
    ctx.beginPath(); ctx.arc(cx, 355, 22, 1.18*Math.PI, 1.82*Math.PI); ctx.stroke();
  } else if (expr === 'thinking') {
    ctx.beginPath(); ctx.moveTo(cx - 18, 338); ctx.quadraticCurveTo(cx, 330, cx + 18, 340); ctx.stroke();
  } else {
    // Classic ':3' hamster smile
    ctx.beginPath(); ctx.arc(cx - 21, 330, 21, 0.15*Math.PI, 0.92*Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 21, 330, 21, 0.08*Math.PI, 0.85*Math.PI); ctx.stroke();
  }

  // Mint-aqua eyebrows (tilt expresses worried / thinking / happy!)
  ctx.fillStyle = '#97e3dc';
  [cx - 82, cx + 82].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    let rot = dir * 0.14;
    let ey = 168;
    if (expr === 'worried') { rot = -dir * 0.34; ey = 176; }
    else if (expr === 'surprised') { ey = 152; }
    else if (expr === 'thinking') { ey = idx === 0 ? 174 : 156; rot = idx === 0 ? -0.05 : 0.24; }
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot);
    ctx.beginPath(); ctx.ellipse(0, 0, 34, 15, 0, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  });

  // Eyes by expression
  [cx - 86, cx + 86].forEach((ex, idx) => {
    const dir = idx === 0 ? -1 : 1;
    if (expr === 'blink' || expr === 'happy' || expr === 'shy') {
      // Joyful crescent smile eyes (^ ^)
      ctx.strokeStyle = '#3b1c2a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, 250, 31, 1.15*Math.PI, 1.85*Math.PI); ctx.stroke();
    } else if (expr === 'sleepy') {
      // Relaxed drowsy eyes (- -)
      ctx.strokeStyle = '#3b1c2a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, 232, 28, 0.18*Math.PI, 0.82*Math.PI); ctx.stroke();
    } else if (expr === 'worried') {
      // Cute > < flustered eyes!
      ctx.strokeStyle = '#3b1c2a'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - dir * 24, 218); ctx.lineTo(ex + dir * 16, 240); ctx.lineTo(ex - dir * 24, 260);
      ctx.stroke();
    } else {
      // Outer eyelash flick
      ctx.fillStyle = '#3b1c2a';
      ctx.beginPath();
      ctx.moveTo(ex + dir * 24, 218);
      ctx.quadraticCurveTo(ex + dir * 48, 216, ex + dir * 50, 198);
      ctx.quadraticCurveTo(ex + dir * 44, 234, ex + dir * 22, 236);
      ctx.fill();
      const rX = expr === 'surprised' ? 37 : 33;
      const rY = expr === 'surprised' ? 40 : 35;
      const eg = ctx.createRadialGradient(ex, 236, 4, ex, 242, rY);
      eg.addColorStop(0, '#2a121d'); eg.addColorStop(1, '#4b2034');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, 238, rX, rY, 0, 0, Math.PI*2); ctx.fill();

      if (expr === 'proud') {
        // Golden sparkle star inside eyes!
        ctx.fillStyle = '#fff5be';
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const r = k % 2 === 0 ? 20 : 8;
          const px = ex + Math.cos(a) * r, py = 236 + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      } else {
        const shiftX = expr === 'thinking' ? 12 : -5;
        const shiftY = expr === 'thinking' ? -10 : -8;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(ex + shiftX, 236 + shiftY, 12, 14, -0.2, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex + 12, 252, 4.5, 0, Math.PI*2); ctx.fill();
      }
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

function makeSweaterTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#faf6f2'; ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#d9262c'; ctx.fillRect(0, 0, 1024, 345);
  ctx.strokeStyle = 'rgba(155, 16, 22, 0.28)'; ctx.lineWidth = 4;
  for (let x = 0; x < 1024; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 345); ctx.stroke(); }
  for (let x = 42; x < 1024; x += 128) {
    ctx.fillStyle = '#258a57';
    [-34, 34].forEach(dx => { ctx.save(); ctx.translate(x+dx, 128); ctx.rotate(dx<0?-0.45:0.45); ctx.beginPath(); ctx.ellipse(0,0,22,10,0,0,Math.PI*2); ctx.fill(); ctx.restore(); });
    ctx.fillStyle = '#f9f5e6';
    for (let p = 0; p < 7; p++) { const a = (p/7)*Math.PI*2; ctx.save(); ctx.translate(x+Math.cos(a)*20, 118+Math.sin(a)*14); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0,0,15,7,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#f2be35'; ctx.beginPath(); ctx.ellipse(x, 118, 13, 9, 0, 0, Math.PI*2); ctx.fill();
  }
  ctx.fillStyle = '#b91c22'; ctx.fillRect(0, 336, 1024, 10);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

export function createFlurryActor(hasGlb = false) {
  const faces = {};
  ['neutral', 'blink', 'happy', 'shy', 'surprised', 'thinking', 'proud', 'worried', 'sleepy'].forEach(k => {
    faces[k] = paintFlurryFace(k);
  });
  const sweaterTex = makeSweaterTex();

  const root = new THREE.Group();
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xfaf6f2, roughness: 0.88 });
  const pinkEar  = new THREE.MeshStandardMaterial({ color: 0xff6fb0, roughness: 0.72 });
  const mintPaw  = new THREE.MeshStandardMaterial({ color: 0x9de3de, roughness: 0.82 });
  const redSlv   = new THREE.MeshStandardMaterial({ color: 0xd9262c, roughness: 0.82 });

  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01,0), new THREE.Vector2(0.18,0.03), new THREE.Vector2(0.28,0.14),
    new THREE.Vector2(0.31,0.28), new THREE.Vector2(0.28,0.42), new THREE.Vector2(0.21,0.50), new THREE.Vector2(0.01,0.53),
  ], 32);
  torsoGeo.rotateY(Math.PI);
  const torso = new THREE.Mesh(torsoGeo, new THREE.MeshStandardMaterial({ map: sweaterTex, roughness: 0.86 }));
  torso.position.y = 0.12; torso.castShadow = true; torso.receiveShadow = true;
  root.add(torso);

  const headGroup = new THREE.Group(); headGroup.position.y = 0.57;
  const headGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01,0), new THREE.Vector2(0.24,0.03), new THREE.Vector2(0.35,0.14),
    new THREE.Vector2(0.36,0.24), new THREE.Vector2(0.32,0.38), new THREE.Vector2(0.26,0.49),
    new THREE.Vector2(0.15,0.57), new THREE.Vector2(0.01,0.60),
  ], 36);
  headGeo.rotateY(Math.PI); // Strictly aligns UV face (u=0.5) to +Z between both ears!
  const headMat = new THREE.MeshStandardMaterial({ map: faces.neutral, roughness: 0.88 });
  const headMesh = new THREE.Mesh(headGeo, headMat); headMesh.castShadow = true; headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  [-1, 1].forEach(sx => {
    const earG = new THREE.Group(); earG.position.set(sx*0.23, 0.55, 0.01); earG.rotation.set(0.08, sx*-0.15, sx*-0.34);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), whiteFur); outer.scale.set(1, 1.05, 0.52); outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.092, 18, 14), pinkEar); inner.scale.set(1, 1.02, 0.36); inner.position.set(0, -0.005, 0.045);
    earG.add(outer, inner); headGroup.add(earG);
  });
  root.add(headGroup);

  function makeArm(sx) {
    const p = new THREE.Group(); p.position.set(sx*0.27, 0.52, 0.02);
    const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.10, 8, 14), redSlv); sl.position.set(sx*0.06, -0.06, 0); sl.rotation.z = sx*0.62; sl.castShadow = true;
    const pw = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), mintPaw); pw.position.set(sx*0.14, -0.13, 0.02); pw.castShadow = true;
    p.add(sl, pw); return p;
  }
  const armL = makeArm(-1), armR = makeArm(1);
  root.add(armL, armR);

  function makeLeg(sx) {
    const p = new THREE.Group(); p.position.set(sx*0.13, 0.18, 0.01);
    const ft = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.09, 8, 14), mintPaw); ft.position.y = -0.09; ft.castShadow = true;
    p.add(ft); return p;
  }
  const legL = makeLeg(-1), legR = makeLeg(1);
  root.add(legL, legR);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), whiteFur); tail.position.set(0, 0.22, -0.29); tail.castShadow = true;
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ color: 0x263c50, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI/2; shadow.position.y = 0.03;
  // Invisible raycast hitbox so double-clicking Flurry is super forgiving and responsive!
  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.35, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hitbox.position.y = 0.68; hitbox.userData.isFlurry = true;
  root.add(tail, shadow, hitbox);
  root.traverse(o => { if (o.isMesh) o.userData.isFlurry = true; });

  // Floating Animal Crossing reaction emote bubble
  const EMOTE_CACHE = {};
  function getEmoteTex(symbol, fg = '#d96b88') {
    const k = symbol + fg;
    if (EMOTE_CACHE[k]) return EMOTE_CACHE[k];
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.arc(64, 58, 42, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(42, 90); ctx.lineTo(30, 112); ctx.lineTo(58, 96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(38, 62, 84, 0.14)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = fg; ctx.font = '700 46px "Segoe UI", "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(symbol, 64, 60);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    EMOTE_CACHE[k] = tex; return tex;
  }
  const emoteMat = new THREE.SpriteMaterial({ map: getEmoteTex('♪'), transparent: true, opacity: 0, depthTest: false });
  const emoteSprite = new THREE.Sprite(emoteMat);
  emoteSprite.position.set(0.44, 1.34, 0.06); emoteSprite.scale.set(0.01, 0.01, 1);
  root.add(emoteSprite);

  const actor = {
    root, faces, headGroup, headMat, armL, armR, legL, legR, tail, emoteSprite, emoteMat, getEmoteTex,
    glbRoot: null,
    setExpression(expr) {
      const tex = faces[expr] || faces.neutral;
      if (headMat.map !== tex) { headMat.map = tex; headMat.needsUpdate = true; }
    },
  };

  // Seamless Hunyuan 3D GLB auto-upgrade if assets/flurry.glb exists (zero 404 when absent!)
  if (hasGlb) {
    new GLTFLoader().loadAsync('/assets/flurry.glb').then(gltf => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3(), center = new THREE.Vector3();
      box.getSize(size); box.getCenter(center);
      const scale = 1.24 / Math.max(0.01, size.y);
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -box.min.y * scale + 0.02, -center.z * scale);
      model.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true; o.userData.isFlurry = true;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          // Prevent UV-atlas mipmap bleed (pink/white spiderweb seam lines on Hunyuan 3D xatlas textures!)
          for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
            if (m[k]) {
              m[k].generateMipmaps = false;
              m[k].minFilter = THREE.LinearFilter;
              m[k].magFilter = THREE.LinearFilter;
              m[k].needsUpdate = true;
            }
          }
          if ('roughness' in m) m.roughness = Math.max(0.62, m.roughness);
          m.needsUpdate = true;
        }
      });
      [torso, headGroup, armL, armR, legL, legR, tail].forEach(x => { x.visible = false; });
      const glbRoot = new THREE.Group(); glbRoot.add(model);
      root.add(glbRoot);
      actor.glbRoot = glbRoot;
    }).catch(() => {});
  }

  return actor;
}
