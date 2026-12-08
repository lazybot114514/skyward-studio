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
      angry:     [[540, 0.08], [460, 0.09], [520, 0.08], [410, 0.14]],
      shock:     [[680, 0.05], [1340, 0.15]],
      smile:     [[784, 0.09], [988, 0.09], [1175, 0.16]],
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

export function playAngrySteamSound(enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2400, now);
    hp.frequency.exponentialRampToValueAtTime(1100, now + 0.20);
    hp.Q.setValueAtTime(1.4, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.09, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    src.connect(hp); hp.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + 0.23);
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
// 2. Authentic ACNH Flurry (雪美) Live Dynamic Face Renderer
//    Modeled on official ACNH Flurry: plum-black glossy eyes with
//    outer lashes, mint-aqua oval brows, soft peach muzzle, real-time
//    lip-sync mouth animation, blinking, and 8 vivid ACNH reactions!
// ============================================================
function createFlurryFaceRig() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Pre-bake velvety plush fur base once so live redraws take < 1ms
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = 1024;
  baseCanvas.height = 512;
  const bctx = baseCanvas.getContext('2d');
  const bgGrad = bctx.createLinearGradient(0, 0, 0, 512);
  bgGrad.addColorStop(0, '#fcf8f5');
  bgGrad.addColorStop(0.55, '#faf5f1');
  bgGrad.addColorStop(1, '#f4ebe5');
  bctx.fillStyle = bgGrad;
  bctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 650; i++) {
    bctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.34)' : 'rgba(226,205,196,0.13)';
    bctx.beginPath();
    bctx.arc((i * 197) % 1024, (i * 131) % 512, 1.8 + (i % 4), 0, Math.PI * 2);
    bctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  let lastKey = '';

  function render(expr = 'neutral', opts = {}) {
    const { blink = false, mouthOpen = 0, lookX = 0, lookY = 0 } = opts;
    const lx = Math.round(lookX * 10);
    const ly = Math.round(lookY * 10);
    const key = `${expr}|${blink ? 1 : 0}|${mouthOpen}|${lx}|${ly}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.drawImage(baseCanvas, 0, 0);
    const cx = 512;

    // 1) Rosy cheek blush (richer in shy/happy/proud, subtle warmth in neutral)
    const blushAlpha = expr === 'shy' ? 0.80 : (expr === 'happy' || expr === 'proud') ? 0.50 : expr === 'surprised' ? 0.22 : 0.16;
    [cx - 126, cx + 126].forEach(bx => {
      const cg = ctx.createRadialGradient(bx, 304, 4, bx, 304, 46);
      cg.addColorStop(0, `rgba(255, 126, 152, ${blushAlpha})`);
      cg.addColorStop(1, 'rgba(255, 126, 152, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(bx, 304, 46, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      if (expr === 'shy') {
        ctx.strokeStyle = 'rgba(235, 92, 124, 0.78)';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        [-16, 0, 16].forEach(dx => {
          ctx.beginPath();
          ctx.moveTo(bx + dx - 6, 315);
          ctx.lineTo(bx + dx + 6, 293);
          ctx.stroke();
        });
      }
    });

    // 2) Signature ACNH Flurry soft rosy-peach oval muzzle
    const mz = ctx.createRadialGradient(cx, 336, 14, cx, 336, 86);
    mz.addColorStop(0, 'rgba(244, 164, 148, 0.94)');
    mz.addColorStop(0.62, 'rgba(244, 178, 164, 0.72)');
    mz.addColorStop(1, 'rgba(250, 245, 241, 0)');
    ctx.fillStyle = mz;
    ctx.beginPath();
    ctx.ellipse(cx, 336, 80, 60, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3) Expressive Mouth + Real-Time Lip-Sync while talking!
    ctx.strokeStyle = '#6c3e36';
    ctx.fillStyle = '#e06b79';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (mouthOpen > 0 && expr !== 'sleepy') {
      // Live Animal Crossing talking mouth (alternates small 'o' and cheerful 'D')
      if (mouthOpen === 2) {
        ctx.beginPath();
        ctx.arc(cx, 326, 28, 0.08 * Math.PI, 0.92 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f59aa4';
        ctx.beginPath();
        ctx.ellipse(cx, 344, 15, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(cx, 336, 15, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (expr === 'surprised') {
      ctx.beginPath();
      ctx.ellipse(cx, 340, 17, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'happy' || expr === 'proud') {
      ctx.beginPath();
      ctx.arc(cx, 324, 31, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f7a1aa';
      ctx.beginPath();
      ctx.ellipse(cx, 344, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (expr === 'worried') {
      ctx.beginPath();
      ctx.moveTo(cx - 24, 346);
      ctx.quadraticCurveTo(cx - 10, 332, cx, 342);
      ctx.quadraticCurveTo(cx + 10, 332, cx + 24, 346);
      ctx.stroke();
    } else if (expr === 'thinking') {
      ctx.beginPath();
      ctx.moveTo(cx - 18, 340);
      ctx.quadraticCurveTo(cx + 2, 332, cx + 20, 342);
      ctx.stroke();
    } else if (expr === 'sleepy') {
      ctx.fillStyle = '#e58894';
      ctx.beginPath();
      ctx.ellipse(cx, 338, 12, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Iconic ACNH ':3' hamster smile from flurry.png
      ctx.beginPath();
      ctx.arc(cx - 22, 331, 22, 0.14 * Math.PI, 0.92 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 22, 331, 22, 0.08 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
    }

    // 4) Iconic Mint-Aqua Eyebrows (highly expressive tilt & height!)
    [cx - 86, cx + 86].forEach((ex, idx) => {
      const dir = idx === 0 ? -1 : 1;
      let rot = dir * 0.08;
      let ey = 166;
      if (expr === 'worried') { rot = -dir * 0.36; ey = 178; }
      else if (expr === 'surprised') { rot = dir * 0.16; ey = 144; }
      else if (expr === 'happy' || expr === 'proud') { rot = dir * 0.15; ey = 158; }
      else if (expr === 'shy') { rot = -dir * 0.22; ey = 174; }
      else if (expr === 'thinking') { ey = idx === 0 ? 176 : 150; rot = idx === 0 ? -0.06 : 0.26; }
      else if (expr === 'sleepy') { rot = -dir * 0.18; ey = 180; }

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(rot);
      const bg = ctx.createRadialGradient(0, -2, 4, 0, 0, 38);
      bg.addColorStop(0, '#9cf3ea');
      bg.addColorStop(1, '#7de0d7');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 5) Sweatdrop accent for worried reaction
    if (expr === 'worried') {
      const sx = cx + 148, sy = 196;
      ctx.fillStyle = '#7ac7f5';
      ctx.strokeStyle = '#4794cc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 22);
      ctx.quadraticCurveTo(sx + 18, sy + 6, sx, sy + 18);
      ctx.quadraticCurveTo(sx - 18, sy + 6, sx, sy - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx - 4, sy + 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6) Authentic ACNH Flurry Eyes
    const effectiveExpr = blink ? 'blink' : expr;
    [cx - 88, cx + 88].forEach((ex, idx) => {
      const dir = idx === 0 ? -1 : 1;

      if (effectiveExpr === 'blink') {
        // Gentle curved blink lash
        ctx.strokeStyle = '#381525';
        ctx.lineWidth = 10.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, 232, 32, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      } else if (effectiveExpr === 'happy' || effectiveExpr === 'shy') {
        // Bright joyful / bashful crescent smile eyes (^ ^) with cute outer lashes
        ctx.strokeStyle = '#381525';
        ctx.lineWidth = 11.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, 256, 33, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
        // Cute lash flick at outer corner
        ctx.beginPath();
        ctx.moveTo(ex + dir * 28, 240);
        ctx.lineTo(ex + dir * 42, 230);
        ctx.stroke();
      } else if (effectiveExpr === 'sleepy') {
        // Droopy half-closed sleepy eyes
        ctx.strokeStyle = '#381525';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, 230, 30, 0.14 * Math.PI, 0.86 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = 'rgba(56, 21, 37, 0.18)';
        ctx.beginPath();
        ctx.arc(ex, 230, 26, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.fill();
      } else if (effectiveExpr === 'worried') {
        // Flustered > < eyes
        ctx.strokeStyle = '#381525';
        ctx.lineWidth = 11.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - dir * 24, 218);
        ctx.lineTo(ex + dir * 18, 240);
        ctx.lineTo(ex - dir * 24, 262);
        ctx.stroke();
      } else if (effectiveExpr === 'surprised') {
        // ACNH Shocked eyes: wide white sclera + tiny pinpoint pupil!
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#381525';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(ex, 238, 37, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#290d1b';
        ctx.beginPath();
        ctx.arc(ex, 238, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 4, 233, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Signature ACNH Flurry plum-black glossy eyes with upturned outer eyelash
        ctx.fillStyle = '#3c1528';
        ctx.beginPath();
        ctx.moveTo(ex + dir * 26, 218);
        ctx.quadraticCurveTo(ex + dir * 50, 214, ex + dir * 52, 195);
        ctx.quadraticCurveTo(ex + dir * 48, 234, ex + dir * 24, 238);
        ctx.fill();

        const eg = ctx.createRadialGradient(ex, 236, 4, ex, 244, 40);
        eg.addColorStop(0, '#1f0914');
        eg.addColorStop(0.68, '#381224');
        eg.addColorStop(1, '#581f39');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(ex, 240, 35, 38, 0, 0, Math.PI * 2);
        ctx.fill();

        if (effectiveExpr === 'proud') {
          // Sparkling golden star inside eyes!
          ctx.fillStyle = '#fff5b8';
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            const r = k % 2 === 0 ? 22 : 8.5;
            const px = ex + Math.cos(a) * r, py = 236 + Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex + 15, 256, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const shiftX = (effectiveExpr === 'thinking' ? 14 : -6) + lookX * 12;
          const shiftY = (effectiveExpr === 'thinking' ? -12 : -9) + lookY * 8;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(ex + shiftX, 238 + shiftY, 13.5, 15.5, -0.18, 0, Math.PI * 2);
          ctx.fill();
          // Subtle bottom soft gloss crescent (just like ACNH official render!)
          ctx.fillStyle = 'rgba(255, 232, 242, 0.28)';
          ctx.beginPath();
          ctx.ellipse(ex + 4, 260, 14, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    tex.needsUpdate = true;
  }

  render('neutral');
  return { tex, render };
}

function makeSweaterTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  // Soft white fur visible below sweater hem
  ctx.fillStyle = '#faf5f1'; ctx.fillRect(0, 0, 1024, 512);
  // Vivid ACNH crimson-red knitted daisy sweater
  const sg = ctx.createLinearGradient(0, 0, 0, 355);
  sg.addColorStop(0, '#e4252e');
  sg.addColorStop(1, '#c91b23');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, 1024, 352);

  // Fine knit rib pattern
  ctx.strokeStyle = 'rgba(135, 10, 18, 0.22)'; ctx.lineWidth = 3;
  for (let x = 0; x < 1024; x += 18) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 352); ctx.stroke();
  }
  // Collar embroidered daisies matching official flurry.png
  for (let x = 64; x < 1024; x += 128) {
    // Striped teal-green leaves
    ctx.fillStyle = '#1f8a58';
    [-38, 38].forEach(dx => {
      ctx.save(); ctx.translate(x + dx, 124); ctx.rotate(dx < 0 ? -0.35 : 0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#53be88'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
      ctx.restore();
    });
    // Creamy white petals
    ctx.fillStyle = '#faf5e4';
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      ctx.save(); ctx.translate(x + Math.cos(a) * 22, 112 + Math.sin(a) * 14); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Golden daisy center
    ctx.fillStyle = '#f4bf2a';
    ctx.beginPath(); ctx.ellipse(x, 112, 14, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Sweater bottom hem rib
  ctx.fillStyle = '#b4161e'; ctx.fillRect(0, 342, 1024, 12);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

export function createFlurryActor(hasGlb = false, faceTextureUrls = {}) {
  const faceRig = createFlurryFaceRig();
  const sweaterTex = makeSweaterTex();

  const root = new THREE.Group();
  const bodyRoot = new THREE.Group(); // Used for whole-body squash & stretch without distorting shadow
  root.add(bodyRoot);

  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xfbf7f4, roughness: 0.90 });
  const pinkEar  = new THREE.MeshStandardMaterial({ color: 0xff5ca8, roughness: 0.70 });
  const mintPaw  = new THREE.MeshStandardMaterial({ color: 0x9ce7e1, roughness: 0.84 });
  const redSlv   = new THREE.MeshStandardMaterial({ color: 0xde232c, roughness: 0.82 });

  // Plump ACNH hamster torso (fallback when no flurry.glb is present)
  const torsoGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.19, 0.03), new THREE.Vector2(0.30, 0.14),
    new THREE.Vector2(0.33, 0.28), new THREE.Vector2(0.30, 0.43), new THREE.Vector2(0.22, 0.51), new THREE.Vector2(0.01, 0.54),
  ], 36);
  torsoGeo.rotateY(Math.PI);
  const torso = new THREE.Mesh(torsoGeo, new THREE.MeshStandardMaterial({ map: sweaterTex, roughness: 0.86 }));
  torso.position.y = 0.12; torso.castShadow = true; torso.receiveShadow = true;
  bodyRoot.add(torso);

  const headGroup = new THREE.Group(); headGroup.position.y = 0.56;
  const headGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0.00), new THREE.Vector2(0.26, 0.03), new THREE.Vector2(0.38, 0.14),
    new THREE.Vector2(0.40, 0.25), new THREE.Vector2(0.36, 0.40), new THREE.Vector2(0.29, 0.52),
    new THREE.Vector2(0.17, 0.61), new THREE.Vector2(0.01, 0.65),
  ], 40);
  headGeo.rotateY(Math.PI);
  const headMat = new THREE.MeshStandardMaterial({ map: faceRig.tex, roughness: 0.88 });
  const headMesh = new THREE.Mesh(headGeo, headMat); headMesh.castShadow = true; headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  function makeEar(sx) {
    const earG = new THREE.Group();
    earG.position.set(sx * 0.25, 0.57, 0.01);
    earG.rotation.set(0.06, sx * -0.14, sx * -0.30);
    const outer = new THREE.Mesh(new THREE.SphereGeometry(0.148, 22, 18), whiteFur);
    outer.scale.set(1.0, 1.06, 0.50); outer.castShadow = true;
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.102, 18, 14), pinkEar);
    inner.scale.set(1.0, 1.03, 0.34); inner.position.set(0, -0.005, 0.048);
    earG.add(outer, inner);
    headGroup.add(earG);
    return earG;
  }
  const earL = makeEar(-1), earR = makeEar(1);
  bodyRoot.add(headGroup);

  function makeArm(sx) {
    const p = new THREE.Group(); p.position.set(sx * 0.29, 0.51, 0.03);
    const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.10, 8, 14), redSlv);
    sl.position.set(sx * 0.06, -0.06, 0); sl.rotation.z = sx * 0.62; sl.castShadow = true;
    const pw = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), mintPaw);
    pw.position.set(sx * 0.145, -0.135, 0.025); pw.castShadow = true;
    p.add(sl, pw);
    bodyRoot.add(p);
    return p;
  }
  const armL = makeArm(-1), armR = makeArm(1);

  function makeLeg(sx) {
    const p = new THREE.Group(); p.position.set(sx * 0.135, 0.18, 0.01);
    const upper = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), whiteFur);
    upper.position.y = -0.03; upper.castShadow = true;
    const ft = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.075, 8, 14), mintPaw);
    ft.position.y = -0.095; ft.castShadow = true;
    p.add(upper, ft);
    bodyRoot.add(p);
    return p;
  }
  const legL = makeLeg(-1), legR = makeLeg(1);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), whiteFur);
  tail.position.set(0, 0.22, -0.31); tail.castShadow = true;
  bodyRoot.add(tail);

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.39, 24), new THREE.MeshBasicMaterial({ color: 0x263c50, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03;
  const hitbox = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 1.40, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hitbox.position.y = 0.70; hitbox.userData.isFlurry = true;
  root.add(shadow, hitbox);
  root.traverse(o => { if (o.isMesh) o.userData.isFlurry = true; });

  // Floating Animal Crossing reaction emote bubble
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
  emoteSprite.position.set(0.48, 1.42, 0.06); emoteSprite.scale.set(0.01, 0.01, 1);
  root.add(emoteSprite);

  // Route B: Rigged GLB AnimationMixer + Morph Targets (BlendShapes) + Optional Face-Material Texture Swap
  let currentExpr = 'neutral';
  let currentFaceOpts = { blink: false, mouthOpen: 0, lookX: 0, lookY: 0 };
  let mixer = null;
  let clipActions = {};
  let activeAction = null;
  let activeIntent = '';
  const morphMeshes = [];
  const glbFaceMats = [];
  const glbOrigMaps = new Map();
  const loadedFaceTextures = {};
  const texLoader = new THREE.TextureLoader();

  const CLIP_KEYWORDS = {
    idle:      ['idle', 'stand', 'breath', 'wait'],
    walk:      ['walk', 'run', 'move', 'jog'],
    happy:     ['happy', 'joy', 'wave', 'greet', 'cheer', 'clap', 'smile'],
    proud:     ['proud', 'dance', 'victory', 'flourish', 'jump'],
    angry:     ['angry', 'mad', 'stomp', 'rage', 'aggravat'],
    shock:     ['shock', 'surprised', 'gasp', 'startle'],
    shy:       ['shy', 'bashful', 'blush'],
    surprised: ['shock', 'surprised', 'gasp', 'startle'],
    thinking:  ['think', 'curious', 'wonder'],
    worried:   ['worried', 'sad', 'cry', 'distress', 'scared'],
    sleepy:    ['sleep', 'snooze', 'yawn', 'doze', 'sit'],
    talk:      ['talk', 'speak', 'chat'],
  };

  const MORPH_KEYWORDS = {
    blink:     ['blink', 'eyeblinkleft', 'eyeblinkright', 'eyesclosed', 'eye_close'],
    mouthOpen: ['mouthopen', 'jawopen', 'talk', 'aa', 'oh', 'mouth_open'],
    happy:     ['happy', 'smile', 'joy', 'mouthsmileleft', 'mouthsmileright'],
    shy:       ['shy', 'blush', 'bashful'],
    surprised: ['surprised', 'shock', 'eyewideleft', 'eyewideright'],
    thinking:  ['think', 'curious', 'browinnerup'],
    proud:     ['proud', 'smug', 'wink'],
    worried:   ['worried', 'sad', 'cry', 'frown', 'browdownleft', 'browdownright'],
    sleepy:    ['sleepy', 'sleep', 'drowsy', 'eyesquintleft', 'eyesquintright'],
  };

  function resolveClipIntent(intent) {
    if (clipActions[intent]) return intent;
    if ((intent === 'smile' || intent === 'proud') && clipActions.happy) return 'happy';
    if (intent === 'surprised' && clipActions.shock) return 'shock';
    if (intent === 'talk' && clipActions.happy) return 'happy';
    if (clipActions.idle) return 'idle';
    const keys = Object.keys(clipActions);
    return keys.length ? keys[0] : '';
  }

  // Only swap Flurry's GLB face for the 3 iconic ACNH expressions:
  // shock (震惊白眼), angry (生气怒眼), smile (开心笑眼). Default returns to 100% original map!
  function resolveIconicFaceKey(expr) {
    if (expr === 'shock' || expr === 'surprised') return 'shock';
    if (expr === 'angry') return 'angry';
    if (expr === 'smile' || expr === 'happy' || expr === 'proud') return 'smile';
    return 'neutral';
  }

  function applyGlbFaceTexture(expr) {
    if (!glbFaceMats.length) return;
    const key = resolveIconicFaceKey(expr);
    const customTex = (key !== 'neutral') ? loadedFaceTextures[key] : null;
    for (const m of glbFaceMats) {
      const targetTex = customTex || glbOrigMaps.get(m) || m.map;
      if (targetTex && m.map !== targetTex) {
        m.map = targetTex;
        m.needsUpdate = true;
      }
    }
  }

  const actor = {
    root, bodyRoot, headGroup, headMat, earL, earR, armL, armR, legL, legR, tail, emoteSprite, emoteMat, getEmoteTex,
    glbRoot: null,
    hasRigAnimations: false,
    hasMorphTargets: false,
    setExpression(expr, opts = null) {
      currentExpr = expr || 'neutral';
      if (opts) currentFaceOpts = { ...currentFaceOpts, ...opts };
      faceRig.render(currentExpr, currentFaceOpts);
      applyGlbFaceTexture(currentExpr);
    },
    setFaceState(opts = {}) {
      currentFaceOpts = { ...currentFaceOpts, ...opts };
      faceRig.render(currentExpr, currentFaceOpts);
      applyGlbFaceTexture(currentExpr);
    },
    playClip(intent, fadeSec = 0.24) {
      if (!mixer) return;
      const resolved = resolveClipIntent(intent);
      if (!resolved || resolved === activeIntent) return;
      const next = clipActions[resolved];
      if (!next) return;
      next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      if (activeAction && activeAction !== next) {
        activeAction.crossFadeTo(next, fadeSec, true);
      }
      activeAction = next;
      activeIntent = resolved;
    },
    update(dt) {
      if (mixer) mixer.update(dt);
      // Smoothly drive Morph Targets (BlendShapes) on rigged GLB meshes if present
      if (morphMeshes.length) {
        for (const item of morphMeshes) {
          const { influences, map } = item;
          for (let i = 0; i < influences.length; i++) {
            const target = item.targets[i] || 0;
            influences[i] = THREE.MathUtils.lerp(influences[i], target, Math.min(1, dt * 14));
          }
          item.targets.fill(0);
          if (currentFaceOpts.blink && map.blink) map.blink.forEach(idx => { item.targets[idx] = 1; });
          if (currentFaceOpts.mouthOpen && map.mouthOpen) {
            const amp = currentFaceOpts.mouthOpen === 2 ? 0.9 : 0.45;
            map.mouthOpen.forEach(idx => { item.targets[idx] = amp; });
          }
          if (currentExpr !== 'neutral' && map[currentExpr]) {
            map[currentExpr].forEach(idx => { item.targets[idx] = 1; });
          }
        }
      }
    },
  };

  // Preload the 3 iconic ACNH face textures (shock / angry / smile) with crisp no-mipmap UV filtering
  for (const [k, url] of Object.entries(faceTextureUrls || {})) {
    if (!['shock', 'angry', 'smile'].includes(k)) continue;
    texLoader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true;
      loadedFaceTextures[k] = t;
      if (resolveIconicFaceKey(currentExpr) === k) applyGlbFaceTexture(currentExpr);
    });
  }

  // Seamless GLB auto-upgrade whenever assets/flurry.glb exists (supports both static & fully rigged GLBs!)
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

        // Collect Morph Targets (BlendShapes) if present on this mesh
        if (o.morphTargetDictionary && o.morphTargetInfluences) {
          const map = {};
          for (const [mName, mIdx] of Object.entries(o.morphTargetDictionary)) {
            const lower = mName.toLowerCase();
            for (const [role, kws] of Object.entries(MORPH_KEYWORDS)) {
              if (kws.some(kw => lower.includes(kw))) {
                (map[role] ||= []).push(mIdx);
              }
            }
          }
          if (Object.keys(map).length > 0) {
            morphMeshes.push({ influences: o.morphTargetInfluences, targets: new Float32Array(o.morphTargetInfluences.length), map });
            actor.hasMorphTargets = true;
          }
        }

        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (!m) continue;
          // Preserve untouched original base map for neutral, and allow iconic expression swap!
          if (m.map && !glbOrigMaps.has(m)) {
            glbOrigMaps.set(m, m.map);
            glbFaceMats.push(m);
          }
          // Prevent UV-atlas mipmap bleed on xatlas body textures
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

      // Bind THREE.AnimationMixer automatically if this GLB carries skeletal animations!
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
      applyGlbFaceTexture(currentExpr);
    }).catch(() => {});
  }

  return actor;
}
