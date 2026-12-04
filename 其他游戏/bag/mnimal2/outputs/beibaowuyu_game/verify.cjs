const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { chromium } = require(process.argv[2] || 'playwright');

const origin = process.env.BEIBAOWUYU_URL || 'http://127.0.0.1:4173';
const executablePath = process.env.BROWSER_PATH ||
  ['C:/Program Files/Google/Chrome/Application/chrome.exe',
   'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);

async function verify() {
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400 && !response.url().endsWith('favicon.ico')) {
        errors.push(`${response.status()} ${response.url()}`);
      }
    });

    const click = selector => page.locator(selector).click({ timeout: 7000 });
    const screen = name => page.waitForURL(`**/beibaowuyu_${name}_16x9/index.html?play=1**`);
    const save = () => page.evaluate(() => Adventure.load());
    const node = async id => {
      const selector = `.map-node.state-reachable[data-id="${id}"]`;
      try {
        await click(selector);
      } catch (error) {
        const bead = page.locator('.floor-bead').nth(Number(id.match(/^c(\d+)/)[1]) - 1);
        if (!(await page.locator(selector).count())) throw error;
        await bead.click();
        await click(selector);
      }
    };
    const round = async () => {
      await click('#btnAttack');
      await page.waitForFunction(() => !document.getElementById('btnAttack').disabled);
    };
    const fight = async (boss = false) => {
      await click(boss ? '#enterBossBattleBtn' : '#enterBattleBtn');
      await screen('battle');
      for (let i = 0; i < 15 && (await save()).encounter; i++) await round();
      assert.equal((await save()).encounter, null);
      await click('#btnAttack');
      await screen('map');
    };
    const chest = async () => {
      await click('#chestActorBtn');
      await page.waitForFunction(() => {
        const button = document.getElementById('btnChestClaim');
        return button.getBoundingClientRect().width && getComputedStyle(button).visibility === 'visible' &&
          getComputedStyle(button.closest('.chest-phase-reward') || button).opacity !== '0';
      });
      await click('#btnChestClaim');
    };
    const camp = async (forge = false) => {
      await screen('campfire');
      const before = await save();
      await click(forge ? '#btnOptForge' : '#btnOptRest');
      if (forge) await click('#btnConfirmForge');
      const after = await save();
      if (forge) assert.ok(after.weapons.some(w => w.upgraded && w.dmg > before.weapons.find(p => p.id === w.id).dmg));
      else assert.equal(after.hp, Math.min(45, before.hp + 15));
      if (forge) await page.reload();
      await click('#btnProceedMap');
      await screen('map');
      assert.equal((await save()).encounter, null);
    };

    await page.goto(origin);
    await click('#btnNewGame');
    await click('#confirmNewGameBtn');
    await screen('charselect');
    await click('.hero-pillar:nth-child(2)');
    await click('#confirmStartBtn');
    await screen('map');
    assert.equal((await save()).hero, 'archer');
    await node('c1_n0');
    await click('.shop-wall-mount:not(.is-sold) >> nth=0');
    await click('.shop-item-pedestal-btn[data-iidx="2"]');
    const purchase = await save();
    assert.equal(purchase.weapons.length, 4);
    assert.equal(purchase.stock.war_horn, 2);
    assert.ok(purchase.gold < 200);
    await page.reload();
    assert.equal(await page.locator('.shop-wall-mount.is-sold').count() > 0, true);
    await click('#shopLeaveBtn');
    await click('#backCharBtn');
    await screen('title');
    await click('#btnLoadSave');
    await click('.save-slot[data-load-label] >> nth=0');
    await screen('map');
    assert.equal((await save()).map.currentId, 'c1_n0');

    await node('c2_n0');
    assert.equal(await page.locator('#winBattleBtn').count(), 0);
    await click('#enterBattleBtn');
    await screen('battle');
    assert.equal((await save()).layout.bag.length, 4);
    await click('#btnOpenEditor');
    await click('#playerItemsLayer .ed-item-remove >> nth=0');
    await click('#btnEditorCancel');
    assert.equal((await save()).layout.bag.length, 4);
    await click('[data-item-id="war_horn"]');
    await click('#popItemUseBtn');
    assert.equal((await save()).stock.war_horn, 1);
    await page.reload();
    assert.equal((await save()).encounter.globalBuff, true);
    await round();
    assert.equal((await save()).encounter, null);
    assert.equal((await save()).gold, purchase.gold + 26);
    await click('#btnAttack');
    await screen('map');

    await node('c3_n1');
    await camp(true);
    await node('c4_n1');
    await chest();
    assert.equal((await save()).ownedRunes.length, 1);
    await node('c5_n1');
    await camp();
    await node('c6_n2');
    await fight();
    await node('c7_n1');
    await chest();
    await node('c8_n1');
    await fight();
    await node('c9_n0');
    await camp();
    await node('c10_n0');
    assert.equal(await page.locator('#fightBossBtn').count(), 0);
    await fight(true);
    assert.equal((await save()).status, 'victory');
    await page.locator('#modalRibbonTitle').getByText('章节通关', { exact: false }).waitFor();
    await page.reload();
    assert.equal((await save()).status, 'victory');
    console.log('PASS: full 10-floor route, purchases, consumables, combat, forge, rest, chest, boss, victory and save restoration');

    await click('#endingMainMenu');
    await screen('title');
    await click('#btnNewGame');
    await click('[data-diff="老兵挑战"]');
    await click('#confirmNewGameBtn');
    await screen('charselect');
    await click('.hero-pillar:nth-child(2)');
    await click('#confirmStartBtn');
    await screen('map');
    assert.equal((await save()).difficulty, 'hard');
    assert.equal((await save()).gold, 200);
    assert.equal((await save()).ownedRunes.length, 0);
    await node('c1_n1');
    await chest();
    await node('c2_n0');
    await click('#enterBattleBtn');
    await screen('battle');
    await click('#btnOpenEditor');
    await click('#playerItemsLayer .ed-item-remove >> nth=0');
    await click('#playerItemsLayer .ed-item-remove >> nth=0');
    await click('#btnEditorApply');
    assert.equal((await save()).layout.bag[0].itemId, 'ranger_boots');
    await round();
    assert.equal((await save()).hp, 39);
    await page.reload();
    assert.equal((await save()).encounter.hp, 33);
    await click('#btnBackMap');
    await screen('map');
    assert.equal(await page.locator('.map-node.state-reachable').count(), 0);
    await fight();
    await node('c3_n1');
    await camp(true);
    await node('c4_n2');
    await fight();
    assert.equal((await save()).status, 'defeat');
    assert.equal((await save()).hp, 0);
    assert.match(await page.locator('#modalRibbonTitle').textContent(), /落败/);
    await click('#endingNewRun');
    await screen('charselect');
    assert.deepEqual(errors, []);
    console.log('PASS: hard mode, retreat, battle restoration, defeat and restart; no page or resource errors');
  } finally {
    await browser.close();
  }
}

verify().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
