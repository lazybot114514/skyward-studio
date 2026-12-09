import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EMAIL_PRESETS,
  fetchImapInbox,
  testImapConnection,
  fetchLiveFeed,
  discoverMcpTools,
  callMcpToolAndNormalize,
} from './connectors.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8789);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_FILE = path.join(__dirname, 'data.json');
const EXAMPLE_FILE = path.join(__dirname, 'data.example.json');
const SECRETS_FILE = path.join(__dirname, 'secrets.local.json');
const ASSETS_DIR = path.join(__dirname, 'assets');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
};

const LLM_PRESETS = {
  deepseek:   { name: 'DeepSeek',       baseUrl: 'https://api.deepseek.com/v1',                     model: 'deepseek-chat' },
  openai:     { name: 'OpenAI',         baseUrl: 'https://api.openai.com/v1',                       model: 'gpt-4o-mini' },
  dashscope:  { name: '通义千问 (阿里)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  moonshot:   { name: 'Kimi (Moonshot)',baseUrl: 'https://api.moonshot.cn/v1',                      model: 'moonshot-v1-8k' },
  siliconflow:{ name: '硅基流动',        baseUrl: 'https://api.siliconflow.cn/v1',                   model: 'Qwen/Qwen2.5-7B-Instruct' },
  ollama:     { name: '本地 Ollama',     baseUrl: 'http://127.0.0.1:11434/v1',                       model: 'qwen2.5:7b' },
  custom:     { name: '自定义 OpenAI 兼容', baseUrl: '',                                              model: '' },
};

const STARTER_UNLOCKED = [
  'kyoto_sakura', 'kyoto_lantern', 'kyoto_pool', 'kyoto_crane',
  'nordic_tree', 'nordic_bench', 'kyoto_postbox', 'future_observatory',
];

const ACHIEVEMENTS = [
  { id: 'ach_inbox_zero',   name: '收件箱清零大师', desc: '单日累计标记 5 封真实邮件已读',       rewardItems: ['kyoto_torii', 'nordic_coffee'],     bonusBells: 40, check: (s) => (s.emailsRead || 0) >= 5 },
  { id: 'ach_ontime_hero',  name: '零超时守约者',   desc: '按时完成 2 个带截止时间的进行中任务', rewardItems: ['future_holo', 'jiangnan_pavilion'], bonusBells: 60, check: (s) => (s.onTimeTasks || 0) >= 2 },
  { id: 'ach_daily_clear',  name: '今日事今日毕',   desc: '累计完成 5 条待办或进行中任务',       rewardItems: ['jiangnan_moongate', 'nordic_fireplace'], bonusBells: 50, check: (s) => ((s.todosDone || 0) + (s.tasksDone || 0)) >= 5 },
  { id: 'ach_news_hunter',  name: '前沿信息捕手',   desc: '累计阅读 5 篇实时资讯并标为已读',     rewardItems: ['future_weather_orb', 'kyoto_windchime'], bonusBells: 40, check: (s) => (s.newsRead || 0) >= 5 },
  { id: 'ach_architect',    name: '云端架构师',     desc: '扩建出第 5 块自定义空岛',             rewardItems: ['nordic_windmill', 'future_ecopod'], bonusBells: 50, check: (s, data) => (data.islands || []).length >= 5 },
];

function readSecrets() {
  try { if (fs.existsSync(SECRETS_FILE)) return JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf8').replace(/^\uFEFF/, '')); } catch {}
  return {};
}
function writeSecrets(obj) {
  fs.writeFileSync(SECRETS_FILE, JSON.stringify(obj, null, 2), 'utf8');
}

function defaultProgression() {
  return {
    bells: 60, // Welcome starter Cloud Bells so user can try unlocking right away!
    unlocked: [...STARTER_UNLOCKED],
    achievements: [],
    stats: { emailsRead: 0, newsRead: 0, todosDone: 0, tasksDone: 0, onTimeTasks: 0, todayKey: '', todayEmailRewards: 0, todayNewsRewards: 0 },
  };
}

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    if (fs.existsSync(EXAMPLE_FILE)) fs.copyFileSync(EXAMPLE_FILE, DATA_FILE);
    else fs.writeFileSync(DATA_FILE, JSON.stringify({ updatedAt: '', islands: [], progression: defaultProgression() }, null, 2), 'utf8');
  }
}

function defaultFlurryMood() {
  return {
    val: 68,          // 0..100 autonomous mood value (never manually editable!)
    state: 'calm',    // 'happy' | 'calm' | 'sleepy' | 'anxious' | 'grumpy'
    reason: '在云端晒太阳发呆中~',
    lastSlotKey: '',
    lastDriftTs: 0,
    lastPetTs: 0,
    grumpyUntilTs: 0, // brief temper auto-recovers smoothly so it never annoys the user!
    updatedAt: '',
  };
}

const MOOD_STATE_META = {
  happy:   { label: '元气开心', icon: '✿' },
  calm:    { label: '松弛发呆', icon: '☁' },
  sleepy:  { label: '犯困打盹', icon: '💤' },
  anxious: { label: '紧张催促', icon: '⚡' },
  grumpy:  { label: '气鼓鼓',   icon: '💢' },
};

const RANDOM_MOOD_EVENTS = [
  { delta:  +9, reason: '看到远处的云像棉花糖，心情变甜啦~' },
  { delta:  +6, reason: '空岛的微风吹得毛茸茸的，好舒服！' },
  { delta:  -9, reason: '突然想起昨天掉地上的小瓜子，有点委屈…' },
  { delta: -12, reason: '在岛上转了一圈有点晕乎，莫名气鼓鼓！' },
  { delta:  +5, reason: '听见风铃响了一声，觉得今天会很顺利~' },
  { delta:  -7, reason: '肚子咕噜叫了一声，好想吃小零食…' },
];

function computeFlurryMoodState(data, nowMs = Date.now()) {
  if (!data.flurryMood || typeof data.flurryMood !== 'object') data.flurryMood = defaultFlurryMood();
  const m = data.flurryMood;
  let dirty = false;
  const d = new Date(nowMs);
  const hr = d.getHours() + d.getMinutes() / 60;
  const dayStr = d.toISOString().slice(0, 10);

  // 0) Auto-cool-down: brief grumpy temper ALWAYS heals naturally after ~25 seconds!
  if (m.grumpyUntilTs && nowMs >= m.grumpyUntilTs) {
    m.grumpyUntilTs = 0;
    if ((m.val ?? 68) < 58) m.val = 64;
    m.reason = '深呼吸了一下，已经消气啦~';
    dirty = true;
  } else if (!m.grumpyUntilTs && (m.val ?? 68) < 42 && m.lastDriftTs && (nowMs - m.lastDriftTs >= 60000)) {
    m.val = 60;
    m.reason = '晒了会儿太阳，心情慢慢变好啦~';
    m.lastDriftTs = nowMs;
    dirty = true;
  }

  // 1) Fixed time-of-day checkpoints (triggers once per time window per day!)
  let slot = '';
  if (hr >= 7.0 && hr < 9.5) slot = 'morning';
  else if (hr >= 12.5 && hr < 14.5) slot = 'noon_nap';
  else if (hr >= 17.5 && hr < 19.5) slot = 'evening';
  else if (hr >= 22.5 || hr < 5.5) slot = 'late_night';

  const slotKey = slot ? `${dayStr}|${slot}` : '';
  if (slotKey && m.lastSlotKey !== slotKey) {
    m.lastSlotKey = slotKey;
    if (slot === 'morning') {
      if (Math.random() < 0.32) {
        m.val = Math.max(24, Math.min(42, (m.val || 65) - 18));
        m.reason = '刚睡醒有点小起床气，还没开机呢…';
      } else {
        m.val = Math.min(92, (m.val || 65) + 12);
        m.reason = '清晨空气真好，早安元气满满！';
      }
    } else if (slot === 'noon_nap') {
      m.val = Math.max(40, Math.min(62, (m.val || 65) - 8));
      m.reason = '午后暖洋洋的，困得想啃瓜子打盹…';
    } else if (slot === 'evening') {
      m.val = Math.min(88, (m.val || 65) + 8);
      m.reason = '傍晚的云像橘子汽水一样，好惬意呀~';
    } else if (slot === 'late_night') {
      m.val = Math.max(42, Math.min(60, (m.val || 65) - 6));
      m.reason = '夜深啦，小仓鼠眼皮打架中，岛主早点睡哦…';
    }
    m.lastDriftTs = nowMs;
    dirty = true;
  }

  // 2) Periodic organic random mood weather (every ~12 minutes)
  if (!m.lastDriftTs) {
    m.lastDriftTs = nowMs;
    dirty = true;
  } else if (nowMs - m.lastDriftTs >= 12 * 60000) {
    m.lastDriftTs = nowMs;
    const ev = RANDOM_MOOD_EVENTS[Math.floor(Math.random() * RANDOM_MOOD_EVENTS.length)];
    m.val = Math.max(15, Math.min(98, Math.round((m.val ?? 68) + ev.delta)));
    m.reason = ev.reason;
    dirty = true;
  }

  // 3) Derive autonomous mood state from score + live workspace pressure + time window
  let urgentTasks = 0;
  let unreadMails = 0;
  for (const isl of (data.islands || [])) {
    const t = isl.connector?.type;
    const items = isl.items || [];
    if (t === 'tasks') {
      urgentTasks += items.filter(it => it.dueAt && (new Date(it.dueAt).getTime() - nowMs) <= 30 * 60000).length;
    } else if (t === 'email') {
      unreadMails += items.filter(it => !it.read).length;
    }
  }

  const val = Math.max(0, Math.min(100, Math.round(Number(m.val ?? 68))));
  m.val = val;

  let nextState = 'calm';
  if (val < 36) {
    nextState = 'grumpy';
  } else if (urgentTasks > 0) {
    nextState = 'anxious';
    if (!m.reason || m.reason.includes('晒太阳') || m.reason.includes('微风')) {
      m.reason = `有 ${urgentTasks} 个快到点的任务在闪红灯，有点紧张！`;
    }
  } else if (slot === 'late_night' || (slot === 'noon_nap' && val < 72)) {
    nextState = 'sleepy';
  } else if (val >= 72) {
    nextState = 'happy';
  } else if (unreadMails >= 12) {
    nextState = 'anxious';
  } else {
    nextState = 'calm';
  }

  if (m.state !== nextState) {
    m.state = nextState;
    dirty = true;
  }
  const meta = MOOD_STATE_META[m.state] || MOOD_STATE_META.calm;
  m.label = meta.label;
  m.icon = meta.icon;
  m.updatedAt = new Date(nowMs).toLocaleTimeString('zh-CN', { hour12: false });
  return { mood: m, dirty };
}

function adjustFlurryMood(data, delta, reason) {
  computeFlurryMoodState(data);
  const m = data.flurryMood;
  const prevVal = m.val;
  const prevState = m.state;
  m.val = Math.max(5, Math.min(100, Math.round(m.val + delta)));
  if (reason) m.reason = reason;
  m.lastDriftTs = Date.now();
  computeFlurryMoodState(data);
  return { prevVal, prevState, mood: m };
}

function readData() {
  ensureDataFile();
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(data.islands)) data.islands = [];
  if (!data.progression) data.progression = defaultProgression();
  if (!Array.isArray(data.progression.unlocked)) data.progression.unlocked = [...STARTER_UNLOCKED];
  if (!Array.isArray(data.progression.achievements)) data.progression.achievements = [];
  if (!data.progression.stats) data.progression.stats = defaultProgression().stats;
  const { dirty } = computeFlurryMoodState(data);
  if (dirty) writeData(data);
  return data;
}

function writeData(data) {
  data.updatedAt = new Date().toLocaleString('zh-CN', { hour12: false });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  return data;
}

function evaluateAchievements(data) {
  const prog = data.progression;
  const newlyUnlockedAch = [];
  const newlyUnlockedItems = [];
  for (const ach of ACHIEVEMENTS) {
    if (prog.achievements.includes(ach.id)) continue;
    if (ach.check(prog.stats, data)) {
      prog.achievements.push(ach.id);
      prog.bells += ach.bonusBells || 0;
      newlyUnlockedAch.push({ id: ach.id, name: ach.name, desc: ach.desc, bonusBells: ach.bonusBells, rewardItems: ach.rewardItems });
      for (const itemId of (ach.rewardItems || [])) {
        if (!prog.unlocked.includes(itemId)) {
          prog.unlocked.push(itemId);
          newlyUnlockedItems.push(itemId);
        }
      }
    }
  }
  return { newlyUnlockedAch, newlyUnlockedItems };
}

function publicData(data) {
  const secrets = readSecrets();
  const fCfg = secrets.__flurryLLM || {};
  return {
    ...data,
    islands: data.islands.map(isl => ({
      ...isl,
      hasSecret: Boolean(secrets[isl.id]?.pass || secrets[isl.id]?.headers || secrets[isl.id]?.env),
    })),
    flurryConfig: {
      provider: fCfg.provider || 'deepseek',
      baseUrl: fCfg.baseUrl || '',
      model: fCfg.model || '',
      companionName: fCfg.companionName || '雪美',
      userNickname: fCfg.userNickname || '',
      persona: fCfg.persona || '',
      hasApiKey: Boolean(fCfg.apiKey),
    },
    achievementDefs: ACHIEVEMENTS.map(({ id, name, desc, rewardItems, bonusBells }) => ({ id, name, desc, rewardItems, bonusBells })),
  };
}

function scanLocalAssets() {
  const hasFlurryGlb = fs.existsSync(path.join(ASSETS_DIR, 'flurry.glb'));
  const furnDir = path.join(ASSETS_DIR, 'furniture');
  const furnitureGlbs = [];
  if (fs.existsSync(furnDir)) {
    for (const f of fs.readdirSync(furnDir)) {
      if (f.toLowerCase().endsWith('.glb')) furnitureGlbs.push(f.slice(0, -4));
    }
  }
  const faceDir = path.join(ASSETS_DIR, 'flurry_faces');
  const flurryFaceTextures = {};
  if (fs.existsSync(faceDir)) {
    for (const f of fs.readdirSync(faceDir)) {
      const m = f.match(/^([a-z0-9_-]+)\.(png|webp|jpg|jpeg)$/i);
      if (m) flurryFaceTextures[m[1].toLowerCase()] = `/assets/flurry_faces/${f}`;
    }
  }
  return { hasFlurryGlb, furnitureGlbs, flurryFaceTextures };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, code, obj) {
  const buf = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': buf.length });
  res.end(buf);
}

function buildWorkspaceSummaryForFlurry(data) {
  const lines = [];
  const now = Date.now();
  for (const isl of data.islands) {
    const t = isl.connector?.type || 'todos';
    const items = isl.items || [];
    if (t === 'tasks') {
      const urg = items.filter(it => it.dueAt && (new Date(it.dueAt).getTime() - now) <= 30 * 60000);
      lines.push(`- 【进行中·${isl.name}】共 ${items.length} 项` + (urg.length ? `（其中 ${urg.length} 项临近或已超时：${urg.map(u => u.title).join('；')}）` : (items.length ? `：${items.slice(0,4).map(x => x.title).join('；')}` : '（空）')));
    } else if (t === 'todos') {
      const open = items.filter(x => !x.done);
      lines.push(`- 【待办·${isl.name}】未完成 ${open.length} 项` + (open.length ? `：${open.slice(0,5).map(x => x.title).join('；')}` : '（空）'));
    } else if (t === 'email') {
      const unread = items.filter(x => !x.read);
      lines.push(`- 【邮箱·${isl.name}】未读 ${unread.length} 封` + (unread.length ? `（最新：${unread.slice(0,4).map(m => `${m.sender}:${m.subject}`).join('；')}）` : '（已清零）'));
    } else if (t === 'feed') {
      const unread = items.filter(x => !x.read);
      lines.push(`- 【资讯·${isl.name}】未读 ${unread.length} 条` + (unread.length ? `（如：${unread.slice(0,3).map(n => n.title).join('；')}）` : ''));
    }
  }
  lines.push(`- 玩家当前云币：${data.progression?.bells || 0}，已解锁家具：${(data.progression?.unlocked || []).length} 件。`);
  return lines.join('\n');
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const p = urlObj.pathname;

  try {
    // 1. Metadata presets & local GLB asset discovery (zero 404 console spam!)
    if (p === '/api/presets' && req.method === 'GET') {
      return sendJson(res, 200, { emailPresets: EMAIL_PRESETS, llmPresets: LLM_PRESETS, ...scanLocalAssets() });
    }

    // 2. Get full dynamic workspace
    if (p === '/api/data' && req.method === 'GET') {
      return sendJson(res, 200, publicData(readData()));
    }

    // 3. Create or Update an Island (including free-placement furniture slots & rotations!)
    if (p === '/api/islands' && req.method === 'POST') {
      const body = await readBody(req);
      const data = readData();
      const secrets = readSecrets();

      const id = body.id || ('isl_' + Date.now());
      const idx = data.islands.findIndex(x => x.id === id);
      const existing = idx >= 0 ? data.islands[idx] : null;
      const connector = body.connector ? { ...body.connector } : (existing?.connector || { type: 'todos' });

      const secEntry = { ...(secrets[id] || {}) };
      if (typeof body.secretPass === 'string' && body.secretPass.length > 0) secEntry.pass = body.secretPass;
      if (body.secretHeaders && typeof body.secretHeaders === 'object') secEntry.headers = body.secretHeaders;
      if (body.secretEnv && typeof body.secretEnv === 'object') secEntry.env = body.secretEnv;
      if (Object.keys(secEntry).length > 0) { secrets[id] = secEntry; writeSecrets(secrets); }
      delete connector.pass; delete connector.secretPass;

      const updatedIsland = {
        id,
        gx: Number.isFinite(body.gx) ? Number(body.gx) : (Number.isFinite(existing?.gx) ? existing.gx : 0),
        gz: Number.isFinite(body.gz) ? Number(body.gz) : (Number.isFinite(existing?.gz) ? existing.gz : 0),
        configured: body.configured !== undefined ? Boolean(body.configured) : (existing?.configured ?? true),
        name: String(body.name || existing?.name || '新空岛').trim().slice(0, 20),
        en: String(body.en || existing?.en || connector.type.toUpperCase()).trim().slice(0, 20),
        sub: String(body.sub ?? existing?.sub ?? '').trim().slice(0, 80),
        theme: String(body.theme || existing?.theme || 'sandstone'),
        // Placed 3D furniture items: [{ id, slotX, slotZ, rot }]
        decor: Array.isArray(body.decor) ? body.decor : (existing?.decor || []),
        connector,
        items: Array.isArray(body.items) ? body.items : (existing?.items || []),
        lastSyncedAt: existing?.lastSyncedAt || null,
        lastSyncTs: existing?.lastSyncTs || 0,
        lastSyncError: null,
      };

      if (idx >= 0) data.islands[idx] = updatedIsland;
      else data.islands.push(updatedIsland);

      const achRes = evaluateAchievements(data);
      writeData(data);
      return sendJson(res, 200, { ok: true, island: updatedIsland, ...achRes, data: publicData(data) });
    }

    // 4. Delete an Island
    const delMatch = p.match(/^\/api\/islands\/([^/]+)$/);
    if (delMatch && req.method === 'DELETE') {
      const id = decodeURIComponent(delMatch[1]);
      const data = readData();
      data.islands = data.islands.filter(x => x.id !== id);
      writeData(data);
      const secrets = readSecrets();
      if (secrets[id]) { delete secrets[id]; writeSecrets(secrets); }
      return sendJson(res, 200, { ok: true, data: publicData(data) });
    }

    // 5. Save items inside an Island
    const itemsMatch = p.match(/^\/api\/islands\/([^/]+)\/items$/);
    if (itemsMatch && req.method === 'POST') {
      const id = decodeURIComponent(itemsMatch[1]);
      const body = await readBody(req);
      const data = readData();
      const isl = data.islands.find(x => x.id === id);
      if (!isl) return sendJson(res, 404, { ok: false, error: '空岛不存在' });
      if (Array.isArray(body.items)) isl.items = body.items;
      writeData(data);
      return sendJson(res, 200, { ok: true, data: publicData(data) });
    }

    // 6. Progression: Real-work Cloud Bells & Achievement Check
    if (p === '/api/progression/reward' && req.method === 'POST') {
      const body = await readBody(req);
      const data = readData();
      const prog = data.progression;
      const st = prog.stats;
      const todayKey = new Date().toISOString().slice(0, 10);
      if (st.todayKey !== todayKey) { st.todayKey = todayKey; st.todayEmailRewards = 0; st.todayNewsRewards = 0; }

      let gained = 0;
      let reason = '';
      if (body.action === 'email_read') {
        st.emailsRead = (st.emailsRead || 0) + 1;
        if (st.todayEmailRewards < 15) { st.todayEmailRewards++; gained = 5; reason = '清理邮件'; }
      } else if (body.action === 'news_read') {
        st.newsRead = (st.newsRead || 0) + 1;
        if (st.todayNewsRewards < 8) { st.todayNewsRewards++; gained = 8; reason = '阅读前沿热点'; }
      } else if (body.action === 'todo_done') {
        st.todosDone = (st.todosDone || 0) + 1;
        gained = 15; reason = '完成待办打卡';
      } else if (body.action === 'task_done') {
        st.tasksDone = (st.tasksDone || 0) + 1;
        gained = 30; reason = '完成进行中任务';
        if (body.onTime) {
          st.onTimeTasks = (st.onTimeTasks || 0) + 1;
          gained += 25; reason = '按时守约完成任务';
        }
      }
      prog.bells += gained;
      if (body.action === 'todo_done') adjustFlurryMood(data, +6, '看到你划掉一条待办，心里暖呼呼的！');
      else if (body.action === 'task_done') adjustFlurryMood(data, body.onTime ? +14 : +10, '任务准时搞定啦，超级为你开心！');
      else if (body.action === 'email_read' && gained > 0) adjustFlurryMood(data, +3, '收件箱变清爽了，舒服~');
      const achRes = evaluateAchievements(data);
      writeData(data);
      return sendJson(res, 200, { ok: true, gained, reason, ...achRes, data: publicData(data) });
    }

    // 7. Progression: Unlock a Furniture Catalog Item with Cloud Bells
    if (p === '/api/progression/unlock' && req.method === 'POST') {
      const body = await readBody(req);
      const itemId = String(body.itemId || '');
      const cost = Math.max(0, Number(body.cost) || 0);
      const data = readData();
      const prog = data.progression;
      if (!itemId) return sendJson(res, 400, { ok: false, error: '缺少家具 ID' });
      if (prog.unlocked.includes(itemId)) return sendJson(res, 200, { ok: true, already: true, data: publicData(data) });
      if (prog.bells < cost) return sendJson(res, 400, { ok: false, error: `云币不足（需要 ${cost}，当前 ${prog.bells}）` });
      prog.bells -= cost;
      prog.unlocked.push(itemId);
      adjustFlurryMood(data, +8, '空岛添了新家具，好期待摆出来看！');
      writeData(data);
      return sendJson(res, 200, { ok: true, unlockedId: itemId, data: publicData(data) });
    }

    // 7.5 Flurry Autonomous Emotion Event Hook (Strict event-only — NO manual mood override!)
    if (p === '/api/flurry/mood-event' && req.method === 'POST') {
      const body = await readBody(req);
      const ev = String(body.event || '');
      const data = readData();
      const nowMs = Date.now();
      const m = data.flurryMood;
      let rejectedReason = '';

      if (ev === 'push_bump') {
        // Gentle bump is just brief shock — never drops her into lingering anger!
        adjustFlurryMood(data, -2, '刚才差点撞到，借过一下~');
      } else if (ev === 'push_angry') {
        m.grumpyUntilTs = nowMs + 25000;
        adjustFlurryMood(data, -(Math.max(10, (m.val ?? 65) - 30)), '刚才被连推了好几下，短生气一会儿！');
      } else if (ev === 'poke_angry') {
        m.grumpyUntilTs = nowMs + 20000;
        adjustFlurryMood(data, -(Math.max(8, (m.val ?? 65) - 32)), '脸蛋被连戳了好几下，哼！');
      } else if (ev === 'teleport_shock') {
        adjustFlurryMood(data, -1, '刚才被突然瞬移吓了一小跳~');
      } else if (ev === 'gentle_pet') {
        if (m.state === 'grumpy' || m.grumpyUntilTs) {
          // Super easy to cheer up: one gentle pet melts her brief temper right away!
          m.grumpyUntilTs = 0;
          adjustFlurryMood(data, Math.max(24, 68 - (m.val ?? 30)), '被轻轻摸了摸头，马上消气啦~');
        } else if (nowMs - (m.lastPetTs || 0) >= 35000) {
          m.lastPetTs = nowMs;
          adjustFlurryMood(data, +4, '被轻轻摸了摸头，毛都顺啦~');
        }
      } else {
        return sendJson(res, 400, { ok: false, error: '未知的情绪事件' });
      }
      writeData(data);
      return sendJson(res, 200, { ok: true, rejectedReason, flurryMood: data.flurryMood, data: publicData(data) });
    }

    // 8. Flurry AI Companion: Save user's LLM API Key / Base URL / Model (strictly in secrets.local.json)
    if (p === '/api/flurry/config' && req.method === 'POST') {
      const body = await readBody(req);
      const secrets = readSecrets();
      const prev = secrets.__flurryLLM || {};
      const provider = String(body.provider || prev.provider || 'deepseek');
      const preset = LLM_PRESETS[provider] || {};
      const rawUrl = String(body.baseUrl ?? prev.baseUrl ?? '').trim().replace(/\/+$/, '');
      const rawModel = String(body.model ?? prev.model ?? '').trim();
      secrets.__flurryLLM = {
        provider,
        baseUrl: (provider !== 'custom' && preset.baseUrl) ? preset.baseUrl : (rawUrl || preset.baseUrl || ''),
        model: rawModel || preset.model || '',
        companionName: String(body.companionName ?? prev.companionName ?? '雪美').trim().slice(0, 16) || '雪美',
        userNickname: String(body.userNickname ?? prev.userNickname ?? '').trim().slice(0, 20),
        persona: String(body.persona ?? prev.persona ?? '').trim().slice(0, 400),
        apiKey: (typeof body.apiKey === 'string' && body.apiKey.trim()) ? body.apiKey.trim() : (prev.apiKey || ''),
      };
      writeSecrets(secrets);
      return sendJson(res, 200, { ok: true, data: publicData(readData()) });
    }

    // 9. Flurry AI Companion: Chat Endpoint (OpenAI-compatible /chat/completions + Mood + Real Island Actions!)
    if (p === '/api/flurry/chat' && req.method === 'POST') {
      const body = await readBody(req);
      const userMsg = String(body.message || '').trim();
      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
      if (!userMsg) return sendJson(res, 400, { ok: false, error: '想说什么呢？' });

      const data = readData();
      const secrets = readSecrets();
      const cfg = secrets.__flurryLLM || {};
      const companionName = (cfg.companionName || '雪美').trim() || '雪美';
      const userNickname = (cfg.userNickname || '').trim();
      const preset = LLM_PRESETS[cfg.provider || 'deepseek'] || {};
      const effectiveBaseUrl = (cfg.baseUrl || preset.baseUrl || '').trim().replace(/\/+$/, '');
      const effectiveModel = (cfg.model || preset.model || 'deepseek-chat').trim();

      // If user hasn't configured an API key yet (unless Ollama local), give a warm helpful local reply!
      const isLocalOllama = effectiveBaseUrl.includes('127.0.0.1') || effectiveBaseUrl.includes('localhost');
      if (!effectiveBaseUrl) {
        return sendJson(res, 200, {
          ok: true,
          needsConfig: true,
          mood: 'worried',
          reply: '自定义接口还缺少 API Base URL 哦，点右上角「⚙ API」补上地址或切回内置厂商就行啦！',
          actionsExecuted: [],
          data: publicData(data),
        });
      }
      const curMood = data.flurryMood || defaultFlurryMood();
      const wasGrumpy = curMood.state === 'grumpy';
      const greetPrefix = userNickname ? `${userNickname}，` : '';

      if (!cfg.apiKey && !isLocalOllama) {
        const isTease = /(笨|胖|滚|继续推|活该|不道歉|丑)/.test(userMsg);
        if (isTease) {
          data.flurryMood.grumpyUntilTs = Date.now() + 20000;
          adjustFlurryMood(data, -14, '聊天时被逗得小气鼓鼓~');
          writeData(data);
          return sendJson(res, 200, {
            ok: true, mood: 'angry', coaxed: false, moodDelta: -14,
            reply: `${greetPrefix}喂！不许这么逗我啦，头顶都要冒白汽了！`,
            actionsExecuted: [], flurryMood: data.flurryMood, data: publicData(data),
          });
        }
        if (wasGrumpy) {
          // Easygoing: almost any normal friendly message cheers her right up!
          data.flurryMood.grumpyUntilTs = 0;
          adjustFlurryMood(data, +38, '聊了两句就消气啦，心情放晴~');
          writeData(data);
          return sendJson(res, 200, {
            ok: true, mood: 'smile', coaxed: true, moodDelta: +38,
            reply: `${greetPrefix}好啦好啦，看你来找我聊天，我就不生气啦~ 需要我帮你看什么吗？`,
            actionsExecuted: [], flurryMood: data.flurryMood, data: publicData(data),
          });
        }
        const taskIsl = data.islands.find(i => i.connector?.type === 'tasks');
        const todoIsl = data.islands.find(i => i.connector?.type === 'todos');
        const mailIsl = data.islands.find(i => i.connector?.type === 'email');
        const tCnt = (taskIsl?.items || []).length;
        const tdCnt = (todoIsl?.items || []).filter(x => !x.done).length;
        const mCnt = (mailIsl?.items || []).filter(x => !x.read).length;
        return sendJson(res, 200, {
          ok: true,
          needsConfig: true,
          mood: curMood.state === 'sleepy' ? 'neutral' : 'smile',
          coaxed: false, moodDelta: 0,
          reply: `${userNickname ? userNickname + '你好！' : '你好！'}我是${companionName}（现在心情：${curMood.label}）。空岛上有 ${tCnt} 个进行中任务、${tdCnt} 条待办和 ${mCnt} 封未读邮件。点右上角「⚙ API」填 Key 就能陪你自由聊天啦！`,
          actionsExecuted: [], flurryMood: data.flurryMood, data: publicData(data),
        });
      }

      const workspaceContext = buildWorkspaceSummaryForFlurry(data);
      const nicknameRule = userNickname
        ? `用户希望你称呼他/她为「${userNickname}」，聊天时自然使用这个称呼，不要乱起别的绰号。`
        : '平时直接称呼用户为「你」，不要擅自给用户起奇怪的绰号，也不要硬塞口癖。';
      const extraPersona = cfg.persona ? `\n用户额外人设要求：${cfg.persona}` : '';
      const moodInstruction = `【你此刻淡淡的自然心绪（克制自然，绝不戏精、绝不刁难用户！）】
- 当前状态：${curMood.label}（${curMood.reason}）
- 表现原则：
  * 你本质上是温柔好相处的效率伙伴，**永远不要拒绝帮用户记待办或查任务**，也不要拿乔难哄！
  * 如果刚巧有点「气鼓鼓」：轻轻撒个小娇提一句即可；只要用户稍微安慰、道歉或者正常友好聊一句，就立刻大方消气笑起来（输出 +30~+35），千万不要死揪着不放！
  * 如果「犯困打盹」或「紧张催促」：语气自然带上一点轻困意或温和提醒即可，点到为止。`;

      const systemPrompt = `你是住在这座云端空岛工作台上的 3D 小仓鼠助手「${companionName}」，性格鲜活可爱、有自己的真实小情绪、说话简短灵动不啰嗦。${nicknameRule}
你的回复必须**简短轻盈**（一般 1~3 句，最多不超过 85 字），适合显示在头顶小气泡里！
${moodInstruction}
【表情协议】你必须在回复的最开头输出一个方括号表情标签（从这 12 种动森表情里选最贴切的一个）：
[happy] 喜悦笑眼飘花 | [glee] 欢呼雀跃 | [shy] 害羞脸红冒心 | [surprised] 震惊大白眼 | [angry] 生气喷白烟 | [thinking] 歪头思考 | [proud] 星星眼得意 | [worried] 委屈汗滴 | [sad] 泪眼难过 | [mischief] 坏笑偷乐 | [sleepy] 犯困鼻涕泡 | [neutral] 乖巧原版脸
【情绪演化协议】你必须在回复的最末尾输出一个标签 [MOOD_DELTA:+N] 或 [MOOD_DELTA:-N]（整数范围 -20 到 +35），如实反映用户刚才这句话让你变开心了（例如真诚哄你/道歉/夸奖 +18~+35，普通友好聊天 +3~+8）还是更生气了（例如嘴硬/嘲笑/继续欺负 -8~-18，无变化写 +0）。
【快捷代办动作】只有当用户**明确让你记待办或定时任务**时，才在回复中追加动作标签（否则不要输出）：
- 记待办：[ACTION:ADD_TODO|待办标题]
- 记进行中/定时任务：[ACTION:ADD_TASK|任务标题|HH:MM]（时间可选，没有就留空）

当前用户云端空岛的真实状态：
${workspaceContext}${extraPersona}`;

      const messages = [
        { role: 'system', content: systemPrompt },
        ...history.map(h => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.content || '') })),
        { role: 'user', content: userMsg },
      ];

      const endpoint = effectiveBaseUrl.endsWith('/chat/completions') ? effectiveBaseUrl : `${effectiveBaseUrl}/chat/completions`;
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;

      const llmRes = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: effectiveModel, messages, temperature: 0.75, max_tokens: 240 }),
        signal: AbortSignal.timeout(25000),
      });
      const llmText = await llmRes.text();
      if (!llmRes.ok) {
        return sendJson(res, 200, { ok: false, mood: 'worried', error: `大模型返回 ${llmRes.status}: ${llmText.slice(0, 180)}` });
      }
      const parsed = JSON.parse(llmText);
      let rawReply = parsed.choices?.[0]?.message?.content?.trim() || '[happy] 收到啦，我在听呢！';

      // Extract leading [mood] tag (all 12 authentic ACNH expressions + aliases)
      let mood = 'neutral';
      const moodMatch = rawReply.match(/^\[(smile|happy|glee|shy|surprised|shock|angry|thinking|proud|worried|sad|mischief|sleepy|neutral)\]\s*/i);
      if (moodMatch) {
        mood = moodMatch[1].toLowerCase();
        rawReply = rawReply.slice(moodMatch[0].length).trim();
      }

      // Extract autonomous [MOOD_DELTA:+N/-N] from LLM response
      let moodDelta = 0;
      rawReply = rawReply.replace(/\[MOOD_DELTA:\s*([+-]?\d+)\s*\]/gi, (_, num) => {
        moodDelta = Math.max(-20, Math.min(35, parseInt(num, 10) || 0));
        return '';
      }).trim();

      let coaxed = false;
      if (wasGrumpy && moodDelta >= 0) {
        // Any non-hostile chat smoothly melts her brief temper!
        const lift = Math.max(moodDelta, 34);
        data.flurryMood.grumpyUntilTs = 0;
        adjustFlurryMood(data, lift, '聊了两句马上消气啦，心情放晴~');
        coaxed = true;
        mood = 'smile';
        moodDelta = lift;
      } else if (moodDelta !== 0) {
        let newReason = '';
        if (moodDelta >= 12) newReason = '聊得挺开心，心情变亮堂啦~';
        else if (moodDelta <= -6) {
          newReason = '被你逗得有点小气鼓鼓~';
          data.flurryMood.grumpyUntilTs = Date.now() + 20000;
          mood = 'angry';
        }
        adjustFlurryMood(data, moodDelta, newReason);
      } else {
        computeFlurryMoodState(data);
      }

      // Execute any explicit [ACTION:...] requested by user
      const actionsExecuted = [];
      rawReply = rawReply.replace(/\[ACTION:(ADD_TODO|ADD_TASK)\|([^\]]+)\]/g, (_, act, payload) => {
        const parts = payload.split('|').map(s => s.trim());
        const title = parts[0];
        if (!title) return '';
        if (act === 'ADD_TODO') {
          const tdIsl = data.islands.find(i => i.connector?.type === 'todos');
          if (tdIsl) {
            tdIsl.items.unshift({ id: 'td_' + Date.now(), title, due: `${companionName}代记`, done: false });
            actionsExecuted.push(`已加入待办：${title}`);
          }
        } else if (act === 'ADD_TASK') {
          const tkIsl = data.islands.find(i => i.connector?.type === 'tasks');
          if (tkIsl) {
            let dueAt = null;
            if (parts[1] && /^\d{1,2}:\d{2}$/.test(parts[1])) {
              const [h, m] = parts[1].split(':').map(Number);
              const d = new Date(); d.setHours(h, m, 0, 0);
              dueAt = d.toISOString();
            }
            tkIsl.items.unshift({ id: 'act_' + Date.now(), title, tag: dueAt ? `${companionName}定时` : `${companionName}代记`, progress: 0, dueAt });
            actionsExecuted.push(`已加入进行中：${title}${parts[1] ? ' (' + parts[1] + ')' : ''}`);
          }
        }
        return '';
      }).trim();

      if (actionsExecuted.length || moodDelta !== 0) writeData(data);
      return sendJson(res, 200, { ok: true, mood, moodDelta, coaxed, flurryMood: data.flurryMood, reply: rawReply, actionsExecuted, data: publicData(data) });
    }

    // 9.5 Test Email IMAP Connection (3-Stage Diagnostics: connect -> auth -> inbox)
    if (p === '/api/email/test' && req.method === 'POST') {
      const body = await readBody(req);
      const secrets = readSecrets();
      const sec = body.islandId ? (secrets[body.islandId] || {}) : {};
      const preset = EMAIL_PRESETS[body.provider] || EMAIL_PRESETS.custom;
      const result = await testImapConnection({
        host: body.host || preset.host || '',
        port: Number(body.port) || preset.port || 993,
        user: body.user || '',
        pass: body.pass || sec.pass || '',
      });
      return sendJson(res, 200, result);
    }

    // 10. Live Sync an Island (IMAP Email / Live Feed / MCP Tool)
    const syncMatch = p.match(/^\/api\/islands\/([^/]+)\/sync$/);
    if (syncMatch && req.method === 'POST') {
      const id = decodeURIComponent(syncMatch[1]);
      const body = await readBody(req);
      const result = await syncIslandById(id, body.secretPass || '');
      if (result.notFound) return sendJson(res, 404, { ok: false, error: '空岛不存在' });
      if (result.unsupported) return sendJson(res, 400, { ok: false, error: '该类型空岛无需外部同步' });
      return sendJson(res, 200, { ok: true, count: result.count, syncedAt: result.syncedAt, data: publicData(result.data) });
    }

    // 11. Discover MCP Tools live
    if (p === '/api/mcp/discover' && req.method === 'POST') {
      const body = await readBody(req);
      const secrets = readSecrets();
      const sec = body.islandId ? (secrets[body.islandId] || {}) : {};
      const tools = await discoverMcpTools({
        transport: body.transport || 'stdio',
        command: body.command || '',
        endpoint: body.endpoint || '',
        headers: body.headers || sec.headers || {},
        env: body.env || sec.env || {},
      });
      return sendJson(res, 200, { ok: true, tools });
    }

    // 12. External Agent/Webhook Push
    if (p === '/api/push' && req.method === 'POST') {
      const body = await readBody(req);
      const data = readData();
      const isl = data.islands.find(x => x.id === body.islandId) || data.islands.find(x => x.connector?.type === body.type);
      if (!isl) return sendJson(res, 404, { ok: false, error: '未找到目标空岛' });
      if (Array.isArray(body.items)) {
        const readSet = new Set((isl.items || []).filter(it => it.read).map(it => it.id));
        isl.items = body.items.map((it, i) => ({ ...it, id: String(it.id || `push_${Date.now()}_${i}`), read: Boolean(it.read || readSet.has(String(it.id || ''))) }));
      } else if (body.item) {
        isl.items.unshift({ id: `push_${Date.now()}`, ...body.item });
      }
      isl.lastSyncedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
      writeData(data);
      return sendJson(res, 200, { ok: true, data: publicData(data) });
    }

    // 13. Static files (including .mjs modules and assets/)
    const rel = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
    const safePath = path.normalize(path.join(__dirname, rel));
    if (!safePath.startsWith(__dirname) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(safePath).pipe(res);
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message });
  }
});

const syncingIslandIds = new Set();

async function syncIslandById(id, overridePass = '') {
  const data = readData();
  const isl = data.islands.find(x => x.id === id);
  if (!isl) return { notFound: true };

  const secrets = readSecrets();
  const sec = secrets[id] || {};
  const conn = isl.connector || {};
  const readSet = new Set((isl.items || []).filter(it => it.read).map(it => it.id));

  if (conn.type !== 'email' && conn.type !== 'feed' && conn.type !== 'mcp') {
    return { unsupported: true };
  }

  let newItems;
  if (conn.type === 'email') {
    const preset = EMAIL_PRESETS[conn.provider] || EMAIL_PRESETS.custom;
    const emails = await fetchImapInbox({
      host: conn.host || preset.host,
      port: conn.port || preset.port || 993,
      user: conn.user || '',
      pass: overridePass || sec.pass || '',
      limit: Number(conn.limit) || 18,
      webmail: conn.webmail || preset.webmail || '',
    });
    newItems = emails.map(m => ({ ...m, read: Boolean(m.read || readSet.has(m.id)) }));
  } else if (conn.type === 'feed') {
    const items = await fetchLiveFeed(conn.url, Number(conn.limit) || 12);
    newItems = items.map(it => ({ ...it, read: readSet.has(it.id) }));
  } else if (conn.type === 'mcp') {
    const cards = await callMcpToolAndNormalize({
      transport: conn.transport || 'stdio',
      command: conn.command || '',
      endpoint: conn.endpoint || '',
      headers: sec.headers || {},
      env: sec.env || {},
      toolName: conn.toolName || '',
      toolArgs: conn.toolArgs || {},
    });
    newItems = cards.map(c => ({ ...c, read: readSet.has(c.id) }));
  }

  // Re-read data right before saving to avoid clobbering concurrent edits during slow network calls
  const freshData = readData();
  const freshIsl = freshData.islands.find(x => x.id === id);
  if (!freshIsl) return { notFound: true };
  const freshReadSet = new Set((freshIsl.items || []).filter(it => it.read).map(it => it.id));
  freshIsl.items = newItems.map(it => ({ ...it, read: Boolean(it.read || freshReadSet.has(it.id)) }));
  freshIsl.lastSyncedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  freshIsl.lastSyncTs = Date.now();
  freshIsl.lastSyncError = null;
  writeData(freshData);
  return { count: freshIsl.items.length, syncedAt: freshIsl.lastSyncedAt, data: freshData };
}

// Background auto-sync scheduler (checks every 60s; never hammers invalid auth credentials)
async function runAutoSyncTick() {
  let data;
  let secrets;
  try {
    data = readData();
    secrets = readSecrets();
  } catch { return; }

  const now = Date.now();
  for (const isl of data.islands) {
    const conn = isl.connector || {};
    const mins = Number(conn.autoSyncMinutes);
    if (!Number.isFinite(mins) || mins <= 0) continue;
    if (conn.type !== 'email' && conn.type !== 'feed') continue;
    if (syncingIslandIds.has(isl.id)) continue;
    if (now - (Number(isl.lastSyncTs) || 0) < mins * 60_000) continue;

    // Skip unconfigured or auth-failed email islands to prevent account lockouts
    if (conn.type === 'email') {
      if (!conn.user || !secrets[isl.id]?.pass) continue;
      if (isl.lastSyncError && /认证|拒绝登录|密码/.test(isl.lastSyncError)) continue;
    } else if (conn.type === 'feed' && !conn.url) {
      continue;
    }

    syncingIslandIds.add(isl.id);
    try {
      await syncIslandById(isl.id);
    } catch (err) {
      try {
        const d2 = readData();
        const target = d2.islands.find(x => x.id === isl.id);
        if (target) {
          target.lastSyncTs = Date.now();
          target.lastSyncError = err.message;
          writeData(d2);
        }
      } catch {}
    } finally {
      syncingIslandIds.delete(isl.id);
    }
  }
}

ensureDataFile();
setInterval(runAutoSyncTick, 60_000).unref();
server.listen(PORT, HOST, () => {
  console.log(`Skyward Studio (World Catalog + AI Flurry) running at http://${HOST}:${PORT}`);
});
