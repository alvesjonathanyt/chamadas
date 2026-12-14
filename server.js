// Chamadas: contas, amigos, servidores, chat e sinalização WebRTC (Node.js)
// Uso:  node server.js   (PORT, DATABASE_URL opcionais)
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const store = require('./store');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const COLORS = ['#7c5cff', '#4f8cff', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#a855f7'];
const MAX_MESSAGES = 300;

/* ================= Dados ================= */
let db;
const emptyDb = () => ({ users: {}, sessions: {}, friends: {}, requests: [], servers: {}, messages: {}, dms: {}, reads: {} });

const hex = (n) => crypto.randomBytes(n).toString('hex');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const now = () => Date.now();

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return salt.toString('hex') + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
}
function checkPassword(pw, stored) {
  const [s, h] = String(stored).split(':');
  if (!s || !h) return false;
  const a = crypto.scryptSync(pw, Buffer.from(s, 'hex'), 32);
  const b = Buffer.from(h, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const pub = (u) => u && {
  id: u.id, username: u.username, name: u.name, color: u.color,
  avatar: u.avatar || null, banner: u.banner || null, bannerColor: u.bannerColor || null,
  bio: u.bio || '', tags: u.tags || [],
};
const findByUsername = (name) => Object.values(db.users).find((u) => u.username === String(name || '').trim().toLowerCase().replace(/^@/, ''));
const friendsOf = (uid) => db.friends[uid] || [];
const areFriends = (a, b) => friendsOf(a).includes(b);
function addFriend(a, b) {
  db.friends[a] = [...new Set([...friendsOf(a), b])];
  db.friends[b] = [...new Set([...friendsOf(b), a])];
}
function removeFriend(a, b) {
  db.friends[a] = friendsOf(a).filter((x) => x !== b);
  db.friends[b] = friendsOf(b).filter((x) => x !== a);
}
const serversOf = (uid) => Object.values(db.servers).filter((s) => s.members.includes(uid));
function contactsOf(uid) {
  const set = new Set(friendsOf(uid));
  for (const s of serversOf(uid)) for (const m of s.members) set.add(m);
  set.delete(uid);
  return set;
}

function cleanServerFields(b) {
  const channels = (Array.isArray(b.channels) ? b.channels : [])
    .map((c) => String(c).trim().slice(0, 30)).filter(Boolean).slice(0, 8);
  return {
    name: String(b.name || '').trim().slice(0, 40) || 'Servidor',
    icon: [...String(b.icon || '💬')].slice(0, 2).join(''),
    color: /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : COLORS[0],
    channels: channels.length ? [...new Set(channels)] : ['Geral'],
  };
}
function serverView(s, uid) {
  return {
    id: s.id, name: s.name, icon: s.icon, color: s.color, channels: s.channels, owner: s.owner,
    invite: s.members.includes(uid) ? s.invite : undefined,
    members: s.members.map((m) => pub(db.users[m])).filter(Boolean),
  };
}

/* ================= Tempo real (SSE) ================= */
const conns = new Map();     // connId -> { res, userId }
const userConns = new Map(); // userId -> Set(connId)

const sse = (res, obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
function sendConn(id, obj) { const c = conns.get(id); if (c) sse(c.res, obj); }
function sendUser(uid, obj, exceptConn) {
  for (const id of userConns.get(uid) || []) if (id !== exceptConn) sendConn(id, obj);
}
const refresh = (uids, extra = {}) => { for (const u of uids) sendUser(u, { type: 'refresh', ...extra }); };
function onlineAmong(uids) {
  const out = [];
  for (const u of uids) for (const id of userConns.get(u) || []) out.push({ connId: id, userId: u });
  return out;
}

/* ================= Limites contra abuso ================= */
const buckets = new Map();
function limited(key, max, windowMs) {
  const t = now();
  let b = buckets.get(key);
  if (!b || t > b.reset) { b = { n: 0, reset: t + windowMs }; buckets.set(key, b); }
  b.n++;
  return b.n > max;
}
setInterval(() => { const t = now(); for (const [k, b] of buckets) if (t > b.reset) buckets.delete(k); }, 60000);

/* ================= HTTP ================= */
function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
const isHttps = (req) => req.headers['x-forwarded-proto'] === 'https';
const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

function authUser(req) {
  const t = parseCookies(req).sid;
  if (!t) return null;
  const s = db.sessions[sha(t)];
  return s ? db.users[s.userId] || null : null;
}
function setSession(req, res, userId) {
  const token = hex(32);
  db.sessions[sha(token)] = { userId, ts: now() };
  res.setHeader('Set-Cookie', `sid=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${isHttps(req) ? '; Secure' : ''}`);
}

function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fail = (code, msg) => { throw new HttpError(code, msg); };

function readJson(req, max = 100000) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > max) { reject(new HttpError(413, 'Requisição grande demais')); req.destroy(); } });
    req.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch { reject(new HttpError(400, 'JSON inválido')); } });
    req.on('error', reject);
  });
}

// Proteção contra requisições de outros sites (CSRF)
function checkOrigin(req) {
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) fail(415, 'Use JSON');
  const origin = req.headers.origin;
  if (origin) {
    const expected = `${isHttps(req) ? 'https' : 'http'}://${req.headers.host}`;
    if (origin !== expected) fail(403, 'Origem não permitida');
  }
}

/* ================= Rotas da API ================= */
const routes = {};
const route = (method, pattern, handler, opts = {}) => { routes[`${method} ${pattern}`] = { handler, ...opts }; };

const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;

route('POST', '/api/signup', async (req, res, body) => {
  if (limited('auth:' + clientIp(req), 10, 5 * 60000)) fail(429, 'Muitas tentativas. Espere alguns minutos.');
  const username = String(body.username || '').trim().toLowerCase().replace(/^@/, '');
  const name = String(body.name || '').trim().slice(0, 32) || username;
  const password = String(body.password || '');
  if (!USERNAME_RE.test(username)) fail(400, 'Nome de usuário: 3 a 20 caracteres, só letras minúsculas, números, _ e .');
  if (password.length < 6) fail(400, 'A senha precisa ter pelo menos 6 caracteres');
  if (password.length > 200) fail(400, 'Senha longa demais');
  if (findByUsername(username)) fail(409, 'Esse nome de usuário já está em uso');
  const u = { id: hex(8), username, name, color: COLORS[crypto.randomInt(COLORS.length)], pass: hashPassword(password), created: now() };
  db.users[u.id] = u;
  setSession(req, res, u.id);
  store.save();
  json(res, 200, { user: pub(u) });
}, { public: true });

route('POST', '/api/login', async (req, res, body) => {
  if (limited('auth:' + clientIp(req), 10, 5 * 60000)) fail(429, 'Muitas tentativas. Espere alguns minutos.');
  const u = findByUsername(body.username);
  if (!u || !checkPassword(String(body.password || ''), u.pass)) fail(401, 'Usuário ou senha incorretos');
  setSession(req, res, u.id);
  store.save();
  json(res, 200, { user: pub(u) });
}, { public: true });

route('POST', '/api/logout', async (req, res) => {
  const t = parseCookies(req).sid;
  if (t) delete db.sessions[sha(t)];
  store.save();
  res.setHeader('Set-Cookie', 'sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  json(res, 200, { ok: true });
}, { public: true });

route('GET', '/api/me', async (req, res, body, me) => {
  const incoming = db.requests.filter((r) => r.to === me.id).map((r) => ({ ...pub(db.users[r.from]), ts: r.ts })).filter((x) => x.id);
  const outgoing = db.requests.filter((r) => r.from === me.id).map((r) => ({ ...pub(db.users[r.to]), ts: r.ts })).filter((x) => x.id);
  json(res, 200, {
    user: pub(me),
    friends: friendsOf(me.id).map((id) => pub(db.users[id])).filter(Boolean),
    incoming, outgoing,
    servers: serversOf(me.id).map((s) => serverView(s, me.id)),
    online: onlineAmong(contactsOf(me.id)),
    dms: dmSummary(me.id),
  });
});

route('POST', '/api/profile', async (req, res, body, me) => {
  if (body.name !== undefined) me.name = String(body.name).trim().slice(0, 32) || me.username;
  if (/^#[0-9a-f]{6}$/i.test(body.color || '')) me.color = body.color;
  if (body.bannerColor === null || /^#[0-9a-f]{6}$/i.test(body.bannerColor || '')) me.bannerColor = body.bannerColor || null;
  if (body.bio !== undefined) me.bio = String(body.bio).replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 190);
  if (Array.isArray(body.tags)) {
    const seen = new Set();
    me.tags = body.tags
      .map((t) => String(t).replace(/\s+/g, ' ').trim().slice(0, 20))
      .filter((t) => t && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()))
      .slice(0, 5);
  }
  store.save();
  refresh(contactsOf(me.id));
  json(res, 200, { user: pub(me) });
});

route('POST', '/api/password', async (req, res, body, me) => {
  if (!checkPassword(String(body.current || ''), me.pass)) fail(400, 'Senha atual incorreta');
  const pw = String(body.password || '');
  if (pw.length < 6 || pw.length > 200) fail(400, 'A nova senha precisa ter pelo menos 6 caracteres');
  me.pass = hashPassword(pw);
  for (const [k, s] of Object.entries(db.sessions)) if (s.userId === me.id) delete db.sessions[k]; // derruba outras sessões
  setSession(req, res, me.id);
  store.save();
  json(res, 200, { ok: true });
});

/* ---- Amigos ---- */
route('POST', '/api/friends/add', async (req, res, body, me) => {
  if (limited('friend:' + me.id, 20, 60000)) fail(429, 'Calma! Tente de novo em um minuto.');
  const t = findByUsername(body.username);
  if (!t) fail(404, 'Não encontramos ninguém com esse nome de usuário');
  if (t.id === me.id) fail(400, 'Esse é você 😄');
  if (areFriends(me.id, t.id)) fail(409, `Você e ${t.name} já são amigos`);
  const back = db.requests.find((r) => r.from === t.id && r.to === me.id);
  if (back) {
    db.requests = db.requests.filter((r) => r !== back);
    addFriend(me.id, t.id);
    store.save();
    refresh([me.id]);
    refresh([t.id], { toast: `${me.name} aceitou seu pedido de amizade` });
    return json(res, 200, { status: 'accepted', user: pub(t) });
  }
  if (db.requests.some((r) => r.from === me.id && r.to === t.id)) fail(409, 'Você já enviou um pedido para essa pessoa');
  db.requests.push({ from: me.id, to: t.id, ts: now() });
  store.save();
  refresh([me.id]);
  refresh([t.id], { toast: `${me.name} (@${me.username}) quer ser seu amigo`, sound: true });
  json(res, 200, { status: 'sent', user: pub(t) });
});

route('POST', '/api/friends/respond', async (req, res, body, me) => {
  const r = db.requests.find((x) => x.from === body.userId && x.to === me.id);
  if (!r) fail(404, 'Pedido não encontrado');
  db.requests = db.requests.filter((x) => x !== r);
  if (body.accept) addFriend(me.id, r.from);
  store.save();
  refresh([me.id]);
  refresh([r.from], body.accept ? { toast: `${me.name} aceitou seu pedido de amizade` } : {});
  json(res, 200, { ok: true });
});

route('POST', '/api/friends/cancel', async (req, res, body, me) => {
  db.requests = db.requests.filter((x) => !(x.from === me.id && x.to === body.userId));
  store.save();
  refresh([me.id, body.userId].filter((u) => db.users[u]));
  json(res, 200, { ok: true });
});

route('POST', '/api/friends/remove', async (req, res, body, me) => {
  removeFriend(me.id, body.userId);
  store.save();
  refresh([me.id, body.userId].filter((u) => db.users[u]));
  json(res, 200, { ok: true });
});

/* ---- Servidores ---- */
function memberServer(id, me) {
  const s = db.servers[id];
  if (!s || !s.members.includes(me.id)) fail(404, 'Servidor não encontrado');
  return s;
}

route('POST', '/api/servers', async (req, res, body, me) => {
  if (serversOf(me.id).length >= 50) fail(400, 'Limite de 50 servidores');
  if (limited('newserver:' + me.id, 10, 60 * 60000)) fail(429, 'Você criou muitos servidores. Tente mais tarde.');
  const s = { id: hex(8), ...cleanServerFields(body), owner: me.id, members: [me.id], invite: hex(6), created: now() };
  db.servers[s.id] = s;
  store.save();
  json(res, 200, { server: serverView(s, me.id) });
});

route('POST', '/api/servers/:id/add', async (req, res, body, me, p) => {
  const s = memberServer(p.id, me);
  const t = findByUsername(body.username);
  if (!t) fail(404, 'Não encontramos ninguém com esse nome de usuário');
  if (s.members.includes(t.id)) fail(409, `${t.name} já está no servidor`);
  if (!areFriends(me.id, t.id)) fail(403, `Vocês precisam ser amigos primeiro. Envie um pedido de amizade para @${t.username}.`);
  s.members.push(t.id);
  store.save();
  refresh(s.members.filter((m) => m !== t.id));
  refresh([t.id], { toast: `${me.name} adicionou você ao servidor ${s.name}`, sound: true });
  json(res, 200, { user: pub(t) });
});

route('GET', '/api/invite/:code', async (req, res, body, me, p) => {
  const s = Object.values(db.servers).find((x) => x.invite === p.code);
  if (!s) fail(404, 'Convite inválido ou expirado');
  json(res, 200, { server: { name: s.name, icon: s.icon, color: s.color, channels: s.channels.length, members: s.members.length } });
}, { public: true });

route('POST', '/api/invite/:code/join', async (req, res, body, me, p) => {
  const s = Object.values(db.servers).find((x) => x.invite === p.code);
  if (!s) fail(404, 'Convite inválido ou expirado');
  if (!s.members.includes(me.id)) {
    if (serversOf(me.id).length >= 50) fail(400, 'Limite de 50 servidores');
    s.members.push(me.id);
    store.save();
    refresh(s.members.filter((m) => m !== me.id), { toast: `${me.name} entrou em ${s.name}` });
  }
  json(res, 200, { server: serverView(s, me.id) });
});

route('POST', '/api/servers/:id/invite/reset', async (req, res, body, me, p) => {
  const s = memberServer(p.id, me);
  if (s.owner !== me.id) fail(403, 'Só o dono do servidor pode fazer isso');
  s.invite = hex(6);
  store.save();
  refresh(s.members);
  json(res, 200, { invite: s.invite });
});

route('POST', '/api/servers/:id/kick', async (req, res, body, me, p) => {
  const s = memberServer(p.id, me);
  if (s.owner !== me.id) fail(403, 'Só o dono do servidor pode remover pessoas');
  if (body.userId === me.id) fail(400, 'Você não pode remover a si mesmo');
  if (!s.members.includes(body.userId)) fail(404, 'Essa pessoa não está no servidor');
  s.members = s.members.filter((m) => m !== body.userId);
  store.save();
  refresh(s.members);
  refresh([body.userId], { toast: `Você foi removido do servidor ${s.name}`, left: s.id });
  json(res, 200, { ok: true });
});

route('POST', '/api/servers/:id/leave', async (req, res, body, me, p) => {
  const s = memberServer(p.id, me);
  s.members = s.members.filter((m) => m !== me.id);
  if (!s.members.length) { delete db.servers[s.id]; delete db.messages[s.id]; }
  else if (s.owner === me.id) s.owner = s.members[0];
  store.save();
  refresh([me.id]);
  refresh(s.members);
  json(res, 200, { ok: true });
});

route('POST', '/api/servers/:id/delete', async (req, res, body, me, p) => {
  const s = memberServer(p.id, me);
  if (s.owner !== me.id) fail(403, 'Só o dono do servidor pode excluí-lo');
  delete db.servers[s.id];
  delete db.messages[s.id];
  store.save();
  refresh(s.members, { left: s.id });
  json(res, 200, { ok: true });
});

/* ---- Chat ---- */
const msgView = (m) => ({ ...m, user: pub(db.users[m.userId]) || { id: m.userId, name: 'Conta removida', username: '', color: '#5b6478' } });

route('GET', '/api/servers/:id/messages', async (req, res, body, me, p) => {
  memberServer(p.id, me);
  json(res, 200, { messages: (db.messages[p.id] || []).slice(-100).map(msgView) });
});

route('POST', '/api/servers/:id/messages', async (req, res, body, me, p) => {
  const s = memberServer(p.id, me);
  if (limited('chat:' + me.id, 15, 10000)) fail(429, 'Você está mandando mensagens rápido demais');
  const text = String(body.text || '').trim().slice(0, 2000);
  if (!text) fail(400, 'Mensagem vazia');
  const m = { id: hex(6), userId: me.id, text, ts: now() };
  (db.messages[s.id] ||= []).push(m);
  if (db.messages[s.id].length > MAX_MESSAGES) db.messages[s.id].splice(0, db.messages[s.id].length - MAX_MESSAGES);
  store.save();
  const ev = { type: 'chat', serverId: s.id, msg: msgView(m) };
  for (const u of s.members) sendUser(u, ev);
  json(res, 200, { ok: true });
});

/* ---- Fotos de perfil e banners ---- */
const IMAGE_LIMITS = { avatar: 3 * 1024 * 1024, banner: 5 * 1024 * 1024 };
function sniffImage(b) {
  if (b.length > 8 && b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG') return 'image/png';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 6 && b.toString('latin1', 0, 4) === 'GIF8') return 'image/gif';
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

route('POST', '/api/profile/image', async (req, res, body, me) => {
  const kind = body.kind;
  if (!IMAGE_LIMITS[kind]) fail(400, 'Tipo de imagem inválido');
  if (limited('img:' + me.id, 20, 10 * 60000)) fail(429, 'Muitas trocas de imagem. Espere uns minutos.');
  const m = /^data:image\/[a-z+]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(body.data || ''));
  if (!m) fail(400, 'Imagem inválida');
  const buf = Buffer.from(m[1], 'base64');
  const mime = sniffImage(buf);
  if (!mime) fail(400, 'Use uma imagem PNG, JPG, GIF ou WEBP');
  if (buf.length > IMAGE_LIMITS[kind]) fail(413, `Imagem grande demais (máximo ${IMAGE_LIMITS[kind] / 1024 / 1024} MB)`);
  const id = hex(12);
  await store.putFile(id, mime, buf);
  const old = me[kind];
  me[kind] = id;
  store.save();
  if (old) store.deleteFile(old);
  refresh(contactsOf(me.id));
  json(res, 200, { user: pub(me) });
}, { maxBody: 7.5 * 1024 * 1024 });

route('POST', '/api/profile/image/remove', async (req, res, body, me) => {
  const kind = body.kind;
  if (!IMAGE_LIMITS[kind]) fail(400, 'Tipo de imagem inválido');
  const old = me[kind];
  me[kind] = null;
  store.save();
  if (old) store.deleteFile(old);
  refresh(contactsOf(me.id));
  json(res, 200, { user: pub(me) });
});

async function serveFile(req, res, id) {
  if (!/^[a-f0-9]{24}$/.test(id)) return res.writeHead(404).end();
  const f = await store.getFile(id);
  if (!f) return res.writeHead(404).end();
  res.writeHead(200, {
    'Content-Type': f.mime,
    'Content-Length': f.data.length,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
  });
  res.end(f.data);
}

/* ---- Mensagens diretas ---- */
const dmKey = (a, b) => [a, b].sort().join(':');
function dmPeer(me, id) {
  const t = db.users[id];
  if (!t || t.id === me.id) fail(404, 'Pessoa não encontrada');
  return t;
}
function dmSummary(uid) {
  const out = [];
  const reads = db.reads[uid] || {};
  for (const [key, msgs] of Object.entries(db.dms)) {
    const [a, b] = key.split(':');
    if (a !== uid && b !== uid) continue;
    const other = a === uid ? b : a;
    if (!db.users[other] || !msgs.length) continue;
    const since = reads[other] || 0;
    out.push({ userId: other, user: pub(db.users[other]), last: msgs[msgs.length - 1].ts, unread: msgs.filter((m) => m.ts > since && m.userId !== uid).length });
  }
  return out;
}

route('GET', '/api/dm/:id/messages', async (req, res, body, me, p) => {
  const t = dmPeer(me, p.id);
  json(res, 200, { messages: (db.dms[dmKey(me.id, t.id)] || []).slice(-100).map(msgView) });
});

route('POST', '/api/dm/:id/messages', async (req, res, body, me, p) => {
  const t = dmPeer(me, p.id);
  if (!areFriends(me.id, t.id)) fail(403, 'Vocês precisam ser amigos para conversar');
  if (limited('chat:' + me.id, 15, 10000)) fail(429, 'Você está mandando mensagens rápido demais');
  const text = String(body.text || '').trim().slice(0, 2000);
  if (!text) fail(400, 'Mensagem vazia');
  const key = dmKey(me.id, t.id);
  const m = { id: hex(6), userId: me.id, text, ts: now() };
  (db.dms[key] ||= []).push(m);
  if (db.dms[key].length > MAX_MESSAGES) db.dms[key].splice(0, db.dms[key].length - MAX_MESSAGES);
  (db.reads[me.id] ||= {})[t.id] = m.ts;
  store.save();
  const view = msgView(m);
  sendUser(me.id, { type: 'dm', with: t.id, msg: view });
  sendUser(t.id, { type: 'dm', with: me.id, msg: view });
  json(res, 200, { ok: true });
});

route('POST', '/api/dm/:id/read', async (req, res, body, me, p) => {
  const t = dmPeer(me, p.id);
  (db.reads[me.id] ||= {})[t.id] = now();
  store.save();
  json(res, 200, { ok: true });
});

/* ---- Sinalização WebRTC ---- */
route('POST', '/api/signal', async (req, res, body, me) => {
  const from = conns.get(body.from);
  if (!from || from.userId !== me.id) fail(403, 'Conexão inválida');
  const s = memberServer(body.scope, me);
  if (limited('signal:' + body.from, 400, 10000)) fail(429, 'Muitos sinais');
  const ev = { type: 'signal', from: body.from, userId: me.id, scope: s.id, data: body.data };
  if (body.to) {
    const t = conns.get(body.to);
    if (t && s.members.includes(t.userId)) sendConn(body.to, ev);
  } else {
    for (const u of s.members) sendUser(u, ev, body.from);
  }
  res.writeHead(204).end();
});

/* ================= Servidor ================= */
function matchRoute(method, pathname) {
  for (const [key, r] of Object.entries(routes)) {
    const [m, pattern] = key.split(' ');
    if (m !== method) continue;
    const pp = pattern.split('/'), ap = pathname.split('/');
    if (pp.length !== ap.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < pp.length; i++) {
      if (pp[i].startsWith(':')) {
        if (!/^[a-f0-9]{6,32}$/.test(ap[i])) { ok = false; break; }
        params[pp[i].slice(1)] = ap[i];
      } else if (pp[i] !== ap[i]) { ok = false; break; }
    }
    if (ok) return { r, params };
  }
  return null;
}

function handleEvents(req, res) {
  const me = authUser(req);
  if (!me) return json(res, 401, { error: 'Faça login' });
  const connId = hex(8);
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.write('retry: 2000\n\n');
  conns.set(connId, { res, userId: me.id });
  if (!userConns.has(me.id)) userConns.set(me.id, new Set());
  userConns.get(me.id).add(connId);
  sse(res, { type: 'hello', connId });
  const contacts = contactsOf(me.id);
  for (const u of contacts) sendUser(u, { type: 'conn', connId, userId: me.id, on: true });
  req.on('close', () => {
    conns.delete(connId);
    const set = userConns.get(me.id);
    set?.delete(connId);
    if (set && !set.size) userConns.delete(me.id);
    for (const u of contactsOf(me.id)) sendUser(u, { type: 'conn', connId, userId: me.id, on: false });
  });
}

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1));
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, 'index.html')) return res.writeHead(404).end();
  fs.readFile(file, (err, buf) => {
    if (err) return res.writeHead(404).end('not found');
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; media-src 'self' blob:; frame-ancestors 'none'",
    });
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/events') return handleEvents(req, res);
    if (url.pathname.startsWith('/files/')) return await serveFile(req, res, url.pathname.slice(7));
    if (url.pathname.startsWith('/api/')) {
      const m = matchRoute(req.method, url.pathname);
      if (!m) fail(404, 'Rota não encontrada');
      if (req.method === 'POST') checkOrigin(req);
      const me = authUser(req);
      if (!m.r.public && !me) fail(401, 'Faça login');
      const body = req.method === 'POST' ? await readJson(req, m.r.maxBody) : {};
      return await m.r.handler(req, res, body, me, m.params);
    }
    return serveStatic(req, res, url.pathname);
  } catch (e) {
    if (e instanceof HttpError) return json(res, e.code, { error: e.message });
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: 'Erro interno' });
  }
});

setInterval(() => { for (const c of conns.values()) c.res.write(': ping\n\n'); }, 15000);

async function shutdown() {
  await store.flush();
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

(async () => {
  db = Object.assign(emptyDb(), (await store.load()) || {});
  store.attach(() => db);
  server.listen(PORT, () => console.log(`Chamadas rodando em http://localhost:${PORT}`));
})().catch((e) => { console.error('Falha ao iniciar:', e); process.exit(1); });
