const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');

const STUDIO_ROOT = __dirname;
const PUBLIC_DIR = path.join(STUDIO_ROOT, 'public');
const SPECS_DIR = path.join(STUDIO_ROOT, 'specs');
const GENERATED_DIR = path.join(STUDIO_ROOT, 'generated');

const PORT = Number(process.env.WEAPON_STUDIO_PORT || 4180);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

function parsePositiveIntId(raw) {
  const s = String(raw ?? '').trim();
  if (!/^[1-9]\d*$/.test(s)) return null;
  return Number(s);
}

function decodeDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const m = dataUrl.match(/^data:image\/(png|webp|jpeg);base64,(.+)$/i);
  return m ? Buffer.from(m[2], 'base64') : null;
}

async function ensureDirs() {
  await fsp.mkdir(SPECS_DIR, { recursive: true });
  await fsp.mkdir(GENERATED_DIR, { recursive: true });
}

async function readJsonSafe(p) {
  try { return JSON.parse(await fsp.readFile(p, 'utf8')); } catch { return null; }
}

async function fileExists(p) {
  try { return (await fsp.stat(p)).isFile(); } catch { return false; }
}

async function listNumericSubdirs(baseDir) {
  await ensureDirs();
  const entries = await fsp.readdir(baseDir, { withFileTypes: true });
  const nums = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const n = parsePositiveIntId(entry.name);
    if (n !== null) nums.push(n);
  }
  nums.sort((a, b) => a - b);
  return nums;
}

async function getNextNumericId() {
  const [specNums, genNums] = await Promise.all([
    listNumericSubdirs(SPECS_DIR),
    listNumericSubdirs(GENERATED_DIR)
  ]);
  const maxSpec = specNums.length ? specNums[specNums.length - 1] : 0;
  const maxGen = genNums.length ? genNums[genNums.length - 1] : 0;
  return Math.max(maxSpec, maxGen) + 1;
}

async function inspectGeneratedFolder(id) {
  const dir = path.join(GENERATED_DIR, id);
  const full4x4 = path.join(dir, '4x4.png');
  const has4x4 = await fileExists(full4x4);
  if (!has4x4) {
    return { hasGenerated: false, generatedDir: dir, generated4x4Path: null, generatedUrl: null, trimmedFile: null, trimmedUrl: null };
  }
  let trimmedFile = null;
  try {
    const files = await fsp.readdir(dir);
    trimmedFile = files.find(f => /^[1-4]x[1-4]\.png$/i.test(f) && f.toLowerCase() !== '4x4.png') || null;
  } catch {}
  return {
    hasGenerated: true,
    generatedDir: dir,
    generated4x4Path: full4x4,
    generatedUrl: `/generated/${id}/4x4.png`,
    trimmedFile,
    trimmedUrl: trimmedFile ? `/generated/${id}/${encodeURIComponent(trimmedFile)}` : null
  };
}

async function loadAllWeaponItems() {
  const [specNums, genNums] = await Promise.all([
    listNumericSubdirs(SPECS_DIR),
    listNumericSubdirs(GENERATED_DIR)
  ]);
  const allNums = Array.from(new Set([...specNums, ...genNums])).sort((a, b) => a - b);
  const items = [];

  for (const n of allNums) {
    const id = String(n);
    const specDir = path.join(SPECS_DIR, id);
    const shape = await readJsonSafe(path.join(specDir, 'shape.json'));
    const hasRef = await fileExists(path.join(specDir, 'ref.png'));
    const hasGrid = await fileExists(path.join(specDir, 'grid_4x4.png'));
    const gen = await inspectGeneratedFolder(id);

    if (!shape && !gen.hasGenerated) continue;

    items.push({
      id,
      index: n,
      name: `#${n}`,
      hasSpec: Boolean(shape),
      spec: shape ? { ...shape, id, index: n, name: `#${n}` } : null,
      refUrl: hasRef ? `/specs/${id}/ref.png` : null,
      gridUrl: hasGrid ? `/specs/${id}/grid_4x4.png` : null,
      hasGenerated: gen.hasGenerated,
      generatedUrl: gen.generatedUrl,
      trimmedUrl: gen.trimmedUrl,
      trimmedFile: gen.trimmedFile,
      specDir,
      generatedDir: gen.generatedDir,
      generated4x4Path: gen.generated4x4Path
    });
  }
  return items;
}

async function rebuildIndex() {
  const items = await loadAllWeaponItems();
  const indexItems = items.filter(it => it.hasSpec).map(it => ({
    id: it.id,
    index: it.index,
    cellCount: it.spec.cellCount,
    matrix4x4: it.spec.matrix4x4 || it.spec.rawMatrix,
    trimmedMatrix: it.spec.trimmedMatrix,
    bounds: it.spec.bounds,
    specDir: it.specDir,
    refPath: path.join(it.specDir, 'ref.png'),
    gridPath: path.join(it.specDir, 'grid_4x4.png'),
    generatedDir: it.hasGenerated ? it.generatedDir : null,
    generatedPath: it.generated4x4Path,
    trimmedPath: it.trimmedFile ? path.join(it.generatedDir, it.trimmedFile) : null,
    updatedAt: it.spec.updatedAt
  }));

  await fsp.writeFile(
    path.join(SPECS_DIR, 'specs_index.json'),
    JSON.stringify({ updatedAt: new Date().toISOString(), count: indexItems.length, items: indexItems }, null, 2),
    'utf8'
  );
  return indexItems.length;
}

function sendJson(res, status, data) {
  const buf = Buffer.from(JSON.stringify(data), 'utf8');
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': buf.length,
    'Cache-Control': 'no-store'
  });
  res.end(buf);
}

function readBodyJson(req, maxBytes = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > maxBytes) { req.destroy(); reject(new Error('Body too large')); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

async function serveSafe(req, res, baseDir, relPath) {
  const full = path.resolve(baseDir, relPath);
  const rel = path.relative(baseDir, full);
  if (rel.startsWith('..') || path.isAbsolute(rel)) { res.writeHead(403).end('Forbidden'); return; }
  try {
    const st = await fsp.stat(full);
    if (!st.isFile()) { res.writeHead(404).end('Not Found'); return; }
    const ct = MIME_TYPES[path.extname(full).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': ct, 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(full).pipe(res);
  } catch {
    res.writeHead(404).end('Not Found');
  }
}

async function handleSaveSpec(req, res, explicitId) {
  const body = await readBodyJson(req);
  await ensureDirs();

  let numId = explicitId !== null ? parsePositiveIntId(explicitId) : null;
  if (explicitId !== null && numId === null) {
    sendJson(res, 400, { ok: false, error: '编号必须为从 1 开始的正整数' });
    return;
  }
  if (numId === null) {
    numId = await getNextNumericId();
  }

  const id = String(numId);
  const dir = path.join(SPECS_DIR, id);
  await fsp.mkdir(dir, { recursive: true });

  const shape = {
    ...(body.shape || {}),
    id,
    index: numId,
    name: `#${numId}`,
    updatedAt: new Date().toISOString()
  };

  await fsp.writeFile(path.join(dir, 'shape.json'), JSON.stringify(shape, null, 2), 'utf8');
  const refBuf = decodeDataUrl(body.refDataUrl);
  if (refBuf) await fsp.writeFile(path.join(dir, 'ref.png'), refBuf);

  const gridBuf = decodeDataUrl(body.gridDataUrl);
  if (gridBuf) await fsp.writeFile(path.join(dir, 'grid_4x4.png'), gridBuf);

  const totalSaved = await rebuildIndex();
  const nextId = await getNextNumericId();
  sendJson(res, 200, { ok: true, id, index: numId, diskDir: dir, totalSaved, nextId });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const pathname = decodeURIComponent(urlObj.pathname);

    if (pathname === '/api/weapons' && req.method === 'GET') {
      const [items, nextId] = await Promise.all([
        loadAllWeaponItems(),
        getNextNumericId()
      ]);
      sendJson(res, 200, {
        items,
        nextId,
        specsDir: SPECS_DIR,
        generatedDir: GENERATED_DIR
      });
      return;
    }

    if (pathname === '/api/specs' && req.method === 'POST') {
      await handleSaveSpec(req, res, null);
      return;
    }

    const specMatch = pathname.match(/^\/api\/specs\/([^/]+)$/);
    if (specMatch && req.method === 'POST') {
      await handleSaveSpec(req, res, specMatch[1]);
      return;
    }

    if (pathname === '/api/export-all-shapes' && req.method === 'GET') {
      const items = await loadAllWeaponItems();
      const weapons = {};
      for (const it of items) {
        if (!it.hasSpec) continue;
        weapons[it.id] = {
          id: it.id,
          index: it.index,
          matrix4x4: it.spec.matrix4x4 || it.spec.rawMatrix,
          trimmedMatrix: it.spec.trimmedMatrix,
          bounds: it.spec.bounds,
          cells: it.spec.cells,
          generatedAsset: it.hasGenerated ? `generated/${it.id}/4x4.png` : null,
          trimmedAsset: it.trimmedFile ? `generated/${it.id}/${it.trimmedFile}` : null
        };
      }
      sendJson(res, 200, { exportedAt: new Date().toISOString(), count: Object.keys(weapons).length, weapons });
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405).end('Method Not Allowed');
      return;
    }
    if (pathname.startsWith('/specs/')) return serveSafe(req, res, SPECS_DIR, pathname.slice('/specs/'.length));
    if (pathname.startsWith('/generated/')) return serveSafe(req, res, GENERATED_DIR, pathname.slice('/generated/'.length));

    const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    await serveSafe(req, res, PUBLIC_DIR, rel);
  } catch (err) {
    console.error('[WeaponGridStudio]', err);
    sendJson(res, 500, { ok: false, error: err.message });
  }
});

ensureDirs()
  .then(() => rebuildIndex())
  .then(() => {
    server.listen(PORT, '127.0.0.1', () => {
      const url = `http://127.0.0.1:${PORT}/`;
      console.log(`Weapon Grid Studio (Paste-Only Numbered 1..N) running at ${url}`);
      if (process.platform === 'win32' && process.argv.includes('--open')) {
        const p = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { windowsHide: true, stdio: 'ignore' });
        p.on('error', () => {});
        p.unref();
      }
    });
  });
