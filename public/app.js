'use strict';

/* ================= Config ================= */
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  // Para redes restritivas, adicione um servidor TURN aqui:
  // { urls: 'turn:seu-servidor:3478', username: 'user', credential: 'senha' },
];
const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
const VIDEO = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };

const ICONS = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  micOff: '<path d="M2 2l20 20"/><path d="M18.9 13.5A7 7 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.3V5a3 3 0 0 0-5.7-1.3"/><path d="M9 9v3a3 3 0 0 0 5.1 2.1"/><path d="M12 19v3"/>',
  cam: '<path d="m16 13 5.2 3.5a.5.5 0 0 0 .8-.4V7.9a.5.5 0 0 0-.8-.4L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  camOff: '<path d="M2 2l20 20"/><path d="M16 16v1a1 1 0 0 1-1 1H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="M10 6h4a2 2 0 0 1 2 2v3.3l1 1 5-3.4v7.2"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m9 10 3-3 3 3M12 7v6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
};
const svg = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${ICONS[name]}</svg>`;

/* ================= Estado ================= */
const $ = (s) => document.querySelector(s);
const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
const myId = rand(16);
const params = new URLSearchParams(location.search);

let myName = '';
let room = '';
const localStream = new MediaStream();
let micTrack = null, camTrack = null, screenStream = null;
let micOn = true;
const peers = new Map(); // id -> peer
let es = null, audioCtx = null, inCall = false;
let selfTile = null, selfScreenTile = null;

/* ================= Utilidades ================= */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toasts').append(el);
  setTimeout(() => el.remove(), 3200);
}
function initials(name) {
  const p = (name || '?').trim().split(/\s+/);
  return ((p[0]?.[0] || '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
function colorFor(str) {
  let h = 0;
  for (const c of str || '') h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 45% 42%)`;
}

/* ================= Tiles ================= */
function makeTile({ name, self = false, screen = false }) {
  const el = document.createElement('div');
  el.className = 'tile' + (self ? ' self' : '') + (screen ? ' screen' : ' cam');
  el.innerHTML = `<video autoplay playsinline></video>
    <div class="avatar"><span></span></div>
    <div class="label">${svg('micOff', 'mic-off')}<span class="name"></span><span class="conn"></span></div>`;
  el.video = el.querySelector('video');
  el.video.muted = self;
  el.ondblclick = () => (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.());
  setTileName(el, name);
  (screen ? $('#spotlight') : $('#grid')).append(el);
  layout();
  return el;
}
function setTileName(tile, name) {
  tile.querySelector('.name').textContent = name;
  tile.querySelector('.avatar span').textContent = initials(name);
  tile.querySelector('.avatar span').style.setProperty('--avatar', colorFor(name));
}
function setTileStream(tile, stream, force = false) {
  tile._stream = stream || null;
  if (force || tile.video.srcObject !== (stream || null)) {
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
  document.body.classList.toggle('sharing', sharing);
  const grid = $('#grid');
  const n = grid.children.length || 1;
  const wide = grid.clientWidth / Math.max(grid.clientHeight, 1) > 1.2;
  const cols = sharing ? 1 : Math.ceil(Math.sqrt(n * (wide ? 1.4 : 0.7)));
  grid.style.setProperty('--cols', Math.min(cols, n));
  if (inCall) $('#countLabel').textContent = `· ${peers.size + 1} ${peers.size ? 'pessoas' : 'pessoa'}`;
}
window.addEventListener('resize', layout);

/* ================= Indicador de fala ================= */
function speakingTick() {
  if (!audioCtx) return;
  for (const tile of document.querySelectorAll('.tile.cam')) {
    const t = tile._stream?.getAudioTracks()[0];
    if (!t || t.readyState === 'ended') { tile.classList.remove('speaking'); continue; }
    if (tile._mon?.trackId !== t.id) {
      tile._mon?.src.disconnect();
      try {
        const src = audioCtx.createMediaStreamSource(new MediaStream([t]));
        const an = audioCtx.createAnalyser();
        an.fftSize = 512;
        src.connect(an);
        tile._mon = { trackId: t.id, src, an, buf: new Uint8Array(an.frequencyBinCount) };
      } catch { continue; }
    }
    const m = tile._mon;
    m.an.getByteFrequencyData(m.buf);
    let sum = 0;
    for (const v of m.buf) sum += v;
    tile.classList.toggle('speaking', t.enabled && sum / m.buf.length > 16);
  }
}

/* ================= Mídia local ================= */
async function initMedia() {
  const note = $('#mediaNote');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: AUDIO, video: VIDEO });
    micTrack = s.getAudioTracks()[0] || null;
    camTrack = s.getVideoTracks()[0] || null;
  } catch {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: AUDIO });
      micTrack = s.getAudioTracks()[0];
      note.textContent = 'Câmera indisponível — entrando só com áudio.';
    } catch {
      note.textContent = 'Sem acesso ao microfone e à câmera. Você ainda pode entrar para ouvir e ver os outros.';
      micOn = false;
    }
  }
  if (micTrack) localStream.addTrack(micTrack);
  if (camTrack) localStream.addTrack(camTrack);
  refreshSelf();
}

async function setMic(on) {
  if (on && !micTrack) {
    try {
      micTrack = (await navigator.mediaDevices.getUserMedia({ audio: AUDIO })).getAudioTracks()[0];
    } catch { toast('Não foi possível acessar o microfone'); return; }
    localStream.addTrack(micTrack);
    for (const p of peers.values()) p.micSender = p.pc.addTrack(micTrack, localStream);
  }
  micOn = on;
  if (micTrack) micTrack.enabled = on;
  refreshSelf();
  broadcastState();
}

async function setCam(on) {
  if (on && !camTrack) {
    try {
      camTrack = (await navigator.mediaDevices.getUserMedia({ video: VIDEO })).getVideoTracks()[0];
    } catch { toast('Não foi possível acessar a câmera'); return; }
    localStream.addTrack(camTrack);
    for (const p of peers.values()) {
      if (p.camSender) p.camSender.replaceTrack(camTrack);
      else p.camSender = p.pc.addTrack(camTrack, localStream);
    }
  } else if (!on && camTrack) {
    localStream.removeTrack(camTrack);
    camTrack.stop(); // desliga a luz da webcam
    camTrack = null;
    for (const p of peers.values()) p.camSender?.replaceTrack(null);
  }
  refreshSelf();
  broadcastState();
}

async function toggleScreen() {
  if (screenStream) return stopScreen();
  try {
    screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 30 } }, audio: true });
  } catch { return; }
  const vt = screenStream.getVideoTracks()[0];
  if (vt) vt.contentHint = 'detail';
  vt?.addEventListener('ended', stopScreen);
  for (const p of peers.values()) addScreenTo(p);
  selfScreenTile = makeTile({ name: 'Sua tela', self: true, screen: true });
  setTileStream(selfScreenTile, screenStream);
  selfScreenTile.video.muted = true;
  refreshButtons();
  broadcastState();
}
function addScreenTo(p) {
  p.screenSenders = screenStream.getTracks().map((t) => p.pc.addTrack(t, screenStream));
}
function stopScreen() {
  if (!screenStream) return;
  for (const p of peers.values()) {
    for (const s of p.screenSenders || []) { try { p.pc.removeTrack(s); } catch {} }
    p.screenSenders = [];
  }
  screenStream.getTracks().forEach((t) => t.stop());
  screenStream = null;
  removeTile(selfScreenTile);
  selfScreenTile = null;
  refreshButtons();
  broadcastState();
}

function refreshSelf() {
  const tiles = [$('#previewTile'), selfTile].filter(Boolean);
  for (const t of tiles) {
    t.classList.toggle('cam-off', !camTrack);
    t.classList.toggle('mic-off', !micOn || !micTrack);
    const v = t.querySelector('video');
    v.srcObject = null;
    v.srcObject = camTrack ? new MediaStream([camTrack]) : null;
    v.play?.().catch(() => {});
    t._stream = localStream;
  }
  refreshButtons();
}

function refreshButtons() {
  const micActive = micOn && !!micTrack;
  for (const b of [$('#lobbyMic'), $('#micBtn')]) {
    b.innerHTML = svg(micActive ? 'mic' : 'micOff');
    b.classList.toggle('off', !micActive);
  }
  for (const b of [$('#lobbyCam'), $('#camBtn')]) {
    b.innerHTML = svg(camTrack ? 'cam' : 'camOff');
    b.classList.toggle('off', !camTrack);
  }
  $('#screenBtn').innerHTML = svg('screen');
  $('#screenBtn').classList.toggle('on', !!screenStream);
  $('#screenBtn').title = screenStream ? 'Parar de compartilhar' : 'Compartilhar tela';
}

/* ================= Sinalização ================= */
const outbox = [];
let sending = false;
function signal(to, data) {
  outbox.push({ to, data });
  if (!sending) flush();
}
async function flush() {
  sending = true;
  while (outbox.length) {
    const to = outbox[0].to;
    const batch = [];
    while (outbox.length && outbox[0].to === to) batch.push(outbox.shift().data);
    const url = `/signal?room=${encodeURIComponent(room)}&from=${myId}${to ? '&to=' + to : ''}`;
    try {
      await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(batch) });
    } catch (e) { console.warn('falha ao enviar sinal', e); }
  }
  sending = false;
}

function myState() {
  return {
    name: myName,
    mic: micOn && !!micTrack,
    cam: !!camTrack,
    camId: localStream.id,
    screenId: screenStream ? screenStream.id : null,
  };
}
function broadcastState() {
  if (inCall) signal(null, { state: myState() });
}

function connect() {
  es = new EventSource(`/events?room=${encodeURIComponent(room)}&id=${myId}&name=${encodeURIComponent(myName)}`);
  es.onopen = () => { $('#statusLabel').textContent = ''; };
  es.onerror = () => { $('#statusLabel').textContent = 'Reconectando ao servidor…'; };
  es.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.type === 'welcome') {
      for (const p of m.peers) getPeer(p.id, p.name);
    } else if (m.type === 'join') {
      getPeer(m.id, m.name);
      toast(`${m.name} entrou`);
    } else if (m.type === 'leave') {
      const p = peers.get(m.id);
      if (p) { toast(`${p.name} saiu`); removePeer(p); }
    } else if (m.type === 'signal') {
      const p = getPeer(m.from, null);
      for (const d of [].concat(m.data)) p.chain = p.chain.then(() => onSignal(p, d)).catch((err) => console.warn(err));
    }
  };
}

/* ================= Peers (WebRTC, "perfect negotiation") ================= */
function getPeer(id, name) {
  if (id === myId) return null;
  let p = peers.get(id);
  if (p) return p;

  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  p = {
    id, name: name || 'Convidado', pc, polite: myId < id,
    makingOffer: false, ignoreOffer: false, chain: Promise.resolve(),
    state: {}, streams: new Map(), screenSenders: [],
    tile: makeTile({ name: name || 'Convidado' }), screenTile: null,
  };
  p.tile.classList.add('cam-off');
  peers.set(id, p);

  if (micTrack) p.micSender = pc.addTrack(micTrack, localStream);
  if (camTrack) p.camSender = pc.addTrack(camTrack, localStream);
  if (screenStream) addScreenTo(p);

  p.negotiate = async () => {
    try {
      p.makingOffer = true;
      await pc.setLocalDescription();
      signal(id, { description: pc.localDescription });
    } catch (e) { console.warn(e); } finally { p.makingOffer = false; }
  };
  pc.onnegotiationneeded = p.negotiate;
  pc.onicecandidate = ({ candidate }) => { if (candidate) signal(id, { candidate }); };
  pc.ontrack = ({ track, streams }) => {
    const s = streams[0];
    if (!s) return;
    p.streams.set(s.id, s);
    s.onremovetrack = () => renderPeer(p);
    track.onunmute = track.onmute = () => renderPeer(p);
    renderPeer(p);
  };
  pc.onconnectionstatechange = () => {
    const st = pc.connectionState;
    if (st === 'failed') pc.restartIce();
    renderPeer(p);
  };

  signal(id, { state: myState() });
  layout();
  return p;
}

async function onSignal(p, d) {
  const pc = p.pc;
  if (d.description) {
    const desc = d.description;
    const collision = desc.type === 'offer' && (p.makingOffer || pc.signalingState !== 'stable');
    p.ignoreOffer = !p.polite && collision;
    if (p.ignoreOffer) return;
    await pc.setRemoteDescription(desc);
    if (desc.type === 'offer') {
      await pc.setLocalDescription();
      signal(p.id, { description: pc.localDescription });
    }
    // Após uma colisão, faixas locais podem ter ficado de fora da negociação: renegocia.
    if (pc.signalingState === 'stable' && pc.getTransceivers().some((t) => !t.mid && t.sender.track)) {
      setTimeout(() => { if (pc.signalingState === 'stable' && !p.makingOffer) p.negotiate(); }, 0);
    }
  } else if (d.candidate) {
    try { await pc.addIceCandidate(d.candidate); } catch (e) { if (!p.ignoreOffer) console.warn(e); }
  } else if (d.state) {
    p.state = d.state;
    if (d.state.name && d.state.name !== p.name) { p.name = String(d.state.name).slice(0, 40); setTileName(p.tile, p.name); }
    renderPeer(p);
  }
}

function renderPeer(p) {
  if (!peers.has(p.id)) return;
  const st = p.state;
  const cam = (st.camId && p.streams.get(st.camId)) || [...p.streams.values()].find((s) => s.id !== st.screenId);
  setTileStream(p.tile, cam);
  const hasVideo = cam?.getVideoTracks().some((t) => t.readyState === 'live');
  p.tile.classList.toggle('cam-off', !(st.cam && hasVideo));
  p.tile.classList.toggle('mic-off', st.mic === false);
  const cs = p.pc.connectionState;
  p.tile.querySelector('.conn').textContent = cs === 'connected' ? '' : cs === 'failed' ? '· falhou' : '· conectando…';

  const scr = st.screenId && p.streams.get(st.screenId);
  if (scr && scr.getVideoTracks().length) {
    if (!p.screenTile) p.screenTile = makeTile({ name: `Tela de ${p.name}`, screen: true });
    setTileStream(p.screenTile, scr);
  } else if (p.screenTile) {
    removeTile(p.screenTile);
    p.screenTile = null;
  }
}

function removePeer(p) {
  p.pc.close();
  removeTile(p.tile);
  removeTile(p.screenTile);
  peers.delete(p.id);
  layout();
}

/* ================= Entrar / sair ================= */
function join(e) {
  e.preventDefault();
  if (inCall) return;
  myName = $('#nameInput').value.trim().slice(0, 40) || 'Convidado';
  room = $('#roomInput').value.trim().replace(/[^\w-]/g, '').slice(0, 64) || rand(8);
  localStorage.setItem('chamadas:name', myName);
  history.replaceState(null, '', `?sala=${encodeURIComponent(room)}`);

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  setInterval(speakingTick, 120);

  $('#previewVideo').srcObject = null;
  $('#lobby').hidden = true;
  $('#call').hidden = false;
  $('#roomLabel').textContent = room;
  inCall = true;

  selfTile = makeTile({ name: `${myName} (você)`, self: true });
  refreshSelf();
  connect();
  layout();
}

function leave() {
  if (!inCall) return;
  inCall = false;
  navigator.sendBeacon(`/leave?room=${encodeURIComponent(room)}&id=${myId}`);
  es?.close();
  for (const p of [...peers.values()]) removePeer(p);
  stopScreen();
  for (const t of localStream.getTracks()) t.stop();
  audioCtx?.close();
  $('#call').hidden = true;
  $('#left').hidden = false;
}

async function copyLink() {
  const url = `${location.origin}${location.pathname}?sala=${encodeURIComponent(room)}`;
  try { await navigator.clipboard.writeText(url); toast('Link copiado!'); }
  catch { prompt('Copie o link da sala:', url); }
}

/* ================= Início ================= */
$('#nameInput').value = localStorage.getItem('chamadas:name') || '';
$('#roomInput').value = (params.get('sala') || '').replace(/[^\w-]/g, '').slice(0, 64) || rand(8);
$('#nameInput').addEventListener('input', () => {
  const n = $('#nameInput').value;
  $('#previewInitials').textContent = initials(n);
  $('#previewInitials').style.setProperty('--avatar', colorFor(n));
});
$('#nameInput').dispatchEvent(new Event('input'));
$('#joinForm').addEventListener('submit', join);
$('#lobbyMic').onclick = $('#micBtn').onclick = () => setMic(!(micOn && micTrack));
$('#lobbyCam').onclick = $('#camBtn').onclick = () => setCam(!camTrack);
$('#screenBtn').onclick = toggleScreen;
$('#linkBtn').onclick = copyLink;
$('#leaveBtn').onclick = leave;
$('#linkBtn').innerHTML = svg('link');
$('#leaveBtn').innerHTML = svg('phone');
if (!navigator.mediaDevices?.getDisplayMedia) $('#screenBtn').hidden = true;
window.addEventListener('pagehide', leave);
document.addEventListener('keydown', (e) => {
  if (!inCall || e.target.closest('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'm' || e.key === 'M') setMic(!(micOn && micTrack));
  if (e.key === 'v' || e.key === 'V') setCam(!camTrack);
});

refreshButtons();
if (!window.isSecureContext || !navigator.mediaDevices) {
  $('#mediaNote').textContent = 'Abra por https:// ou http://localhost para usar microfone e câmera.';
} else {
  initMedia();
}
