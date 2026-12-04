(() => {
  'use strict';

  const ASSET_BASE = '../beibaowuyu_game/assets/weapons/';

  const RAW_WEAPONS = [
    {
      id: 'weapon_1',
      index: 1,
      name: '十字镐',
      rarity: 'common',
      dmg: 9,
      price: 26,
      w: 3,
      h: 3,
      cellCount: 5,
      pngSize: '768×768',
      file: 'weapon_1_3x3.png',
      throwStyle: 'lob',
      matrix: [
        [1, 1, 1],
        [0, 1, 0],
        [0, 1, 0]
      ],
      desc: 'T 形五格重型矿镐，横挥可击碎敌方防线。',
      star: '★ T 形两侧下方留白可嵌套其他小型武器'
    },
    {
      id: 'weapon_2',
      index: 2,
      name: '驱魔十字架',
      rarity: 'rare',
      dmg: 14,
      price: 50,
      w: 3,
      h: 3,
      cellCount: 5,
      pngSize: '768×768',
      file: 'weapon_2_3x3.png',
      throwStyle: 'arcane',
      matrix: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 1, 0]
      ],
      desc: '圣焰红晶十字法器，释放高额圣光冲击。',
      star: '★ 四角空格可与其他异形武器错位拼合'
    },
    {
      id: 'weapon_3',
      index: 3,
      name: '幽冥战镰',
      rarity: 'rare',
      dmg: 16,
      price: 56,
      w: 3,
      h: 3,
      cellCount: 5,
      pngSize: '768×768',
      file: 'weapon_3_3x3.png',
      throwStyle: 'lob',
      matrix: [
        [1, 1, 1],
        [0, 1, 0],
        [0, 1, 0]
      ],
      desc: '紫冥幽光战镰，挥出大范围收割斩击。',
      star: '★ 支持 4 向旋转，灵活契合行囊边角'
    },
    {
      id: 'weapon_4',
      index: 4,
      name: '炽炎魔剑',
      rarity: 'epic',
      dmg: 19,
      price: 68,
      w: 1,
      h: 4,
      cellCount: 4,
      pngSize: '256×1024',
      file: 'weapon_4_1x4.png',
      throwStyle: 'pierce',
      matrix: [
        [1],
        [1],
        [1],
        [1]
      ],
      desc: '四格修长烈焰魔剑，贯穿目标造成爆发重创。',
      star: '★ 可横置贴底或竖置贴边，高效利用长条空间'
    },
    {
      id: 'weapon_5',
      index: 5,
      name: '樱花法杖',
      rarity: 'common',
      dmg: 6,
      price: 22,
      w: 1,
      h: 2,
      cellCount: 2,
      pngSize: '256×512',
      file: 'weapon_5_1x2.png',
      throwStyle: 'arcane',
      matrix: [
        [1],
        [1]
      ],
      desc: '轻巧双格花晶短杖，轻松填入行囊狭缝补伤。',
      star: '★ 仅占 2 格，极易嵌入大型武器的空隙中'
    },
    {
      id: 'weapon_6',
      index: 6,
      name: '粉晶战斧',
      rarity: 'uncommon',
      dmg: 10,
      price: 34,
      w: 2,
      h: 2,
      cellCount: 3,
      pngSize: '512×512',
      file: 'weapon_6_2x2.png',
      throwStyle: 'lob',
      matrix: [
        [1, 1],
        [1, 0]
      ],
      desc: '三格 L 形晶刃战斧，手感利落伤害扎实。',
      star: '★ 缺角处可与斜格或短杖严丝合缝咬合'
    },
    {
      id: 'weapon_7',
      index: 7,
      name: '锯齿弯镰',
      rarity: 'uncommon',
      dmg: 13,
      price: 42,
      w: 2,
      h: 3,
      cellCount: 5,
      pngSize: '512×768',
      file: 'weapon_7_2x3.png',
      throwStyle: 'lob',
      matrix: [
        [1, 1],
        [1, 1],
        [0, 1]
      ],
      desc: '五格重型锯齿弯刀，弧形大刃撕裂护甲。',
      star: '★ 底部留有一处缺角，便于紧贴角落摆位'
    },
    {
      id: 'weapon_8',
      index: 8,
      name: '熔岩双晶杖',
      rarity: 'uncommon',
      dmg: 8,
      price: 28,
      w: 2,
      h: 2,
      cellCount: 2,
      pngSize: '512×512',
      file: 'weapon_8_2x2.png',
      throwStyle: 'arcane',
      matrix: [
        [1, 0],
        [0, 1]
      ],
      desc: '奇特斜向双格熔岩法器，仅占对角两格。',
      star: '★ 另两处对角空位可与其他武器直接交叉拼装'
    },
    {
      id: 'weapon_9',
      index: 9,
      name: '冥火猎弓',
      rarity: 'rare',
      dmg: 12,
      price: 44,
      w: 2,
      h: 3,
      cellCount: 4,
      pngSize: '512×768',
      file: 'weapon_9_2x3.png',
      throwStyle: 'pierce',
      matrix: [
        [1, 0],
        [1, 1],
        [1, 0]
      ],
      desc: '四格幽焰长弓，侧焰托座为箭矢附着冥火。',
      star: '★ 上下右侧两处凹槽可紧密契合异形兵器'
    },
    {
      id: 'weapon_10',
      index: 10,
      name: '赛博光镰',
      rarity: 'epic',
      dmg: 21,
      price: 76,
      w: 3,
      h: 3,
      cellCount: 5,
      pngSize: '768×768',
      file: 'weapon_10_3x3.png',
      throwStyle: 'pierce',
      matrix: [
        [1, 1, 1],
        [1, 0, 0],
        [1, 0, 0]
      ],
      desc: '五格高能机械光刃大镰，超高单发爆发伤害。',
      star: '★ 内侧留出完整 2×2 空间，可容纳一整件中型武器'
    }
  ];

  // Compact footprints from Weapon Grid Studio. Catalog metadata is derived below.
  const EXPANSION_WEAPONS = [
    {
      index: 11, name: '蓝晶双弧刃', rarity: 'rare', dmg: 14, price: 48,
      throwStyle: 'lob', matrix: [[0, 1, 1], [1, 1, 0]],
      desc: '两片冰蓝弧刃错开，中间由晶体扭节相连。'
    },
    {
      index: 12, name: '冰蓝四向飞刃', rarity: 'rare', dmg: 12, price: 45,
      throwStyle: 'lob', matrix: [[1, 1], [1, 1]],
      desc: '四枚冰钢尖刃环绕青蓝晶心。'
    },
    {
      index: 13, name: '霓晶战镐', rarity: 'rare', dmg: 14, price: 49,
      throwStyle: 'lob', matrix: [[1, 1, 1], [0, 1, 0]],
      desc: '沉重的镐头与霓晶弯刃分居两端。'
    },
    {
      index: 14, name: '橙钢双弧刃', rarity: 'rare', dmg: 16, price: 55,
      throwStyle: 'lob', matrix: [[1, 1], [1, 0], [1, 1]],
      desc: '两道橙钢弧刃从嵌蓝晶的握柄伸出。'
    },
    {
      index: 15, name: '紫枝提灯杖', rarity: 'rare', dmg: 15, price: 53,
      throwStyle: 'arcane', matrix: [[1, 0], [1, 1], [1, 1]],
      desc: '紫枝钩下悬着一盏燃烧冷焰的提灯。'
    },
    {
      index: 16, name: '双粉焰杖', rarity: 'rare', dmg: 13, price: 47,
      throwStyle: 'arcane', matrix: [[1, 0], [1, 1], [1, 0]],
      desc: '暗铁杖托起两朵粉焰，侧灯以短链相连。'
    },
    {
      index: 17, name: '紫晶短刃', rarity: 'uncommon', dmg: 10, price: 34,
      throwStyle: 'pierce', matrix: [[1], [1], [1]],
      desc: '深紫晶刃镶着亮粉晶面，刃口狭长。'
    },
    {
      index: 18, name: '熔火大剑', rarity: 'epic', dmg: 19, price: 68,
      throwStyle: 'pierce', matrix: [[1], [1], [1]],
      desc: '熔岩纹贯穿锯齿刃，金色护手嵌有红晶。'
    },
    {
      index: 19, name: '青绿矿镐', rarity: 'uncommon', dmg: 12, price: 39,
      throwStyle: 'lob', matrix: [[1, 1, 1], [0, 1, 0], [0, 1, 0]],
      desc: '青绿弧形镐头由铜箍固定在木柄上。'
    },
    {
      index: 20, name: '金环银钥', rarity: 'common', dmg: 6, price: 20,
      throwStyle: 'pierce', matrix: [[1], [1]],
      desc: '银色钥身配金色镂空握环。'
    },
    {
      index: 21, name: '双棱晶剑', rarity: 'rare', dmg: 10, price: 38,
      throwStyle: 'pierce', matrix: [[1], [1]],
      desc: '紫晶双刃高低错落，切面泛着青光。'
    },
    {
      index: 22, name: '刃爪权杖', rarity: 'uncommon', dmg: 8, price: 30,
      throwStyle: 'arcane', matrix: [[0, 1], [1, 0]],
      desc: '银白三爪连着带紫色螺纹的握座。'
    },
    {
      index: 23, name: '霜花权杖', rarity: 'rare', dmg: 10, price: 37,
      throwStyle: 'arcane', matrix: [[0, 1], [1, 0]],
      desc: '青白霜花与螺壳握座沿斜颈相接。'
    },
    {
      index: 24, name: '骨纹镰', rarity: 'rare', dmg: 14, price: 50,
      throwStyle: 'lob', matrix: [[1, 1], [1, 0], [1, 0]],
      desc: '骨饰长柄支起一枚暗钢弧刃。'
    },
    {
      index: 25, name: '苔纹果簇', rarity: 'common', dmg: 4, price: 16,
      throwStyle: 'lob', matrix: [[1]],
      desc: '苔绿果荚聚成一簇，可从背包空格补上伤害。'
    },
    {
      index: 26, name: '折叠猎锯', rarity: 'epic', dmg: 21, price: 74,
      throwStyle: 'lob', matrix: [[1, 1, 1], [1, 1, 1]],
      desc: '宽锯刃和弧形握柄由圆形铰座连接。'
    },
    {
      index: 27, name: '紫晶簇', rarity: 'uncommon', dmg: 5, price: 20,
      throwStyle: 'arcane', matrix: [[1]],
      desc: '锋利的紫晶簇里闪着细小紫电。'
    },
    {
      index: 28, name: '火纹岩核', rarity: 'uncommon', dmg: 5, price: 21,
      throwStyle: 'lob', matrix: [[1]],
      desc: '熔火从岩核裂缝冒出，点亮粗黑的岩面。'
    },
    {
      index: 29, name: '玄钢钩刃', rarity: 'rare', dmg: 13, price: 46,
      throwStyle: 'pierce', matrix: [[1, 1], [1, 0]],
      desc: '深钢长钩向下弯曲，与右侧短握柄相接。'
    },
    {
      index: 30, name: '绯红倒齿短刃', rarity: 'rare', dmg: 10, price: 36,
      throwStyle: 'pierce', matrix: [[1], [1]],
      desc: '暗红倒齿沿刃侧排开，弯柄配镂空护弓。'
    },
    {
      index: 31, name: '灰岩钩杖', rarity: 'uncommon', dmg: 9, price: 32,
      throwStyle: 'lob', matrix: [[1], [1], [1]],
      desc: '灰铁杖身带旧漆，末端弯成一只沉钩。'
    },
    {
      index: 32, name: '卷纹厚刃', rarity: 'rare', dmg: 17, price: 57,
      throwStyle: 'lob', matrix: [[1, 1], [1, 1], [0, 1]],
      desc: '铜色卷纹嵌在厚刃面上，短柄偏右。'
    },
    {
      index: 33, name: '螺旋银剑', rarity: 'epic', dmg: 19, price: 67,
      throwStyle: 'pierce', matrix: [[1], [1], [1], [1]],
      desc: '两道螺旋银刃在尖端汇合，留下三段镂空。'
    },
    {
      index: 34, name: '乌金弯刃', rarity: 'rare', dmg: 14, price: 49,
      throwStyle: 'pierce', matrix: [[1, 1], [0, 1], [0, 1]],
      desc: '暗钢弧刃与三角镂空末端由乌金柄相连。'
    },
    {
      index: 35, name: '灰钢双月刃', rarity: 'rare', dmg: 16, price: 55,
      throwStyle: 'lob', matrix: [[0, 1, 1], [0, 1, 0], [1, 1, 0]],
      desc: '两枚灰钢月刃在直柄两端反向错开。'
    },
    {
      index: 36, name: '玄钢长镰', rarity: 'epic', dmg: 20, price: 71,
      throwStyle: 'lob', matrix: [[1, 1], [0, 1], [0, 1], [0, 1]],
      desc: '窄长暗钢镰柄上缠着皮带，镰刃横展向左。'
    },
    {
      index: 37, name: '铸纹重锤', rarity: 'epic', dmg: 19, price: 66,
      throwStyle: 'lob', matrix: [[1, 1, 1], [0, 1, 0], [0, 1, 0]],
      desc: '深灰双块石锤以旧铜纹固定在锤座上。'
    },
    {
      index: 38, name: '银纹双臂器', rarity: 'uncommon', dmg: 10, price: 35,
      throwStyle: 'lob', matrix: [[1, 1], [1, 0]],
      desc: '两条银纹短臂由镂空圆铰连接。'
    },
    {
      index: 39, name: '金焰核心', rarity: 'rare', dmg: 6, price: 24,
      throwStyle: 'arcane', matrix: [[1]],
      desc: '金色火纹在亮白焰心周围盘旋。'
    },
    {
      index: 40, name: '赤纹火印', rarity: 'rare', dmg: 6, price: 24,
      throwStyle: 'arcane', matrix: [[1]],
      desc: '深红火舌簇拥着一枚赤色火印。'
    },
    {
      index: 41, name: '琥珀眼杖', rarity: 'rare', dmg: 10, price: 38,
      throwStyle: 'arcane', matrix: [[0, 1], [1, 0]],
      desc: '琥珀眼与扭木握柄沿斜脊直接相连。'
    },
    {
      index: 42, name: '宽齿猎锯', rarity: 'rare', dmg: 15, price: 51,
      throwStyle: 'lob', matrix: [[1, 1], [1, 1]],
      desc: '宽齿锯刃与皮革弧柄折合成紧凑的四格轮廓。'
    }
  ];

  function normalizeRot(rot) {
    return ((Number(rot) || 0) % 4 + 4) % 4;
  }

  function rotateMatrixOnceCW(mat) {
    const h = mat.length;
    const w = mat[0].length;
    const out = Array.from({ length: w }, () => Array(h).fill(0));
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        out[c][h - 1 - r] = mat[r][c];
      }
    }
    return out;
  }

  function matrixKey(mat) {
    return mat.map(row => row.join('')).join('|');
  }

  function matrixToCells(mat) {
    const cells = [];
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat[r].length; c++) {
        if (mat[r][c]) cells.push([c, r]);
      }
    }
    return cells;
  }

  const LIST = [...RAW_WEAPONS, ...EXPANSION_WEAPONS].map(raw => {
    const h = raw.matrix.length;
    const w = raw.matrix[0].length;
    const id = raw.id ?? `weapon_${raw.index}`;
    const file = raw.file ?? `${id}_${w}x${h}.png`;
    const icon = ASSET_BASE + file;
    const matrices = [raw.matrix];
    for (let i = 1; i < 4; i++) {
      matrices.push(rotateMatrixOnceCW(matrices[i - 1]));
    }
    const cellsByRot = matrices.map(matrixToCells);
    const seen = new Set();
    const uniqueRots = [];
    for (let rot = 0; rot < 4; rot++) {
      const k = matrixKey(matrices[rot]);
      if (!seen.has(k)) {
        seen.add(k);
        uniqueRots.push(rot);
      }
    }
    return {
      ...raw,
      id,
      file,
      w,
      h,
      cellCount: cellsByRot[0].length,
      pngSize: `${w * 256}×${h * 256}`,
      icon,
      proj: icon,
      size: `${cellsByRot[0].length}格 (${w}×${h})`,
      _matrices: matrices,
      _cellsByRot: cellsByRot,
      uniqueRots
    };
  });

  const BY_ID = Object.fromEntries(LIST.map(w => [w.id, w]));

  // Single source of truth for each hero's 3 starting weapons
  // Verified zero-overlap in 4x3 preview grid AND compatible with every 4th shop weapon in 6x4 battle bag
  const HERO_STARTERS = {
    warrior: [
      { id: 'weapon_1', col: 1, row: 0, rot: 0 },
      { id: 'weapon_6', col: 0, row: 1, rot: 3 },
      { id: 'weapon_8', col: 0, row: 0, rot: 0 }
    ],
    archer: [
      { id: 'weapon_9', col: 2, row: 0, rot: 0 },
      { id: 'weapon_6', col: 0, row: 0, rot: 0 },
      { id: 'weapon_5', col: 1, row: 1, rot: 0 }
    ],
    mage: [
      { id: 'weapon_2', col: 0, row: 0, rot: 0 },
      { id: 'weapon_8', col: 2, row: 0, rot: 0 },
      { id: 'weapon_5', col: 2, row: 2, rot: 1 }
    ]
  };

  // Standalone 6x4 battle showcase loadouts (verified zero-overlap, showcases interlocking across all 10 weapons)
  const BATTLE_STANDALONE_BAGS = {
    archer: [
      { itemId: 'weapon_9',  c: 0, r: 0, rot: 0 },
      { itemId: 'weapon_6',  c: 1, r: 0, rot: 1 },
      { itemId: 'weapon_10', c: 3, r: 0, rot: 0 },
      { itemId: 'weapon_8',  c: 4, r: 1, rot: 0 },
      { itemId: 'weapon_4',  c: 0, r: 3, rot: 1 },
      { itemId: 'weapon_5',  c: 4, r: 3, rot: 1 }
    ],
    warrior: [
      { itemId: 'weapon_1', c: 0, r: 0, rot: 0 },
      { itemId: 'weapon_5', c: 0, r: 1, rot: 0 },
      { itemId: 'weapon_7', c: 2, r: 1, rot: 0 },
      { itemId: 'weapon_6', c: 3, r: 0, rot: 1 },
      { itemId: 'weapon_4', c: 5, r: 0, rot: 0 }
    ],
    mage: [
      { itemId: 'weapon_2', c: 0, r: 0, rot: 0 },
      { itemId: 'weapon_8', c: 2, r: 0, rot: 0 },
      { itemId: 'weapon_3', c: 3, r: 0, rot: 0 },
      { itemId: 'weapon_5', c: 5, r: 1, rot: 0 },
      { itemId: 'weapon_4', c: 0, r: 3, rot: 1 }
    ]
  };

  function getDef(weaponOrId) {
    if (!weaponOrId) return null;
    if (typeof weaponOrId === 'string') return BY_ID[weaponOrId] || null;
    return BY_ID[weaponOrId.id || weaponOrId.itemId] || weaponOrId;
  }

  function getRotatedMatrix(weaponOrId, rot = 0) {
    const def = getDef(weaponOrId);
    if (!def) return [[1]];
    return def._matrices[normalizeRot(rot)];
  }

  function getRotatedCells(weaponOrId, rot = 0) {
    const def = getDef(weaponOrId);
    if (!def) return [[0, 0]];
    return def._cellsByRot[normalizeRot(rot)];
  }

  function getDims(weaponOrId, rot = 0) {
    const mat = getRotatedMatrix(weaponOrId, rot);
    return { w: mat[0].length, h: mat.length };
  }

  function getUniqueRotations(weaponOrId) {
    const def = getDef(weaponOrId);
    return def ? def.uniqueRots : [0];
  }

  function nextRot(weaponOrId, curRot = 0) {
    const rots = getUniqueRotations(weaponOrId);
    if (rots.length <= 1) return rots[0] || 0;
    const norm = normalizeRot(curRot);
    const idx = rots.indexOf(norm);
    return rots[(idx + 1) % rots.length];
  }

  function canPlace(list, cols, rows, itemId, c, r, rot = 0, ignoreIdx = -1) {
    const def = getDef(itemId);
    if (!def) return false;
    const cells = getRotatedCells(def, rot);
    for (const [dc, dr] of cells) {
      const tc = c + dc;
      const tr = r + dr;
      if (tc < 0 || tr < 0 || tc >= cols || tr >= rows) return false;
    }
    const occ = Array.from({ length: rows }, () => Array(cols).fill(false));
    list.forEach((it, idx) => {
      if (idx === ignoreIdx) return;
      const otherCells = getRotatedCells(it.itemId, it.rot);
      for (const [dc, dr] of otherCells) {
        const oc = it.c + dc;
        const or = it.r + dr;
        if (or >= 0 && or < rows && oc >= 0 && oc < cols) occ[or][oc] = true;
      }
    });
    for (const [dc, dr] of cells) {
      if (occ[r + dr][c + dc]) return false;
    }
    return true;
  }

  function findFirstFreeSpot(list, cols, rows, itemId, colMajor = false) {
    const rots = getUniqueRotations(itemId);
    for (const rot of rots) {
      if (colMajor) {
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            if (canPlace(list, cols, rows, itemId, c, r, rot)) return { c, r, rot };
          }
        }
      } else {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (canPlace(list, cols, rows, itemId, c, r, rot)) return { c, r, rot };
          }
        }
      }
    }
    return null;
  }

  function getBadgeAnchors(weaponOrId, rot = 0) {
    const cells = getRotatedCells(weaponOrId, rot);
    let dmgCell = cells[0];
    let removeCell = cells[0];
    let tempCell = cells[0];
    for (const cell of cells) {
      const [c, r] = cell;
      if (r > dmgCell[1] || (r === dmgCell[1] && c > dmgCell[0])) dmgCell = cell;
      if (r < removeCell[1] || (r === removeCell[1] && c > removeCell[0])) removeCell = cell;
      if (r < tempCell[1] || (r === tempCell[1] && c < tempCell[0])) tempCell = cell;
    }
    return { dmgCell, removeCell, tempCell };
  }

  function renderMiniShapeHtml(weaponOrId, rot = 0, cellPx = 10) {
    const mat = getRotatedMatrix(weaponOrId, rot);
    const h = mat.length;
    const w = mat[0].length;
    let html = `<span class="weapon-mini-shape" style="display:inline-grid;grid-template-columns:repeat(${w},${cellPx}px);grid-template-rows:repeat(${h},${cellPx}px);gap:2px;vertical-align:middle;" aria-hidden="true">`;
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        html += mat[r][c]
          ? `<span class="wms-cell is-on" style="width:${cellPx}px;height:${cellPx}px;border-radius:2px;background:#F5BC3E;border:1.5px solid #141218;box-sizing:border-box;"></span>`
          : `<span class="wms-cell is-off" style="width:${cellPx}px;height:${cellPx}px;border-radius:2px;background:rgba(20,18,24,0.16);box-sizing:border-box;"></span>`;
      }
    }
    html += '</span>';
    return html;
  }

  function resolveIcon(weaponOrId) {
    const def = getDef(weaponOrId);
    if (def && def.icon) return def.icon;
    return weaponOrId?.icon || '';
  }

  function makeOwnedWeapon(id) {
    const def = BY_ID[id];
    if (!def) return null;
    return {
      id: def.id,
      name: def.name,
      rarity: def.rarity,
      icon: def.icon,
      dmg: def.dmg,
      upgraded: false
    };
  }

  window.WeaponCatalog = {
    LIST,
    BY_ID,
    HERO_STARTERS,
    BATTLE_STANDALONE_BAGS,
    normalizeRot,
    getDef,
    getRotatedMatrix,
    getRotatedCells,
    getDims,
    getUniqueRotations,
    nextRot,
    canPlace,
    findFirstFreeSpot,
    getBadgeAnchors,
    renderMiniShapeHtml,
    resolveIcon,
    makeOwnedWeapon
  };
})();
