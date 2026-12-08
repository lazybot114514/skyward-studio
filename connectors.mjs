import net from 'node:net';
import tls from 'node:tls';
import { spawn } from 'node:child_process';

// ============================================================
// 1. Multi-Provider Email Presets (IMAP over TLS 993)
// ============================================================
export const EMAIL_PRESETS = {
  qq: {
    name: 'QQ 邮箱',
    host: 'imap.qq.com',
    port: 993,
    webmail: 'https://mail.qq.com/',
    guideUrl: 'https://mail.qq.com/',
    guideLabel: '打开 QQ 邮箱网页版',
    expects16Code: true,
    passLabel: '② 16 位邮箱授权码（不是 QQ 登录密码）',
    steps: ['登录网页版 QQ 邮箱 → 设置 → 账号', '下滑找到 POP3/IMAP/SMTP，开启「IMAP/SMTP服务」并按提示发短信', '复制生成的 16 位字母授权码粘贴到右侧'],
    hint: '不能用 QQ 登录密码！请开启 IMAP 并填写 16 位授权码',
  },
  '163': {
    name: '网易 163 邮箱',
    host: 'imap.163.com',
    port: 993,
    webmail: 'https://mail.163.com/',
    guideUrl: 'https://mail.163.com/',
    guideLabel: '打开 163 邮箱网页版',
    expects16Code: true,
    passLabel: '② 16 位客户端授权密码（不是登录密码）',
    steps: ['登录网页版 163 邮箱 → 顶部「设置」→ POP3/SMTP/IMAP', '开启「IMAP/SMTP服务」并按提示验证手机号', '复制生成的 16 位授权密码粘贴到右侧'],
    hint: '不能用登录密码！请在设置中开启 IMAP 并填写 16 位授权密码',
  },
  gmail: {
    name: 'Gmail',
    host: 'imap.gmail.com',
    port: 993,
    webmail: 'https://mail.google.com/mail/u/0/#inbox',
    guideUrl: 'https://myaccount.google.com/apppasswords',
    guideLabel: '打开 Google 应用专用密码页',
    expects16Code: true,
    passLabel: '② 16 位 Google 应用专用密码（不是登录密码）',
    steps: ['先确认 Google 账号已开启「两步验证」', '点右侧链接进入「应用专用密码」，名称随便填（如 Skyward）点创建', '复制 16 位字母粘贴过来（带空格会自动去掉；已自动支持本机 HTTP 代理）'],
    hint: '不能用 Google 登录密码！需先开两步验证，再生成 16 位应用专用密码',
  },
  outlook: {
    name: 'Outlook / 365',
    host: 'outlook.office365.com',
    port: 993,
    webmail: 'https://outlook.live.com/mail/',
    guideUrl: 'https://account.live.com/proofs/manage/additional',
    guideLabel: '打开微软安全设置',
    expects16Code: false,
    passLabel: '② 应用专用密码 / 企业邮箱凭据',
    steps: ['注意：微软个人版 Outlook/Hotmail 大多已停用传统密码 IMAP', '仅支持仍开放 IMAP 密码登录的企业/组织账号', '建议优先改用 QQ / 163 / Gmail 或自定义 IMAP'],
    hint: '微软个人邮箱大多已停用传统密码 IMAP（仅部分企业/365 账号可用）',
  },
  aliyun: {
    name: '阿里企业邮箱',
    host: 'imap.qiye.aliyun.com',
    port: 993,
    webmail: 'https://qiye.aliyun.com/',
    guideUrl: 'https://qiye.aliyun.com/',
    guideLabel: '打开阿里企业邮',
    expects16Code: false,
    passLabel: '② 客户端专用密码',
    steps: ['登录阿里企业邮网页版 → 设置 → 账户安全', '开启第三方客户端安全密码并生成专用密码', '填入完整企业邮箱地址与专用密码'],
    hint: '使用企业邮箱账号与客户端专用密码',
  },
  exmail: {
    name: '腾讯企业邮箱',
    host: 'imap.exmail.qq.com',
    port: 993,
    webmail: 'https://exmail.qq.com/',
    guideUrl: 'https://exmail.qq.com/',
    guideLabel: '打开腾讯企业邮',
    expects16Code: false,
    passLabel: '② 客户端专用密码',
    steps: ['在企业微信 / 腾讯企业邮网页版进入「邮箱设置 → 微信绑定/安全设置」', '开启安全登录并生成客户端专用密码', '填入完整企业邮箱地址与专用密码'],
    hint: '请在企业微信/腾讯企业邮安全设置中生成客户端专用密码',
  },
  custom: {
    name: '自定义 IMAP',
    host: '',
    port: 993,
    webmail: '',
    guideUrl: '',
    guideLabel: '',
    expects16Code: false,
    passLabel: '② IMAP 密码 / 授权码',
    steps: ['展开下方「高级服务器设置」，填写贵公司或自建邮箱的 IMAP SSL 服务器地址与端口（通常 993）', '填写邮箱账号与对应的密码或授权码', '点击「测试连接」检查连通性'],
    hint: '填写贵公司或自建邮箱的 IMAP SSL 服务器地址与端口（通常 993）',
  },
};

// RFC-2047 MIME Header Decoder (=?charset?B/Q?...?=)
function decodeMimeWords(str = '') {
  if (!str) return '';
  const unfolded = str.replace(/\r?\n[ \t]+/g, ' ').replace(/\?=\s+=\?/g, '?==?');
  return unfolded.replace(/=\?([^?]+)\?([bBqQ])\?([^?]+)\?=/g, (_, charset, enc, text) => {
    try {
      let bytes;
      if (enc.toUpperCase() === 'B') {
        bytes = Buffer.from(text, 'base64');
      } else {
        const qp = text.replace(/_/g, ' ').replace(/=([0-9A-Fa-f]{2})/g, (__, hex) => String.fromCharCode(parseInt(hex, 16)));
        bytes = Buffer.from(qp, 'latin1');
      }
      const cs = charset.toLowerCase().replace(/^gb2312$/, 'gbk').replace(/^utf8$/, 'utf-8');
      return new TextDecoder(cs, { fatal: false }).decode(bytes);
    } catch {
      return text;
    }
  }).trim();
}

function parseHeaderBlock(raw = '') {
  const unfolded = raw.replace(/\r?\n[ \t]+/g, ' ');
  const out = {};
  for (const line of unfolded.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const k = line.slice(0, idx).trim().toLowerCase();
      out[k] = decodeMimeWords(line.slice(idx + 1).trim());
    }
  }
  return out;
}

function formatShortDate(dateStr = '') {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr.slice(0, 16);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function imapQuote(s = '') {
  return `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function normalizeImapPass(pass = '') {
  let clean = String(pass || '').trim();
  // Auto-strip spaces from 16-char grouped app passwords (e.g. "abcd efgh ijkl mnop")
  if (/^[a-zA-Z0-9]{4}(?:\s+[a-zA-Z0-9]{4}){3}$/.test(clean)) {
    clean = clean.replace(/\s+/g, '');
  }
  return clean;
}

const DOMESTIC_DIRECT_SUFFIXES = ['qq.com', '163.com', '126.com', 'yeah.net', 'aliyun.com', 'sina.com', 'sohu.com', 'feishu.cn', '139.com', '189.cn'];

function matchesNoProxy(host, noProxyRaw = '') {
  const lower = host.toLowerCase();
  for (const entry of noProxyRaw.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)) {
    if (entry === '*') return true;
    const bare = entry.startsWith('.') ? entry.slice(1) : entry;
    if (lower === bare || lower.endsWith('.' + bare)) return true;
  }
  return false;
}

function resolveHttpProxyForHost(host) {
  const lower = String(host || '').toLowerCase();
  if (!lower || lower === 'localhost' || lower === '127.0.0.1') return null;
  if (process.env.FORCE_IMAP_PROXY !== '1' && DOMESTIC_DIRECT_SUFFIXES.some(sfx => lower === sfx || lower.endsWith('.' + sfx))) {
    return null;
  }
  if (matchesNoProxy(lower, process.env.NO_PROXY || process.env.no_proxy || '')) return null;
  const raw = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || '';
  if (!raw.trim()) return null;
  try {
    const u = new URL(raw.includes('://') ? raw.trim() : `http://${raw.trim()}`);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return {
      host: u.hostname,
      port: Number(u.port) || (u.protocol === 'https:' ? 443 : 80),
      auth: (u.username || u.password) ? Buffer.from(`${decodeURIComponent(u.username)}:${decodeURIComponent(u.password)}`).toString('base64') : '',
      label: `${u.hostname}:${Number(u.port) || 80}`,
    };
  } catch {
    return null;
  }
}

// Open TLS socket directly or through HTTP CONNECT tunnel (so Gmail IMAP works with HTTP_PROXY!)
function openTlsSocket({ host, port = 993, timeoutMs = 15000 }) {
  const targetPort = Number(port) || 993;
  const proxy = resolveHttpProxyForHost(host);

  if (!proxy) {
    return new Promise((resolve, reject) => {
      const sock = tls.connect({ host, port: targetPort, servername: host, rejectUnauthorized: true });
      let settled = false;
      const done = (err) => {
        if (settled) return;
        settled = true;
        sock.removeListener('secureConnect', onSecure);
        sock.removeListener('error', onErr);
        sock.removeListener('timeout', onTimeout);
        if (err) { try { sock.destroy(); } catch {} reject(err); }
        else resolve({ socket: sock, viaProxy: null });
      };
      const onSecure = () => done(null);
      const onErr = (e) => done(new Error(`无法连接 ${host}:${targetPort}（${e.message}）`));
      const onTimeout = () => done(new Error(`连接 ${host}:${targetPort} 超时（如连 Gmail，请开启代理并配置 HTTP_PROXY / TUN 模式）`));
      sock.setTimeout(timeoutMs);
      sock.once('secureConnect', onSecure);
      sock.once('error', onErr);
      sock.once('timeout', onTimeout);
    });
  }

  // HTTP CONNECT tunnel -> upgrade to TLS
  return new Promise((resolve, reject) => {
    const rawSock = net.connect({ host: proxy.host, port: proxy.port });
    let settled = false;
    let headBuf = '';
    const fail = (err) => {
      if (settled) return;
      settled = true;
      try { rawSock.destroy(); } catch {}
      reject(err);
    };
    rawSock.setTimeout(timeoutMs);
    rawSock.once('timeout', () => fail(new Error(`通过代理 ${proxy.label} 连接 ${host}:${targetPort} 超时`)));
    rawSock.once('error', (e) => fail(new Error(`代理 ${proxy.label} 连接失败：${e.message}`)));
    rawSock.once('connect', () => {
      const authHdr = proxy.auth ? `Proxy-Authorization: Basic ${proxy.auth}\r\n` : '';
      rawSock.write(`CONNECT ${host}:${targetPort} HTTP/1.1\r\nHost: ${host}:${targetPort}\r\n${authHdr}Connection: keep-alive\r\n\r\n`);
    });
    const onData = (chunk) => {
      headBuf += chunk.toString('latin1');
      const endIdx = headBuf.indexOf('\r\n\r\n');
      if (endIdx < 0) return;
      rawSock.removeListener('data', onData);
      const statusLine = headBuf.slice(0, headBuf.indexOf('\r\n'));
      if (!/^HTTP\/1\.[01]\s+200\b/i.test(statusLine)) {
        return fail(new Error(`代理拒绝隧道连接 ${host}:${targetPort}（${statusLine.trim()}）`));
      }
      const tlsSock = tls.connect({ socket: rawSock, servername: host, rejectUnauthorized: true });
      tlsSock.setTimeout(timeoutMs);
      tlsSock.once('secureConnect', () => {
        if (settled) return;
        settled = true;
        resolve({ socket: tlsSock, viaProxy: proxy.label });
      });
      tlsSock.once('error', (e) => fail(new Error(`经代理建立 TLS 失败（${e.message}）`)));
      tlsSock.once('timeout', () => fail(new Error(`经代理 TLS 握手超时（${host}:${targetPort}）`)));
    };
    rawSock.on('data', onData);
  });
}

function classifyImapLoginError(host, cleanPass, rawErrMsg) {
  const lowerHost = String(host || '').toLowerCase();
  const needsAuthCode = lowerHost.includes('qq.com') || lowerHost.includes('gmail.com') || lowerHost.includes('163.com');
  const looksLikeLoginPwd = cleanPass.length !== 16 || /[^a-zA-Z0-9]/.test(cleanPass);
  if (lowerHost.includes('office365.com') || lowerHost.includes('outlook.com')) {
    return `微软邮箱拒绝登录（${rawErrMsg}）：个人版 Outlook/Hotmail 已停用传统密码 IMAP，仅部分企业 365 账号可用`;
  }
  if (needsAuthCode && looksLikeLoginPwd) {
    return `认证被拒（你填的密码是 ${cleanPass.length} 位，像普通登录密码）：QQ / Gmail / 163 禁止用登录密码收信，请去网页版开启 IMAP 并填 16 位纯字母授权码`;
  }
  return `认证失败（${rawErrMsg}）：请核对邮箱地址是否正确、网页端是否已开启 IMAP 开关，以及 16 位授权码是否过期`;
}

// Low-level IMAP session helper with optional stage callbacks
async function withImapSession({ host, port = 993, user, pass, timeoutMs = 15000 }, runFn) {
  const cleanHost = String(host || '').trim();
  const cleanUser = String(user || '').trim();
  const cleanPass = normalizeImapPass(pass);
  if (!cleanHost || !cleanUser || !cleanPass) {
    throw new Error('请完整填写 IMAP 服务器地址、邮箱账号与 16 位授权码/专用密码');
  }

  const t0 = Date.now();
  const { socket, viaProxy } = await openTlsSocket({ host: cleanHost, port, timeoutMs });
  const connectMs = Date.now() - t0;

  return new Promise((resolve, reject) => {
    let buf = '';
    let tagSeq = 0;
    let pending = null;
    let greeted = false;
    let closed = false;

    const cleanup = () => {
      if (!closed) {
        closed = true;
        try { socket.destroy(); } catch {}
      }
    };

    const fail = (err) => {
      cleanup();
      if (pending) { const p = pending; pending = null; p.reject(err); }
      else reject(err);
    };

    socket.setTimeout(timeoutMs);
    socket.on('error', (e) => fail(new Error(`IMAP 连接中断 (${cleanHost}:${port}): ${e.message}`)));
    socket.on('timeout', () => fail(new Error(`与 ${cleanHost}:${port} 通信超时`)));

    const sendCmd = (cmd) => new Promise((res, rej) => {
      const tag = `A${++tagSeq}`;
      pending = { tag, res, rej, lines: '' };
      socket.write(`${tag} ${cmd}\r\n`);
    });

    socket.on('data', (chunk) => {
      buf += chunk.toString('latin1');
      if (!greeted) {
        const nl = buf.indexOf('\r\n');
        if (nl >= 0) {
          const line = buf.slice(0, nl);
          buf = buf.slice(nl + 2);
          greeted = true;
          if (!line.startsWith('* OK')) return fail(new Error(`服务器拒绝握手: ${line}`));
          Promise.resolve(runFn({ sendCmd, cleanHost, cleanUser, cleanPass, viaProxy, connectMs }))
            .then(async (out) => {
              try { await sendCmd('LOGOUT'); } catch {}
              cleanup();
              resolve(out);
            })
            .catch(fail);
        }
        return;
      }
      if (pending) {
        pending.lines += buf;
        buf = '';
        const endRe = new RegExp(`(?:^|\\r\\n)${pending.tag} (OK|NO|BAD)([^\\r\\n]*)\\r\\n`);
        const m = pending.lines.match(endRe);
        if (m) {
          const p = pending;
          pending = null;
          if (m[1] === 'OK') p.res(p.lines);
          else p.rej(new Error(`IMAP ${m[1]}: ${m[2].trim()}`));
        }
      }
    });
  });
}

// 3-Stage Diagnostic Tester for Email Connection (connect -> auth -> inbox)
export async function testImapConnection({ host, port = 993, user, pass }) {
  const steps = [
    { key: 'connect', label: '① 连接服务器', status: 'pending', detail: '' },
    { key: 'auth',    label: '② 登录认证',   status: 'pending', detail: '' },
    { key: 'inbox',   label: '③ 读取收件箱', status: 'pending', detail: '' },
  ];
  const cleanHost = String(host || '').trim();
  const cleanUser = String(user || '').trim();
  const cleanPass = normalizeImapPass(pass);
  if (!cleanHost) {
    steps[0].status = 'err'; steps[0].detail = '缺少 IMAP 服务器地址';
    return { ok: false, steps, error: '请填写 IMAP 服务器地址' };
  }
  if (!cleanUser || !cleanPass) {
    steps[1].status = 'err'; steps[1].detail = '请先填写邮箱地址和 16 位授权码';
    return { ok: false, steps, error: '请填写邮箱地址和 16 位授权码/专用密码' };
  }

  let stage = 'connect';
  try {
    const out = await withImapSession({ host: cleanHost, port, user: cleanUser, pass: cleanPass, timeoutMs: 12000 }, async ({ sendCmd, viaProxy, connectMs }) => {
      steps[0].status = 'ok';
      steps[0].detail = `${cleanHost}:${Number(port) || 993}（${viaProxy ? `经代理 ${viaProxy}` : '直连'}，${connectMs}ms）`;

      stage = 'auth';
      try {
        await sendCmd(`LOGIN ${imapQuote(cleanUser)} ${imapQuote(cleanPass)}`);
      } catch (e) {
        throw new Error(classifyImapLoginError(cleanHost, cleanPass, e.message));
      }
      steps[1].status = 'ok';
      steps[1].detail = `${cleanUser} 验证通过`;

      stage = 'inbox';
      try { await sendCmd('ID ("name" "SkywardSquares" "version" "1.0")'); } catch {}
      const sel = await sendCmd('SELECT INBOX');
      const existsMatch = sel.match(/\*\s+(\d+)\s+EXISTS/i);
      const total = existsMatch ? Number(existsMatch[1]) : 0;
      steps[2].status = 'ok';
      steps[2].detail = `收件箱就绪（共 ${total} 封邮件）`;
      return { total, viaProxy };
    });
    return { ok: true, total: out.total, viaProxy: out.viaProxy, steps };
  } catch (err) {
    const idx = stage === 'connect' ? 0 : stage === 'auth' ? 1 : 2;
    steps[idx].status = 'err';
    steps[idx].detail = err.message;
    return { ok: false, steps, error: err.message };
  }
}

// Zero-dependency Native Node.js IMAP-over-TLS Client
export async function fetchImapInbox({ host, port = 993, user, pass, limit = 18, webmail = '' }) {
  return withImapSession({ host, port, user, pass, timeoutMs: 15000 }, async ({ sendCmd, cleanHost, cleanUser, cleanPass }) => {
    try {
      await sendCmd(`LOGIN ${imapQuote(cleanUser)} ${imapQuote(cleanPass)}`);
    } catch (e) {
      throw new Error(classifyImapLoginError(cleanHost, cleanPass, e.message));
    }
    // Required by NetEase 163/126 before SELECT INBOX (harmless if ignored by others)
    try { await sendCmd('ID ("name" "SkywardSquares" "version" "1.0")'); } catch {}
    const sel = await sendCmd('SELECT INBOX');
    const existsMatch = sel.match(/\*\s+(\d+)\s+EXISTS/i);
    const total = existsMatch ? Number(existsMatch[1]) : 0;
    if (total <= 0) return [];

    const start = Math.max(1, total - limit + 1);
    const fetched = await sendCmd(`FETCH ${start}:${total} (UID FLAGS BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE MESSAGE-ID)])`);

    // Parse each FETCH response block (prepend \r\n so the first FETCH item is never dropped)
    const emails = [];
    const parts = ('\r\n' + fetched).split(/\r?\n\*\s+\d+\s+FETCH\s+\(/i);
    for (let i = 1; i < parts.length; i++) {
      const block = parts[i];
      const uidM = block.match(/UID\s+(\d+)/i);
      const flagsM = block.match(/FLAGS\s+\(([^)]*)\)/i);
      const litM = block.match(/\{(\d+)\}\r\n/);
      if (!litM) continue;
      const litStart = litM.index + litM[0].length;
      const headerRaw = Buffer.from(block.slice(litStart, litStart + Number(litM[1])), 'latin1').toString('utf8');
      const h = parseHeaderBlock(headerRaw);
      const fromRaw = h.from || '';
      const sender = fromRaw.replace(/<[^>]+>/g, '').replace(/^["']|["']$/g, '').trim() || fromRaw;
      const flags = (flagsM?.[1] || '').toLowerCase();
      emails.push({
        id: `imap_${cleanUser}_${uidM ? uidM[1] : i}`,
        sender: sender || '未知发件人',
        subject: h.subject || '(无主题)',
        snippet: fromRaw !== sender ? fromRaw : '',
        date: formatShortDate(h.date || ''),
        url: webmail || '',
        read: flags.includes('\\seen'),
      });
    }
    return emails.reverse();
  });
}

// ============================================================
// 2. Live Feed / RSS / Atom / AIHOT / JSON Fetcher
// ============================================================
function stripXml(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchLiveFeed(feedUrl, limit = 12) {
  if (!feedUrl) throw new Error('请填写资讯源 URL（支持 AIHOT、RSS/Atom 或 JSON 接口）');
  const res = await fetch(feedUrl, {
    headers: { 'User-Agent': 'SkywardSquares/1.0 (+https://localhost)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`抓取失败: HTTP ${res.status}`);
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const text = await res.text();

  // A) JSON Feed / Custom JSON API
  if (ct.includes('json') || text.trim().startsWith('[') || text.trim().startsWith('{')) {
    try {
      const j = JSON.parse(text);
      const arr = Array.isArray(j) ? j : (j.items || j.data || j.articles || j.results || []);
      return arr.slice(0, limit).map((it, idx) => ({
        id: String(it.id || it.url || `feed_${idx}`),
        category: String(it.category || it.source?.name || it.tag || 'LIVE'),
        heat: typeof it.heat === 'number' ? it.heat : (typeof it.score === 'number' ? it.score : undefined),
        title: String(it.title || it.name || '').trim(),
        summary: String(it.summary || it.description || it.content_text || '').slice(0, 160).trim(),
        url: String(it.url || it.link || feedUrl),
      })).filter(x => x.title);
    } catch {}
  }

  // B) RSS 2.0 / Atom XML
  if (text.includes('<item') || text.includes('<entry')) {
    const isAtom = !text.includes('<item') && text.includes('<entry');
    const blocks = text.match(isAtom ? /<entry[\s\S]*?<\/entry>/gi : /<item[\s\S]*?<\/item>/gi) || [];
    const items = blocks.slice(0, limit).map((b, idx) => {
      const title = stripXml((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
      const desc = stripXml((b.match(/<(?:description|summary|content)[^>]*>([\s\S]*?)<\/(?:description|summary|content)>/i) || [])[1] || '');
      let link = '';
      if (isAtom) {
        link = ((b.match(/<link[^>]+href=["']([^"']+)["']/i) || [])[1] || '').trim();
      } else {
        link = stripXml((b.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '');
      }
      const cat = stripXml((b.match(/<category[^>]*>([\s\S]*?)<\/category>/i) || [])[1] || '') || 'RSS';
      return { id: link || `rss_${idx}`, category: cat.slice(0, 18), title, summary: desc.slice(0, 150), url: link || feedUrl };
    }).filter(x => x.title);
    if (items.length) return items;
  }

  // C) AIHOT / General HTML News Page Extraction
  const host = new URL(feedUrl).hostname;
  const origin = new URL(feedUrl).origin;
  const seen = new Set();
  const out = [];
  const aRe = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = aRe.exec(text)) && out.length < limit) {
    let href = m[1];
    const title = stripXml(m[2]);
    if (!title || title.length < 10 || title.length > 140) continue;
    if (href.startsWith('/')) href = origin + href;
    if (!href.startsWith('http')) continue;
    if (host.includes('aihot.news') && !href.includes('/items/')) continue;
    if (seen.has(href)) continue;
    seen.add(href);
    out.push({
      id: href,
      category: host.includes('aihot.news') ? 'AIHOT 实时' : host,
      title,
      summary: '',
      url: href,
    });
  }
  return out;
}

// ============================================================
// 3. Zero-Dependency JSON-RPC 2.0 MCP Client (stdio + HTTP!)
// ============================================================
function splitArgs(cmdStr = '') {
  const out = [];
  let cur = '', quote = null;
  for (let i = 0; i < cmdStr.length; i++) {
    const ch = cmdStr[i];
    if (quote) {
      if (ch === quote) quote = null;
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) { out.push(cur); cur = ''; }
    } else {
      cur += ch;
    }
  }
  if (cur) out.push(cur);
  return out;
}

async function mcpHttpRpc(endpoint, headersObj, method, params = {}) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(headersObj || {}) },
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
    signal: AbortSignal.timeout(18000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}: ${text.slice(0, 180)}`);
  // Handle both plain JSON and SSE "data: {...}" responses
  const dataLine = text.split(/\r?\n/).reverse().find(l => l.startsWith('data:'));
  const rawJson = dataLine ? dataLine.slice(5).trim() : text.trim();
  const parsed = JSON.parse(rawJson);
  if (parsed.error) throw new Error(parsed.error.message || JSON.stringify(parsed.error));
  return parsed.result;
}

function mcpStdioSession(commandStr, envObj, fn) {
  return new Promise((resolve, reject) => {
    const tokens = splitArgs(commandStr);
    if (!tokens.length) return reject(new Error('请填写 MCP Server 启动命令'));
    const proc = spawn(tokens[0], tokens.slice(1), {
      env: { ...process.env, ...(envObj || {}) },
      shell: process.platform === 'win32',
      windowsHide: true,
    });

    let stdoutBuf = '';
    let stderrBuf = '';
    let nextId = 1;
    const waiters = new Map();

    const timer = setTimeout(() => {
      try { proc.kill(); } catch {}
      reject(new Error(`MCP 执行超时 (20s)。stderr: ${stderrBuf.slice(0, 220)}`));
    }, 20000);

    const cleanup = () => { clearTimeout(timer); try { proc.kill(); } catch {} };

    proc.stderr.on('data', (d) => { stderrBuf += d.toString(); });
    proc.on('error', (err) => { cleanup(); reject(new Error(`无法启动 MCP 进程: ${err.message}`)); });
    proc.stdout.on('data', (chunk) => {
      stdoutBuf += chunk.toString('utf8');
      let nl;
      while ((nl = stdoutBuf.indexOf('\n')) >= 0) {
        const line = stdoutBuf.slice(0, nl).trim();
        stdoutBuf = stdoutBuf.slice(nl + 1);
        if (!line || !line.startsWith('{')) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.id !== undefined && waiters.has(msg.id)) {
            const w = waiters.get(msg.id);
            waiters.delete(msg.id);
            if (msg.error) w.rej(new Error(msg.error.message || JSON.stringify(msg.error)));
            else w.res(msg.result);
          }
        } catch {}
      }
    });

    const rpc = (method, params = {}) => new Promise((res, rej) => {
      const id = nextId++;
      waiters.set(id, { res, rej });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
    const notify = (method, params = {}) => {
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
    };

    (async () => {
      try {
        await rpc('initialize', {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'skyward-squares', version: '2.0.0' },
        });
        notify('notifications/initialized', {});
        const out = await fn(rpc);
        cleanup();
        resolve(out);
      } catch (err) {
        cleanup();
        reject(err);
      }
    })();
  });
}

export async function discoverMcpTools({ transport = 'stdio', command = '', endpoint = '', headers = {}, env = {} }) {
  if (transport === 'http') {
    if (!endpoint) throw new Error('请填写 HTTP MCP Endpoint URL');
    try { await mcpHttpRpc(endpoint, headers, 'initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'skyward-squares', version: '2.0.0' } }); } catch {}
    const res = await mcpHttpRpc(endpoint, headers, 'tools/list', {});
    return (res?.tools || []).map(t => ({ name: t.name, description: t.description || '', inputSchema: t.inputSchema || {} }));
  }
  return mcpStdioSession(command, env, async (rpc) => {
    const res = await rpc('tools/list', {});
    return (res?.tools || []).map(t => ({ name: t.name, description: t.description || '', inputSchema: t.inputSchema || {} }));
  });
}

export async function callMcpToolAndNormalize({ transport = 'stdio', command = '', endpoint = '', headers = {}, env = {}, toolName = '', toolArgs = {} }) {
  if (!toolName) throw new Error('请先选择或填写要调用的 MCP Tool 名称');
  let result;
  if (transport === 'http') {
    result = await mcpHttpRpc(endpoint, headers, 'tools/call', { name: toolName, arguments: toolArgs || {} });
  } else {
    result = await mcpStdioSession(command, env, async (rpc) => rpc('tools/call', { name: toolName, arguments: toolArgs || {} }));
  }

  // Normalize MCP tool output (structured JSON array or text blocks) into clean Island cards
  const blocks = Array.isArray(result?.content) ? result.content : [];
  const textJoined = blocks.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  const rawStruct = result?.structuredContent || null;

  const tryArray = (val) => {
    const arr = Array.isArray(val) ? val : (val?.items || val?.results || val?.data || val?.events || val?.issues || null);
    if (!Array.isArray(arr) || !arr.length) return null;
    return arr.slice(0, 20).map((it, i) => {
      if (typeof it === 'string') return { id: `mcp_${i}`, title: it, meta: toolName };
      return {
        id: String(it.id || it.key || it.url || `mcp_${i}`),
        title: String(it.title || it.name || it.summary || it.subject || JSON.stringify(it).slice(0, 80)),
        note: String(it.description || it.snippet || it.body || it.status || '').slice(0, 180),
        meta: String(it.date || it.updated_at || it.category || it.author || toolName),
        url: String(it.url || it.html_url || it.link || ''),
      };
    });
  };

  if (rawStruct) {
    const cards = tryArray(rawStruct);
    if (cards) return cards;
  }
  if (textJoined) {
    try {
      const parsed = JSON.parse(textJoined);
      const cards = tryArray(parsed);
      if (cards) return cards;
    } catch {}
    return [{
      id: `mcp_txt_${Date.now()}`,
      title: `${toolName} 返回结果`,
      note: textJoined.slice(0, 500),
      meta: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      url: '',
    }];
  }
  return [{
    id: `mcp_ok_${Date.now()}`,
    title: `${toolName} 已执行`,
    note: JSON.stringify(result || {}).slice(0, 300),
    meta: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    url: '',
  }];
}
