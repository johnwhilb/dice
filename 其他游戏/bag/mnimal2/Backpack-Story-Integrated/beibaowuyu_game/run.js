(() => {
  'use strict';

  const key = 'beibaowuyu_adventure_v1';
  const params = new URLSearchParams(location.search);
  const enabled = params.get('play') === '1' && params.get('mode') !== 'capture';
  const names = { warrior: '战士', archer: '射手', mage: '法师' };
  const maxHp = { warrior: 55, archer: 45, mage: 40 };
  const paths = {
    title: 'title', select: 'charselect', map: 'map', battle: 'battle', camp: 'campfire'
  };

  function load() {
    try {
      const run = JSON.parse(localStorage.getItem(key));
      if (run?.version !== 1 || !Object.hasOwn(names, run.hero)) return null;
      if (window.WeaponCatalog && Array.isArray(run.weapons) &&
          run.weapons.some(w => w?.id && !window.WeaponCatalog.BY_ID[w.id])) {
        return null;
      }
      return run;
    } catch {
      return null;
    }
  }

  function save(run) {
    localStorage.setItem(key, JSON.stringify(run));
  }

  function start(hero, difficulty) {
    save({
      version: 1, hero, difficulty: difficulty === 'hard' ? 'hard' : 'normal',
      hp: null, gold: 200, weapons: [], layout: null, stock: null,
      runes: [null, null, null, null, null], ownedRunes: [],
      map: null, encounter: null, status: 'active'
    });
  }

  function go(screen, details = {}) {
    const query = new URLSearchParams({ play: '1', ...details });
    location.assign(`../beibaowuyu_${paths[screen]}_16x9/index.html?${query}`);
  }

  function encounterFor(node, difficulty) {
    if (node.type !== 'enemy' && node.type !== 'boss') return { node: node.id, type: node.type };
    const boss = node.type === 'boss';
    const hard = difficulty === 'hard';
    const maxHp = Math.round((boss ? 116 : 22 + node.col * 5) * (hard ? 1.22 : 1));
    return {
      node: node.id, type: node.type, hp: maxHp, maxHp,
      attack: (boss ? 8 : 3 + Math.floor(node.col / 2)) + (hard ? 2 : 0),
      reward: boss ? 100 : 18 + node.col * 4, globalBuff: false
    };
  }

  if (enabled) {
    document.documentElement.classList.add('integrated-game');
    const style = document.createElement('style');
    style.textContent = '.integrated-game .preview-toolbar, .integrated-game [hidden] { display: none !important; }';
    document.head.append(style);
    addEventListener('pageshow', event => {
      if (event.persisted) location.reload();
    });
  }

  window.Adventure = { enabled, names, maxHp, start, load, save, go, encounterFor };
})();
