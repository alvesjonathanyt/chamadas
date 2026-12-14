'use strict';

/* ================= Configuração ================= */
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  // Para redes restritivas, adicione um servidor TURN aqui:
  // { urls: 'turn:seu-servidor:3478', username: 'user', credential: 'senha' },
];
const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
const COLORS = ['#7c5cff', '#4f8cff', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#a855f7'];
const EMOJIS = ['🎮', '🎧', '💬', '🔥', '🚀', '🎨', '📚', '⚽', '🍕', '🌙', '🐱', '✨', '🎵', '💻', '🏠', '👾'];

const ICONS = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  micOff: '<path d="M2 2l20 20"/><path d="M18.9 13.5A7 7 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.3V5a3 3 0 0 0-5.7-1.3"/><path d="M9 9v3a3 3 0 0 0 5.1 2.1"/><path d="M12 19v3"/>',
  cam: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  camOff: '<path d="M2 2l20 20"/><path d="M16 16v1a1 1 0 0 1-1 1H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="M10 6h4a2 2 0 0 1 2 2v3.3l1 1 5-3.4v7.2"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m9 10 3-3 3 3M12 7v6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  volumeOff: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  whatsapp: '<path d="M3 21l1.7-4.5A8.5 8.5 0 1 1 8 20Z"/><path d="M9 10c0 3 2 5 5 5l1-1.5-2-1-1 1c-1-.5-1.5-1-2-2l1-1-1-2Z"/>',
  sms: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M9 7h6M9 11h6M9 15h3"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  userX: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
};
const svg = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${ICONS[name]}</svg>`;

/* ================= Utilidades ================= */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#5b6478');
const safeId = (s) => (/^[a-f0-9]{6,32}$/.test(s || '') ? s : '');
const isMobile = () => matchMedia('(max-width: 760px)').matches;
const cleanUsername = (s) => String(s || '').toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_.]/g, '').slice(0, 20);

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 3600);
}
function initials(name) {
  const p = String(name || '?').trim().split(/\s+/);
  return ((p[0]?.[0] || '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
const fileUrl = (id) => (/^[a-f0-9]{24}$/.test(id || '') ? `/files/${id}` : '');
const avatarHTML = (name, color, size = '', img = '') => fileUrl(img)
  ? `<span class="av ${size} img" style="--av:${safeColor(color)}"><img src="${fileUrl(img)}" alt="" loading="lazy" draggable="false"></span>`
  : `<span class="av ${size}" style="--av:${safeColor(color)}">${esc(initials(name))}</span>`;
const userAv = (u, size = '') => avatarHTML(u.name, u.color, size, u.avatar);
const statusAv = (u, size = '') => `<span class="status-av ${isOnline(u.id) ? 'on' : ''}">${userAv(u, size)}</span>`;

async function api(path, body) {
  const opt = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  const r = await fetch(path, { credentials: 'same-origin', ...opt });
  let j = {};
  try { j = await r.json(); } catch {}
  if (!r.ok) { const e = new Error(j.error || `Erro ${r.status}`); e.status = r.status; throw e; }
  return j;
}

/* ================= Estado ================= */
let me = null;                    // usuário logado
let data = { friends: [], incoming: [], outgoing: [], servers: [] };
const users = new Map();          // id -> { id, username, name, color }
const conns = new Map();          // connId -> { connId, userId, state, rtc }
let es = null, myConnId = null;
let mode = 'home';                // 'home' | 'server'
let curId = null;                 // servidor aberto
let view = 'chat';                // 'chat' | 'voice'
let friendsTab = 'online';
let friendsMsg = null;
let voice = null;                 // { sid, ch } canal de voz em que estou
const chats = new Map();          // sid -> { msgs, loaded, unread }
let homeView = 'friends';         // 'friends' | 'dm'
let dmWith = null;                // id do amigo da conversa aberta
const dms = new Map();            // userId -> { msgs, loaded, loading }
const dmIndex = new Map();        // userId -> { last, unread }
const dmOf = (uid) => { if (!dms.has(uid)) dms.set(uid, { msgs: [], loaded: false }); return dms.get(uid); };
const isFriend = (uid) => data.friends.some((f) => f.id === uid);
const dmUnreadTotal = () => [...dmIndex.values()].reduce((n, d) => n + d.unread, 0);

/* volume / silenciar (guardado neste aparelho) */
let audioPrefs = {};
try { audioPrefs = JSON.parse(localStorage.getItem('ch:audio') || '{}') || {}; } catch {}
const prefOf = (uid) => audioPrefs[uid] || {};
function setPref(uid, patch) {
  audioPrefs[uid] = { ...prefOf(uid), ...patch };
  try { localStorage.setItem('ch:audio', JSON.stringify(audioPrefs)); } catch {}
  for (const t of $$('.tile')) applyAudio(t);
  renderMembers();
}

const localStream = new MediaStream();
let micTrack = null, camTrack = null, screenStream = null;
let micOn = true;
let audioCtx = null, selfTile = null, selfScreenTile = null;

const server = (id) => data.servers.find((s) => s.id === id);
const isMember = (sid, uid) => !!server(sid)?.members.some((m) => m.id === uid);
const isOnline = (uid) => uid === me?.id || [...conns.values()].some((c) => c.userId === uid);
const userName = (uid) => users.get(uid)?.name || 'Alguém';
const chatOf = (sid) => { if (!chats.has(sid)) chats.set(sid, { msgs: [], loaded: false, unread: 0 }); return chats.get(sid); };

/* ================= Sons ================= */
function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    setInterval(speakingTick, 120);
  }
  audioCtx.resume?.();
}
function beep(kind) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.connect(g); g.connect(audioCtx.destination);
  const f = kind === 'join' ? [520, 780] : kind === 'leave' ? [620, 420] : [880, 1180];
  o.frequency.setValueAtTime(f[0], t);
  o.frequency.setValueAtTime(f[1], t + 0.09);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(kind === 'msg' ? 0.035 : 0.07, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.start(t); o.stop(t + 0.26);
}
document.addEventListener('pointerdown', () => { if (me) ensureAudio(); }, { once: true });

/* ================= Login ================= */
let authMode = 'login';
function setAuthMode(m) {
  authMode = m;
  const s = m === 'signup';
  $('#authTitle').textContent = s ? 'Crie sua conta' : 'Que bom te ver de novo!';
  $('#authSub').textContent = s ? 'Escolha um nome de usuário: é por ele que seus amigos vão te adicionar.' : 'Entre para conversar com seus amigos.';
  $('#auNameRow').hidden = !s;
  $('#authSubmit').textContent = s ? 'Criar conta' : 'Entrar';
  $('#authSwitchText').textContent = s ? 'Já tem conta?' : 'Ainda não tem conta?';
  $('#authSwitch').textContent = s ? 'Entrar' : 'Criar conta';
  $('#auPass').autocomplete = s ? 'new-password' : 'current-password';
  $('#authError').hidden = true;
}
async function showAuth() {
  document.body.dataset.mode = 'auth';
  $('#appView').hidden = true;
  $('#authView').hidden = false;
  const code = sessionStorage.getItem('ch:invite');
  setAuthMode(code && !localStorage.getItem('ch:hadAccount') ? 'signup' : 'login');
  const box = $('#authInvite');
  box.hidden = true;
  if (code) {
    try {
      const { server: s } = await api(`/api/invite/${code}`);
      box.innerHTML = `<span class="srv-icon sm" style="--c:${safeColor(s.color)}">${esc(s.icon)}</span><div><b>Convite para ${esc(s.name)}</b><small>Entre ou crie uma conta para aceitar.</small></div>`;
      box.hidden = false;
    } catch { sessionStorage.removeItem('ch:invite'); }
  }
  setTimeout(() => $('#auUser').focus(), 50);
}
$('#authSwitch').onclick = (e) => { e.preventDefault(); setAuthMode(authMode === 'login' ? 'signup' : 'login'); $('#auUser').focus(); };
$('#auUser').addEventListener('input', (e) => { const v = cleanUsername(e.target.value); if (v !== e.target.value) e.target.value = v; });
$('#authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('#authSubmit');
  btn.disabled = true;
  $('#authError').hidden = true;
  try {
    await api(authMode === 'signup' ? '/api/signup' : '/api/login', {
      username: $('#auUser').value, password: $('#auPass').value, name: $('#auName').value,
    });
    $('#auPass').value = '';
    await boot();
  } catch (err) {
    $('#authError').textContent = err.message;
    $('#authError').hidden = false;
  } finally { btn.disabled = false; }
});

async function logout() {
  try { await api('/api/logout', {}); } catch {}
  leaveVoice(true);
  es?.close(); es = null; myConnId = null;
  for (const c of conns.values()) closeRtc(c);
  conns.clear(); chats.clear(); users.clear();
  me = null; data = { friends: [], incoming: [], outgoing: [], servers: [] };
  curId = null; mode = 'home';
  closeModal();
  showAuth();
}

/* ================= Dados do usuário ================= */
async function loadMe() {
  const j = await api('/api/me');
  me = j.user;
  data = j;
  users.clear();
  users.set(me.id, me);
  for (const u of [...j.friends, ...j.incoming, ...j.outgoing, ...j.servers.flatMap((s) => s.members), ...(j.dms || []).map((d) => d.user).filter(Boolean)]) users.set(u.id, u);
  dmIndex.clear();
  for (const d of j.dms || []) dmIndex.set(d.userId, { last: d.last, unread: dmVisible(d.userId) ? 0 : d.unread });
  syncOnline(j.online);
}

let refreshing = null, refreshAgain = false;
async function refreshMe() {
  if (refreshing) { refreshAgain = true; return refreshing; }
  refreshing = (async () => {
    do {
      refreshAgain = false;
      try { await loadMe(); } catch (e) { if (e.status === 401) { refreshing = null; return logout(); } }
    } while (refreshAgain);
    refreshing = null;
    if (voice && !server(voice.sid)) leaveVoice(true);
    if (mode === 'server' && !server(curId)) showHome();
    else rerender();
    for (const c of conns.values()) if (c.rtc) renderRtc(c);
  })();
  return refreshing;
}

function rerender() {
  renderRail();
  renderMe();
  if (mode === 'home') { renderHomeSide(); if (homeView === 'friends') renderFriends(); else { renderDMHeader(); $('#chatForm').classList.toggle('disabled', !isFriend(dmWith)); } }
  else if (server(curId)) { renderSidebar(); setTitle(); }
}

/* ================= Tempo real ================= */
function connect() {
  es?.close();
  const source = new EventSource('/events');
  es = source;
  source.onmessage = (e) => { if (es === source) handleEvent(JSON.parse(e.data)); };
  source.onerror = async () => {
    if (es !== source) return;
    $('#connWarn').hidden = false;
    if (source.readyState === EventSource.CLOSED) {
      try { await api('/api/me'); setTimeout(() => { if (es === source) connect(); }, 2000); }
      catch (err) { if (err.status === 401) logout(); else setTimeout(() => { if (es === source) connect(); }, 3000); }
    }
  };
}

function handleEvent(m) {
  if (m.type === 'hello') {
    const reconnect = !!myConnId;
    myConnId = m.connId;
    $('#connWarn').hidden = true;
    if (reconnect) { for (const c of conns.values()) closeRtc(c); conns.clear(); }
    refreshMe().then(() => broadcastState());
  } else if (m.type === 'conn') {
    if (m.on) addConn(m.connId, m.userId);
    else { const c = conns.get(m.connId); if (c) removeConn(c); }
    renderPresence();
  } else if (m.type === 'refresh') {
    if (m.toast) toast(m.toast);
    if (m.sound) beep('msg');
    refreshMe();
  } else if (m.type === 'signal') {
    const c = conns.get(m.from) || addConn(m.from, m.userId);
    if (c) for (const d of [].concat(m.data)) onSignal(c, m.scope, d);
  } else if (m.type === 'chat') {
    onChat(m.serverId, m.msg);
  } else if (m.type === 'dm') {
    onDM(m.with, m.msg);
  }
}

function syncOnline(list) {
  const ids = new Set(list.map((x) => x.connId));
  for (const c of [...conns.values()]) if (!ids.has(c.connId)) removeConn(c);
  for (const x of list) addConn(x.connId, x.userId);
}
function addConn(connId, userId) {
  if (!connId || connId === myConnId) return null;
  let c = conns.get(connId);
  if (!c) {
    c = { connId, userId, state: {}, rtc: null };
    conns.set(connId, c);
    if (voice && isMember(voice.sid, userId)) signal(voice.sid, connId, { state: myState() });
  }
  return c;
}
function removeConn(c) {
  if (c.rtc) { closeRtc(c); beep('leave'); }
  conns.delete(c.connId);
  setTitle();
}
function renderPresence() {
  if (mode === 'home') renderFriends();
  else renderMembers();
}

/* ================= Modais ================= */
function openModal(html, onMount, cls = '') {
  $('#modalCard').className = 'modal-card ' + cls;
  $('#modalCard').innerHTML = html;
  $('#modal').hidden = false;
  onMount?.($('#modalCard'));
}
function closeModal() { $('#modal').hidden = true; $('#modalCard').innerHTML = ''; }
$('#modal').addEventListener('mousedown', (e) => { if (e.target.id === 'modal') closeModal(); });
$('#modalCard').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

const swatchesHTML = (sel) => COLORS.map((c) => `<button type="button" class="sw ${c === sel ? 'sel' : ''}" data-c="${c}" style="--c:${c}"></button>`).join('');

/* ================= Perfil ================= */
const MB = 1024 * 1024;
const IMG_MAX = { avatar: 3 * MB, banner: 5 * MB };
const BANNER_COLORS = ['#7c5cff', '#4f8cff', '#14b8a6', '#22c55e', '#f59e0b', '#ef4444', '#ec4899', '#1f2430'];

function profileCardHTML(u, opts = {}) {
  const bannerUrl = fileUrl(u.banner);
  const bg = u.bannerColor ? safeColor(u.bannerColor) : `linear-gradient(135deg, ${safeColor(u.color)}, color-mix(in srgb, ${safeColor(u.color)} 35%, #0b0d12))`;
  const tags = (u.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
  return `
    <div class="pf-banner" style="background:${bg}">${bannerUrl ? `<img src="${bannerUrl}" alt="">` : ''}</div>
    <div class="pf-head">
      <span class="pf-av ${opts.online ? 'on' : ''}">${userAv(u, 'xxl')}</span>
    </div>
    <div class="pf-info">
      <h2>${esc(u.name)}</h2>
      <div class="pf-user">@${esc(u.username)}</div>
      ${tags ? `<div class="tags">${tags}</div>` : ''}
      ${u.bio ? `<div class="pf-sec"><div class="pf-sec-t">Sobre mim</div><div class="pf-bio">${esc(u.bio)}</div></div>` : ''}
    </div>`;
}

function profileModal(uid) {
  const u = users.get(uid);
  if (!u) return;
  if (uid === me.id) return settingsModal();
  const friend = isFriend(uid);
  const incoming = data.incoming.some((f) => f.id === uid);
  const outgoing = data.outgoing.some((f) => f.id === uid);
  const action = friend ? `<button class="btn primary" id="pmDm">${svg('chat')}Mandar mensagem</button>`
    : incoming ? `<button class="btn primary" id="pmAccept">${svg('check')}Aceitar pedido de amizade</button>`
    : outgoing ? `<button class="btn ghost" disabled>Pedido de amizade enviado</button>`
    : `<button class="btn primary" id="pmAdd">${svg('userPlus')}Adicionar amigo</button>`;
  openModal(`${profileCardHTML(u, { online: isOnline(uid) })}<div class="pf-actions">${action}<button class="btn ghost" id="pmClose">Fechar</button></div>`, (card) => {
    $('#pmClose', card).onclick = closeModal;
    $('#pmDm', card)?.addEventListener('click', () => { closeModal(); openDM(uid); });
    $('#pmAccept', card)?.addEventListener('click', async () => {
      try { await api('/api/friends/respond', { userId: uid, accept: true }); toast('Pedido aceito!'); closeModal(); refreshMe(); } catch (e) { toast(e.message); }
    });
    $('#pmAdd', card)?.addEventListener('click', async (e) => {
      e.target.disabled = true;
      try {
        const r = await api('/api/friends/add', { username: u.username });
        toast(r.status === 'accepted' ? `Agora você e ${u.name} são amigos!` : 'Pedido de amizade enviado!');
        closeModal(); refreshMe();
      } catch (err) { toast(err.message); e.target.disabled = false; }
    });
  }, 'profile');
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-profile]');
  if (!el || e.target.closest('button:not([data-profile]), a, input, .kick')) return;
  if (el.closest('#modal')) return;
  profileModal(el.dataset.profile);
});

const readDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Não foi possível ler a imagem')); r.readAsDataURL(blob); });
async function prepareImage(file, kind) {
  if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) throw new Error('Use uma imagem PNG, JPG, GIF ou WEBP');
  if (file.type === 'image/gif') {
    // GIF vai do jeito que está, para continuar animado
    if (file.size > IMG_MAX[kind]) throw new Error(`GIF grande demais (máximo ${IMG_MAX[kind] / MB} MB)`);
    return readDataUrl(file);
  }
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('Não foi possível abrir essa imagem'); });
  const [W, H] = kind === 'avatar' ? [320, 320] : [1100, 440];
  const scale = Math.max(W / bmp.width, H / bmp.height);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const w = bmp.width * scale, h = bmp.height * scale;
  g.drawImage(bmp, (W - w) / 2, (H - h) / 2, w, h);
  let url = c.toDataURL('image/webp', 0.9);
  if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', 0.9);
  return url;
}

function settingsModal() {
  const draft = { name: me.name, color: me.color, bannerColor: me.bannerColor || null, bio: me.bio || '', tags: [...(me.tags || [])] };
  const preview = () => ({ ...me, ...draft, name: draft.name.trim() || me.username });
  openModal(`
    <div class="pf-preview" id="pfPreview"></div>
    <div class="pf-edit">
      <div class="pf-media">
        <div>
          <div class="field-label">Foto de perfil <small>(GIF animado funciona!)</small></div>
          <div class="row-btns">
            <button class="btn ghost sm" id="pfAvPick">${svg('share')}Enviar foto</button>
            <button class="btn ghost sm danger-text" id="pfAvDel" ${me.avatar ? '' : 'hidden'}>Remover</button>
          </div>
        </div>
        <div>
          <div class="field-label">Banner de fundo</div>
          <div class="row-btns">
            <button class="btn ghost sm" id="pfBnPick">${svg('share')}Enviar imagem</button>
            <button class="btn ghost sm danger-text" id="pfBnDel" ${me.banner ? '' : 'hidden'}>Remover</button>
          </div>
        </div>
      </div>
      <input type="file" id="pfFile" accept="image/png,image/jpeg,image/gif,image/webp" hidden>
      <p class="small-note" style="margin:-4px 0 16px">PNG, JPG, WEBP ou GIF. Foto até 3 MB, banner até 5 MB.</p>

      <label>Nome de exibição<input id="pfName" maxlength="32" value="${esc(me.name)}"></label>
      <div class="field-label">Cor do avatar</div>
      <div class="swatches" id="pfColors">${swatchesHTML(draft.color)}</div>
      <div class="field-label">Cor do banner <small>(aparece quando não há imagem)</small></div>
      <div class="swatches" id="pfBnColors">
        <button type="button" class="sw auto ${draft.bannerColor ? '' : 'sel'}" data-c="" title="Automática" style="--c:linear-gradient(135deg,${safeColor(me.color)},#0b0d12)"></button>
        ${BANNER_COLORS.map((c) => `<button type="button" class="sw ${c === draft.bannerColor ? 'sel' : ''}" data-c="${c}" style="--c:${c}"></button>`).join('')}
      </div>
      <label><span class="lbl-row">Bio <span class="count" id="pfBioCount"></span></span><textarea id="pfBio" maxlength="190" rows="3" placeholder="Fale um pouco sobre você…">${esc(draft.bio)}</textarea></label>
      <div class="field-label">Tags <small>(até 5 — ex.: 🎮 gamer, 🎧 música)</small></div>
      <div class="tag-edit" id="pfTags"></div>
      <form class="tag-add" id="pfTagForm"><input id="pfTagInput" maxlength="20" placeholder="Nova tag e Enter"><button class="btn ghost sm">Adicionar</button></form>
      <div class="modal-actions" style="margin-top:18px"><button class="btn ghost" id="pfCancel">Fechar</button><button class="btn primary" id="pfSave">Salvar perfil</button></div>

      <div class="divider">Trocar senha</div>
      <div class="pw-row">
        <input id="pwCur" type="password" placeholder="Senha atual" autocomplete="current-password">
        <input id="pwNew" type="password" placeholder="Nova senha (mín. 6)" autocomplete="new-password">
        <button class="btn ghost" id="pwSave">Trocar senha</button>
      </div>
      <div class="divider">Conta</div>
      <button class="btn ghost danger-text" id="pfLogout" style="width:100%">${svg('logout')}Sair da conta</button>
    </div>`, (card) => {
    const upd = () => {
      $('#pfPreview', card).innerHTML = profileCardHTML(preview(), { online: true });
      $$('#pfColors .sw', card).forEach((b) => b.classList.toggle('sel', b.dataset.c === draft.color));
      $$('#pfBnColors .sw', card).forEach((b) => b.classList.toggle('sel', b.dataset.c === (draft.bannerColor || '')));
      $('#pfTags', card).innerHTML = draft.tags.length
        ? draft.tags.map((t, i) => `<span class="tag">${esc(t)}<button type="button" data-rmtag="${i}" title="Tirar">${svg('x')}</button></span>`).join('')
        : '<span class="small-note" style="margin:0">Nenhuma tag ainda.</span>';
      $$('[data-rmtag]', card).forEach((b) => (b.onclick = () => { draft.tags.splice(+b.dataset.rmtag, 1); upd(); }));
      $('#pfBioCount', card).textContent = `${draft.bio.length}/190`;
      $('#pfTagForm', card).hidden = draft.tags.length >= 5;
      $('#pfAvDel', card).hidden = !me.avatar;
      $('#pfBnDel', card).hidden = !me.banner;
    };
    $$('#pfColors .sw', card).forEach((b) => (b.onclick = () => { draft.color = b.dataset.c; upd(); }));
    $$('#pfBnColors .sw', card).forEach((b) => (b.onclick = () => { draft.bannerColor = b.dataset.c || null; upd(); }));
    $('#pfName', card).oninput = (e) => { draft.name = e.target.value; upd(); };
    $('#pfBio', card).oninput = (e) => { draft.bio = e.target.value; upd(); };
    $('#pfTagForm', card).onsubmit = (e) => {
      e.preventDefault();
      const inp = $('#pfTagInput', card);
      const t = inp.value.replace(/\s+/g, ' ').trim();
      if (!t) return;
      if (draft.tags.some((x) => x.toLowerCase() === t.toLowerCase())) return toast('Essa tag já está aí');
      if (draft.tags.length >= 5) return toast('No máximo 5 tags');
      draft.tags.push(t);
      inp.value = '';
      upd();
      inp.focus();
    };
    const applyUser = (u) => { me = u; users.set(u.id, u); renderMe(); if (selfTile) setTileName(selfTile, `${u.name} (você)`, u.color, u.avatar); upd(); };
    let pickKind = 'avatar';
    const fileEl = $('#pfFile', card);
    $('#pfAvPick', card).onclick = () => { pickKind = 'avatar'; fileEl.click(); };
    $('#pfBnPick', card).onclick = () => { pickKind = 'banner'; fileEl.click(); };
    fileEl.onchange = async () => {
      const file = fileEl.files[0];
      fileEl.value = '';
      if (!file) return;
      const btn = $(pickKind === 'avatar' ? '#pfAvPick' : '#pfBnPick', card);
      const label = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Enviando…';
      try {
        const dataUrl = await prepareImage(file, pickKind);
        const r = await api('/api/profile/image', { kind: pickKind, data: dataUrl });
        applyUser(r.user);
        toast(pickKind === 'avatar' ? 'Foto atualizada!' : 'Banner atualizado!');
      } catch (e) { toast(e.message); }
      btn.disabled = false;
      btn.innerHTML = label;
    };
    const del = (kind) => async () => {
      try { const r = await api('/api/profile/image/remove', { kind }); applyUser(r.user); } catch (e) { toast(e.message); }
    };
    $('#pfAvDel', card).onclick = del('avatar');
    $('#pfBnDel', card).onclick = del('banner');
    upd();
    $('#pfCancel', card).onclick = closeModal;
    $('#pfSave', card).onclick = async () => {
      try {
        const r = await api('/api/profile', { name: draft.name, color: draft.color, bannerColor: draft.bannerColor, bio: draft.bio, tags: draft.tags });
        applyUser(r.user);
        toast('Perfil salvo!');
        closeModal();
        refreshMe();
      } catch (e) { toast(e.message); }
    };
    $('#pwSave', card).onclick = async () => {
      try {
        await api('/api/password', { current: $('#pwCur', card).value, password: $('#pwNew', card).value });
        toast('Senha trocada! Outras sessões foram desconectadas.');
        $('#pwCur', card).value = ''; $('#pwNew', card).value = '';
      } catch (e) { toast(e.message); }
    };
    $('#pfLogout', card).onclick = logout;
  }, 'profile editing');
}

function createServerModal() {
  const st = { icon: EMOJIS[Math.floor(Math.random() * EMOJIS.length)], color: COLORS[Math.floor(Math.random() * COLORS.length)], channels: ['Geral', 'Jogos'] };
  openModal(`
    <div class="center">
      <span class="srv-icon xl" id="csIcon"></span>
      <h2>Criar servidor</h2>
      <p class="muted">Um lugar para você e seus amigos conversarem por voz, vídeo e texto.</p>
    </div>
    <label>Nome do servidor<input id="csName" maxlength="40" placeholder="Servidor de ${esc(me.name)}"></label>
    <div class="field-label">Ícone</div>
    <div class="emojis">${EMOJIS.map((e) => `<button type="button" class="emo" data-e="${e}">${e}</button>`).join('')}</div>
    <div class="field-label">Cor</div>
    <div class="swatches">${swatchesHTML(st.color)}</div>
    <div class="field-label">Canais de voz</div>
    <div class="chips" id="csChans"></div>
    <div class="row"><input id="csChanInput" maxlength="30" placeholder="Adicionar canal (ex.: Música)"><button type="button" class="btn ghost" id="csChanAdd">${svg('plus')}</button></div>
    <div class="modal-actions">
      <button class="btn ghost" data-close>Cancelar</button>
      <button class="btn primary" id="csCreate">Criar servidor</button>
    </div>`, (card) => {
    const upd = () => {
      const ic = $('#csIcon', card);
      ic.textContent = st.icon;
      ic.style.setProperty('--c', st.color);
      $$('.emo', card).forEach((b) => b.classList.toggle('sel', b.dataset.e === st.icon));
      $$('.sw', card).forEach((b) => b.classList.toggle('sel', b.dataset.c === st.color));
      $('#csChans', card).innerHTML = st.channels.map((c, i) =>
        `<span class="chip">${svg('volume')}${esc(c)}${st.channels.length > 1 ? `<button type="button" data-rm="${i}" title="Remover">${svg('x')}</button>` : ''}</span>`).join('');
      $$('[data-rm]', card).forEach((b) => (b.onclick = () => { st.channels.splice(+b.dataset.rm, 1); upd(); }));
    };
    $$('.emo', card).forEach((b) => (b.onclick = () => { st.icon = b.dataset.e; upd(); }));
    $$('.sw', card).forEach((b) => (b.onclick = () => { st.color = b.dataset.c; upd(); }));
    const addChan = () => {
      const inp = $('#csChanInput', card);
      const v = inp.value.trim().slice(0, 30);
      if (v && st.channels.length < 8 && !st.channels.includes(v)) st.channels.push(v);
      inp.value = '';
      upd();
    };
    $('#csChanAdd', card).onclick = addChan;
    $('#csChanInput', card).onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addChan(); } };
    $('#csName', card).onkeydown = (e) => { if (e.key === 'Enter') $('#csCreate', card).click(); };
    $('#csCreate', card).onclick = async (e) => {
      e.target.disabled = true;
      try {
        const { server: s } = await api('/api/servers', {
          name: $('#csName', card).value.trim() || `Servidor de ${me.name}`, icon: st.icon, color: st.color, channels: st.channels,
        });
        await refreshMe();
        openServer(s.id);
        addPeopleModal(s.id, true);
      } catch (err) { toast(err.message); e.target.disabled = false; }
    };
    upd();
    setTimeout(() => $('#csName', card).focus(), 50);
  });
}

function addPeopleModal(sid, fresh = false) {
  const s = server(sid);
  if (!s) return;
  const owner = s.owner === me.id;
  const link = `${location.origin}/?convite=${s.invite}`;
  const text = `Bora conversar no meu servidor "${s.name}" ${s.icon}! Entra pelo link: ${link}`;
  const enc = encodeURIComponent;
  const outside = data.friends.filter((f) => !s.members.some((m) => m.id === f.id));
  openModal(`
    <div class="center">
      <span class="srv-icon xl" style="--c:${safeColor(s.color)}">${esc(s.icon)}</span>
      <h2>${fresh ? 'Servidor criado! 🎉' : `Adicionar pessoas a ${esc(s.name)}`}</h2>
      <p class="muted">Adicione amigos pelo nome de usuário ou mande um link de convite.</p>
    </div>
    <div class="fr-add-box">
      <div class="prefix-input"><span>@</span><input id="apUser" maxlength="20" placeholder="nome.de.usuario" autocapitalize="none" spellcheck="false"></div>
      <button class="btn primary sm" id="apAdd">Adicionar</button>
    </div>
    <div class="fr-msg" id="apMsg"></div>
    ${outside.length ? `<div class="divider">Seus amigos</div><div class="add-list">${outside.map((f) => `
      <div class="add-row">${statusAv(f)}<div class="who"><b>${esc(f.name)}</b><small>@${esc(f.username)}</small></div>
        <button class="btn ghost sm" data-add="${esc(f.username)}">Adicionar</button></div>`).join('')}</div>` : ''}
    <div class="divider">Ou mande um link</div>
    <div class="share-grid">
      <a class="share wa" href="https://wa.me/?text=${enc(text)}" target="_blank" rel="noopener"><span class="si">${svg('whatsapp')}</span>WhatsApp</a>
      <a class="share sms" href="sms:?&body=${enc(text)}"><span class="si">${svg('sms')}</span>SMS</a>
      <a class="share tg" href="https://t.me/share/url?url=${enc(link)}&text=${enc(`Bora conversar no meu servidor "${s.name}"!`)}" target="_blank" rel="noopener"><span class="si">${svg('send')}</span>Telegram</a>
      <button class="share more" id="shMore"><span class="si">${navigator.share ? svg('share') : svg('copy')}</span>${navigator.share ? 'Mais…' : 'Copiar texto'}</button>
    </div>
    <div class="link-box"><input readonly value="${esc(link)}" id="shLink"><button class="btn primary sm" id="shCopy">${svg('copy')}Copiar</button></div>
    ${owner ? '<p class="small-note">O link foi parar onde não devia? <a href="#" id="apReset">Gerar um link novo</a> — o antigo para de funcionar.</p>' : ''}
    <div class="modal-actions"><button class="btn ghost" data-close>Pronto</button></div>`, (card) => {
    const msg = $('#apMsg', card);
    const show = (html, ok) => { msg.className = 'fr-msg ' + (ok ? 'ok' : 'err'); msg.innerHTML = html; };
    const add = async (username, btn) => {
      username = cleanUsername(username);
      if (!username) return;
      if (btn) btn.disabled = true;
      try {
        const { user } = await api(`/api/servers/${sid}/add`, { username });
        show(`${esc(user.name)} foi adicionado ao servidor!`, true);
        const rowBtn = btn || $$('[data-add]', card).find((b) => b.dataset.add === user.username);
        if (rowBtn) { rowBtn.textContent = 'Adicionado ✓'; rowBtn.disabled = true; }
        $('#apUser', card).value = '';
        refreshMe();
      } catch (e) {
        if (btn) btn.disabled = false;
        show(esc(e.message) + (e.status === 403 ? ` <a href="#" id="apReq">Enviar pedido de amizade</a>` : ''), false);
        $('#apReq', card)?.addEventListener('click', async (ev) => {
          ev.preventDefault();
          try { const r = await api('/api/friends/add', { username }); show(r.status === 'accepted' ? `Agora vocês são amigos! Clique em Adicionar de novo.` : `Pedido enviado para @${esc(username)}. Quando aceitar, você pode adicioná-lo.`, true); refreshMe(); }
          catch (err) { show(esc(err.message), false); }
        });
      }
    };
    $('#apUser', card).addEventListener('input', (e) => { e.target.value = cleanUsername(e.target.value); });
    $('#apUser', card).onkeydown = (e) => { if (e.key === 'Enter') add(e.target.value); };
    $('#apAdd', card).onclick = () => add($('#apUser', card).value);
    $$('[data-add]', card).forEach((b) => (b.onclick = () => add(b.dataset.add, b)));
    const copy = async (value, what) => {
      try { await navigator.clipboard.writeText(value); } catch { const i = $('#shLink', card); i.select(); document.execCommand('copy'); }
      toast(`${what} copiado!`);
    };
    $('#shCopy', card).onclick = () => copy(link, 'Link');
    $('#shLink', card).onclick = (e) => e.target.select();
    $('#shMore', card).onclick = () => {
      if (navigator.share) navigator.share({ title: s.name, text: `Bora conversar no meu servidor "${s.name}"!`, url: link }).catch(() => {});
      else copy(text, 'Texto');
    };
    $('#apReset', card)?.addEventListener('click', async (e) => {
      e.preventDefault();
      if (!confirm('Gerar um link novo? Quem tiver o link antigo não vai mais conseguir entrar.')) return;
      try { await api(`/api/servers/${sid}/invite/reset`, {}); await refreshMe(); addPeopleModal(sid); toast('Link novo gerado'); }
      catch (err) { toast(err.message); }
    });
    if (!isMobile()) setTimeout(() => $('#apUser', card).focus(), 50);
  });
}

async function acceptInviteModal(code) {
  let s;
  try { ({ server: s } = await api(`/api/invite/${code}`)); }
  catch (e) { toast(e.message); return; }
  openModal(`
    <div class="center">
      <span class="srv-icon xl" style="--c:${safeColor(s.color)}">${esc(s.icon)}</span>
      <p class="muted" style="margin:0 0 4px">Você foi convidado para entrar em</p>
      <h2>${esc(s.name)}</h2>
      <p class="muted">${s.members} ${s.members > 1 ? 'membros' : 'membro'} · ${s.channels} ${s.channels > 1 ? 'canais' : 'canal'} de voz</p>
    </div>
    <div class="modal-actions"><button class="btn ghost" data-close>Agora não</button><button class="btn primary" id="aiOk">Entrar no servidor</button></div>`, (card) => {
    $('#aiOk', card).onclick = async (e) => {
      e.target.disabled = true;
      try {
        const { server: joined } = await api(`/api/invite/${code}/join`, {});
        closeModal();
        await refreshMe();
        openServer(joined.id);
        toast(`Bem-vindo a ${joined.name}!`);
      } catch (err) { toast(err.message); e.target.disabled = false; }
    };
  });
}

function addToServerModal(friend) {
  const opts = data.servers.filter((s) => !s.members.some((m) => m.id === friend.id));
  if (!opts.length) { toast(data.servers.length ? `${friend.name} já está em todos os seus servidores` : 'Crie um servidor primeiro'); return; }
  openModal(`
    <h2>Adicionar ${esc(friend.name)} a um servidor</h2>
    <p class="muted">Escolha o servidor.</p>
    <div class="add-list">${opts.map((s) => `
      <div class="add-row"><span class="srv-icon sm" style="--c:${safeColor(s.color)}">${esc(s.icon)}</span><div class="who"><b>${esc(s.name)}</b><small>${s.members.length} membros</small></div>
      <button class="btn ghost sm" data-sid="${s.id}">Adicionar</button></div>`).join('')}</div>
    <div class="modal-actions"><button class="btn ghost" data-close>Fechar</button></div>`, (card) => {
    $$('[data-sid]', card).forEach((b) => (b.onclick = async () => {
      b.disabled = true;
      try { await api(`/api/servers/${b.dataset.sid}/add`, { username: friend.username }); b.textContent = 'Adicionado ✓'; refreshMe(); }
      catch (e) { toast(e.message); b.disabled = false; }
    }));
  });
}

/* ================= Telas ================= */
function renderRail() {
  $('#railServers').innerHTML = data.servers.map((s) => {
    const unread = chats.get(s.id)?.unread;
    return `<button class="srv server ${mode === 'server' && curId === s.id ? 'active' : ''}" data-id="${s.id}" title="${esc(s.name)}" style="--c:${safeColor(s.color)}">
      ${esc(s.icon)}${voice?.sid === s.id ? '<span class="dot"></span>' : unread ? '<span class="unread"></span>' : ''}</button>`;
  }).join('');
  $$('#railServers .srv').forEach((b) => (b.onclick = () => openServer(b.dataset.id, true)));
  $('#homeBtn').classList.toggle('active', mode === 'home');
  const n = data.incoming.length + dmUnreadTotal();
  $('#homeBadge').hidden = !n;
  $('#homeBadge').textContent = n > 99 ? '99+' : n;
}

function renderMe() {
  if (!me) return;
  $('#railMe').innerHTML = userAv(me);
  $('#upMe').innerHTML = `${userAv(me, 'md')}<div><b>${esc(me.name)}</b><small>@${esc(me.username)}</small></div>`;
}

function enterHome() {
  mode = 'home';
  curId = null;
  document.body.dataset.mode = 'home';
  $('#stageView').hidden = true;
}
function showHome() {
  enterHome();
  document.body.classList.remove('show-main');
  showFriends(false);
}
function showFriends(showMain = true) {
  if (mode !== 'home') enterHome();
  homeView = 'friends';
  dmWith = null;
  document.body.dataset.home = 'friends';
  $('#friendsView').hidden = false;
  $('#chatView').hidden = true;
  $('#chatForm').classList.remove('disabled');
  renderRail();
  renderHomeSide();
  renderFriends();
  if (showMain) document.body.classList.add('show-main');
}

/* ================= Mensagens diretas ================= */
const dmVisible = (uid) => mode === 'home' && homeView === 'dm' && dmWith === uid && !document.hidden && (!isMobile() || document.body.classList.contains('show-main'));

function renderHomeSide() {
  if (mode !== 'home') return;
  const pend = data.incoming.length;
  $('#friendsBadge').hidden = !pend;
  $('#friendsBadge').textContent = pend;
  $('#friendsChan').classList.toggle('active', homeView === 'friends');
  const ids = [...dmIndex.entries()].sort((a, b) => b[1].last - a[1].last).map(([id]) => id);
  if (dmWith && !ids.includes(dmWith)) ids.unshift(dmWith);
  const list = ids.map((id) => users.get(id)).filter(Boolean);
  $('#dmList').innerHTML = list.length
    ? list.map((u) => {
      const unread = dmIndex.get(u.id)?.unread || 0;
      return `<button class="dm-item ${dmWith === u.id ? 'active' : ''} ${unread ? 'unread' : ''}" data-open="${u.id}">${statusAv(u)}<div class="who"><b>${esc(u.name)}</b><small>@${esc(u.username)}</small></div>${unread ? `<span class="badge">${unread > 99 ? '99+' : unread}</span>` : ''}</button>`;
    }).join('')
    : `<div class="dm-empty">Nenhuma conversa ainda. Clique no balão ${svg('chat')} ao lado de um amigo para mandar mensagem.</div>`;
  $$('#dmList [data-open]').forEach((b) => (b.onclick = () => openDM(b.dataset.open)));
}

function renderDMHeader() {
  const u = users.get(dmWith);
  if (!u) return;
  $('#mainTitle').innerHTML = `<span class="clickable title-user" data-profile="${u.id}">${statusAv(u)}<span>${esc(u.name)}</span><small>@${esc(u.username)}</small></span>`;
}

function openDM(uid) {
  const u = users.get(uid);
  if (!u || uid === me.id) return;
  enterHome();
  homeView = 'dm';
  dmWith = uid;
  document.body.dataset.home = 'dm';
  $('#friendsView').hidden = true;
  $('#chatView').hidden = false;
  document.body.classList.add('show-main');
  renderRail();
  renderDMHeader();
  renderDM();
  renderHomeSide();
  loadDM(uid);
  markDMRead(uid);
  if (!isMobile()) $('#chatInput').focus({ preventScroll: true });
}

function renderDM() {
  const u = users.get(dmWith);
  if (!u) return;
  const friend = isFriend(u.id);
  $('#chatInput').placeholder = friend ? `Mensagem para @${u.username}` : 'Vocês não são mais amigos';
  $('#chatForm').classList.toggle('disabled', !friend);
  $('#messages').innerHTML = `
    <div class="chat-empty">
      <span data-profile="${u.id}" class="clickable">${userAv(u, 'xl')}</span>
      <h2 style="margin-top:14px">${esc(u.name)}</h2>
      <p>Este é o começo da sua conversa pessoal com <b>@${esc(u.username)}</b>. Só vocês dois veem estas mensagens.</p>
    </div>`;
  for (const m of dmOf(u.id).msgs) appendChat(m);
  scrollChat(true);
}

async function loadDM(uid) {
  const d = dmOf(uid);
  if (d.loaded || d.loading) return;
  d.loading = true;
  try {
    const { messages } = await api(`/api/dm/${uid}/messages`);
    const ids = new Set(messages.map((m) => m.id));
    d.msgs = [...messages, ...d.msgs.filter((m) => !ids.has(m.id))];
    d.loaded = true;
  } catch {}
  d.loading = false;
  if (mode === 'home' && homeView === 'dm' && dmWith === uid) renderDM();
}

function markDMRead(uid) {
  const i = dmIndex.get(uid);
  if (i) i.unread = 0;
  renderRail();
  renderHomeSide();
  api(`/api/dm/${uid}/read`, {}).catch(() => {});
}

function onDM(withId, msg) {
  if (msg.user) users.set(msg.user.id, users.get(msg.user.id) || msg.user);
  const d = dmOf(withId);
  if (d.msgs.some((x) => x.id === msg.id)) return;
  d.msgs.push(msg);
  if (d.msgs.length > 300) d.msgs.shift();
  const mine = msg.userId === me.id;
  const idx = dmIndex.get(withId) || { last: 0, unread: 0 };
  idx.last = msg.ts;
  dmIndex.set(withId, idx);
  const open = mode === 'home' && homeView === 'dm' && dmWith === withId;
  if (open) {
    const l = $('#messages');
    const near = l.scrollHeight - l.scrollTop - l.clientHeight < 120;
    appendChat(msg);
    if (mine || near) scrollChat(true);
  }
  if (!mine) {
    if (dmVisible(withId)) markDMRead(withId);
    else {
      idx.unread++;
      beep('msg');
      if (!open) toast(`💬 ${userName(withId)}: ${msg.text.length > 60 ? msg.text.slice(0, 60) + '…' : msg.text}`);
    }
  }
  renderRail();
  renderHomeSide();
}

function renderFriends() {
  const v = $('#friendsView');
  const onlineList = data.friends.filter((f) => isOnline(f.id));
  const tab = (id, label) => `<button class="fr-tab ${friendsTab === id ? 'active' : ''}" data-tab="${id}">${label}</button>`;
  const pending = data.incoming.length;
  const row = (f, acts, sub) => `
    <div class="fr-row"><span class="clickable" data-profile="${f.id}">${statusAv(f, 'lg')}</span><div class="who clickable" data-profile="${f.id}"><b>${esc(f.name)}</b><small>${sub ?? `@${esc(f.username)} · ${isOnline(f.id) ? 'Online' : 'Offline'}`}</small></div><div class="acts">${acts}</div></div>`;
  let body = '';
  if (friendsTab === 'add') {
    body = `
      <div class="fr-add">
        <h2>Adicionar amigo</h2>
        <p>Digite o nome de usuário da pessoa. Ela recebe um pedido de amizade na hora.</p>
        <form class="fr-add-box" id="frAddForm">
          <div class="prefix-input"><span>@</span><input id="frAddInput" maxlength="20" placeholder="nome.de.usuario" autocapitalize="none" spellcheck="false" autocomplete="off"></div>
          <button class="btn primary sm">Enviar pedido</button>
        </form>
        ${friendsMsg ? `<div class="fr-msg ${friendsMsg.ok ? 'ok' : 'err'}">${esc(friendsMsg.text)}</div>` : ''}
        <div class="me-card">${userAv(me, 'lg')}<div><small>Seu nome de usuário</small><b>@${esc(me.username)}</b></div><div class="spacer"></div><button class="btn ghost sm" id="frCopyMe">${svg('copy')}Copiar</button></div>
        <p class="small-note">Mande seu nome de usuário para seus amigos te adicionarem.</p>
      </div>`;
  } else if (friendsTab === 'pending') {
    const inc = data.incoming.map((f) => row(f,
      `<button class="icon-btn ok" data-accept="${f.id}" title="Aceitar">${svg('check')}</button><button class="icon-btn no" data-decline="${f.id}" title="Recusar">${svg('x')}</button>`,
      `@${esc(f.username)} · quer ser seu amigo`)).join('');
    const out = data.outgoing.map((f) => row(f,
      `<button class="icon-btn no" data-cancel="${f.id}" title="Cancelar pedido">${svg('x')}</button>`,
      `@${esc(f.username)} · pedido enviado`)).join('');
    body = inc || out
      ? `${inc ? `<h3>Recebidos — ${data.incoming.length}</h3>${inc}` : ''}${out ? `<h3 style="margin-top:22px">Enviados — ${data.outgoing.length}</h3>${out}` : ''}`
      : `<div class="empty"><div class="big">📭</div>Nenhum pedido pendente.</div>`;
  } else {
    const list = friendsTab === 'online' ? onlineList : data.friends;
    const sorted = [...list].sort((a, b) => (isOnline(b.id) - isOnline(a.id)) || a.name.localeCompare(b.name));
    const servers = data.servers.length ? '' : `
      <div class="me-card" style="margin:0 0 24px">${svg('plus')}<div><b>Crie seu primeiro servidor</b><small>Um espaço com chat e canais de voz para a galera.</small></div><div class="spacer"></div><button class="btn primary sm" id="frCreate">Criar servidor</button></div>`;
    body = servers + (sorted.length
      ? `<h3>${friendsTab === 'online' ? 'Online' : 'Todos os amigos'} — ${sorted.length}</h3>${sorted.map((f) => row(f,
        `<button class="icon-btn" data-dm="${f.id}" title="Mandar mensagem">${svg('chat')}</button><button class="icon-btn" data-toserver="${f.id}" title="Adicionar a um servidor">${svg('userPlus')}</button><button class="icon-btn no" data-remove="${f.id}" title="Desfazer amizade">${svg('userX')}</button>`)).join('')}`
      : `<div class="empty"><div class="big">${friendsTab === 'online' && data.friends.length ? '😴' : '👋'}</div>${friendsTab === 'online' && data.friends.length ? 'Nenhum amigo online agora.' : 'Você ainda não adicionou ninguém.'}<br><button class="btn primary" id="frGoAdd">${svg('userPlus')}Adicionar amigo</button></div>`);
  }
  v.innerHTML = `
    <div class="fr-head">
      <button class="icon-btn back" id="frBack" title="Voltar">${svg('back')}</button>
      <div class="title">${svg('users')}<span>Amigos</span></div>
      ${tab('online', 'Online')}${tab('all', 'Todos')}${tab('pending', `Pendentes${pending ? ` <span class="badge">${pending}</span>` : ''}`)}
      <button class="fr-tab add ${friendsTab === 'add' ? 'active' : ''}" data-tab="add">Adicionar amigo</button>
      ${voice ? `<div class="spacer"></div><button class="btn ghost sm" id="frVoice">${svg('volume')}Voltar à chamada</button>` : ''}
    </div>
    <div class="fr-body">${body}</div>`;
  $$('[data-tab]', v).forEach((b) => (b.onclick = () => { friendsTab = b.dataset.tab; friendsMsg = null; renderFriends(); if (friendsTab === 'add') $('#frAddInput')?.focus(); }));
  $('#frVoice')?.addEventListener('click', () => { openServer(voice.sid); setView('voice'); });
  $('#frGoAdd')?.addEventListener('click', () => { friendsTab = 'add'; renderFriends(); $('#frAddInput')?.focus(); });
  $('#frCreate')?.addEventListener('click', createServerModal);
  $('#frCopyMe')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(me.username); toast('Nome de usuário copiado!'); } catch { toast(`@${me.username}`); } });
  $('#frAddInput')?.addEventListener('input', (e) => { e.target.value = cleanUsername(e.target.value); });
  $('#frAddForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = cleanUsername($('#frAddInput').value);
    if (!username) return;
    try {
      const r = await api('/api/friends/add', { username });
      friendsMsg = { ok: true, text: r.status === 'accepted' ? `Agora você e ${r.user.name} são amigos!` : `Pedido enviado para ${r.user.name} (@${r.user.username})!` };
    } catch (err) { friendsMsg = { ok: false, text: err.message }; }
    await refreshMe();
    if (mode === 'home') renderFriends();
  });
  const act = (sel, fn) => $$(sel, v).forEach((b) => (b.onclick = async () => { b.disabled = true; try { await fn(b); await refreshMe(); } catch (err) { toast(err.message); b.disabled = false; } }));
  act('[data-accept]', (b) => api('/api/friends/respond', { userId: b.dataset.accept, accept: true }).then(() => toast('Pedido aceito!')));
  act('[data-decline]', (b) => api('/api/friends/respond', { userId: b.dataset.decline, accept: false }));
  act('[data-cancel]', (b) => api('/api/friends/cancel', { userId: b.dataset.cancel }));
  act('[data-remove]', (b) => {
    if (!confirm(`Desfazer amizade com ${userName(b.dataset.remove)}?`)) return Promise.resolve();
    return api('/api/friends/remove', { userId: b.dataset.remove });
  });
  $$('[data-toserver]', v).forEach((b) => (b.onclick = () => addToServerModal(users.get(b.dataset.toserver))));
  $$('[data-dm]', v).forEach((b) => (b.onclick = () => openDM(b.dataset.dm)));
  $('#frBack').onclick = () => document.body.classList.remove('show-main');
}

function openServer(sid, fromNav = false) {
  if (!server(sid)) return;
  mode = 'server';
  curId = sid;
  document.body.dataset.mode = 'server';
  localStorage.setItem('ch:last', sid);
  $('#chatForm').classList.remove('disabled');
  $('#friendsView').hidden = true;
  $('#srvMenu').hidden = true;
  renderRail();
  renderSidebar();
  renderChat();
  loadChat(sid);
  setView(voice?.sid === sid ? 'voice' : 'chat', !(fromNav && isMobile()));
  if (fromNav && isMobile()) document.body.classList.remove('show-main');
}

function setView(v, showMain = true) {
  if (!server(curId)) return;
  if (v === 'voice' && voice?.sid !== curId) v = 'chat';
  view = v;
  $('#chatView').hidden = v !== 'chat';
  $('#stageView').hidden = v !== 'voice';
  $('#chatChan').classList.toggle('active', v === 'chat');
  $$('#voiceChans .chan').forEach((b) => b.classList.toggle('active', v === 'voice' && +b.dataset.ch === voice?.ch));
  setTitle();
  if (v === 'chat') {
    chatOf(curId).unread = 0;
    updateUnread();
    renderRail();
    scrollChat(true);
    if (!isMobile()) $('#chatInput').focus({ preventScroll: true });
  }
  if (showMain) document.body.classList.add('show-main');
  layout();
}

function countInChannel() {
  if (!voice) return 0;
  return 1 + [...conns.values()].filter((c) => c.state.serverId === voice.sid && c.state.channel === voice.ch).length;
}
function setTitle() {
  const s = server(curId);
  if (mode !== 'server' || !s) return;
  $('#mainTitle').innerHTML = view === 'chat' || !voice
    ? `${svg('hash')}<span>chat</span>`
    : `${svg('volume')}<span>${esc(s.channels[voice.ch])}</span><small>· ${countInChannel()} na chamada</small>`;
}

function renderSidebar() {
  const s = server(curId);
  if (!s) return;
  $('#srvHeadName').textContent = s.name;
  $('#srvHeadIcon').textContent = s.icon;
  $('#srvHeadIcon').style.setProperty('--c', safeColor(s.color));
  const owner = s.owner === me.id;
  $('#srvMenu').innerHTML = `
    <button data-act="add">${svg('userPlus')}Adicionar pessoas</button>
    ${owner ? `<button data-act="reset">${svg('refresh')}Gerar novo link de convite</button><button data-act="delete" class="danger">${svg('trash')}Excluir servidor</button>`
    : `<button data-act="leave" class="danger">${svg('logout')}Sair do servidor</button>`}`;
  $('#voiceChans').innerHTML = s.channels.map((c, i) => `
    <button class="chan voice" data-ch="${i}">${svg('volume')}<span>${esc(c)}</span><span class="join-hint">${voice?.sid === s.id && voice.ch === i ? '' : 'Entrar'}</span></button>
    <div class="vmembers" id="vm${i}"></div>`).join('');
  $$('#voiceChans .chan').forEach((b) => (b.onclick = () => joinVoice(curId, +b.dataset.ch)));
  $$('#voiceChans .chan').forEach((b) => b.classList.toggle('active', view === 'voice' && voice?.sid === curId && +b.dataset.ch === voice.ch));
  renderMembers();
  renderVoicePanel();
}

function memberHTML(key, user, st) {
  return `<div class="member" data-member="${esc(key)}" data-profile="${user.id}">${userAv(user)}<span class="mname">${esc(user.name)}${user.id === me.id ? ' <small>(você)</small>' : ''}</span>${st.screenId ? '<span class="live">AO VIVO</span>' : ''}${st.cam ? svg('cam', 'ico-on') : ''}${st.mic === false ? svg('micOff', 'ico-off') : ''}${user.id !== me.id && prefOf(user.id).m ? svg('volumeOff', 'ico-muted') : ''}</div>`;
}

function renderMembers() {
  const s = server(curId);
  if (mode !== 'server' || !s) return;
  s.channels.forEach((_, i) => {
    const el = $('#vm' + i);
    if (!el) return;
    let html = voice?.sid === s.id && voice.ch === i ? memberHTML(myConnId || 'me', me, myState()) : '';
    for (const c of conns.values()) {
      if (c.state.serverId === s.id && c.state.channel === i && users.get(c.userId)) html += memberHTML(c.connId, users.get(c.userId), c.state);
    }
    el.innerHTML = html;
  });
  const owner = s.owner === me.id;
  const sorted = [...s.members].sort((a, b) => (isOnline(b.id) - isOnline(a.id)) || a.name.localeCompare(b.name));
  $('#memberCount').textContent = s.members.length;
  $('#memberList').innerHTML = sorted.map((u) => `
    <div class="member ${isOnline(u.id) ? '' : 'offline'}" title="@${esc(u.username)} · ver perfil" data-profile="${u.id}">${statusAv(u)}<span class="mname">${esc(u.name)}${u.id === me.id ? ' <small>(você)</small>' : ''}</span>${u.id === s.owner ? '<span class="crown" title="Dono do servidor">👑</span>' : ''}${owner && u.id !== me.id ? `<button class="kick" data-kick="${u.id}" title="Remover do servidor">${svg('userX')}</button>` : ''}</div>`).join('');
  $$('[data-kick]').forEach((b) => (b.onclick = async () => {
    if (!confirm(`Remover ${userName(b.dataset.kick)} do servidor?`)) return;
    try { await api(`/api/servers/${s.id}/kick`, { userId: b.dataset.kick }); refreshMe(); } catch (e) { toast(e.message); }
  }));
  setTitle();
}

function renderVoicePanel() {
  const vs = voice && server(voice.sid);
  $('#voicePanel').hidden = !vs;
  if (vs) $('#vpChan').textContent = `${vs.channels[voice.ch]} / ${vs.name}`;
}

/* ================= Chat ================= */
function scrollChat(force) {
  const m = $('#messages');
  if (force || m.scrollHeight - m.scrollTop - m.clientHeight < 120) m.scrollTop = m.scrollHeight;
}
const linkify = (text) => esc(text).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
const fmtTime = (ts) => {
  const d = new Date(ts), today = new Date();
  const hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === today.toDateString() ? hm : `${d.toLocaleDateString('pt-BR')} ${hm}`;
};

async function loadChat(sid) {
  const ch = chatOf(sid);
  if (ch.loaded || ch.loading) return;
  ch.loading = true;
  try {
    const { messages } = await api(`/api/servers/${sid}/messages`);
    const ids = new Set(messages.map((m) => m.id));
    ch.msgs = [...messages, ...ch.msgs.filter((m) => !ids.has(m.id))];
    ch.loaded = true;
  } catch {}
  ch.loading = false;
  if (mode === 'server' && curId === sid) renderChat();
}

function renderChat() {
  const s = server(curId);
  if (!s) return;
  $('#chatInput').placeholder = `Conversar em #chat de ${s.name}`;
  $('#messages').innerHTML = `
    <div class="chat-empty">
      <span class="srv-icon xl" style="--c:${safeColor(s.color)}">${esc(s.icon)}</span>
      <h2>Bem-vindo a ${esc(s.name)}!</h2>
      <p>Este é o começo do chat. Entre num canal de voz ao lado ou chame mais gente.</p>
      <button class="btn primary sm" id="emptyInvite">${svg('userPlus')}Adicionar pessoas</button>
    </div>`;
  $('#emptyInvite').onclick = () => addPeopleModal(curId);
  for (const m of chatOf(curId).msgs) appendChat(m);
  scrollChat(true);
}

function appendChat(m) {
  const list = $('#messages');
  const last = list.lastElementChild;
  const u = m.user || users.get(m.userId) || { name: 'Alguém', color: '#5b6478' };
  const line = `<div class="msg-line">${linkify(m.text)}</div>`;
  if (last?.classList.contains('msg') && last.dataset.from === m.userId && m.ts - +last.dataset.ts < 5 * 60e3) {
    $('.msg-main', last).insertAdjacentHTML('beforeend', line);
    last.dataset.ts = m.ts;
  } else {
    const el = document.createElement('div');
    el.className = 'msg';
    el.dataset.from = m.userId;
    el.dataset.ts = m.ts;
    el.innerHTML = `<span class="clickable" data-profile="${esc(m.userId)}">${userAv(u, 'lg')}</span><div class="msg-main"><div class="msg-head"><b class="clickable" data-profile="${esc(m.userId)}" style="color:${safeColor(u.color)}">${esc(u.name)}</b><time>${fmtTime(m.ts)}</time></div>${line}</div>`;
    list.append(el);
  }
}

function onChat(sid, msg) {
  const ch = chatOf(sid);
  if (ch.msgs.some((x) => x.id === msg.id)) return;
  ch.msgs.push(msg);
  if (ch.msgs.length > 300) ch.msgs.shift();
  const mine = msg.userId === me.id;
  const visible = mode === 'server' && curId === sid;
  if (visible) {
    const l = $('#messages');
    const near = l.scrollHeight - l.scrollTop - l.clientHeight < 120;
    appendChat(msg);
    if (mine || near) scrollChat(true);
  }
  const seen = visible && view === 'chat' && !document.hidden && (!isMobile() || document.body.classList.contains('show-main'));
  if (!mine && !seen) {
    ch.unread++;
    beep('msg');
    if (visible) updateUnread();
    renderRail();
  }
}

function updateUnread() {
  const n = curId ? chatOf(curId).unread : 0;
  $('#unreadBadge').hidden = !n;
  if (n) $('#unreadBadge').textContent = n > 99 ? '99+' : n;
  $('#stageChatBtn').classList.toggle('on', !!n);
}

$('#chatForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const inp = $('#chatInput');
  const text = inp.value.trim();
  const target = mode === 'home' && homeView === 'dm' && dmWith ? `/api/dm/${dmWith}/messages` : curId ? `/api/servers/${curId}/messages` : null;
  if (!text || !target) return;
  inp.value = '';
  try { await api(target, { text }); }
  catch (err) { toast(err.message); inp.value = inp.value || text; }
});

/* ================= Tiles da chamada ================= */
function makeTile({ name, color, self = false, screen = false, pid = '', uid = '', img = '' }) {
  const el = document.createElement('div');
  el.className = 'tile' + (self ? ' self' : '') + (screen ? ' screen' : ' cam');
  el.dataset.pid = pid;
  if (uid && !self) el.dataset.uid = uid;
  el.innerHTML = `<video autoplay playsinline></video>
    <div class="avatar"><span class="av"></span></div>
    <div class="label">${svg('micOff', 'mic-off')}<span class="name"></span><span class="conn"></span></div>`;
  el.video = $('video', el);
  el.video.muted = self;
  el.ondblclick = () => (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.());
  setTileName(el, name, color, img);
  if (uid && !self) {
    const ctl = document.createElement('div');
    ctl.className = 'audio-ctl';
    ctl.innerHTML = screen ? '<button class="mute"></button>' : '<button class="mute"></button><input type="range" min="0" max="100" step="5">';
    ctl.ondblclick = (e) => e.stopPropagation();
    $('.mute', ctl).onclick = () => (screen ? setPref(uid, { sm: !prefOf(uid).sm }) : setPref(uid, { m: !prefOf(uid).m }));
    const range = $('input', ctl);
    if (range) range.oninput = () => setPref(uid, { v: +range.value / 100, m: +range.value === 0 });
    el.append(ctl);
    applyAudio(el);
  }
  (screen ? $('#spotlight') : $('#grid')).append(el);
  layout();
  return el;
}
function applyAudio(tile) {
  const uid = tile.dataset.uid;
  if (!uid) return;
  const p = prefOf(uid);
  const screen = tile.classList.contains('screen');
  const muted = screen ? !!p.sm : !!p.m;
  tile.video.muted = muted;
  if (!screen) tile.video.volume = Math.min(1, Math.max(0, p.v ?? 1));
  tile.classList.toggle('muted-by-me', muted);
  const b = $('.audio-ctl .mute', tile);
  if (b) {
    b.innerHTML = svg(muted ? 'volumeOff' : 'volume');
    b.classList.toggle('off', muted);
    b.title = screen ? (muted ? 'Ativar som da tela' : 'Silenciar som da tela') : (muted ? `Ativar som de ${userName(uid)}` : `Silenciar ${userName(uid)}`);
  }
  const r = $('.audio-ctl input', tile);
  if (r && document.activeElement !== r) r.value = muted ? 0 : Math.round((p.v ?? 1) * 100);
}
function setTileName(tile, name, color, img = '') {
  $('.name', tile).textContent = name;
  const av = $('.avatar .av', tile);
  const url = fileUrl(img);
  av.classList.toggle('img', !!url);
  if (url) { if (av.dataset.img !== img) { av.innerHTML = `<img src="${url}" alt="" draggable="false">`; av.dataset.img = img; } }
  else { av.textContent = initials(name.replace(/\s*\(você\)$/, '')); av.dataset.img = ''; }
  av.style.setProperty('--av', safeColor(color));
  $('.avatar', tile).style.setProperty('--avc', safeColor(color));
}
function setTileStream(tile, stream) {
  tile._stream = stream || null;
  if (tile.video.srcObject !== (stream || null)) {
    tile.video.srcObject = null;
    tile.video.srcObject = stream || null;
  }
  if (stream) tile.video.play().catch(() => {});
}
function removeTile(tile) {
  if (!tile) return;
  tile._mon?.src.disconnect();
  tile.video.srcObject = null;
  tile.remove();
  layout();
}
function layout() {
  const sharing = $('#spotlight').children.length > 0;
  $('#stageView').classList.toggle('sharing', sharing);
  const grid = $('#grid');
  const n = grid.children.length || 1;
  const wide = grid.clientWidth / Math.max(grid.clientHeight, 1) > 1.2;
  const cols = sharing ? 1 : Math.ceil(Math.sqrt(n * (wide ? 1.4 : 0.7)));
  grid.style.setProperty('--cols', Math.max(1, Math.min(cols, n)));
}
window.addEventListener('resize', layout);

function speakingTick() {
  if (!audioCtx) return;
  for (const tile of $$('.tile.cam')) {
    const t = tile._stream?.getAudioTracks()[0];
    let speaking = false;
    if (t && t.readyState !== 'ended') {
      if (tile._mon?.trackId !== t.id) {
        tile._mon?.src.disconnect();
        try {
          const src = audioCtx.createMediaStreamSource(new MediaStream([t]));
          const an = audioCtx.createAnalyser();
          an.fftSize = 512;
          src.connect(an);
          tile._mon = { trackId: t.id, src, an, buf: new Uint8Array(an.frequencyBinCount) };
        } catch { tile._mon = null; }
      }
      const m = tile._mon;
      if (m) {
        m.an.getByteFrequencyData(m.buf);
        let sum = 0;
        for (const v of m.buf) sum += v;
        speaking = t.enabled && sum / m.buf.length > 16;
      }
    }
    tile.classList.toggle('speaking', speaking);
    for (const av of $$(`.vmembers [data-member="${tile.dataset.pid}"] .av`)) av.classList.toggle('speaking', speaking);
  }
}

/* ================= Mídia local ================= */
const allRtc = () => [...conns.values()].filter((c) => c.rtc).map((c) => c.rtc);

async function setMic(on) {
  micOn = on;
  if (on && !micTrack && voice) {
    try { micTrack = (await navigator.mediaDevices.getUserMedia({ audio: AUDIO })).getAudioTracks()[0]; }
    catch { toast('Não foi possível acessar o microfone'); micOn = false; refreshButtons(); return; }
    localStream.addTrack(micTrack);
    for (const r of allRtc()) r.micSender = r.pc.addTrack(micTrack, localStream);
  }
  if (micTrack) micTrack.enabled = micOn;
  refreshSelf();
  broadcastState();
  renderMembers();
}

async function setCam(on) {
  if (!voice) return;
  if (on && !camTrack) {
    try { camTrack = (await navigator.mediaDevices.getUserMedia({ video: VIDEO })).getVideoTracks()[0]; }
    catch { toast('Não foi possível acessar a câmera'); return; }
    if (!voice) { camTrack.stop(); camTrack = null; return; }
    localStream.addTrack(camTrack);
    for (const r of allRtc()) {
      if (r.camSender) r.camSender.replaceTrack(camTrack);
      else r.camSender = r.pc.addTrack(camTrack, localStream);
    }
  } else if (!on && camTrack) {
    localStream.removeTrack(camTrack);
    camTrack.stop(); // desliga a luz da webcam
    camTrack = null;
    for (const r of allRtc()) r.camSender?.replaceTrack(null);
  }
  refreshSelf();
  broadcastState();
  renderMembers();
}

async function toggleScreen() {
  if (screenStream) return stopScreen();
  if (!voice) return;
  let s;
  try { s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30 } }, audio: true }); }
  catch { return; }
  if (!voice) { s.getTracks().forEach((t) => t.stop()); return; }
  screenStream = s;
  const vt = s.getVideoTracks()[0];
  if (vt) { vt.contentHint = 'detail'; vt.addEventListener('ended', () => stopScreen()); }
  for (const r of allRtc()) addScreenTo(r);
  selfScreenTile = makeTile({ name: 'Sua tela', color: me.color, self: true, screen: true, pid: 'myscreen' });
  setTileStream(selfScreenTile, screenStream);
  refreshButtons();
  broadcastState();
  renderMembers();
}
function addScreenTo(r) { r.screenSenders = screenStream.getTracks().map((t) => r.pc.addTrack(t, screenStream)); }
function stopScreen(silent = false) {
  if (!screenStream) return;
  for (const r of allRtc()) {
    for (const s of r.screenSenders || []) { try { r.pc.removeTrack(s); } catch {} }
    r.screenSenders = [];
  }
  screenStream.getTracks().forEach((t) => t.stop());
  screenStream = null;
  removeTile(selfScreenTile);
  selfScreenTile = null;
  refreshButtons();
  if (!silent) { broadcastState(); renderMembers(); }
}

function refreshSelf() {
  if (selfTile) {
    selfTile.classList.toggle('cam-off', !camTrack);
    selfTile.classList.toggle('mic-off', !micOn || !micTrack);
    const v = selfTile.video;
    v.srcObject = null;
    v.srcObject = camTrack ? new MediaStream([camTrack]) : null;
    v.play?.().catch(() => {});
    selfTile._stream = localStream;
  }
  refreshButtons();
}

function refreshButtons() {
  const micActive = micOn && (!voice || !!micTrack);
  for (const b of [$('#micBtn'), $('#upMic')]) { b.innerHTML = svg(micActive ? 'mic' : 'micOff'); b.classList.toggle('off', !micActive); }
  $('#camBtn').innerHTML = svg(camTrack ? 'cam' : 'camOff');
  $('#camBtn').classList.toggle('off', !camTrack);
  for (const b of [$('#screenBtn'), $('#vpScreen')]) {
    b.innerHTML = svg('screen');
    b.classList.toggle('on', !!screenStream);
    b.title = screenStream ? 'Parar de compartilhar' : 'Compartilhar tela';
  }
}

/* ================= Sinalização ================= */
const outbox = [];
let sending = false;
function signal(scope, to, d) {
  if (!myConnId || !scope) return;
  outbox.push({ scope, to, data: d });
  if (!sending) flush();
}
async function flush() {
  sending = true;
  while (outbox.length) {
    const { scope, to } = outbox[0];
    const batch = [];
    while (outbox.length && outbox[0].to === to && outbox[0].scope === scope) batch.push(outbox.shift().data);
    try {
      await fetch('/api/signal', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ from: myConnId, scope, to: to || null, data: batch }),
      });
    } catch (e) { console.warn('falha ao enviar sinal', e); }
  }
  sending = false;
}

function myState() {
  return {
    channel: voice ? voice.ch : null,
    mic: micOn && (!voice || !!micTrack),
    cam: !!camTrack,
    camId: localStream.id,
    screenId: screenStream ? screenStream.id : null,
  };
}
function broadcastState() { if (voice) signal(voice.sid, null, { state: myState() }); }

/* ================= WebRTC ("perfect negotiation") ================= */
const shouldConnect = (c) => !!voice && c.state.serverId === voice.sid && c.state.channel === voice.ch;

function reconcile(c, quiet = false) {
  const want = shouldConnect(c);
  if (want && !c.rtc) { createRtc(c); if (!quiet) { beep('join'); toast(`${userName(c.userId)} entrou na chamada`); } }
  else if (!want && c.rtc) { closeRtc(c); if (!quiet) beep('leave'); }
  setTitle();
}

function onSignal(c, scope, d) {
  if (d.state) {
    const st = d.state;
    c.state = { ...st, serverId: st.channel == null ? null : scope };
    reconcile(c);
    if (c.rtc) renderRtc(c);
    if (mode === 'server' && curId === scope) renderMembers();
    return;
  }
  if (!voice || scope !== voice.sid) return;
  if (!c.rtc && shouldConnect(c)) createRtc(c);
  const r = c.rtc;
  if (!r) return;
  r.chain = r.chain.then(() => onRtc(c, r, d)).catch((e) => console.warn(e));
}

async function onRtc(c, r, d) {
  if (c.rtc !== r) return;
  const pc = r.pc;
  if (d.description) {
    const desc = d.description;
    const collision = desc.type === 'offer' && (r.makingOffer || pc.signalingState !== 'stable');
    r.ignoreOffer = !r.polite && collision;
    if (r.ignoreOffer) return;
    await pc.setRemoteDescription(desc);
    if (desc.type === 'offer') {
      await pc.setLocalDescription();
      signal(r.scope, c.connId, { description: pc.localDescription });
    }
    // Após uma colisão, faixas locais podem ter ficado de fora da negociação: renegocia.
    if (pc.signalingState === 'stable' && pc.getTransceivers().some((t) => !t.mid && t.sender.track)) {
      setTimeout(() => { if (c.rtc === r && pc.signalingState === 'stable' && !r.makingOffer) r.negotiate(); }, 0);
    }
  } else if (d.candidate) {
    try { await pc.addIceCandidate(d.candidate); } catch (e) { if (!r.ignoreOffer) console.warn(e); }
  }
}

function createRtc(c) {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const u = users.get(c.userId) || { name: 'Alguém' };
  const r = {
    pc, scope: voice.sid, polite: myConnId < c.connId, makingOffer: false, ignoreOffer: false, chain: Promise.resolve(),
    streams: new Map(), screenSenders: [], screenTile: null,
    tile: makeTile({ name: u.name, color: u.color, pid: c.connId, uid: c.userId }),
  };
  r.tile.classList.add('cam-off');
  c.rtc = r;
  if (micTrack) r.micSender = pc.addTrack(micTrack, localStream);
  if (camTrack) r.camSender = pc.addTrack(camTrack, localStream);
  if (screenStream) addScreenTo(r);
  r.negotiate = async () => {
    if (c.rtc !== r) return;
    try {
      r.makingOffer = true;
      await pc.setLocalDescription();
      signal(r.scope, c.connId, { description: pc.localDescription });
    } catch (e) { console.warn(e); } finally { r.makingOffer = false; }
  };
  pc.onnegotiationneeded = r.negotiate;
  pc.onicecandidate = ({ candidate }) => { if (candidate && c.rtc === r) signal(r.scope, c.connId, { candidate }); };
  pc.ontrack = ({ track, streams }) => {
    const s = streams[0];
    if (!s) return;
    r.streams.set(s.id, s);
    s.onremovetrack = () => renderRtc(c);
    track.onunmute = track.onmute = () => renderRtc(c);
    renderRtc(c);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') pc.restartIce();
    renderRtc(c);
  };
  renderRtc(c);
}

function renderRtc(c) {
  const r = c.rtc;
  if (!r) return;
  const st = c.state;
  const u = users.get(c.userId) || { name: 'Alguém' };
  setTileName(r.tile, u.name, u.color, u.avatar);
  const cam = (st.camId && r.streams.get(st.camId)) || [...r.streams.values()].find((s) => s.id !== st.screenId);
  setTileStream(r.tile, cam);
  applyAudio(r.tile);
  const hasVideo = cam?.getVideoTracks().some((t) => t.readyState === 'live');
  r.tile.classList.toggle('cam-off', !(st.cam && hasVideo));
  r.tile.classList.toggle('mic-off', st.mic === false);
  const cs = r.pc.connectionState;
  $('.conn', r.tile).textContent = cs === 'connected' ? '' : cs === 'failed' ? '· falhou' : '· conectando…';
  const scr = st.screenId && r.streams.get(st.screenId);
  if (scr && scr.getVideoTracks().length) {
    if (!r.screenTile) r.screenTile = makeTile({ name: `Tela de ${u.name}`, color: u.color, screen: true, pid: c.connId + 's', uid: c.userId });
    setTileStream(r.screenTile, scr);
  } else if (r.screenTile) {
    removeTile(r.screenTile);
    r.screenTile = null;
  }
}

function closeRtc(c) {
  const r = c.rtc;
  if (!r) return;
  c.rtc = null;
  r.pc.close();
  removeTile(r.tile);
  removeTile(r.screenTile);
  layout();
}

/* ================= Entrar / sair da voz ================= */
async function joinVoice(sid, ch) {
  if (!server(sid)) return;
  if (voice?.sid === sid && voice.ch === ch) { setView('voice'); return; }
  ensureAudio();
  if (voice) leaveVoice(true);
  if (!navigator.mediaDevices?.getUserMedia) toast('Abra o site por https:// para usar microfone e câmera');
  else if (!micTrack && micOn) {
    try {
      const t = (await navigator.mediaDevices.getUserMedia({ audio: AUDIO })).getAudioTracks()[0];
      if (voice || !server(sid)) { t.stop(); return; }
      micTrack = t;
      localStream.addTrack(micTrack);
    } catch {
      toast('Sem acesso ao microfone — você entrou só para ouvir');
      micOn = false;
    }
  }
  voice = { sid, ch };
  selfTile = makeTile({ name: `${me.name} (você)`, color: me.color, self: true, pid: myConnId || 'me', img: me.avatar });
  refreshSelf();
  broadcastState();
  for (const c of conns.values()) reconcile(c, true);
  if (mode === 'server' && curId === sid) { renderSidebar(); setView('voice'); } else openServer(sid);
  renderRail();
  beep('join');
}

function leaveVoice(quiet = false) {
  if (!voice) return;
  const prev = voice;
  voice = null;
  signal(prev.sid, null, { state: myState() });
  for (const c of conns.values()) closeRtc(c);
  stopScreen(true);
  for (const t of localStream.getTracks()) { t.stop(); localStream.removeTrack(t); }
  micTrack = null;
  camTrack = null;
  removeTile(selfTile);
  selfTile = null;
  refreshButtons();
  if (!quiet) beep('leave');
  renderRail();
  if (mode === 'server' && server(curId)) {
    renderSidebar();
    if (view === 'voice') setView('chat', !isMobile() || document.body.classList.contains('show-main'));
  } else if (mode === 'home' && homeView === 'friends') renderFriends();
}

/* ================= Eventos da interface ================= */
$('#homeBtn').onclick = showHome;
$('#friendsChan').onclick = () => showFriends();
$('#addServerBtn').onclick = createServerModal;
$('#railMe').onclick = settingsModal;
$('#upMe').onclick = settingsModal;
$('#upSettings').onclick = settingsModal;
$('#srvHead').onclick = (e) => { e.stopPropagation(); $('#srvMenu').hidden = !$('#srvMenu').hidden; };
document.addEventListener('click', (e) => { if (!e.target.closest('.srv-head-wrap')) $('#srvMenu').hidden = true; });
$('#srvMenu').onclick = async (e) => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  const s = server(curId);
  $('#srvMenu').hidden = true;
  if (!act || !s) return;
  try {
    if (act === 'add') addPeopleModal(s.id);
    if (act === 'reset') {
      if (!confirm('Gerar um link novo? Quem tiver o link antigo não vai mais conseguir entrar.')) return;
      await api(`/api/servers/${s.id}/invite/reset`, {});
      await refreshMe();
      addPeopleModal(s.id);
    }
    if (act === 'leave' && confirm(`Sair do servidor "${s.name}"?`)) {
      await api(`/api/servers/${s.id}/leave`, {});
      if (voice?.sid === s.id) leaveVoice();
      await refreshMe();
      showHome();
    }
    if (act === 'delete' && confirm(`Excluir "${s.name}" para todo mundo? Isso apaga o chat e não pode ser desfeito.`)) {
      await api(`/api/servers/${s.id}/delete`, {});
      if (voice?.sid === s.id) leaveVoice();
      await refreshMe();
      showHome();
    }
  } catch (err) { toast(err.message); }
};
$('#sideInvite').onclick = () => addPeopleModal(curId);
$('#headInvite').onclick = () => addPeopleModal(curId);
$('#chatChan').onclick = () => setView('chat');
$('#vpInfo').onclick = () => { if (voice) { openServer(voice.sid); setView('voice'); } };
$('#vpLeave').onclick = () => leaveVoice();
$('#vpScreen').onclick = toggleScreen;
$('#upMic').onclick = () => setMic(!(micOn && (!voice || micTrack)));
$('#backBtn').onclick = () => document.body.classList.remove('show-main');
$('#micBtn').onclick = () => setMic(!(micOn && micTrack));
$('#camBtn').onclick = () => setCam(!camTrack);
$('#screenBtn').onclick = toggleScreen;
$('#stageChatBtn').onclick = () => setView('chat');
$('#leaveBtn').onclick = () => leaveVoice();
$('#upSettings').innerHTML = svg('settings');
$('#vpLeave').innerHTML = svg('phone');
$('#leaveBtn').innerHTML = svg('phone');
$('#stageChatBtn').innerHTML = svg('chat');
if (!navigator.mediaDevices?.getDisplayMedia) { $('#screenBtn').hidden = true; $('#vpScreen').hidden = true; }

document.addEventListener('keydown', (e) => {
  if (!voice || e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey || !$('#modal').hidden) return;
  if (e.key === 'm' || e.key === 'M') setMic(!(micOn && micTrack));
  if (e.key === 'v' || e.key === 'V') setCam(!camTrack);
});
document.addEventListener('visibilitychange', () => {
  if (dmWith && dmVisible(dmWith) && dmIndex.get(dmWith)?.unread) markDMRead(dmWith);
  if (!document.hidden && mode === 'server' && view === 'chat' && curId) { chatOf(curId).unread = 0; updateUnread(); renderRail(); }
});

/* ================= Início ================= */
async function boot() {
  try { await loadMe(); }
  catch (e) {
    if (e.status === 401) return showAuth();
    toast('Servidor acordando… tentando de novo');
    return setTimeout(boot, 3000);
  }
  localStorage.setItem('ch:hadAccount', '1');
  $('#authView').hidden = true;
  $('#appView').hidden = false;
  renderMe();
  refreshButtons();
  connect();
  const last = localStorage.getItem('ch:last');
  if (last && server(last) && !isMobile()) openServer(last); else showHome();
  const code = sessionStorage.getItem('ch:invite');
  if (code) { sessionStorage.removeItem('ch:invite'); acceptInviteModal(code); }
}

(function init() {
  const code = new URLSearchParams(location.search).get('convite');
  if (code) {
    history.replaceState(null, '', location.pathname);
    if (safeId(code)) sessionStorage.setItem('ch:invite', code);
    else toast('Esse link de convite é de uma versão antiga e não funciona mais');
  }
  boot();
})();
