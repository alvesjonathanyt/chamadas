// Servidor de sinalização + arquivos estáticos (Node.js, sem dependências)
// Uso:  node server.js   (porta: variável PORT, padrão 3000)
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const rooms = new Map(); // sala -> Map(id -> { res, name })

const send = (res, obj) => res.write(`data: ${typeof obj === 'string' ? obj : JSON.stringify(obj)}\n\n`);

function broadcast(room, obj, except) {
  const r = rooms.get(room);
  if (!r) return;
  for (const [id, p] of r) if (id !== except) send(p.res, obj);
}

function removePeer(room, id, res) {
  const r = rooms.get(room);
  if (!r || !r.has(id) || (res && r.get(id).res !== res)) return;
  r.delete(id);
  if (!r.size) rooms.delete(room);
  else broadcast(room, { type: 'leave', id });
}

const validRoom = (s) => /^[\w-]{1,64}$/.test(s || '');
const validId = (s) => /^[A-Za-z0-9]{1,32}$/.test(s || '');

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const q = Object.fromEntries(url.searchParams);

  if (url.pathname === '/events') {
    if (!validRoom(q.room) || !validId(q.id)) return res.writeHead(400).end();
    const name = (q.name || '').trim().slice(0, 40) || 'Convidado';
    if (!rooms.has(q.room)) rooms.set(q.room, new Map());
    const r = rooms.get(q.room);
    if (r.has(q.id)) { r.get(q.id).res.end(); r.delete(q.id); } // reconexão
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    send(res, { type: 'welcome', peers: [...r].map(([id, p]) => ({ id, name: p.name })) });
    broadcast(q.room, { type: 'join', id: q.id, name });
    r.set(q.id, { res, name });
    req.on('close', () => removePeer(q.room, q.id, res));
    return;
  }

  if (url.pathname === '/signal' && req.method === 'POST') {
    const r = rooms.get(q.room);
    if (!r || !r.has(q.from)) return res.writeHead(403).end();
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 200000) req.destroy(); });
    req.on('end', () => {
      let data;
      try { data = JSON.parse(body); } catch { return res.writeHead(400).end(); }
      res.writeHead(204).end();
      const msg = JSON.stringify({ type: 'signal', from: q.from, data });
      if (q.to) { const t = r.get(q.to); if (t) send(t.res, msg); }
      else broadcast(q.room, msg, q.from);
    });
    return;
  }

  if (url.pathname === '/leave' && req.method === 'POST') {
    removePeer(q.room, q.id);
    return res.writeHead(204).end();
  }

  const rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) return res.writeHead(404).end();
  fs.readFile(file, (err, buf) => {
    if (err) return res.writeHead(404).end('not found');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`Chamadas rodando em http://localhost:${PORT}`));

setInterval(() => { for (const r of rooms.values()) for (const p of r.values()) p.res.write(': ping\n\n'); }, 15000);
