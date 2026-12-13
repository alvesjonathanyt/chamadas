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
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
};
const svg = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${ICONS[name]}</svg>`;

/* ================= Utilidades ================= */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#5b6478');
const myId = rand(16);
const isMobile = () => matchMedia('(max-width: 760px)').matches;

function load(key, def) { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } }
function save(key, v) { localStorage.setItem(key, JSON.stringify(v)); }

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 3200);
}
function initials(name) {
  const p = String(name || '?').trim().split(/\s+/);
  return ((p[0]?.[0] || '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
const avatarHTML = (name, color, size = '') =>
  `<span class="av ${size}" style="--av:${safeColor(color)}">${esc(initials(name))}</span>`;

function sanitizeServer(s) {
  if (!s || !/^[a-z0-9]{6,32}$/.test(s.id || '')) return null;
  const chans = (Array.isArray(s.channels) ? s.channels : []).map((c) => String(c).trim().slice(0, 30)).filter(Boolean).slice(0, 8);
  return {
    id: s.id,
    name: String(s.name || 'Servidor').trim().slice(0, 40) || 'Servidor',
    icon: [...String(s.icon || '💬')].slice(0, 2).join(''),
    color: safeColor(s.color) === '#5b6478' ? COLORS[0] : s.color,
    channels: chans.length ? chans : ['Geral'],
  };
}

/* Convite: os dados do servidor viajam dentro do próprio link */
function b64e(str) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64d(s) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
const inviteLink = (sv) => `${location.origin}/?convite=${b64e(JSON.stringify({ i: sv.id, n: sv.name, e: sv.icon, c: sv.color, ch: sv.channels }))}`;
function parseInvite(code) {
  try {
    const o = JSON.parse(b64d(code));
    return sanitizeServer({ id: o.i, name: o.n, icon: o.e, color: o.c, channels: o.ch });
  } catch { return null; }
}
function inviteFromText(text) {
  const m = String(text).match(/convite=([A-Za-z0-9_-]+)/);
  return m ? parseInvite(m[1]) : parseInvite(String(text).trim());
}

/* ================= Estado ================= */
let profile = load('ch:profile', null);
let servers = load('ch:servers', []).map(sanitizeServer).filter(Boolean);
let cur = null;            // servidor aberto: { server, es, peers: Map, chat: [], unread, online }
let view = 'chat';         // 'chat' | 'voice'
let myChannel = null;      // índice do canal de voz em que estou

const localStream = new MediaStream();
let micTrack = null, camTrack = null, screenStream = null;
let micOn = true;
let audioCtx = null, selfTile = null, selfScreenTile = null;

const saveServers = () => save('ch:servers', servers);

/* ================= Sons ================= */
function beep(kind) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine';
  o.connect(g); g.connect(audioCtx.destination);
  const f = kind === 'join' ? [520, 780] : kind === 'leave' ? [620, 420] : [880, 1180];
  o.frequency.setValueAtTime(f[0], t);
  o.frequency.setValueAtTime(f[1], t + 0.09);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(kind === 'msg' ? 0.035 : 0.07, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.start(t); o.stop(t + 0.26);
}

/* ================= Modais ================= */
function openModal(html, onMount, locked = false) {
  $('#modalCard').innerHTML = html;
  $('#modal').hidden = false;
  $('#modal').dataset.locked = locked ? '1' : '';
  onMount?.($('#modalCard'));
}
function closeModal() {
  $('#modal').hidden = true;
  $('#modalCard').innerHTML = '';
}
$('#modal').addEventListener('mousedown', (e) => { if (e.target.id === 'modal' && !$('#modal').dataset.locked) closeModal(); });
$('#modalCard').addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden && !$('#modal').dataset.locked) closeModal(); });

function swatchesHTML(sel) {
  return COLORS.map((c) => `<button type="button" class="sw ${c === sel ? 'sel' : ''}" data-c="${c}" style="--c:${c}" title="${c}"></button>`).join('');
}

function profileModal(required = false, then) {
  let color = profile?.color || COLORS[Math.floor(Math.random() * COLORS.length)];
  openModal(`
    <div class="center">
      <span class="av xl" id="pfAv"></span>
      <h2>${required ? 'Bem-vindo! 👋' : 'Seu perfil'}</h2>
      <p class="muted">${required ? 'Como seus amigos vão te ver?' : 'Seu nome e cor aparecem para todo mundo.'}</p>
    </div>
    <label>Seu nome<input id="pfName" maxlength="32" placeholder="Ex.: Jonathan" value="${esc(profile?.name || '')}"></label>
    <div class="field-label">Cor do avatar</div>
    <div class="swatches" id="pfColors">${swatchesHTML(color)}</div>
    <div class="modal-actions">
      ${required ? '' : '<button class="btn ghost" data-close>Cancelar</button>'}
      <button class="btn primary" id="pfSave">${required ? 'Continuar' : 'Salvar'}</button>
    </div>`, (card) => {
    const nameEl = $('#pfName', card);
    const upd = () => {
      const av = $('#pfAv', card);
      av.textContent = initials(nameEl.value || '?');
      av.style.setProperty('--av', color);
      $$('.sw', card).forEach((b) => b.classList.toggle('sel', b.dataset.c === color));
    };
    $$('.sw', card).forEach((b) => (b.onclick = () => { color = b.dataset.c; upd(); }));
    nameEl.oninput = upd;
    upd();
    setTimeout(() => nameEl.focus(), 50);
    const submit = () => {
      const name = nameEl.value.trim().slice(0, 32);
      if (!name) { nameEl.focus(); return; }
      profile = { name, color };
      save('ch:profile', profile);
      closeModal();
      onProfileChange();
      then?.();
    };
    $('#pfSave', card).onclick = submit;
    nameEl.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  }, required);
}

function createServerModal() {
  if (!profile) return profileModal(true, createServerModal);
  const st = { icon: EMOJIS[Math.floor(Math.random() * EMOJIS.length)], color: COLORS[Math.floor(Math.random() * COLORS.length)], channels: ['Geral', 'Jogos'] };
  openModal(`
    <div class="center">
      <span class="srv-icon xl" id="csIcon"></span>
      <h2>Criar servidor</h2>
      <p class="muted">Um lugar para você e seus amigos conversarem por voz, vídeo e texto.</p>
    </div>
    <label>Nome do servidor<input id="csName" maxlength="40" placeholder="Servidor de ${esc(profile.name)}"></label>
    <div class="field-label">Ícone</div>
    <div class="emojis" id="csEmojis">${EMOJIS.map((e) => `<button type="button" class="emo" data-e="${e}">${e}</button>`).join('')}</div>
    <div class="field-label">Cor</div>
    <div class="swatches" id="csColors">${swatchesHTML(st.color)}</div>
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
    $('#csCreate', card).onclick = () => {
      const sv = sanitizeServer({
        id: rand(10),
        name: $('#csName', card).value.trim() || `Servidor de ${profile.name}`,
        icon: st.icon, color: st.color, channels: st.channels,
      });
      servers.push(sv);
      saveServers();
      closeModal();
      openServer(sv);
      setTimeout(() => inviteModal(true), 80);
    };
    upd();
    setTimeout(() => $('#csName', card).focus(), 50);
  });
}

function inviteModal(fresh = false) {
  if (!cur) return;
  const sv = cur.server;
  const link = inviteLink(sv);
  const text = `Bora conversar no meu servidor "${sv.name}" ${sv.icon}! Entra pelo link: ${link}`;
  const enc = encodeURIComponent;
  openModal(`
    <div class="center">
      <span class="srv-icon xl" style="--c:${sv.color}">${esc(sv.icon)}</span>
      <h2>${fresh ? 'Servidor criado! 🎉' : 'Convidar amigos'}</h2>
      <p class="muted">Mande o link por mensagem: quem abrir entra direto em <b>${esc(sv.name)}</b>.</p>
    </div>
    <div class="share-grid">
      <a class="share wa" href="https://wa.me/?text=${enc(text)}" target="_blank" rel="noopener"><span class="si">${svg('whatsapp')}</span>WhatsApp</a>
      <a class="share sms" href="sms:?&body=${enc(text)}"><span class="si">${svg('sms')}</span>SMS</a>
      <a class="share tg" href="https://t.me/share/url?url=${enc(link)}&text=${enc(`Bora conversar no meu servidor "${sv.name}"!`)}" target="_blank" rel="noopener"><span class="si">${svg('send')}</span>Telegram</a>
      <button class="share more" id="shMore"><span class="si">${navigator.share ? svg('share') : svg('copy')}</span>${navigator.share ? 'Mais…' : 'Copiar texto'}</button>
    </div>
    <div class="link-box"><input readonly value="${esc(link)}" id="shLink"><button class="btn primary sm" id="shCopy">${svg('copy')}Copiar link</button></div>
    <div class="msg-preview"><small>Prévia da mensagem</small>${esc(text)}</div>
    <div class="modal-actions"><button class="btn ghost" data-close>Pronto</button></div>`, (card) => {
    const copy = async (value, what) => {
      try { await navigator.clipboard.writeText(value); }
      catch { const i = $('#shLink', card); i.value = value; i.select(); document.execCommand('copy'); i.value = link; }
      toast(`${what} copiado!`);
    };
    $('#shCopy', card).onclick = () => copy(link, 'Link');
    $('#shLink', card).onclick = (e) => e.target.select();
    $('#shMore', card).onclick = () => {
      if (navigator.share) navigator.share({ title: sv.name, text: `Bora conversar no meu servidor "${sv.name}"!`, url: link }).catch(() => {});
      else copy(text, 'Texto');
    };
  });
}

function acceptInviteModal(sv) {
  const already = servers.find((s) => s.id === sv.id);
  const color = profile?.color || COLORS[Math.floor(Math.random() * COLORS.length)];
  openModal(`
    <div class="center">
      <span class="srv-icon xl" style="--c:${sv.color}">${esc(sv.icon)}</span>
      <p class="muted" style="margin:0 0 4px">Você foi convidado para entrar em</p>
      <h2>${esc(sv.name)}</h2>
      <p class="muted">${sv.channels.length} ${sv.channels.length > 1 ? 'canais' : 'canal'} de voz · chat de texto</p>
    </div>
    ${profile ? '' : '<label>Seu nome<input id="aiName" maxlength="32" placeholder="Como seus amigos vão te ver"></label>'}
    <div class="modal-actions">
      <button class="btn ghost" data-close>Agora não</button>
      <button class="btn primary" id="aiOk">${already ? 'Abrir servidor' : 'Aceitar convite'}</button>
    </div>`, (card) => {
    const nameEl = $('#aiName', card);
    if (nameEl) setTimeout(() => nameEl.focus(), 50);
    const ok = () => {
      if (!profile) {
        const name = nameEl.value.trim().slice(0, 32);
        if (!name) { nameEl.focus(); return; }
        profile = { name, color };
        save('ch:profile', profile);
      }
      if (!already) { servers.push(sv); saveServers(); }
      closeModal();
      openServer(already || sv);
      if (!already) toast(`Você entrou em ${sv.name}!`);
    };
    $('#aiOk', card).onclick = ok;
    if (nameEl) nameEl.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
  });
}

function joinByLinkModal() {
  openModal(`
    <h2>Entrar com convite</h2>
    <p class="muted">Cole o link que seu amigo te mandou.</p>
    <label>Link do convite<input id="jlInput" placeholder="${esc(location.origin)}/?convite=…"></label>
    <div class="modal-actions"><button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="jlOk">Continuar</button></div>`, (card) => {
    const inp = $('#jlInput', card);
    setTimeout(() => inp.focus(), 50);
    const ok = () => {
      const sv = inviteFromText(inp.value);
      if (!sv) { toast('Esse link de convite não parece válido'); inp.focus(); return; }
      acceptInviteModal(sv);
    };
    $('#jlOk', card).onclick = ok;
    inp.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
  });
}

/* ================= Telas ================= */
function setMode(mode) { document.body.dataset.mode = mode; }

function renderRail() {
  $('#railServers').innerHTML = servers.map((s) => `
    <button class="srv server ${cur?.server.id === s.id ? 'active' : ''}" data-id="${s.id}" title="${esc(s.name)}" style="--c:${s.color}">
      ${esc(s.icon)}${cur?.server.id === s.id && myChannel !== null ? '<span class="dot"></span>' : ''}
    </button>`).join('');
  $$('#railServers .srv').forEach((b) => (b.onclick = () => openServer(servers.find((s) => s.id === b.dataset.id), true)));
  $('#homeBtn').classList.toggle('active', !cur);
}

function showHome() {
  closeServer();
  setMode('home');
  renderRail();
  const h = $('#homeView');
  h.hidden = false;
  $('#chatView').hidden = true;
  $('#stageView').hidden = true;
  h.innerHTML = `
    <div class="hero">
      <span class="hero-badge">Voz · Webcam · Tela · Chat</span>
      <h1>Seu cantinho para<br><span class="grad">conversar com a galera</span></h1>
      <p>Crie um servidor, mande o link por mensagem e chame seus amigos para chamadas de voz, vídeo e compartilhamento de tela — direto no navegador, sem instalar nada.</p>
      <div class="hero-actions">
        <button class="btn primary lg" id="hCreate">${svg('plus')}Criar servidor</button>
        <button class="btn ghost lg" id="hJoin">${svg('link')}Tenho um convite</button>
      </div>
      ${profile ? `<p class="muted me-line">Você está como ${avatarHTML(profile.name, profile.color, 'xs')} <b>${esc(profile.name)}</b> · <a href="#" id="hProfile">editar</a></p>` : ''}
    </div>
    ${servers.length ? `
      <h3 class="section-title">Seus servidores</h3>
      <div class="server-cards">${servers.map((s) => `
        <button class="server-card" data-id="${s.id}">
          <span class="srv-icon" style="--c:${s.color}">${esc(s.icon)}</span>
          <span><b>${esc(s.name)}</b><small>${s.channels.length} ${s.channels.length > 1 ? 'canais' : 'canal'} de voz</small></span>
        </button>`).join('')}
      </div>` : `
      <div class="features">
        <div class="feature"><div class="fi">${svg('mic')}</div><b>Voz</b><small>Áudio limpo com cancelamento de eco.</small></div>
        <div class="feature"><div class="fi">${svg('cam')}</div><b>Webcam</b><small>Liga e desliga quando quiser.</small></div>
        <div class="feature"><div class="fi">${svg('screen')}</div><b>Tela</b><small>Mostre jogos, slides ou o que for.</small></div>
        <div class="feature"><div class="fi">${svg('chat')}</div><b>Chat</b><small>Mensagens de texto no servidor.</small></div>
      </div>`}`;
  $('#hCreate').onclick = createServerModal;
  $('#hJoin').onclick = joinByLinkModal;
  $('#hProfile')?.addEventListener('click', (e) => { e.preventDefault(); profileModal(); });
  $$('.server-card', h).forEach((b) => (b.onclick = () => openServer(servers.find((s) => s.id === b.dataset.id), true)));
}

function openServer(s, fromNav = false) {
  if (!s) return;
  if (!profile) return profileModal(true, () => openServer(s, fromNav));
  if (cur?.server.id !== s.id) {
    closeServer();
    cur = { server: s, es: null, peers: new Map(), chat: [], unread: 0, online: false };
    localStorage.setItem('ch:last', s.id);
    connect();
  }
  setMode('server');
  $('#homeView').hidden = true;
  renderRail();
  renderSidebar();
  renderChat();
  setView(myChannel !== null ? 'voice' : 'chat', !(fromNav && isMobile()));
  if (fromNav && isMobile()) document.body.classList.remove('show-main');
}

function closeServer() {
  if (!cur) return;
  leaveVoice(true);
  cur.es?.close();
  navigator.sendBeacon(`/leave?room=${cur.server.id}&id=${myId}`);
  cur = null;
  $('#srvMenu').hidden = true;
  document.body.classList.remove('show-main');
}

function leaveServer() {
  if (!cur) return;
  const s = cur.server;
  if (!confirm(`Sair do servidor "${s.name}"? Você pode voltar depois pelo link de convite.`)) return;
  servers = servers.filter((x) => x.id !== s.id);
  saveServers();
  showHome();
}

function setView(v, showMain = true) {
  if (!cur) return;
  if (v === 'voice' && myChannel === null) v = 'chat';
  view = v;
  $('#chatView').hidden = v !== 'chat';
  $('#stageView').hidden = v !== 'voice';
  $('#chatChan').classList.toggle('active', v === 'chat');
  $$('#voiceChans .chan').forEach((b) => b.classList.toggle('active', v === 'voice' && +b.dataset.ch === myChannel));
  $('#mainTitle').innerHTML = v === 'chat'
    ? `${svg('hash')}<span>chat</span>`
    : `${svg('volume')}<span>${esc(cur.server.channels[myChannel])}</span><small>· ${countInChannel()} na chamada</small>`;
  if (v === 'chat') {
    cur.unread = 0;
    updateUnread();
    scrollChat(true);
    if (!isMobile()) $('#chatInput').focus({ preventScroll: true });
  }
  if (showMain) document.body.classList.add('show-main');
  layout();
}

function countInChannel() {
  if (!cur || myChannel === null) return 0;
  return 1 + [...cur.peers.values()].filter((p) => p.state.channel === myChannel).length;
}

function renderSidebar() {
  const s = cur.server;
  $('#srvHeadName').textContent = s.name;
  $('#srvHeadIcon').textContent = s.icon;
  $('#srvHeadIcon').style.setProperty('--c', s.color);
  $('#voiceChans').innerHTML = s.channels.map((c, i) => `
    <button class="chan voice" data-ch="${i}">${svg('volume')}<span>${esc(c)}</span><span class="join-hint">Entrar</span></button>
    <div class="vmembers" id="vm${i}"></div>`).join('');
  $$('#voiceChans .chan').forEach((b) => (b.onclick = () => joinVoice(+b.dataset.ch)));
  renderMembers();
  renderUserPanel();
  renderVoicePanel();
}

function memberHTML(p) {
  const st = p.state;
  const name = st.name || p.name;
  return `<div class="member" data-member="${p.id}">${avatarHTML(name, st.color)}<span class="mname">${esc(name)}${p.id === myId ? ' <small>(você)</small>' : ''}</span>${st.screenId ? '<span class="live">AO VIVO</span>' : ''}${st.cam ? svg('cam', 'ico-on') : ''}${st.mic === false ? svg('micOff', 'ico-off') : ''}</div>`;
}

function renderMembers() {
  if (!cur) return;
  const me = { id: myId, name: profile.name, state: myState() };
  const all = [me, ...cur.peers.values()];
  cur.server.channels.forEach((_, i) => {
    const el = $('#vm' + i);
    if (el) el.innerHTML = all.filter((p) => p.state.channel === i).map(memberHTML).join('');
  });
  $('#onlineCount').textContent = all.length;
  $('#onlineList').innerHTML = all.map((p) => {
    const st = p.state, name = st.name || p.name;
    const ch = st.channel != null ? cur.server.channels[st.channel] : null;
    return `<div class="member" data-member="${p.id}">${avatarHTML(name, st.color)}<span class="mname">${esc(name)}${p.id === myId ? ' <small>(você)</small>' : ''}</span>${ch ? `<span class="in-voice" title="Em ${esc(ch)}">${svg('volume')}</span>` : ''}</div>`;
  }).join('');
  if (view === 'voice') $('#mainTitle small') && ($('#mainTitle small').textContent = `· ${countInChannel()} na chamada`);
  renderRail();
}

function renderUserPanel() {
  if (!profile) return;
  $('#upMe').innerHTML = `${avatarHTML(profile.name, profile.color, 'md')}<div><b>${esc(profile.name)}</b><small>${myChannel !== null ? 'Em chamada' : 'Online'}</small></div>`;
}

function renderVoicePanel() {
  const show = !!cur && myChannel !== null;
  $('#voicePanel').hidden = !show;
  if (show) $('#vpChan').textContent = `${cur.server.channels[myChannel]} / ${cur.server.name}`;
  renderUserPanel();
}

function onProfileChange() {
  renderUserPanel();
  broadcastState();
  if (selfTile) setTileName(selfTile, `${profile.name} (você)`, profile.color);
  renderMembers();
  if (document.body.dataset.mode === 'home') showHome();
}

/* ================= Chat ================= */
function scrollChat(force) {
  const m = $('#messages');
  if (force || m.scrollHeight - m.scrollTop - m.clientHeight < 120) m.scrollTop = m.scrollHeight;
}
function linkify(text) {
  return esc(text).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
}
const fmtTime = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

function renderChat() {
  if (!cur) return;
  const s = cur.server;
  $('#chatInput').placeholder = `Conversar em #chat de ${s.name}`;
  $('#messages').innerHTML = `
    <div class="chat-empty">
      <span class="srv-icon xl" style="--c:${s.color}">${esc(s.icon)}</span>
      <h2>Bem-vindo a ${esc(s.name)}!</h2>
      <p>Este é o começo do chat. Entre num canal de voz ao lado ou chame mais gente.</p>
      <button class="btn primary sm" id="emptyInvite">${svg('users')}Convidar amigos</button>
    </div>`;
  $('#emptyInvite').onclick = () => inviteModal();
  for (const m of cur.chat) appendChat(m);
  scrollChat(true);
}

function appendChat(m) {
  const list = $('#messages');
  const last = list.lastElementChild;
  const lines = `<div class="msg-line">${linkify(m.text)}</div>`;
  if (last?.classList.contains('msg') && last.dataset.from === m.from && m.ts - +last.dataset.ts < 5 * 60e3) {
    $('.msg-main', last).insertAdjacentHTML('beforeend', lines);
    last.dataset.ts = m.ts;
  } else {
    const el = document.createElement('div');
    el.className = 'msg';
    el.dataset.from = m.from;
    el.dataset.ts = m.ts;
    el.innerHTML = `${avatarHTML(m.name, m.color, 'lg')}<div class="msg-main"><div class="msg-head"><b style="color:${safeColor(m.color)}">${esc(m.name)}</b><time>${fmtTime(m.ts)}</time></div>${lines}</div>`;
    list.append(el);
  }
}

function updateUnread() {
  const b = $('#unreadBadge');
  b.hidden = !cur?.unread;
  if (cur?.unread) b.textContent = cur.unread > 99 ? '99+' : cur.unread;
  $('#stageChatBtn').classList.toggle('on', !!cur?.unread);
}

async function sendChat(text) {
  if (!cur) return;
  try {
    const r = await fetch(`/chat?room=${cur.server.id}&from=${myId}`, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ text, name: profile.name, color: profile.color }),
    });
    if (!r.ok) throw new Error(r.status);
  } catch { toast('Não foi possível enviar a mensagem'); }
}

$('#chatForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('#chatInput');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  sendChat(text);
});

/* ================= Tiles da chamada ================= */
function makeTile({ name, color, self = false, screen = false, pid = '' }) {
  const el = document.createElement('div');
  el.className = 'tile' + (self ? ' self' : '') + (screen ? ' screen' : ' cam');
  el.dataset.pid = pid;
  el.innerHTML = `<video autoplay playsinline></video>
    <div class="avatar"><span class="av"></span></div>
    <div class="label">${svg('micOff', 'mic-off')}<span class="name"></span><span class="conn"></span></div>`;
  el.video = $('video', el);
  el.video.muted = self;
  el.ondblclick = () => (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.());
  setTileName(el, name, color);
  (screen ? $('#spotlight') : $('#grid')).append(el);
  layout();
  return el;
}
function setTileName(tile, name, color) {
  $('.name', tile).textContent = name;
  const av = $('.avatar .av', tile);
  av.textContent = initials(name.replace(/\s*\(você\)$/, ''));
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
  const stage = $('#stageView');
  const sharing = $('#spotlight').children.length > 0;
  stage.classList.toggle('sharing', sharing);
  const grid = $('#grid');
  const n = grid.children.length || 1;
  const wide = grid.clientWidth / Math.max(grid.clientHeight, 1) > 1.2;
  const cols = sharing ? 1 : Math.ceil(Math.sqrt(n * (wide ? 1.4 : 0.7)));
  grid.style.setProperty('--cols', Math.max(1, Math.min(cols, n)));
}
window.addEventListener('resize', layout);

/* ================= Indicador de fala ================= */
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
const allConns = () => (cur ? [...cur.peers.values()].filter((p) => p.conn).map((p) => p.conn) : []);

async function setMic(on) {
  micOn = on;
  if (on && !micTrack && myChannel !== null) {
    try {
      micTrack = (await navigator.mediaDevices.getUserMedia({ audio: AUDIO })).getAudioTracks()[0];
    } catch { toast('Não foi possível acessar o microfone'); micOn = false; refreshButtons(); return; }
    localStream.addTrack(micTrack);
    for (const c of allConns()) c.micSender = c.pc.addTrack(micTrack, localStream);
  }
  if (micTrack) micTrack.enabled = micOn;
  refreshSelf();
  broadcastState();
  renderMembers();
}

async function setCam(on) {
  if (myChannel === null) return;
  if (on && !camTrack) {
    try {
      camTrack = (await navigator.mediaDevices.getUserMedia({ video: VIDEO })).getVideoTracks()[0];
    } catch { toast('Não foi possível acessar a câmera'); return; }
    if (myChannel === null) { camTrack.stop(); camTrack = null; return; }
    localStream.addTrack(camTrack);
    for (const c of allConns()) {
      if (c.camSender) c.camSender.replaceTrack(camTrack);
      else c.camSender = c.pc.addTrack(camTrack, localStream);
    }
  } else if (!on && camTrack) {
    localStream.removeTrack(camTrack);
    camTrack.stop(); // desliga a luz da webcam
    camTrack = null;
    for (const c of allConns()) c.camSender?.replaceTrack(null);
  }
  refreshSelf();
  broadcastState();
  renderMembers();
}

async function toggleScreen() {
  if (screenStream) return stopScreen();
  if (myChannel === null) return;
  let s;
  try {
    s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30 } }, audio: true });
  } catch { return; }
  if (myChannel === null) { s.getTracks().forEach((t) => t.stop()); return; }
  screenStream = s;
  const vt = s.getVideoTracks()[0];
  if (vt) { vt.contentHint = 'detail'; vt.addEventListener('ended', () => stopScreen()); }
  for (const c of allConns()) addScreenTo(c);
  selfScreenTile = makeTile({ name: 'Sua tela', color: profile.color, self: true, screen: true, pid: myId + 's' });
  setTileStream(selfScreenTile, screenStream);
  refreshButtons();
  broadcastState();
  renderMembers();
}
function addScreenTo(c) {
  c.screenSenders = screenStream.getTracks().map((t) => c.pc.addTrack(t, screenStream));
}
function stopScreen(silent = false) {
  if (!screenStream) return;
  for (const c of allConns()) {
    for (const s of c.screenSenders || []) { try { c.pc.removeTrack(s); } catch {} }
    c.screenSenders = [];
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
  const micActive = micOn && (myChannel === null || !!micTrack);
  for (const b of [$('#micBtn'), $('#upMic')]) {
    b.innerHTML = svg(micActive ? 'mic' : 'micOff');
    b.classList.toggle('off', !micActive);
  }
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
function signal(to, data) {
  if (!cur) return;
  outbox.push({ room: cur.server.id, to, data });
  if (!sending) flush();
}
async function flush() {
  sending = true;
  while (outbox.length) {
    const { room, to } = outbox[0];
    const batch = [];
    while (outbox.length && outbox[0].to === to && outbox[0].room === room) batch.push(outbox.shift().data);
    try {
      await fetch(`/signal?room=${room}&from=${myId}${to ? '&to=' + to : ''}`, {
        method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(batch),
      });
    } catch (e) { console.warn('falha ao enviar sinal', e); }
  }
  sending = false;
}

function myState() {
  return {
    name: profile?.name || 'Convidado',
    color: profile?.color,
    channel: myChannel,
    mic: micOn && (myChannel === null || !!micTrack),
    cam: !!camTrack,
    camId: localStream.id,
    screenId: screenStream ? screenStream.id : null,
  };
}
function broadcastState() {
  if (cur?.online) signal(null, { state: myState() });
}

function connect() {
  const c = cur;
  const es = new EventSource(`/events?room=${c.server.id}&id=${myId}&name=${encodeURIComponent(profile.name)}`);
  c.es = es;
  es.onopen = () => { $('#connWarn').hidden = true; };
  es.onerror = () => { if (cur === c) { c.online = false; $('#connWarn').hidden = false; } };
  es.onmessage = (e) => {
    if (cur !== c) return;
    const m = JSON.parse(e.data);
    if (m.type === 'welcome') {
      c.online = true;
      $('#connWarn').hidden = true;
      const ids = new Set(m.peers.map((p) => p.id));
      for (const p of [...c.peers.values()]) if (!ids.has(p.id)) removePeer(p);
      for (const p of m.peers) getPeer(p.id, p.name);
      c.chat = m.history || [];
      renderChat();
      broadcastState();
      renderMembers();
    } else if (m.type === 'join') {
      getPeer(m.id, m.name);
      signal(m.id, { state: myState() });
      renderMembers();
    } else if (m.type === 'leave') {
      const p = c.peers.get(m.id);
      if (p) { removePeer(p); renderMembers(); }
    } else if (m.type === 'signal') {
      const p = getPeer(m.from, null);
      if (p) for (const d of [].concat(m.data)) onSignal(p, d);
    } else if (m.type === 'chat') {
      c.chat.push(m);
      if (c.chat.length > 200) c.chat.shift();
      const near = (() => { const l = $('#messages'); return l.scrollHeight - l.scrollTop - l.clientHeight < 120; })();
      appendChat(m);
      if (m.from === myId || near) scrollChat(true);
      if (m.from !== myId && (view !== 'chat' || document.hidden || (isMobile() && !document.body.classList.contains('show-main')))) {
        c.unread++;
        updateUnread();
        beep('msg');
      }
    }
  };
}

/* ================= Peers (WebRTC, "perfect negotiation") ================= */
function getPeer(id, name) {
  if (!cur || id === myId) return null;
  let p = cur.peers.get(id);
  if (!p) {
    p = { id, name: name || 'Convidado', state: { name: name || 'Convidado' }, conn: null };
    cur.peers.set(id, p);
  }
  return p;
}

function removePeer(p) {
  if (p.conn) { closeConn(p); beep('leave'); }
  cur.peers.delete(p.id);
  setViewTitle();
}

const shouldConnect = (p) => myChannel !== null && p.state.channel === myChannel;

function reconcile(p, quiet = false) {
  const want = shouldConnect(p);
  if (want && !p.conn) { createConn(p); if (!quiet) { beep('join'); toast(`${p.state.name || p.name} entrou na chamada`); } }
  else if (!want && p.conn) { closeConn(p); if (!quiet) beep('leave'); }
  setViewTitle();
}
function setViewTitle() {
  const small = $('#mainTitle small');
  if (view === 'voice' && small) small.textContent = `· ${countInChannel()} na chamada`;
}

function onSignal(p, d) {
  if (d.state) {
    p.state = d.state;
    if (d.state.name) p.name = String(d.state.name).slice(0, 40);
    reconcile(p);
    if (p.conn) renderConn(p);
    renderMembers();
    return;
  }
  if (!p.conn && shouldConnect(p)) createConn(p);
  const c = p.conn;
  if (!c) return;
  c.chain = c.chain.then(() => onRtc(p, c, d)).catch((e) => console.warn(e));
}

async function onRtc(p, c, d) {
  if (p.conn !== c) return;
  const pc = c.pc;
  if (d.description) {
    const desc = d.description;
    const collision = desc.type === 'offer' && (c.makingOffer || pc.signalingState !== 'stable');
    c.ignoreOffer = !c.polite && collision;
    if (c.ignoreOffer) return;
    await pc.setRemoteDescription(desc);
    if (desc.type === 'offer') {
      await pc.setLocalDescription();
      signal(p.id, { description: pc.localDescription });
    }
    // Após uma colisão, faixas locais podem ter ficado de fora da negociação: renegocia.
    if (pc.signalingState === 'stable' && pc.getTransceivers().some((t) => !t.mid && t.sender.track)) {
      setTimeout(() => { if (p.conn === c && pc.signalingState === 'stable' && !c.makingOffer) c.negotiate(); }, 0);
    }
  } else if (d.candidate) {
    try { await pc.addIceCandidate(d.candidate); } catch (e) { if (!c.ignoreOffer) console.warn(e); }
  }
}

function createConn(p) {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const c = {
    pc, polite: myId < p.id, makingOffer: false, ignoreOffer: false, chain: Promise.resolve(),
    streams: new Map(), screenSenders: [], screenTile: null,
    tile: makeTile({ name: p.state.name || p.name, color: p.state.color, pid: p.id }),
  };
  c.tile.classList.add('cam-off');
  p.conn = c;

  if (micTrack) c.micSender = pc.addTrack(micTrack, localStream);
  if (camTrack) c.camSender = pc.addTrack(camTrack, localStream);
  if (screenStream) addScreenTo(c);

  c.negotiate = async () => {
    if (p.conn !== c) return;
    try {
      c.makingOffer = true;
      await pc.setLocalDescription();
      signal(p.id, { description: pc.localDescription });
    } catch (e) { console.warn(e); } finally { c.makingOffer = false; }
  };
  pc.onnegotiationneeded = c.negotiate;
  pc.onicecandidate = ({ candidate }) => { if (candidate && p.conn === c) signal(p.id, { candidate }); };
  pc.ontrack = ({ track, streams }) => {
    const s = streams[0];
    if (!s) return;
    c.streams.set(s.id, s);
    s.onremovetrack = () => renderConn(p);
    track.onunmute = track.onmute = () => renderConn(p);
    renderConn(p);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed') pc.restartIce();
    renderConn(p);
  };
  renderConn(p);
}

function renderConn(p) {
  const c = p.conn;
  if (!c) return;
  const st = p.state;
  const name = st.name || p.name;
  setTileName(c.tile, name, st.color);
  const cam = (st.camId && c.streams.get(st.camId)) || [...c.streams.values()].find((s) => s.id !== st.screenId);
  setTileStream(c.tile, cam);
  const hasVideo = cam?.getVideoTracks().some((t) => t.readyState === 'live');
  c.tile.classList.toggle('cam-off', !(st.cam && hasVideo));
  c.tile.classList.toggle('mic-off', st.mic === false);
  const cs = c.pc.connectionState;
  $('.conn', c.tile).textContent = cs === 'connected' ? '' : cs === 'failed' ? '· falhou' : '· conectando…';

  const scr = st.screenId && c.streams.get(st.screenId);
  if (scr && scr.getVideoTracks().length) {
    if (!c.screenTile) c.screenTile = makeTile({ name: `Tela de ${name}`, color: st.color, screen: true, pid: p.id + 's' });
    setTileStream(c.screenTile, scr);
  } else if (c.screenTile) {
    removeTile(c.screenTile);
    c.screenTile = null;
  }
}

function closeConn(p) {
  const c = p.conn;
  if (!c) return;
  p.conn = null;
  c.pc.close();
  removeTile(c.tile);
  removeTile(c.screenTile);
  layout();
}

/* ================= Entrar / sair da voz ================= */
async function joinVoice(ch) {
  if (!cur) return;
  if (myChannel === ch) { setView('voice'); return; }
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    setInterval(speakingTick, 120);
  }
  audioCtx.resume?.();
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('Abra o site por https:// para usar microfone e câmera');
  }
  if (myChannel !== null) leaveVoice(true);
  const srv = cur;
  if (!micTrack && micOn && navigator.mediaDevices?.getUserMedia) {
    try {
      const t = (await navigator.mediaDevices.getUserMedia({ audio: AUDIO })).getAudioTracks()[0];
      if (cur !== srv || myChannel !== null) { t.stop(); return; }
      micTrack = t;
      localStream.addTrack(micTrack);
    } catch {
      toast('Sem acesso ao microfone — você entrou só para ouvir');
      micOn = false;
    }
  }
  if (cur !== srv) return;
  myChannel = ch;
  selfTile = makeTile({ name: `${profile.name} (você)`, color: profile.color, self: true, pid: myId });
  refreshSelf();
  broadcastState();
  for (const p of cur.peers.values()) reconcile(p, true);
  renderMembers();
  renderVoicePanel();
  setView('voice');
  beep('join');
}

function leaveVoice(silent = false) {
  if (myChannel === null) return;
  myChannel = null;
  if (cur) for (const p of cur.peers.values()) closeConn(p);
  stopScreen(true);
  for (const t of localStream.getTracks()) { t.stop(); localStream.removeTrack(t); }
  micTrack = null;
  camTrack = null;
  removeTile(selfTile);
  selfTile = null;
  refreshButtons();
  if (cur) {
    if (!silent) { broadcastState(); beep('leave'); }
    renderMembers();
    renderVoicePanel();
    if (view === 'voice') setView('chat', !isMobile() || document.body.classList.contains('show-main'));
  }
}

/* ================= Eventos da interface ================= */
$('#homeBtn').onclick = showHome;
$('#addServerBtn').onclick = createServerModal;
$('#srvHead').onclick = (e) => { e.stopPropagation(); $('#srvMenu').hidden = !$('#srvMenu').hidden; };
document.addEventListener('click', (e) => { if (!e.target.closest('.srv-head-wrap')) $('#srvMenu').hidden = true; });
$('#srvMenu').onclick = (e) => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  $('#srvMenu').hidden = true;
  if (act === 'invite') inviteModal();
  if (act === 'leave') leaveServer();
};
$('#sideInvite').onclick = () => inviteModal();
$('#headInvite').onclick = () => inviteModal();
$('#chatChan').onclick = () => setView('chat');
$('#vpInfo').onclick = () => setView('voice');
$('#vpLeave').onclick = () => leaveVoice();
$('#vpScreen').onclick = toggleScreen;
$('#upMic').onclick = () => setMic(!(micOn && (myChannel === null || micTrack)));
$('#upSettings').onclick = () => profileModal();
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

window.addEventListener('pagehide', () => { if (cur) navigator.sendBeacon(`/leave?room=${cur.server.id}&id=${myId}`); });
document.addEventListener('keydown', (e) => {
  if (myChannel === null || e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey || !$('#modal').hidden) return;
  if (e.key === 'm' || e.key === 'M') setMic(!(micOn && micTrack));
  if (e.key === 'v' || e.key === 'V') setCam(!camTrack);
});

/* ================= Início ================= */
(function init() {
  refreshButtons();
  const params = new URLSearchParams(location.search);
  const code = params.get('convite');
  if (code) history.replaceState(null, '', location.pathname);
  const invited = code ? parseInvite(code) : null;
  const last = servers.find((s) => s.id === localStorage.getItem('ch:last'));
  if (last && profile && !isMobile()) openServer(last); else showHome();
  if (invited) acceptInviteModal(invited);
  else if (code) toast('Esse link de convite não é válido');
  else if (!profile) profileModal(true);
})();
