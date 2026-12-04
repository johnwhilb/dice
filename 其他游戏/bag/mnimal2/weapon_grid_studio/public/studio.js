/**
 * studio.js — Ultra-minimal Paste-Only 4×4 Weapon Grid Studio
 * No sidebar, no preset dock, no note field, no prompt generation!
 * Flow: Ctrl+V paste -> Paint 4×4 grid -> Save ref.png + grid_4x4.png + shape.json to specs/<N>/
 */
(() => {
  'use strict';

  const N = 4;

  const state = {
    data: { items: [], nextId: 1, specsDir: '', generatedDir: '' },
    activeId: null,
    isDraft: true,
    img: null,
    pastedRefDataUrl: null,

    matrix: Array.from({ length: N }, () => Array(N).fill(0)),
    mode: 'paint', // 'paint' | 'move'
    showRef: true,
    pose: { x: 0, y: 0, scale: 2.4, rot: 0 },

    gridCanvasOut: null,
    shapeObj: null
  };

  const $ = id => document.getElementById(id);
  const canvas = $('gridCanvas');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cssSize = 560;
  const margin = 32;

  let pointerDown = false;
  let paintVal = 1;
  let dragStart = null;
  let hoverCell = null;
  let spaceHeld = false;

  function toast(msg, kind = 'ok') {
    const el = $('toast');
    el.textContent = msg;
    el.className = `toast is-show ${kind}`;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('is-show'), 2600);
  }

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  function displaySlotId() {
    return state.isDraft ? String(state.data.nextId || 1) : String(state.activeId);
  }

  function normalizeDeg(deg) {
    return ((Math.round(deg) % 360) + 360) % 360;
  }

  function updateAngleBadge() {
    const el = $('angleChip');
    if (el) el.textContent = `${normalizeDeg(state.pose.rot)}°`;
  }

  function analyzeMatrix(mat) {
    const rawCells = [];
    let minC = N, maxC = -1, minR = N, maxR = -1;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (mat[r][c]) {
          rawCells.push([c, r]);
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
        }
      }
    }
    if (!rawCells.length) {
      return { cellCount: 0, bounds: { minC: 0, minR: 0, maxC: 0, maxR: 0, w: 0, h: 0 }, trimmedMatrix: [], cells: [], rawCells: [] };
    }
    const w = maxC - minC + 1;
    const h = maxR - minR + 1;
    const trimmedMatrix = Array.from({ length: h }, (_, r) =>
      Array.from({ length: w }, (_, c) => (mat[minR + r][minC + c] ? 1 : 0))
    );
    const cells = rawCells.map(([c, r]) => [c - minC, r - minR]);
    return { cellCount: rawCells.length, bounds: { minC, minR, maxC, maxR, w, h }, trimmedMatrix, cells, rawCells };
  }

  function render4x4SpecCanvas(mat) {
    const size = 1024;
    const cell = size / N;
    const out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    const g = out.getContext('2d');

    g.fillStyle = '#181620';
    g.fillRect(0, 0, size, size);

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const x = c * cell;
        const y = r * cell;
        if (mat[r][c]) {
          g.fillStyle = '#D7F9E6';
          g.fillRect(x, y, cell, cell);
          g.fillStyle = 'rgba(16, 185, 129, 0.16)';
          g.fillRect(x, y, cell, cell);
          g.fillStyle = '#047857';
          g.font = '700 22px Consolas, monospace';
          g.textAlign = 'left';
          g.textBaseline = 'top';
          g.fillText(`${c + 1},${r + 1}`, x + 14, y + 12);
        } else {
          g.fillStyle = '#211820';
          g.fillRect(x, y, cell, cell);
          g.save();
          g.beginPath();
          g.rect(x, y, cell, cell);
          g.clip();
          g.strokeStyle = 'rgba(244, 63, 94, 0.16)';
          g.lineWidth = 6;
          for (let d = -cell; d < cell * 2; d += 40) {
            g.beginPath();
            g.moveTo(x + d, y);
            g.lineTo(x + d - cell, y + cell);
            g.stroke();
          }
          g.restore();

          const cx = x + cell / 2;
          const cy = y + cell / 2;
          g.strokeStyle = 'rgba(244, 63, 94, 0.5)';
          g.lineWidth = 6;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(cx - 26, cy - 26); g.lineTo(cx + 26, cy + 26);
          g.moveTo(cx + 26, cy - 26); g.lineTo(cx - 26, cy + 26);
          g.stroke();
        }
      }
    }

    g.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    g.lineWidth = 3;
    for (let i = 0; i <= N; i++) {
      g.beginPath(); g.moveTo(i * cell, 0); g.lineTo(i * cell, size); g.stroke();
      g.beginPath(); g.moveTo(0, i * cell); g.lineTo(size, i * cell); g.stroke();
    }

    g.strokeStyle = '#10B981';
    g.lineWidth = 8;
    g.lineCap = 'square';
    g.beginPath();
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (!mat[r][c]) continue;
        const x = c * cell, y = r * cell;
        if (r === 0 || !mat[r - 1][c]) { g.moveTo(x, y); g.lineTo(x + cell, y); }
        if (r === N - 1 || !mat[r + 1][c]) { g.moveTo(x, y + cell); g.lineTo(x + cell, y + cell); }
        if (c === 0 || !mat[r][c - 1]) { g.moveTo(x, y); g.lineTo(x, y + cell); }
        if (c === N - 1 || !mat[r][c + 1]) { g.moveTo(x + cell, y); g.lineTo(x + cell, y + cell); }
      }
    }
    g.stroke();

    return out;
  }

  function refreshOutputs() {
    const slotId = displaySlotId();
    const info = analyzeMatrix(state.matrix);

    const items = state.data.items || [];
    const specCount = items.filter(w => w.hasSpec).length;
    const genCount = items.filter(w => w.hasGenerated).length;
    $('statusCount').textContent = `已存 ${specCount} · 成品 ${genCount}`;

    $('currentSlotBadge').textContent = state.isDraft ? `新建 #${slotId}` : `已保存 #${slotId}`;
    $('currentSlotBadge').className = 'slot-badge ' + (state.isDraft ? 'is-draft' : 'is-saved');
    $('specDirPreview').textContent = `specs/${slotId}/`;
    $('genDirPreview').textContent = `generated/${slotId}/`;
    $('saveSlotNum').textContent = slotId;
    $('saveSlotDir').textContent = slotId;

    $('cellSummary').textContent = info.cellCount
      ? `已涂 ${info.cellCount} 格 (${info.bounds.w}×${info.bounds.h})`
      : '未涂格';

    const hasRef = Boolean(state.img);
    $('previewRef').hidden = !hasRef;
    $('refEmptyTip').hidden = hasRef;

    state.gridCanvasOut = render4x4SpecCanvas(state.matrix);
    $('previewGrid').src = state.gridCanvasOut.toDataURL('image/png');

    state.shapeObj = {
      id: slotId,
      index: Number(slotId),
      name: `#${slotId}`,
      gridSize: 4,
      cellCount: info.cellCount,
      matrix4x4: state.matrix.map(r => [...r]),
      trimmedMatrix: info.trimmedMatrix,
      bounds: info.bounds,
      cells: info.cells
    };

    updateAngleBadge();
  }

  // ==================== INTERACTIVE 4x4 CANVAS ====================
  function getGridRect() {
    const s = cssSize - margin * 2;
    return { x: margin, y: margin, w: s, h: s, cell: s / N };
  }

  function resizeCanvas(size) {
    cssSize = size;
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    drawEditor();
  }

  function drawEditor() {
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#14131b';
    ctx.fillRect(0, 0, cssSize, cssSize);

    const g = getGridRect();

    ctx.fillStyle = '#7c7792';
    ctx.font = '600 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < N; i++) {
      ctx.fillText(`C${i + 1}`, g.x + (i + 0.5) * g.cell, g.y - 14);
      ctx.fillText(`R${i + 1}`, g.x - 16, g.y + (i + 0.5) * g.cell);
    }

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const x = g.x + c * g.cell;
        const y = g.y + r * g.cell;
        ctx.fillStyle = state.matrix[r][c] ? 'rgba(16, 185, 129, 0.28)' : '#1e1c27';
        ctx.fillRect(x + 2, y + 2, g.cell - 4, g.cell - 4);
      }
    }

    if (state.img && state.showRef) {
      const iw = state.img.naturalWidth || 512;
      const ih = state.img.naturalHeight || 512;
      const maxD = Math.max(iw, ih) || 1;
      const dw = (iw / maxD) * state.pose.scale * g.cell;
      const dh = (ih / maxD) * state.pose.scale * g.cell;
      const cx = g.x + (2 + state.pose.x) * g.cell;
      const cy = g.y + (2 + state.pose.y) * g.cell;

      ctx.save();
      ctx.beginPath();
      ctx.rect(g.x, g.y, g.w, g.h);
      ctx.clip();
      ctx.globalAlpha = 0.86;
      ctx.translate(cx, cy);
      ctx.rotate((state.pose.rot * Math.PI) / 180);
      ctx.imageSmoothingEnabled = iw > 160 && ih > 160;
      ctx.drawImage(state.img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    } else if (!state.img) {
      ctx.save();
      ctx.fillStyle = 'rgba(241, 245, 249, 0.38)';
      ctx.font = '700 15px "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('直接按 Ctrl+V 粘贴武器参考图', g.x + g.w / 2, g.y + g.h / 2 - 10);
      ctx.fillStyle = 'rgba(154, 160, 180, 0.5)';
      ctx.font = '500 12px "Microsoft YaHei UI", sans-serif';
      ctx.fillText('滚轮缩放 · Shift+滚轮旋转 · 左键涂格 / 右键擦除', g.x + g.w / 2, g.y + g.h / 2 + 14);
      ctx.restore();
    }

    ctx.strokeStyle = '#363249';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= N; i++) {
      ctx.beginPath(); ctx.moveTo(g.x + i * g.cell, g.y); ctx.lineTo(g.x + i * g.cell, g.y + g.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.x, g.y + i * g.cell); ctx.lineTo(g.x + g.w, g.y + i * g.cell); ctx.stroke();
    }

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'square';
    ctx.beginPath();
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (!state.matrix[r][c]) continue;
        const x = g.x + c * g.cell, y = g.y + r * g.cell;
        if (r === 0 || !state.matrix[r - 1][c]) { ctx.moveTo(x, y); ctx.lineTo(x + g.cell, y); }
        if (r === N - 1 || !state.matrix[r + 1][c]) { ctx.moveTo(x, y + g.cell); ctx.lineTo(x + g.cell, y + g.cell); }
        if (c === 0 || !state.matrix[r][c - 1]) { ctx.moveTo(x, y); ctx.lineTo(x, y + g.cell); }
        if (c === N - 1 || !state.matrix[r][c + 1]) { ctx.moveTo(x + g.cell, y); ctx.lineTo(x + g.cell, y + g.cell); }
      }
    }
    ctx.stroke();

    if (hoverCell && state.mode === 'paint' && !spaceHeld) {
      const hx = g.x + hoverCell.c * g.cell;
      const hy = g.y + hoverCell.r * g.cell;
      const on = Boolean(state.matrix[hoverCell.r][hoverCell.c]);
      ctx.fillStyle = on ? 'rgba(244, 63, 94, 0.16)' : 'rgba(52, 211, 153, 0.18)';
      ctx.fillRect(hx + 2, hy + 2, g.cell - 4, g.cell - 4);
      ctx.strokeStyle = on ? '#fda4af' : '#6ee7b7';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx + 2, hy + 2, g.cell - 4, g.cell - 4);
    }

    ctx.restore();
  }

  function pointerToCell(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * cssSize;
    const y = ((e.clientY - rect.top) / rect.height) * cssSize;
    const g = getGridRect();
    if (x < g.x || y < g.y || x >= g.x + g.w || y >= g.y + g.h) return null;
    return { c: Math.floor((x - g.x) / g.cell), r: Math.floor((y - g.y) / g.cell), x, y };
  }

  function fitPoseToCells() {
    const info = analyzeMatrix(state.matrix);
    if (!info.cellCount) {
      state.pose.x = 0;
      state.pose.y = 0;
      state.pose.scale = 2.4;
      return;
    }
    const b = info.bounds;
    state.pose.x = b.minC + b.w / 2 - 2;
    state.pose.y = b.minR + b.h / 2 - 2;
    state.pose.scale = Math.max(b.w, b.h) * 0.94;
  }

  // ==================== PASTE-ONLY FLOW ====================
  async function applyPastedBlob(blob) {
    if (!blob || !blob.type.startsWith('image/')) {
      toast('剪贴板里没有图片', 'err');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      if (!state.isDraft) {
        state.isDraft = true;
        state.activeId = null;
        state.matrix = Array.from({ length: N }, () => Array(N).fill(0));
        $('savedBox').hidden = true;
      }
      state.pastedRefDataUrl = dataUrl;
      state.pose = { x: 0, y: 0, scale: 2.4, rot: 0 };
      state.img = await loadImg(dataUrl);
      $('previewRef').src = dataUrl;
      fitPoseToCells();
      drawEditor();
      refreshOutputs();
      toast(`已粘贴参考图，待保存为编号 #${displaySlotId()}`);
    };
    reader.readAsDataURL(blob);
  }

  async function readClipboardImageButton() {
    if (!navigator.clipboard?.read) {
      toast('请直接按键盘 Ctrl+V 粘贴图片', 'ok');
      return;
    }
    try {
      const clipItems = await navigator.clipboard.read();
      for (const item of clipItems) {
        const imgType = item.types.find(t => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          await applyPastedBlob(blob);
          return;
        }
      }
      toast('剪贴板中未检测到图片，请先截图或复制图片', 'err');
    } catch {
      toast('浏览器未授权读取剪贴板，请直接按 Ctrl+V 粘贴', 'ok');
    }
  }

  function getRefDataUrl() {
    if (state.pastedRefDataUrl) return state.pastedRefDataUrl;
    if (!state.img) return null;
    const c = document.createElement('canvas');
    c.width = state.img.naturalWidth || 512;
    c.height = state.img.naturalHeight || 512;
    c.getContext('2d').drawImage(state.img, 0, 0);
    return c.toDataURL('image/png');
  }

  function downloadDataUrl(url, filename) {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  }

  async function saveToWorkspace() {
    if (!state.img) {
      toast('请先按 Ctrl+V 粘贴武器参考图', 'err');
      return;
    }
    if (!analyzeMatrix(state.matrix).cellCount) {
      toast('请先在 4×4 网格中涂出至少 1 个格子', 'err');
      return;
    }
    refreshOutputs();
    const btn = $('btnSave');
    btn.disabled = true;
    try {
      const endpoint = state.isDraft ? '/api/specs' : `/api/specs/${encodeURIComponent(state.activeId)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shape: state.shapeObj,
          refDataUrl: getRefDataUrl(),
          gridDataUrl: state.gridCanvasOut.toDataURL('image/png')
        })
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || 'Save failed');

      state.isDraft = false;
      state.activeId = json.id;
      await loadCounts();
      $('savedBox').hidden = false;
      $('savedPath').textContent = json.diskDir;
      refreshOutputs();
      toast(`已保存 specs/${json.id}/（按 Ctrl+V 粘贴下一张自动分配 #${state.data.nextId}）`);
    } catch (err) {
      toast(`保存失败：${err.message}`, 'err');
    } finally {
      btn.disabled = false;
    }
  }

  async function loadCounts() {
    const res = await fetch('/api/weapons');
    state.data = await res.json();
    refreshOutputs();
  }

  function bindEvents() {
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    canvas.addEventListener('pointerdown', e => {
      const hit = pointerToCell(e);
      pointerDown = true;
      canvas.setPointerCapture(e.pointerId);
      if (state.mode === 'move' || spaceHeld || e.button === 1) {
        const rect = canvas.getBoundingClientRect();
        dragStart = {
          mx: ((e.clientX - rect.left) / rect.width) * cssSize,
          my: ((e.clientY - rect.top) / rect.height) * cssSize,
          sx: state.pose.x,
          sy: state.pose.y
        };
        return;
      }
      if (hit) {
        paintVal = e.button === 2 ? 0 : (state.matrix[hit.r][hit.c] ? 0 : 1);
        state.matrix[hit.r][hit.c] = paintVal;
        drawEditor();
        refreshOutputs();
      }
    });

    canvas.addEventListener('pointermove', e => {
      const hit = pointerToCell(e);
      hoverCell = hit ? { c: hit.c, r: hit.r } : null;

      if (pointerDown && dragStart) {
        const rect = canvas.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * cssSize;
        const my = ((e.clientY - rect.top) / rect.height) * cssSize;
        const g = getGridRect();
        state.pose.x = dragStart.sx + (mx - dragStart.mx) / g.cell;
        state.pose.y = dragStart.sy + (my - dragStart.my) / g.cell;
        drawEditor();
        return;
      }
      if (pointerDown && hit && state.mode === 'paint' && !spaceHeld) {
        if (state.matrix[hit.r][hit.c] !== paintVal) {
          state.matrix[hit.r][hit.c] = paintVal;
          drawEditor();
          refreshOutputs();
        }
      } else {
        drawEditor();
      }
    });

    const endDrag = () => { pointerDown = false; dragStart = null; };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', () => { hoverCell = null; if (!pointerDown) drawEditor(); });

    canvas.addEventListener('wheel', e => {
      if (!state.img) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;

      if (e.shiftKey) {
        state.pose.rot = normalizeDeg(state.pose.rot + (delta > 0 ? 5 : -5));
        updateAngleBadge();
      } else {
        state.pose.scale = Math.max(0.5, Math.min(4.8, state.pose.scale + (delta > 0 ? -0.12 : 0.12)));
      }
      drawEditor();
    }, { passive: false });

    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) spaceHeld = true;
    });
    window.addEventListener('keyup', e => { if (e.code === 'Space') spaceHeld = false; });

    window.addEventListener('paste', e => {
      const items = e.clipboardData?.items || [];
      for (const it of items) {
        if (it.type.startsWith('image/')) {
          e.preventDefault();
          applyPastedBlob(it.getAsFile());
          return;
        }
      }
    });
    $('btnPasteClip').addEventListener('click', readClipboardImageButton);

    $('btnPaint').addEventListener('click', () => {
      state.mode = 'paint';
      $('btnPaint').classList.add('is-active');
      $('btnMove').classList.remove('is-active');
      canvas.style.cursor = 'crosshair';
    });
    $('btnMove').addEventListener('click', () => {
      state.mode = 'move';
      $('btnMove').classList.add('is-active');
      $('btnPaint').classList.remove('is-active');
      canvas.style.cursor = 'grab';
    });
    $('chkShowRef').addEventListener('change', e => { state.showRef = e.target.checked; drawEditor(); });
    $('btnRot45').addEventListener('click', () => {
      state.pose.rot = normalizeDeg(state.pose.rot + 45);
      updateAngleBadge();
      drawEditor();
    });
    $('btnResetPose').addEventListener('click', () => {
      state.pose.rot = 0;
      fitPoseToCells();
      updateAngleBadge();
      drawEditor();
    });
    $('btnClear').addEventListener('click', () => {
      state.matrix = Array.from({ length: N }, () => Array(N).fill(0));
      drawEditor();
      refreshOutputs();
    });

    $('btnSave').addEventListener('click', saveToWorkspace);

    $('btnCopyCmd').addEventListener('click', async () => {
      const id = displaySlotId();
      const cmd = `请严格按 e:\\美术\\mnimal2\\WEAPON_ICON_WORKFLOW.md 处理编号 #${id}（读取 weapon_grid_studio/specs/${id}/ 下的 ref.png、grid_4x4.png 与 shape.json），生成严格横平竖直、miniMal 画风的透明武器成品并落盘到 weapon_grid_studio/generated/${id}/，禁止产生多余临时文件。`;
      await navigator.clipboard.writeText(cmd);
      toast(`已复制编号 #${id} 的 Codex 指令`);
    });
    $('btnExportJson').addEventListener('click', async () => {
      const res = await fetch('/api/export-all-shapes');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      downloadDataUrl(url, 'weapons_4x4_shapes.json');
      URL.revokeObjectURL(url);
      toast('已导出全部编号武器占格 JSON');
    });

    const stage = $('canvasStage');
    if (stage && typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        const r = stage.getBoundingClientRect();
        const s = Math.floor(Math.min(r.width - 24, r.height - 24, 680));
        if (s >= 260 && Math.abs(s - cssSize) > 6) resizeCanvas(s);
      }).observe(stage);
    }
  }

  async function init() {
    bindEvents();
    canvas.style.cursor = 'crosshair';
    await loadCounts();
    drawEditor();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
