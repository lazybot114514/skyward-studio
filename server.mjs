import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EMAIL_PRESETS,
  fetchImapInbox,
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
  try { if (fs.existsSync(SECRETS_FILE)) return JSON.parse(fs.readFileSync(SECRETS_FILE, 'utf8')); } catch {}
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

function readData() {
  ensureDataFile();
  const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  if (!Array.isArray(data.islands)) data.islands = [];
  if (!data.progression) data.progression = defaultProgression();
  if (!Array.isArray(data.progression.unlocked)) data.progression.unlocked = [...STARTER_UNLOCKED];
  if (!Array.isArray(data.progression.achievements)) data.progression.achievements = [];
  if (!data.progression.stats) data.progression.stats = defaultProgression().stats;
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
  return { hasFlurryGlb, furnitureGlbs };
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
      writeData(data);
      return sendJson(res, 200, { ok: true, unlockedId: itemId, data: publicData(data) });
    }

    // 8. Flurry AI Companion: Save user's LLM API Key / Base URL / Model (strictly in secrets.local.json)
    if (p === '/api/flurry/config' && req.method === 'POST') {
      const body = await readBody(req);
      const secrets = readSecrets();
      const prev = secrets.__flurryLLM || {};
      secrets.__flurryLLM = {
        provider: String(body.provider || prev.provider || 'deepseek'),
        baseUrl: String(body.baseUrl ?? prev.baseUrl ?? '').trim().replace(/\/+$/, ''),
        model: String(body.model ?? prev.model ?? '').trim(),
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
      if (!userMsg) return sendJson(res, 400, { ok: false, error: '想和雪美说什么呢？' });

      const data = readData();
      const secrets = readSecrets();
      const cfg = secrets.__flurryLLM || {};

      // If user hasn't configured an API key yet (unless Ollama local), give a warm helpful local reply!
      const isLocalOllama = (cfg.baseUrl || '').includes('127.0.0.1') || (cfg.baseUrl || '').includes('localhost');
      if (!cfg.baseUrl || (!cfg.apiKey && !isLocalOllama)) {
        const taskIsl = data.islands.find(i => i.connector?.type === 'tasks');
        const todoIsl = data.islands.find(i => i.connector?.type === 'todos');
        const mailIsl = data.islands.find(i => i.connector?.type === 'email');
        const tCnt = (taskIsl?.items || []).length;
        const tdCnt = (todoIsl?.items || []).filter(x => !x.done).length;
        const mCnt = (mailIsl?.items || []).filter(x => !x.read).length;
        return sendJson(res, 200, {
          ok: true,
          needsConfig: true,
          mood: 'shy',
          reply: `软绵绵~ 我是雪美！现在空岛上有 ${tCnt} 个进行中任务、${tdCnt} 条待办和 ${mCnt} 封未读邮件哦。点右上角「⚙ API」填上你的大模型 Key，我就能真正陪你聊天并帮你记任务啦！`,
          actionsExecuted: [],
          data: publicData(data),
        });
      }

      const workspaceContext = buildWorkspaceSummaryForFlurry(data);
      const extraPersona = cfg.persona ? `\n用户额外人设要求：${cfg.persona}` : '';
      const systemPrompt = `你是《集合啦！动物森友会》里温柔可爱、有礼貌的小白仓鼠「雪美」（Flurry），口癖偶尔自然带一句「软绵绵」（不要每句都硬塞）。你现在住在这座云端空岛工作台上，同时也是用户贴心的效率小助手。
你的回复必须**简短轻盈**（一般 1~3 句，最多不超过 85 字），适合显示在动森风小气泡框里！
【表情协议】你必须在回复的最开头输出一个方括号表情标签（只能从这 8 个里选一个）：
[happy] 开心笑 | [shy] 害羞脸红 | [surprised] 惊讶 | [thinking] 思考歪头 | [proud] 得意闪亮 | [worried] 担心提醒 | [sleepy] 犯困 | [neutral] 乖巧日常
【快捷代办动作】只有当用户**明确让你记待办或定时任务**时，才在回复末尾追加动作标签（否则不要输出）：
- 记待办：[ACTION:ADD_TODO|待办标题]
- 记进行中/定时任务：[ACTION:ADD_TASK|任务标题|HH:MM]（时间可选，没有就留空）

当前用户云端空岛的真实状态：
${workspaceContext}${extraPersona}`;

      const messages = [
        { role: 'system', content: systemPrompt },
        ...history.map(h => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: String(h.content || '') })),
        { role: 'user', content: userMsg },
      ];

      const endpoint = cfg.baseUrl.endsWith('/chat/completions') ? cfg.baseUrl : `${cfg.baseUrl}/chat/completions`;
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;

      const llmRes = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: cfg.model || 'deepseek-chat', messages, temperature: 0.75, max_tokens: 240 }),
        signal: AbortSignal.timeout(25000),
      });
      const llmText = await llmRes.text();
      if (!llmRes.ok) {
        return sendJson(res, 200, { ok: false, mood: 'worried', error: `大模型返回 ${llmRes.status}: ${llmText.slice(0, 180)}` });
      }
      const parsed = JSON.parse(llmText);
      let rawReply = parsed.choices?.[0]?.message?.content?.trim() || '[happy] 软绵绵~ 我听到啦！';

      // Extract leading [mood] tag
      let mood = 'happy';
      const moodMatch = rawReply.match(/^\[(happy|shy|surprised|thinking|proud|worried|sleepy|neutral)\]\s*/i);
      if (moodMatch) {
        mood = moodMatch[1].toLowerCase();
        rawReply = rawReply.slice(moodMatch[0].length).trim();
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
            tdIsl.items.unshift({ id: 'td_' + Date.now(), title, due: '雪美代记', done: false });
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
            tkIsl.items.unshift({ id: 'act_' + Date.now(), title, tag: dueAt ? '雪美定时' : '雪美代记', progress: 0, dueAt });
            actionsExecuted.push(`已加入进行中：${title}${parts[1] ? ' (' + parts[1] + ')' : ''}`);
          }
        }
        return '';
      }).trim();

      if (actionsExecuted.length) writeData(data);
      return sendJson(res, 200, { ok: true, mood, reply: rawReply, actionsExecuted, data: publicData(data) });
    }

    // 10. Live Sync an Island (IMAP Email / Live Feed / MCP Tool)
    const syncMatch = p.match(/^\/api\/islands\/([^/]+)\/sync$/);
    if (syncMatch && req.method === 'POST') {
      const id = decodeURIComponent(syncMatch[1]);
      const body = await readBody(req);
      const data = readData();
      const isl = data.islands.find(x => x.id === id);
      if (!isl) return sendJson(res, 404, { ok: false, error: '空岛不存在' });

      const secrets = readSecrets();
      const sec = secrets[id] || {};
      const conn = isl.connector || {};
      const readSet = new Set((isl.items || []).filter(it => it.read).map(it => it.id));

      if (conn.type === 'email') {
        const preset = EMAIL_PRESETS[conn.provider] || EMAIL_PRESETS.custom;
        const emails = await fetchImapInbox({
          host: conn.host || preset.host,
          port: conn.port || preset.port || 993,
          user: conn.user || '',
          pass: body.secretPass || sec.pass || '',
          limit: Number(conn.limit) || 18,
          webmail: conn.webmail || preset.webmail || '',
        });
        isl.items = emails.map(m => ({ ...m, read: Boolean(m.read || readSet.has(m.id)) }));
      } else if (conn.type === 'feed') {
        const items = await fetchLiveFeed(conn.url, Number(conn.limit) || 12);
        isl.items = items.map(it => ({ ...it, read: readSet.has(it.id) }));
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
        isl.items = cards.map(c => ({ ...c, read: readSet.has(c.id) }));
      } else {
        return sendJson(res, 400, { ok: false, error: '该类型空岛无需外部同步' });
      }

      isl.lastSyncedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
      writeData(data);
      return sendJson(res, 200, { ok: true, count: isl.items.length, syncedAt: isl.lastSyncedAt, data: publicData(data) });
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

ensureDataFile();
server.listen(PORT, HOST, () => {
  console.log(`Skyward Studio (World Catalog + AI Flurry) running at http://${HOST}:${PORT}`);
});
