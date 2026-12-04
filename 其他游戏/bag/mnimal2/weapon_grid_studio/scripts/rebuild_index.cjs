#!/usr/bin/env node
/**
 * rebuild_index.cjs — Rebuild weapon_grid_studio/specs/specs_index.json
 * Strictly integer folders (1, 2, 3...) sorted ascending. Matches server.cjs 100%.
 */
const fs = require('node:fs');
const path = require('node:path');

const STUDIO_ROOT = path.resolve(__dirname, '..');
const SPECS_DIR = path.join(STUDIO_ROOT, 'specs');
const GEN_DIR = path.join(STUDIO_ROOT, 'generated');

fs.mkdirSync(SPECS_DIR, { recursive: true });
fs.mkdirSync(GEN_DIR, { recursive: true });

const nums = fs.readdirSync(SPECS_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && /^[1-9]\d*$/.test(d.name))
  .map(d => Number(d.name))
  .sort((a, b) => a - b);

const items = [];
for (const n of nums) {
  const id = String(n);
  const specDir = path.join(SPECS_DIR, id);
  const sp = path.join(specDir, 'shape.json');
  if (!fs.existsSync(sp)) continue;
  const shape = JSON.parse(fs.readFileSync(sp, 'utf8'));
  const genDir = path.join(GEN_DIR, id);
  const gen4x4 = path.join(genDir, '4x4.png');
  const hasGen = fs.existsSync(gen4x4);
  let trimmedFile = null;
  if (hasGen) {
    try {
      trimmedFile = fs.readdirSync(genDir).find(f => /^[1-4]x[1-4]\.png$/i.test(f) && f.toLowerCase() !== '4x4.png') || null;
    } catch {}
  }

  items.push({
    id,
    index: n,
    cellCount: shape.cellCount,
    matrix4x4: shape.matrix4x4 || shape.rawMatrix,
    trimmedMatrix: shape.trimmedMatrix,
    bounds: shape.bounds,
    specDir,
    refPath: path.join(specDir, 'ref.png'),
    gridPath: path.join(specDir, 'grid_4x4.png'),
    generatedDir: hasGen ? genDir : null,
    generatedPath: hasGen ? gen4x4 : null,
    trimmedPath: trimmedFile ? path.join(genDir, trimmedFile) : null,
    updatedAt: shape.updatedAt
  });
}

const outPath = path.join(SPECS_DIR, 'specs_index.json');
fs.writeFileSync(
  outPath,
  JSON.stringify({ updatedAt: new Date().toISOString(), count: items.length, items }, null, 2),
  'utf8'
);

console.log(`Rebuilt ${outPath} (${items.length} items):`);
for (const it of items) {
  console.log(`  - #${it.id} [${it.bounds?.w || '?'}x${it.bounds?.h || '?'}, ${it.cellCount} cells]${it.generatedPath ? ' [GEN]' : ''}`);
}
