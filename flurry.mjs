import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ============================================================
// 1. Authentic Normal-Hamster Animalese Voice Engine (Web Audio Formant Synth)
//    Tuned to Flurry (雪美): sweet, high-pitched, bubbly Normal hamster timbre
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
  happy:     { pitch: 1.12, speed: 0.068 },
  smile:     { pitch: 1.12, speed: 0.068 },
  glee:      { pitch: 1.20, speed: 0.062 },
  shy:       { pitch: 1.18, speed: 0.074 },
  surprised: { pitch: 1.26, speed: 0.060 },
  shock:     { pitch: 1.28, speed: 0.058 },
  proud:     { pitch: 1.15, speed: 0.065 },
  thinking:  { pitch: 0.98, speed: 0.082 },
  worried:   { pitch: 1.06, speed: 0.070 },
  sad:       { pitch: 0.92, speed: 0.088 },
  angry:     { pitch: 0.96, speed: 0.058 },
  mischief:  { pitch: 1.14, speed: 0.066 },
  sleepy:    { pitch: 0.86, speed: 0.095 },
  neutral:   { pitch: 1.04, speed: 0.072 },
};

export function playAnimaleseChar(ch, mood = 'neutral', enabled = true) {
  if (!enabled || !ch || /[\s，。！？,.!?~…\-—()（）\[\]]/.test(ch)) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const cfg = MOOD_VOICE[mood] || MOOD_VOICE.neutral;
    const code = ch.charCodeAt(0);
    const vowel = VOWEL_FORMANTS[code % VOWEL_FORMANTS.length];
    const baseFreq = (650 + (code % 11) * 19) * cfg.pitch;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = mood === 'angry' ? 'sawtooth' : 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(
      baseFreq * (mood === 'surprised' || mood === 'shock' ? 1.24 : mood === 'sad' ? 0.93 : 1.08),
      now + cfg.speed * 0.7
    );
    osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(vowel[1] * 0.9, now);
    formant.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(mood === 'angry' ? 0.052 : 0.075, now + 0.010);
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
      happy:     [[784, 0.08], [988, 0.08], [1175, 0.15]],
      smile:     [[784, 0.08], [988, 0.08], [1175, 0.15]],
      glee:      [[659, 0.07], [784, 0.07], [988, 0.08], [1318, 0.12], [1568, 0.18]],
      proud:     [[659, 0.08], [880, 0.08], [1046, 0.10], [1318, 0.20]],
      shy:       [[880, 0.10], [1046, 0.14], [988, 0.12]],
      surprised: [[680, 0.05], [1340, 0.15]],
      shock:     [[680, 0.05], [1380, 0.16]],
      thinking:  [[660, 0.11], [620, 0.12], [740, 0.14]],
      worried:   [[740, 0.10], [660, 0.10], [587, 0.16]],
      sad:       [[659, 0.13], [587, 0.14], [523, 0.22]],
      angry:     [[540, 0.07], [460, 0.08], [520, 0.07], [390, 0.14]],
      mischief:  [[784, 0.06], [831, 0.06], [988, 0.12]],
      sleepy:    [[587, 0.18], [523, 0.24]],
      neutral:   [[784, 0.09]],
    };
    const notes = patterns[mood] || patterns.happy;
    let offset = 0;
    for (const [f, dur] of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = mood === 'angry' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + offset);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(0.06, now + offset + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now + offset); osc.stop(now + offset + dur + 0.02);
      offset += dur * 0.78;
    }
    if (mood === 'angry') playAngrySteamSound(true);
  } catch {}
}

// ============================================================
// 1B. Tactile Vintage Mechanical Typewriter SFX, Steam & Fanfare
// ============================================================
let noiseBufCache = null;
function getNoiseBuf(ctx) {
  if (noiseBufCache && noiseBufCache.sampleRate === ctx.sampleRate) return noiseBufCache;
  const len = Math.floor(ctx.sampleRate * 0.045);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
  noiseBufCache = buf;
  return buf;
}

export function playTypewriterKey(kind = 'char', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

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

export function playAngrySteamSound(enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(980, now + 0.22);
    bp.Q.setValueAtTime(1.4, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.075, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + 0.25);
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
// 2. TRUE NINTENDO SWITCH ACNH 60fps CURVED FACE CANVAS RIG
//    Rendered onto the bone-skinned FlurryFaceOverlay mesh inside flurry.glb!
//    Exact measured official landmark coordinates on 1024x1024 transparent canvas:
//    - Left Eye:  (258, 442)  | Right Eye:  (766, 442)
//    - Left Brow: (248, 198)  | Right Brow: (776, 198)
//    - Muzzle:    (512, 748)  | Outer Blush: (146, 598) & (878, 598)
// ============================================================
const FUR_BASE_HEX = '#f3e4e0';

function drawStar(ctx, cx, cy, outerR, innerR, rot = 0, points = 4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function createAcnhFaceCanvasRig(transparent = true) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = !transparent; // glTF overlay UV has v=0 at top -> flipY = false!
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  function render(expr = 'neutral', state = {}) {
    const {
      blinkAmt = 0,     // 0 (open) .. 1 (fully closed smooth lid)
      mouthOpen = 0,    // 0 (closed) | 1 (small) | 2 (wide)
      mouthVowel = 0,   // 0..4 vowel variation
      lookX = 0,        // -1..+1 horizontal gaze
      lookY = 0,        // -1..+1 vertical gaze
      blushBoost = 0,   // 0..1 animated blush pulse
      time = 0,
    } = state;

    const e = expr === 'smile' ? 'happy' : (expr === 'shock' ? 'surprised' : expr);

    if (transparent) {
      ctx.clearRect(0, 0, 1024, 1024);
    } else {
      ctx.fillStyle = FUR_BASE_HEX;
      ctx.fillRect(0, 0, 1024, 1024);
    }

    const cx = 512;
    const exL = 258, exR = 766, ey = 442;
    const bxL = 248, bxR = 776, by = 196;
    const my = 746;

    // ---------------------------------------------------------
    // A. Warm Rosy-Peach ACNH Hamster Muzzle & Animated Cheeks
    // ---------------------------------------------------------
    const muzAlpha = (e === 'shy' || e === 'happy' || e === 'glee') ? 0.92 : (e === 'angry' ? 0.88 : 0.82);
    const mzGrad = ctx.createRadialGradient(cx, my, 24, cx, my + 8, 218);
    mzGrad.addColorStop(0, `rgba(244, 174, 158, ${muzAlpha})`);
    mzGrad.addColorStop(0.58, `rgba(244, 186, 172, ${muzAlpha * 0.62})`);
    mzGrad.addColorStop(1, 'rgba(244, 186, 172, 0)');
    ctx.fillStyle = mzGrad;
    ctx.beginPath();
    ctx.ellipse(cx, my + 4, 215, 134, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy glowing outer cheek blush (iconic for shy / happy / glee / proud / angry!)
    const cheekAlpha = e === 'shy' ? (0.72 + blushBoost * 0.16)
      : (e === 'happy' || e === 'glee' || e === 'proud') ? (0.50 + blushBoost * 0.10)
      : e === 'angry' ? 0.56
      : e === 'mischief' ? 0.36
      : 0.16;

    if (cheekAlpha > 0.05) {
      [148, 876].forEach((bx) => {
        const cg = ctx.createRadialGradient(bx, 594, 12, bx, 594, 108);
        cg.addColorStop(0, e === 'angry' ? `rgba(245, 108, 102, ${cheekAlpha})` : `rgba(255, 136, 166, ${cheekAlpha})`);
        cg.addColorStop(0.65, `rgba(255, 152, 178, ${cheekAlpha * 0.45})`);
        cg.addColorStop(1, 'rgba(255, 152, 178, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(bx, 594, 106, 64, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Extra anime/ACNH blush lines on shy!
    if (e === 'shy') {
      ctx.strokeStyle = 'rgba(232, 92, 126, 0.68)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      [146, 878].forEach((bx) => {
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(bx + k * 28 - 10, 608);
          ctx.lineTo(bx + k * 28 + 10, 582);
          ctx.stroke();
        }
      });
    }

    // ---------------------------------------------------------
    // B. Signature Pastel Mint-Aqua Eyebrows (Dynamically Posed!)
    // ---------------------------------------------------------
    const browCfg = {
      neutral:   { dyL: 0,   dyR: 0,   rotL: -0.14, rotR:  0.14 },
      happy:     { dyL: -24, dyR: -24, rotL: -0.22, rotR:  0.22 },
      glee:      { dyL: -30, dyR: -30, rotL: -0.24, rotR:  0.24 },
      shy:       { dyL: -10, dyR: -10, rotL:  0.22, rotR: -0.22 },
      surprised: { dyL: -42, dyR: -42, rotL: -0.20, rotR:  0.20 },
      angry:     { dyL:  36, dyR:  36, rotL:  0.42, rotR: -0.42 },
      thinking:  { dyL: -28, dyR:  14, rotL: -0.20, rotR: -0.16 },
      proud:     { dyL: -22, dyR: -22, rotL: -0.16, rotR:  0.16 },
      worried:   { dyL:  16, dyR:  16, rotL: -0.34, rotR:  0.34 },
      sad:       { dyL:  20, dyR:  20, rotL: -0.38, rotR:  0.38 },
      sleepy:    { dyL:  24, dyR:  24, rotL: -0.06, rotR:  0.06 },
      mischief:  { dyL:  16, dyR: -16, rotL:  0.28, rotR:  0.22 },
    }[e] || { dyL: 0, dyR: 0, rotL: -0.14, rotR: 0.14 };

    [
      { x: bxL, dy: browCfg.dyL, rot: browCfg.rotL },
      { x: bxR, dy: browCfg.dyR, rot: browCfg.rotR },
    ].forEach((b) => {
      ctx.save();
      ctx.translate(b.x, by + b.dy);
      ctx.rotate(b.rot);
      // Soft aqua gradient pill matching official ACNH Flurry pastel mint brows
      const bg = ctx.createLinearGradient(0, -34, 0, 34);
      bg.addColorStop(0, '#adf2ec');
      bg.addColorStop(1, '#84ddd5');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 88, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(104, 185, 178, 0.25)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    });

    // ---------------------------------------------------------
    // C. Ultra-Expressive ACNH Eyes (Eye Tracking + Smooth 3-Stage Blink!)
    // ---------------------------------------------------------
    const eyeTargets = [
      { ex: exL, dir: -1 },
      { ex: exR, dir: 1 },
    ];

    eyeTargets.forEach(({ ex, dir }) => {
      // 1) Pure closed / special geometric expressions
      if (e === 'happy') {
        // Joyful thick curved ACNH '^ ^' smiling arcs
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 24;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey + 34, 78, 1.14 * Math.PI, 1.86 * Math.PI);
        ctx.stroke();
        // Cute outer lash flick on smiling eye
        ctx.beginPath();
        ctx.moveTo(ex + dir * 68, ey + 2);
        ctx.lineTo(ex + dir * 94, ey - 14);
        ctx.stroke();
        return;
      }

      if (e === 'worried') {
        // Flustered ACNH '> <' squeezed eyes
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - dir * 56, ey - 48);
        ctx.lineTo(ex + dir * 48, ey);
        ctx.lineTo(ex - dir * 56, ey + 48);
        ctx.stroke();
        return;
      }

      if (e === 'surprised') {
        // Iconic ACNH Flurry blank white shocked eyes (pure white 'O O', zero black pupil!)
        const jitterX = Math.sin(time * 36) * 2.0;
        const jitterY = Math.cos(time * 32) * 1.5;
        // Cute upturned outer eyelash flick
        ctx.fillStyle = '#331222';
        ctx.beginPath();
        ctx.moveTo(ex + dir * 64 + jitterX, ey - 46 + jitterY);
        ctx.quadraticCurveTo(ex + dir * 112 + jitterX, ey - 54 + jitterY, ex + dir * 118 + jitterX, ey - 94 + jitterY);
        ctx.quadraticCurveTo(ex + dir * 102 + jitterX, ey - 14 + jitterY, ex + dir * 56 + jitterX, ey - 8 + jitterY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 15;
        ctx.beginPath();
        ctx.ellipse(ex + jitterX, ey + jitterY, 88, 102, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        return;
      }

      // Compute smooth eyelid closure (from blinkAmt OR sleepy drowsiness)
      const sleepyLid = e === 'sleepy' ? (0.72 + Math.sin(time * 1.4) * 0.22) : 0;
      const lidClose = Math.max(blinkAmt, sleepyLid);

      if (lidClose >= 0.90) {
        // Peaceful closed sleeping / blinking curved eye arc
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (e === 'sleepy') {
          ctx.arc(ex, ey - 10, 74, 0.16 * Math.PI, 0.84 * Math.PI);
        } else {
          ctx.arc(ex, ey + 24, 74, 1.16 * Math.PI, 1.84 * Math.PI);
        }
        ctx.stroke();
        return;
      }

      // 2) Full Glossy Dark-Plum ACNH Eye with Live Gaze Tracking!
      const rx = 86;
      const ry = e === 'glee' ? 104 : 96;

      // Iconic ACNH upturned outer eyelash flick
      ctx.fillStyle = '#331222';
      ctx.beginPath();
      ctx.moveTo(ex + dir * 64, ey - 42);
      ctx.quadraticCurveTo(ex + dir * 116, ey - 50, ex + dir * 122, ey - 94);
      ctx.quadraticCurveTo(ex + dir * 108, ey - 10, ex + dir * 56, ey - 2);
      ctx.closePath();
      ctx.fill();

      // Subtle white sclera rim (classic ACNH normal villager look!)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();

      // Clean bright sclera background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex - rx - 4, ey - ry - 4, rx * 2 + 8, ry * 2 + 8);

      // Compute dynamic gaze shift (shy glances slightly right, thinking glances up-right, mischief glances sideways)
      let gx = lookX;
      let gy = lookY;
      if (e === 'shy') { gx = 0.45 + lookX * 0.35; gy = 0.20; }
      else if (e === 'thinking') { gx = 0.55; gy = -0.45; }
      else if (e === 'mischief') { gx = 0.50; gy = 0.05; }
      else if (e === 'sad') { gx = lookX * 0.4; gy = 0.28; }

      const ix = ex + gx * 22;
      const iy = ey + gy * 18;

      // Deep glossy plum-espresso iris matching official Flurry render
      const ig = ctx.createRadialGradient(ix, iy - 12, 10, ix, iy + 8, rx * 1.05);
      ig.addColorStop(0, '#1e0813');
      ig.addColorStop(0.65, '#3a1326');
      ig.addColorStop(1, '#5e233f');
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.ellipse(ix, iy, rx * 0.90, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      // Catchlights / Sparkling Stars / Watery Tears!
      if (e === 'proud' || e === 'glee') {
        const spin = Math.sin(time * 4.5) * 0.14;
        ctx.fillStyle = e === 'proud' ? '#fff4b0' : '#ffffff';
        drawStar(ctx, ix - 6, iy - 10, 48, 17, spin, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ix + 34, iy + 36, 13, 0, Math.PI * 2);
        ctx.fill();
        if (e === 'glee') {
          ctx.beginPath();
          ctx.arc(ix - 34, iy + 30, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (e === 'sad') {
        // Large glistening upper catchlight + shimmering translucent tear pool at lower lid!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ix - 18, iy - 24, 30, 34, -0.18, 0, Math.PI * 2);
        ctx.fill();
        const wobble = Math.sin(time * 7) * 4;
        const tg = ctx.createLinearGradient(ex, ey + 28, ex, ey + ry);
        tg.addColorStop(0, 'rgba(165, 224, 255, 0.15)');
        tg.addColorStop(0.45, 'rgba(185, 236, 255, 0.85)');
        tg.addColorStop(1, 'rgba(235, 250, 255, 0.96)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 64 + wobble * 0.4, rx * 0.92, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 22, ey + 56 + wobble * 0.5, 11, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Classic Nintendo Switch ACNH Flurry glossy upper white highlight + soft lower crescent!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ix - 16, iy - 26, 30, 35, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ix + 26, iy + 28, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 222, 236, 0.26)';
        ctx.beginPath();
        ctx.ellipse(ix + 6, iy + 52, 36, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Upper Eyelid Mask: use TRUE transparent alpha cut (destination-out) on overlay canvas
      // so 100% of Hunyuan 3D's real plush fur & PBR lighting shows seamlessly right up to the lash line!
      if (e === 'angry') {
        ctx.save();
        ctx.globalCompositeOperation = transparent ? 'destination-out' : 'source-over';
        ctx.fillStyle = FUR_BASE_HEX;
        ctx.beginPath();
        ctx.moveTo(ex - rx - 20, ey - ry - 20);
        ctx.lineTo(ex + rx + 20, ey - ry - 20);
        ctx.lineTo(ex + dir * (rx + 20), ey - 40);
        ctx.lineTo(ex - dir * (rx + 20), ey + 18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 20;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex + dir * rx, ey - 38);
        ctx.lineTo(ex - dir * rx, ey + 14);
        ctx.stroke();
      } else if (e === 'mischief') {
        ctx.save();
        ctx.globalCompositeOperation = transparent ? 'destination-out' : 'source-over';
        ctx.fillStyle = FUR_BASE_HEX;
        ctx.fillRect(ex - rx - 15, ey - ry - 15, rx * 2 + 30, ry * 0.80);
        ctx.restore();
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(ex - rx, ey - ry + ry * 0.78);
        ctx.quadraticCurveTo(ex, ey - ry + ry * 0.62, ex + rx, ey - ry + ry * 0.78);
        ctx.stroke();
      } else if (lidClose > 0.04) {
        const lidH = lidClose * (ry * 2.02);
        ctx.save();
        ctx.globalCompositeOperation = transparent ? 'destination-out' : 'source-over';
        ctx.fillStyle = FUR_BASE_HEX;
        ctx.fillRect(ex - rx - 15, ey - ry - 15, rx * 2 + 30, lidH + 15);
        ctx.restore();
        ctx.strokeStyle = '#331222';
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.moveTo(ex - rx, ey - ry + lidH);
        ctx.quadraticCurveTo(ex, ey - ry + lidH + 22, ex + rx, ey - ry + lidH);
        ctx.stroke();
      }

      ctx.restore();

      // Subtle crisp lower-rim eye outline (only on fully open non-clipped eyes)
      if (e !== 'angry' && e !== 'mischief' && lidClose <= 0.04) {
        ctx.strokeStyle = 'rgba(51, 18, 34, 0.35)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    // ---------------------------------------------------------
    // D. Live 5-Shape Animalese Lip-Sync & Expressive Hamster Mouth!
    // ---------------------------------------------------------
    ctx.strokeStyle = '#63372f';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (mouthOpen > 0) {
      // Dynamic syllable-synced open hamster mouth!
      const isBig = mouthOpen >= 2;
      const mRx = mouthVowel === 3 ? (isBig ? 38 : 28) : (isBig ? 54 : 38);
      const mRy = mouthVowel === 3 ? (isBig ? 46 : 34) : (isBig ? 48 : 30);
      ctx.fillStyle = '#cf5a6b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      if (mouthVowel === 1 || e === 'happy' || e === 'glee') {
        // Bright open 'D' smile
        ctx.moveTo(cx - mRx, my - 12);
        ctx.lineTo(cx + mRx, my - 12);
        ctx.quadraticCurveTo(cx + mRx, my + mRy + 18, cx, my + mRy + 18);
        ctx.quadraticCurveTo(cx - mRx, my + mRy + 18, cx - mRx, my - 12);
      } else {
        ctx.ellipse(cx, my + 8, mRx, mRy, 0, 0, Math.PI * 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cute pink tongue highlight
      ctx.fillStyle = '#f28ca0';
      ctx.beginPath();
      ctx.ellipse(cx, my + mRy * 0.45 + 6, mRx * 0.58, mRy * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e === 'happy' || e === 'glee') {
      // Big joyful pink D-smile
      ctx.fillStyle = '#d96476';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 58, my - 12);
      ctx.quadraticCurveTo(cx, my - 4, cx + 58, my - 12);
      ctx.quadraticCurveTo(cx + 52, my + 60, cx, my + 62);
      ctx.quadraticCurveTo(cx - 52, my + 60, cx - 58, my - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f595a8';
      ctx.beginPath();
      ctx.ellipse(cx, my + 34, 32, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e === 'surprised') {
      // Shocked oval 'O' mouth
      ctx.fillStyle = '#c95666';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.ellipse(cx, my + 12, 38, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (e === 'angry') {
      // Fierce shouting / gritted angry mouth
      ctx.fillStyle = '#c84d5b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 52, my + 24);
      ctx.quadraticCurveTo(cx, my - 24, cx + 52, my + 24);
      ctx.quadraticCurveTo(cx, my + 48, cx - 52, my + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e === 'thinking' || e === 'sleepy') {
      // Cute tiny 'o' mouth
      ctx.fillStyle = '#cf6d79';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.ellipse(cx, my + 10, 22, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (e === 'worried' || e === 'sad') {
      // Quivering wavy '~' or downturned frown
      ctx.lineWidth = 15;
      ctx.beginPath();
      if (e === 'sad') {
        ctx.arc(cx, my + 42, 48, 1.18 * Math.PI, 1.82 * Math.PI);
      } else {
        ctx.moveTo(cx - 52, my + 18);
        ctx.quadraticCurveTo(cx - 26, my - 4, cx, my + 16);
        ctx.quadraticCurveTo(cx + 26, my + 34, cx + 52, my + 12);
      }
      ctx.stroke();
    } else if (e === 'mischief') {
      // Playful cheeky lopsided cat grin
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(cx - 56, my + 8);
      ctx.quadraticCurveTo(cx - 10, my + 32, cx + 18, my + 8);
      ctx.quadraticCurveTo(cx + 46, my + 28, cx + 68, my - 10);
      ctx.stroke();
    } else {
      // Signature official ACNH Flurry ':3' double-arc hamster smile!
      ctx.lineWidth = 16;
      const r = e === 'proud' ? 46 : 42;
      ctx.beginPath();
      ctx.arc(cx - r, my - 4, r, 0.14 * Math.PI, 0.90 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + r, my - 4, r, 0.10 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
    }

    tex.needsUpdate = true;
  }

  render('neutral', {});
  return { tex, render };
}

// ============================================================
// 3. Authentic Nintendo Switch ACNH 3D Reaction VFX Rig!
//    - Joy / Happy / Glee: 6 spinning 3D pastel sakura/daisy flowers
//    - Angry:              6 puffing 3D white steam spheres shooting left & right
//    - Surprised / Shock:  8 crisp 3D radial exclamation shock wedges
//    - Worried:            3 glossy 3D cyan sweat drops arcing off temple
//    - Sleepy:             1 glossy translucent 3D sleep bubble expanding near nose
//    - Shy:                4 rising 3D pink hearts
//    - Proud:              5 twinkling golden 3D diamond stars
//    - Sad:                2 falling translucent 3D teardrops
//    - Thinking:           1 glowing golden 3D lightbulb spark
// ============================================================
function createReactionVfxRig() {
  const group = new THREE.Group();

  // 1) 6 Pastel 3D Flowers (Happy / Joy / Glee)
  const flowerGroup = new THREE.Group();
  const petalCols = [0xffb7ce, 0xffe48f, 0xb8e8ff, 0xffc6a8, 0xd8c2ff, 0xa8e6cf];
  const flowerItems = [];
  for (let i = 0; i < 6; i++) {
    const fg = new THREE.Group();
    const pMat = new THREE.MeshStandardMaterial({ color: petalCols[i], roughness: 0.45, emissive: petalCols[i], emissiveIntensity: 0.25 });
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), pMat);
      pet.scale.set(1.2, 0.9, 0.45);
      pet.position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0);
      fg.add(pet);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff5a8 }));
    fg.add(core);
    flowerGroup.add(fg);
    flowerItems.push({ obj: fg, baseAng: (i / 6) * Math.PI * 2 });
  }
  flowerGroup.visible = false;
  group.add(flowerGroup);

  // 2) 6 Puffing 3D White Steam Clouds (Angry / Aggravation)
  const steamGroup = new THREE.Group();
  const steamItems = [];
  for (let i = 0; i < 6; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095, 1), mat);
    steamGroup.add(mesh);
    steamItems.push({ mesh, mat, side: i % 2 === 0 ? -1 : 1, phase: (i % 3) / 3 });
  }
  steamGroup.visible = false;
  group.add(steamGroup);

  // 3) 8 Crisp 3D Radial Shock Lines (Surprised / Shocked — warm golden-amber contrast!)
  const shockGroup = new THREE.Group();
  const shockItems = [];
  const shockMat = new THREE.MeshBasicMaterial({ color: 0xffc845 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const w = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 4), shockMat);
    w.rotation.z = a - Math.PI / 2;
    shockGroup.add(w);
    shockItems.push({ mesh: w, ang: a });
  }
  shockGroup.visible = false;
  group.add(shockGroup);

  // 4) 3 Glossy 3D Cyan Sweat Drops (Worried / Distress)
  const sweatGroup = new THREE.Group();
  const sweatItems = [];
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x7fd8ff, roughness: 0.12, clearcoat: 1.0, transparent: true, opacity: 0.92 });
    const drop = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.11, 10), mat);
    sweatGroup.add(drop);
    sweatItems.push({ mesh: drop, mat, phase: i / 3 });
  }
  sweatGroup.visible = false;
  group.add(sweatGroup);

  // 5) Translucent Glossy 3D Sleep Bubble (Sleepy)
  const sleepBubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff5ff, roughness: 0.05, metalness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.58,
  });
  const sleepBubble = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), sleepBubbleMat);
  sleepBubble.position.set(0.02, 0.72, 0.42);
  sleepBubble.visible = false;
  group.add(sleepBubble);

  // 6) 4 Rising Pink Hearts (Shy)
  const heartGroup = new THREE.Group();
  const heartItems = [];
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, 0.03);
  heartShape.bezierCurveTo(0, 0.06, -0.05, 0.06, -0.05, 0.02);
  heartShape.bezierCurveTo(-0.05, -0.02, 0, -0.04, 0, -0.065);
  heartShape.bezierCurveTo(0, -0.04, 0.05, -0.02, 0.05, 0.02);
  heartShape.bezierCurveTo(0.05, 0.06, 0, 0.06, 0, 0.03);
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.02, bevelEnabled: false });
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xff7da0, emissive: 0xff5a88, emissiveIntensity: 0.35, roughness: 0.4, transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(heartGeo, mat);
    heartGroup.add(mesh);
    heartItems.push({ mesh, mat, phase: i / 4, side: i % 2 === 0 ? -1 : 1 });
  }
  heartGroup.visible = false;
  group.add(heartGroup);

  // 7) 5 Golden 3D Twinkling Stars (Proud / Mischief)
  const starGroup = new THREE.Group();
  const starItems = [];
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffe270, emissive: 0xffbe30, emissiveIntensity: 0.6, roughness: 0.25 });
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), mat);
    starGroup.add(mesh);
    starItems.push({ mesh, mat, baseAng: (i / 5) * Math.PI * 2 });
  }
  starGroup.visible = false;
  group.add(starGroup);

  // 8) 2 Falling 3D Teardrops (Sad)
  const tearGroup = new THREE.Group();
  const tearItems = [];
  for (let i = 0; i < 2; i++) {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x9ce2ff, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), mat);
    mesh.scale.set(0.85, 1.35, 0.85);
    tearGroup.add(mesh);
    tearItems.push({ mesh, mat, side: i === 0 ? -1 : 1, phase: i * 0.5 });
  }
  tearGroup.visible = false;
  group.add(tearGroup);

  // 9) Glowing Golden Lightbulb / Curiosity Orb (Thinking)
  const thinkGroup = new THREE.Group();
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff2a6, emissive: 0xffcc44, emissiveIntensity: 0.8, roughness: 0.2 })
  );
  const bulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x9aa6b2, metalness: 0.5, roughness: 0.4 }));
  bulbBase.position.y = -0.08;
  thinkGroup.add(bulb, bulbBase);
  thinkGroup.position.set(0.42, 1.38, 0.08);
  thinkGroup.visible = false;
  group.add(thinkGroup);

  let elapsed = 0;

  function update(dt, expr, active = true) {
    elapsed += dt;
    const e = expr === 'smile' ? 'happy' : (expr === 'shock' ? 'surprised' : expr);

    flowerGroup.visible = active && (e === 'happy' || e === 'glee');
    steamGroup.visible  = active && e === 'angry';
    shockGroup.visible  = active && e === 'surprised';
    sweatGroup.visible  = active && e === 'worried';
    sleepBubble.visible = active && e === 'sleepy';
    heartGroup.visible  = active && e === 'shy';
    starGroup.visible   = active && (e === 'proud' || e === 'mischief' || e === 'glee');
    tearGroup.visible   = active && e === 'sad';
    thinkGroup.visible  = active && e === 'thinking';

    if (flowerGroup.visible) {
      for (const f of flowerItems) {
        const a = f.baseAng + elapsed * 1.9;
        const r = 0.54 + Math.sin(elapsed * 3.5 + f.baseAng) * 0.06;
        f.obj.position.set(Math.cos(a) * r, 1.10 + Math.sin(elapsed * 2.8 + f.baseAng) * 0.14, Math.sin(a) * r * 0.45 + 0.08);
        f.obj.rotation.z = elapsed * 2.5 + f.baseAng;
        const sc = 0.78 + Math.sin(elapsed * 4.5 + f.baseAng) * 0.22;
        f.obj.scale.setScalar(sc);
      }
    }

    if (steamGroup.visible) {
      for (const s of steamItems) {
        const p = (elapsed * 1.45 + s.phase) % 1.0;
        s.mesh.position.set(s.side * (0.36 + p * 0.56), 1.08 + p * 0.34, 0.04 + Math.sin(p * 6) * 0.05);
        const sc = Math.sin(p * Math.PI) * 1.25;
        s.mesh.scale.setScalar(Math.max(0.01, sc));
        s.mat.opacity = (1 - p) * 0.88;
      }
    }

    if (shockGroup.visible) {
      const pulse = (elapsed * 2.2) % 1.0;
      const rad = 0.52 + Math.sin(pulse * Math.PI) * 0.18;
      for (const sh of shockItems) {
        sh.mesh.position.set(Math.cos(sh.ang) * rad, 1.04 + Math.sin(sh.ang) * rad * 0.78, 0.12);
        sh.mesh.scale.setScalar(0.7 + Math.sin(pulse * Math.PI) * 0.5);
      }
    }

    if (sweatGroup.visible) {
      for (const sw of sweatItems) {
        const p = (elapsed * 1.3 + sw.phase) % 1.0;
        sw.mesh.position.set(0.32 + p * 0.36, 1.18 + Math.sin(p * Math.PI) * 0.22 - p * 0.25, 0.18);
        sw.mesh.rotation.z = -0.6 - p * 1.1;
        sw.mat.opacity = (1 - p) * 0.92;
      }
    }

    if (sleepBubble.visible) {
      const breath = 0.5 + 0.5 * Math.sin(elapsed * 2.1);
      const sc = 0.55 + breath * 0.85;
      sleepBubble.scale.setScalar(sc);
      sleepBubble.position.set(0.02, 0.74 + breath * 0.04, 0.38 + breath * 0.05);
    }

    if (heartGroup.visible) {
      for (const h of heartItems) {
        const p = (elapsed * 0.85 + h.phase) % 1.0;
        h.mesh.position.set(h.side * (0.34 + Math.sin(p * 5 + h.phase * 6) * 0.10), 0.92 + p * 0.62, 0.16);
        const sc = Math.sin(p * Math.PI) * 1.35;
        h.mesh.scale.setScalar(Math.max(0.01, sc));
        h.mat.opacity = (1 - p) * 0.9;
      }
    }

    if (starGroup.visible) {
      const col = e === 'mischief' ? 0xd08aff : 0xffe270;
      for (const st of starItems) {
        st.mat.color.setHex(col);
        st.mat.emissive.setHex(col);
        const a = st.baseAng + elapsed * 2.2;
        const r = 0.46;
        st.mesh.position.set(Math.cos(a) * r, 1.30 + Math.sin(elapsed * 3.2 + st.baseAng) * 0.10, Math.sin(a) * r);
        st.mesh.rotation.y = elapsed * 3.5;
        st.mesh.scale.setScalar(0.65 + Math.abs(Math.sin(elapsed * 5 + st.baseAng)) * 0.55);
      }
    }

    if (tearGroup.visible) {
      for (const tr of tearItems) {
        const p = (elapsed * 1.15 + tr.phase) % 1.0;
        tr.mesh.position.set(tr.side * 0.17, 0.86 - p * 0.34, 0.32 + p * 0.06);
        tr.mat.opacity = Math.sin(p * Math.PI) * 0.9;
      }
    }

    if (thinkGroup.visible) {
      thinkGroup.position.y = 1.36 + Math.sin(elapsed * 3.5) * 0.06;
      const sc = 0.92 + Math.sin(elapsed * 5.0) * 0.12;
      thinkGroup.scale.setScalar(sc);
    }
  }

  return { group, update };
}

// ============================================================
// 4. Procedural Fallback Sweater Texture (only if flurry.glb absent)
// ============================================================
function makeSweaterTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#faf5f1'; ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = '#d9262c'; ctx.fillRect(0, 0, 1024, 345);
  for (let x = 64; x < 1024; x += 128) {
    ctx.fillStyle = '#1f8a58';
    [-38, 38].forEach(dx => {
      ctx.save(); ctx.translate(x + dx, 124); ctx.rotate(dx < 0 ? -0.35 : 0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#faf5e4';
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.save(); ctx.translate(x + Math.cos(a) * 22, 112 + Math.sin(a) * 14); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#f4bf2a';
    ctx.beginPath(); ctx.ellipse(x, 112, 14, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CLIP_KEYWORDS = {
  idle:      ['idle', 'stand', 'wait', 'breath'],
  walk:      ['walk', 'run', 'step', 'move', 'waddle'],
  happy:     ['happy', 'joy', 'cheer', 'wave', 'celebrate', 'dance', 'smile', 'glee', 'proud'],
  talk:      ['talk', 'speak', 'chat', 'say', 'thinking', 'shy', 'mischief'],
  sleepy:    ['sleep', 'snooze', 'nap', 'rest', 'sad'],
  surprised: ['surprise', 'shock', 'jump', 'startle', 'worried'],
  angry:     ['angry', 'mad', 'stomp', 'fume'],
};

export function createFlurryActor(hasGlb = false, faceTextureUrls = {}) {
  // 1) Dynamic 60fps Transparent Curved Face Rig (for our upgraded skinned flurry.glb!)
  const overlayFaceRig = createAcnhFaceCanvasRig(true);
  // 2) Fallback opaque face rig (only if no flurry.glb exists)
  const fallbackFaceRig = createAcnhFaceCanvasRig(false);
  const sweaterTex = makeSweaterTex();

  const root = new THREE.Group();
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  // Fallback procedural mesh (hidden once flurry.glb finishes loading)
  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xfbf7f4, roughness: 0.90 });
  const pinkEar  = new THREE.MeshStandardMaterial({ color: 0xff5ca8, roughness: 0.70 });
  const mintPaw  = new THREE.MeshStandardMaterial({ color: 0x9ce7e1, roughness: 0.84 });
  const redSlv   = new THREE.MeshStandardMaterial({ color: 0xde232c, roughness: 0.82 });

  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.19, 0.03), new THREE.Vector2(0.30, 0.14),
    new THREE.Vector2(0.33, 0.28), new THREE.Vector2(0.30, 0.43), new THREE.Vector2(0.22, 0.51), new THREE.Vector2(0.01, 0.54),
  ], 32);
  torsoGeo.rotateY(Math.PI);
  const torso = new THREE.Mesh(torsoGeo, new THREE.MeshStandardMaterial({ map: sweaterTex, roughness: 0.86 }));
  torso.position.y = 0.12; torso.castShadow = true; bodyRoot.add(torso);

  const headGroup = new THREE.Group(); headGroup.position.y = 0.56;
  const headGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.26, 0.03), new THREE.Vector2(0.38, 0.14),
    new THREE.Vector2(0.40, 0.25), new THREE.Vector2(0.36, 0.40), new THREE.Vector2(0.29, 0.52),
    new THREE.Vector2(0.17, 0.61), new THREE.Vector2(0.01, 0.65),
  ], 36);
  headGeo.rotateY(Math.PI);
  const headMat = new THREE.MeshStandardMaterial({ map: fallbackFaceRig.tex, roughness: 0.88 });
  const headMesh = new THREE.Mesh(headGeo, headMat); headMesh.castShadow = true; headGroup.add(headMesh);
  bodyRoot.add(headGroup);

  const earL = new THREE.Group(), earR = new THREE.Group();
  [-1, 1].forEach((sx, idx) => {
    const eg = idx === 0 ? earL : earR;
    eg.position.set(sx * 0.25, 0.57, 0.01); eg.rotation.set(0.06, sx * -0.14, sx * -0.30);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.148, 18, 14), whiteFur); outer.scale.set(1, 1.06, 0.5);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.102, 16, 12), pinkEar); inner.scale.set(1, 1.03, 0.34); inner.position.set(0, -0.005, 0.048);
    eg.add(outer, inner); headGroup.add(eg);
  });
  const armL = new THREE.Group(), armR = new THREE.Group();
  [-1, 1].forEach((sx, idx) => {
    const p = idx === 0 ? armL : armR;
    p.position.set(sx * 0.29, 0.51, 0.03);
    const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.10, 6, 12), redSlv); sl.position.set(sx * 0.06, -0.06, 0); sl.rotation.z = sx * 0.62;
    const pw = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), mintPaw); pw.position.set(sx * 0.145, -0.135, 0.025);
    p.add(sl, pw); bodyRoot.add(p);
  });
  const legL = new THREE.Group(), legR = new THREE.Group();
  [-1, 1].forEach((sx, idx) => {
    const p = idx === 0 ? legL : legR;
    p.position.set(sx * 0.14, 0.18, 0.01);
    const ft = new THREE.Mesh(new THREE.CapsuleGeometry(0.070, 0.09, 6, 12), mintPaw); ft.position.y = -0.09;
    p.add(ft); bodyRoot.add(p);
  });
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), whiteFur); tail.position.set(0, 0.22, -0.31); bodyRoot.add(tail);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshBasicMaterial({ color: 0x263c50, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03;
  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 1.38, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hitbox.position.y = 0.68; hitbox.userData.isFlurry = true;
  root.add(shadow, hitbox);
  root.traverse(o => { if (o.isMesh) o.userData.isFlurry = true; });

  // Floating 2D Emote Icon Sprite
  const EMOTE_CACHE = {};
  function getEmoteTex(symbol, fg = '#d96b88') {
    const k = symbol + fg;
    if (EMOTE_CACHE[k]) return EMOTE_CACHE[k];
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath(); ctx.arc(64, 58, 42, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(42, 90); ctx.lineTo(30, 112); ctx.lineTo(58, 96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(38, 62, 84, 0.14)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = fg; ctx.font = '700 46px "Segoe UI", "PingFang SC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(symbol, 64, 60);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    EMOTE_CACHE[k] = tex; return tex;
  }
  const emoteMat = new THREE.SpriteMaterial({ map: getEmoteTex('♪'), transparent: true, opacity: 0, depthTest: false });
  const emoteSprite = new THREE.Sprite(emoteMat);
  emoteSprite.position.set(0.46, 1.36, 0.06); emoteSprite.scale.set(0.01, 0.01, 1);
  root.add(emoteSprite);

  // Authentic Nintendo Switch 3D Reaction VFX Rig!
  const vfxRig = createReactionVfxRig();
  root.add(vfxRig.group);

  // ============================================================
  // Live 60fps State: Real Bones + Smooth Blink + Gaze + Lip-Sync + Spring Ears!
  // ============================================================
  let mixer = null;
  const clipActions = {};
  let activeAction = null;
  let activeIntent = '';
  const rigBones = {}; // { Root, Torso, Head, Ear_L, Ear_R, Arm_L, Arm_R, Leg_L, Leg_R }
  const boneRestRot = {}; // Rest Euler rotations recorded on GLB load
  const appliedOff = {
    Head:  { x: 0, y: 0, z: 0 },
    Ear_L: { x: 0, y: 0, z: 0 },
    Ear_R: { x: 0, y: 0, z: 0 },
    Arm_L: { x: 0, y: 0, z: 0 },
    Arm_R: { x: 0, y: 0, z: 0 },
  };
  function clearAppliedOffsets() {
    for (const [bn, off] of Object.entries(appliedOff)) {
      const b = rigBones[bn];
      if (!b) continue;
      b.rotation.x -= off.x; b.rotation.y -= off.y; b.rotation.z -= off.z;
      off.x = 0; off.y = 0; off.z = 0;
    }
  }
  function addBoneOffset(bn, dx, dy, dz) {
    const b = rigBones[bn];
    const off = appliedOff[bn];
    if (!b || !off) return;
    b.rotation.x += dx; b.rotation.y += dy; b.rotation.z += dz;
    off.x += dx; off.y += dy; off.z += dz;
  }

  let currentExpr = 'neutral';
  let mouthOpen = 0;
  let mouthVowel = 0;
  let targetGazeX = 0, targetGazeY = 0;
  let curGazeX = 0, curGazeY = 0;
  let saccadeTimer = 1.6, saccadeX = 0, saccadeY = 0;

  // Natural smooth 3-stage eyelid blink state machine
  let blinkCountdown = 2.6;
  let blinkPhase = 0; // 0 = idle open, >0 = animating through 0 -> 1 -> 0 over 0.24s
  let forcedBlink = false;
  let blinkAmt = 0;

  // Secondary spring physics for ears & reaction energy
  let earSpringPos = 0, earSpringVel = 0;
  let reactionBurstTime = 0;
  let vfxEnabled = true;
  let animTime = 0;
  let faceRedrawAccum = 0;
  let faceDirty = true;

  function resolveClipIntent(intent) {
    const key = (intent || 'idle').toLowerCase();
    if (clipActions[key]) return key;
    for (const [k, kws] of Object.entries(CLIP_KEYWORDS)) {
      if (kws.includes(key) && clipActions[k]) return k;
    }
    if (clipActions.idle) return 'idle';
    const keys = Object.keys(clipActions);
    return keys.length ? keys[0] : '';
  }

  const tmpLocal = new THREE.Vector3();

  const actor = {
    root, bodyRoot, headGroup, headMat, earL, earR, armL, armR, legL, legR, tail,
    emoteSprite, emoteMat, getEmoteTex,
    glbRoot: null,
    hasRigAnimations: false,
    hasDynamicOverlayFace: false,
    hasMorphTargets: false,

    setExpression(expr, opts = null) {
      const next = expr || 'neutral';
      if (next !== currentExpr) {
        currentExpr = next;
        reactionBurstTime = 0;
        earSpringVel += 6.5; // Joyful ear jiggle impulse on every expression change!
        faceDirty = true;
      }
      if (opts) {
        if (typeof opts.blink === 'boolean') forcedBlink = opts.blink;
        if (typeof opts.mouthOpen === 'number') mouthOpen = opts.mouthOpen;
        if (typeof opts.lookX === 'number') targetGazeX = THREE.MathUtils.clamp(opts.lookX, -1, 1);
        if (typeof opts.lookY === 'number') targetGazeY = THREE.MathUtils.clamp(opts.lookY, -1, 1);
        faceDirty = true;
      }
    },

    setFaceState(opts = {}) {
      if (typeof opts.blink === 'boolean') forcedBlink = opts.blink;
      if (typeof opts.mouthOpen === 'number') {
        mouthOpen = opts.mouthOpen;
        if (mouthOpen > 0) mouthVowel = (mouthVowel + 1) % 5;
      }
      if (typeof opts.lookX === 'number') targetGazeX = THREE.MathUtils.clamp(opts.lookX, -1, 1);
      if (typeof opts.lookY === 'number') targetGazeY = THREE.MathUtils.clamp(opts.lookY, -1, 1);
      faceDirty = true;
    },

    // Feed a 3D world position (e.g. Cloud Courier or Camera) so Flurry's eyes & Head bone truly look at you!
    setGazeTargetWorld(worldPos) {
      if (!worldPos) return;
      tmpLocal.copy(worldPos);
      root.worldToLocal(tmpLocal);
      // In Flurry's local space, +Z is forward, +X is her left (screen-right when facing camera), +Y is up
      const distZ = Math.max(0.45, tmpLocal.z);
      const yaw = Math.atan2(tmpLocal.x, distZ);
      const pitch = Math.atan2(tmpLocal.y - 0.85, Math.hypot(tmpLocal.x, distZ));
      targetGazeX = THREE.MathUtils.clamp(yaw / 0.85, -1, 1);
      targetGazeY = THREE.MathUtils.clamp(-pitch / 0.65, -0.75, 0.75);
    },

    setVfxActive(flag) { vfxEnabled = Boolean(flag); },

    playClip(intent, fadeSec = 0.24) {
      if (!mixer) return;
      const resolved = resolveClipIntent(intent);
      if (!resolved || resolved === activeIntent) return;
      const next = clipActions[resolved];
      if (!next) return;
      next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (activeAction && activeAction !== next) activeAction.crossFadeTo(next, fadeSec, true);
      activeAction = next;
      activeIntent = resolved;
    },

    update(dt) {
      animTime += dt;
      reactionBurstTime += dt;
      // Remove previous frame's procedural bone offsets cleanly BEFORE AnimationMixer evaluates!
      clearAppliedOffsets();
      if (mixer) mixer.update(dt);

      const e = currentExpr === 'smile' ? 'happy' : (currentExpr === 'shock' ? 'surprised' : currentExpr);

      // 1) Organic Natural 3-Stage Blinking (with occasional double-blink!)
      if (forcedBlink) {
        blinkAmt = THREE.MathUtils.lerp(blinkAmt, 1.0, Math.min(1, dt * 22));
      } else {
        blinkCountdown -= dt;
        if (blinkCountdown <= 0 && blinkPhase === 0) {
          blinkPhase = 0.001;
          blinkCountdown = Math.random() < 0.18 ? 0.34 : (2.3 + Math.random() * 2.9);
        }
        if (blinkPhase > 0) {
          blinkPhase += dt * 4.5; // ~220ms natural blink curve
          if (blinkPhase >= 1.0) { blinkPhase = 0; blinkAmt = 0; }
          else blinkAmt = Math.sin(blinkPhase * Math.PI);
        } else {
          blinkAmt = THREE.MathUtils.lerp(blinkAmt, 0, Math.min(1, dt * 18));
        }
      }

      // 2) Smooth Eye-Tracking + Micro-Saccades
      saccadeTimer -= dt;
      if (saccadeTimer <= 0) {
        saccadeTimer = 1.4 + Math.random() * 2.2;
        saccadeX = (Math.random() - 0.5) * 0.22;
        saccadeY = (Math.random() - 0.5) * 0.12;
      }
      curGazeX = THREE.MathUtils.lerp(curGazeX, THREE.MathUtils.clamp(targetGazeX + saccadeX * 0.5, -1, 1), Math.min(1, dt * 10));
      curGazeY = THREE.MathUtils.lerp(curGazeY, THREE.MathUtils.clamp(targetGazeY + saccadeY * 0.5, -0.8, 0.8), Math.min(1, dt * 10));

      // 3) Layered Real Bone Physics & Extra Reaction Poses ON TOP OF AnimationMixer (zero drift!)
      const earTarget = (e === 'surprised' || e === 'happy' || e === 'glee' || e === 'proud') ? -0.14
        : (e === 'worried' || e === 'sad' || e === 'sleepy') ? 0.22
        : (e === 'angry') ? 0.12 : 0;
      const springForce = (earTarget - earSpringPos) * 140 - earSpringVel * 12;
      earSpringVel += springForce * dt;
      earSpringPos = THREE.MathUtils.clamp(earSpringPos + earSpringVel * dt, -0.32, 0.35);

      let hx = curGazeY * 0.10, hy = curGazeX * 0.18, hz = 0;
      if (e === 'thinking')      { hz += 0.20 + Math.sin(animTime * 2.2) * 0.03; hx -= 0.06; }
      else if (e === 'shy')      { hz += Math.sin(animTime * 4.5) * 0.14; hx += 0.08; }
      else if (e === 'sad')      { hx += 0.16 + Math.sin(animTime * 2.0) * 0.03; hz += Math.sin(animTime * 1.8) * 0.05; }
      else if (e === 'mischief') { hz -= 0.14; hy += 0.12; }
      else if (e === 'proud')    { hx -= 0.08; hz += Math.sin(animTime * 5.0) * 0.06; }
      else if (e === 'worried')  { hz += Math.sin(animTime * 18.0) * 0.04; }
      addBoneOffset('Head', hx, hy, hz);
      addBoneOffset('Ear_L', 0, 0, earSpringPos);
      addBoneOffset('Ear_R', 0, 0, -earSpringPos);

      if (e === 'shy') {
        const wig = Math.sin(animTime * 7.5) * 0.12;
        addBoneOffset('Arm_L', -0.35, 0, -0.38 - wig);
        addBoneOffset('Arm_R', -0.35, 0,  0.38 - wig);
      } else if (e === 'thinking') {
        addBoneOffset('Arm_R', -0.45, 0, 0.72);
      } else if (e === 'proud' || e === 'glee') {
        const cheer = Math.sin(animTime * 11) * 0.18;
        addBoneOffset('Arm_L', 0, 0,  0.65 + cheer);
        addBoneOffset('Arm_R', 0, 0, -0.65 - cheer);
      } else if (e === 'sad' || e === 'worried') {
        addBoneOffset('Arm_L', 0, 0, -0.20);
        addBoneOffset('Arm_R', 0, 0,  0.20);
      }

      // 4) Refresh 1024x1024 Dynamic Face Canvas smoothly (~30fps when animated or immediately when dirty!)
      faceRedrawAccum += dt;
      const needsAnimTick = (blinkPhase > 0) || (mouthOpen > 0) || ['surprised', 'sleepy', 'proud', 'glee', 'sad', 'shy'].includes(e) || Math.abs(targetGazeX - curGazeX) > 0.015;
      if (faceDirty || (needsAnimTick && faceRedrawAccum >= 0.032)) {
        faceRedrawAccum = 0;
        faceDirty = false;
        const faceParams = {
          blinkAmt,
          mouthOpen,
          mouthVowel,
          lookX: curGazeX,
          lookY: curGazeY,
          blushBoost: 0.5 + 0.5 * Math.sin(animTime * 3.8),
          time: animTime,
        };
        if (actor.hasDynamicOverlayFace) overlayFaceRig.render(currentExpr, faceParams);
        else fallbackFaceRig.render(currentExpr, faceParams);
      }

      // 5) Update Authentic 3D Nintendo ACNH Reaction VFX!
      vfxRig.update(dt, currentExpr, vfxEnabled);
    },
  };

  // Load upgraded 9-bone skinned flurry.glb with seamless curved FlurryFaceOverlay material!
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
        if (o.isBone) rigBones[o.name] = o;
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true; o.userData.isFlurry = true;

        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          if (m.name === 'FlurryFaceOverlay') {
            // Bind our 1024x1024 live 60fps curved transparent ACNH face canvas!
            m.map = overlayFaceRig.tex;
            m.transparent = true;
            m.alphaTest = 0.01;
            m.depthWrite = false;
            m.polygonOffset = true;
            m.polygonOffsetFactor = -1;
            m.polygonOffsetUnits = -1;
            m.roughness = 0.88;
            m.metalness = 0.0;
            m.needsUpdate = true;
            o.castShadow = false; // Overlay decals never self-shadow!
            o.renderOrder = 2;
            actor.hasDynamicOverlayFace = true;
          } else {
            // Body material: crisp no-mipmap UV filtering so zero red seam bleed!
            for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
              if (m[k] && m[k].image) {
                m[k].generateMipmaps = false;
                m[k].minFilter = THREE.LinearFilter;
                m[k].magFilter = THREE.LinearFilter;
                m[k].needsUpdate = true;
              }
            }
            if ('roughness' in m) m.roughness = Math.max(0.62, m.roughness);
            m.needsUpdate = true;
          }
        }
      });

      if (Array.isArray(gltf.animations) && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        for (const clip of gltf.animations) {
          const lower = (clip.name || '').toLowerCase();
          const act = mixer.clipAction(clip);
          let matched = false;
          for (const [intent, kws] of Object.entries(CLIP_KEYWORDS)) {
            if (!clipActions[intent] && kws.some(kw => lower.includes(kw))) {
              clipActions[intent] = act;
              matched = true;
            }
          }
          if (!matched && !clipActions.idle) clipActions.idle = act;
        }
        actor.hasRigAnimations = Object.keys(clipActions).length > 0;
        actor.playClip('idle', 0);
      }

      bodyRoot.visible = false;
      const glbRoot = new THREE.Group(); glbRoot.add(model);
      root.add(glbRoot);
      actor.glbRoot = glbRoot;
      faceDirty = true;
    }).catch(() => {});
  }

  return actor;
}
