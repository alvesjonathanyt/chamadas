// Persistência simples: todo o estado do app fica num único documento JSON.
// - Com DATABASE_URL (ex.: Neon Postgres): guardado numa tabela app_state.
// - Sem DATABASE_URL (desenvolvimento local): guardado no arquivo data.json.
// Pensado para uma única instância do servidor (como no plano grátis do Render).
const fs = require('fs');
const path = require('path');

const FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
let pool = null;
let getData = null;
let timer = null;
let saving = null;
let dirty = false;

async function load() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
    await pool.query('CREATE TABLE IF NOT EXISTS app_state (id int PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
    await pool.query('CREATE TABLE IF NOT EXISTS app_files (id text PRIMARY KEY, mime text NOT NULL, data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now())');
    const r = await pool.query('SELECT data FROM app_state WHERE id = 1');
    console.log('Banco: Postgres');
    return r.rows[0]?.data || null;
  }
  if (process.env.RENDER) {
    // No Render o disco é apagado a cada reinício: sem banco, as contas seriam perdidas.
    throw new Error('Defina a variável DATABASE_URL (Neon/Postgres) nas configurações do serviço.');
  }
  console.log(`Banco: arquivo ${FILE}`);
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return null; }
}

async function write() {
  const json = JSON.stringify(getData());
  if (pool) {
    await pool.query(
      'INSERT INTO app_state (id, data, updated_at) VALUES (1, $1, now()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()',
      [json],
    );
  } else {
    fs.writeFileSync(FILE + '.tmp', json);
    fs.renameSync(FILE + '.tmp', FILE);
  }
}

async function flush() {
  clearTimeout(timer);
  timer = null;
  if (saving) { dirty = true; return saving; }
  saving = (async () => {
    do {
      dirty = false;
      try { await write(); } catch (e) { console.error('Falha ao salvar:', e.message); }
    } while (dirty);
    saving = null;
  })();
  return saving;
}

function save() {
  if (!timer) timer = setTimeout(flush, 300);
}

/* ---- Arquivos (fotos de perfil e banners) ---- */
const DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
const cache = new Map(); // id -> { mime, data }  (cache em memória, limitado)
let cacheBytes = 0;
const CACHE_MAX = 40 * 1024 * 1024;
function remember(id, f) {
  if (f.data.length > 8 * 1024 * 1024) return;
  cache.set(id, f);
  cacheBytes += f.data.length;
  for (const [k, v] of cache) { if (cacheBytes <= CACHE_MAX) break; cache.delete(k); cacheBytes -= v.data.length; }
}

async function putFile(id, mime, data) {
  if (pool) await pool.query('INSERT INTO app_files (id, mime, data) VALUES ($1, $2, $3)', [id, mime, data]);
  else {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(path.join(DIR, id), data);
    fs.writeFileSync(path.join(DIR, id + '.mime'), mime);
  }
  remember(id, { mime, data });
}

async function getFile(id) {
  if (cache.has(id)) return cache.get(id);
  let f = null;
  if (pool) {
    const r = await pool.query('SELECT mime, data FROM app_files WHERE id = $1', [id]);
    if (r.rows[0]) f = { mime: r.rows[0].mime, data: r.rows[0].data };
  } else {
    try { f = { mime: fs.readFileSync(path.join(DIR, id + '.mime'), 'utf8'), data: fs.readFileSync(path.join(DIR, id)) }; } catch {}
  }
  if (f) remember(id, f);
  return f;
}

async function deleteFile(id) {
  const f = cache.get(id);
  if (f) { cache.delete(id); cacheBytes -= f.data.length; }
  try {
    if (pool) await pool.query('DELETE FROM app_files WHERE id = $1', [id]);
    else { fs.rmSync(path.join(DIR, id), { force: true }); fs.rmSync(path.join(DIR, id + '.mime'), { force: true }); }
  } catch (e) { console.error('Falha ao apagar arquivo:', e.message); }
}

module.exports = { load, save, flush, putFile, getFile, deleteFile, attach: (fn) => { getData = fn; } };
