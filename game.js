// Valle Dorado - Core 2D Top-Down Farming RPG Engine
(function () {
  const { MAP_W, MAP_H, TILE, CROPS, buildMaps, getClaraDialogue } = window.VD_WORLD;
  const W = MAP_W * TILE; // 384
  const H = MAP_H * TILE; // 256
  const SAVE_KEY = 'valle_dorado_save_v1';
  const MAX_WATER = 12;

  const HOTBAR = [
    { id: 'hoe', label: 'Azada', key: '1', icon: 'hoe' },
    { id: 'can', label: 'Regadera', key: '2', icon: 'can' },
    { id: 'seed_turnip', label: 'Sem. Nabo', key: '3', icon: 'seed_turnip', cropId: 'turnip' },
    { id: 'seed_carrot', label: 'Sem. Zanah.', key: '4', icon: 'seed_carrot', cropId: 'carrot' },
    { id: 'seed_pumpkin', label: 'Sem. Calab.', key: '5', icon: 'seed_pumpkin', cropId: 'pumpkin' },
    { id: 'hand', label: 'Cosechar', key: '6', icon: 'hand' },
  ];

  function createInitialState() {
    // Key format: "tx,ty"
    const plots = {
      '8,7': { tilled: true, watered: false, cropId: 'turnip', growth: 2 },   // mature starter turnip!
      '9,7': { tilled: true, watered: false, cropId: 'carrot', growth: 2 },   // grows tomorrow if watered
      '10,7': { tilled: true, watered: false, cropId: 'pumpkin', growth: 1 }, // sprout starter
      '8,8': { tilled: true, watered: false, cropId: null, growth: 0 },
      '9,8': { tilled: true, watered: false, cropId: null, growth: 0 },
    };

    return {
      day: 1,
      timeMinutes: 6 * 60, // 06:00
      mapId: 'farm',
      gold: 50,
      water: MAX_WATER,
      selectedSlot: 0,
      player: {
        x: 6 * TILE + 8,
        y: 6 * TILE + 8,
        dir: 'down',
        step: 0,
        animTimer: 0,
      },
      seeds: {
        turnip: 5,
        carrot: 3,
        pumpkin: 2,
      },
      inventory: {
        turnip: 0,
        carrot: 0,
        pumpkin: 0,
      },
      shippingBox: {
        turnip: 0,
        carrot: 0,
        pumpkin: 0,
      },
      plots,
      claraTalkIndex: 0,
      stats: {
        harvested: 0,
        totalGoldEarned: 0,
        shippedCount: 0,
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.day !== 'number' || !parsed.player) {
        return createInitialState();
      }
      return Object.assign(createInitialState(), parsed);
    } catch {
      return createInitialState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors (private mode / quota)
    }
  }

  // Color / lighting curve for day cycle
  function getAmbientLighting(minutes) {
    // Returns { r, g, b, a, nightFactor }
    const h = minutes / 60;
    if (h < 7.5) {
      const t = (h - 6) / 1.5;
      return { r: 255, g: 220, b: 175, a: 0.14 * (1 - t * 0.6), night: 0.12 * (1 - t) };
    }
    if (h < 15.5) {
      return { r: 255, g: 245, b: 210, a: 0.03, night: 0 };
    }
    if (h < 18.0) {
      const t = (h - 15.5) / 2.5;
      return { r: 245, g: 138, b: 64, a: 0.04 + t * 0.19, night: t * 0.3 };
    }
    if (h < 20.5) {
      const t = (h - 18.0) / 2.5;
      const r = Math.round(245 - t * 212);
      const g = Math.round(138 - t * 102);
      const b = Math.round(64 + t * 20);
      return { r, g, b, a: 0.23 + t * 0.26, night: 0.3 + t * 0.55 };
    }
    const t = Math.min(1, (h - 20.5) / 3.5);
    return { r: 24, g: 30, b: 78, a: 0.49 + t * 0.14, night: 0.85 + t * 0.15 };
  }

  function formatClock(minutes) {
    const clamped = Math.min(24 * 60, Math.max(0, Math.floor(minutes)));
    const h = Math.floor(clamped / 60) % 24;
    const m = Math.floor((clamped % 60) / 10) * 10;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function getCropStage(cropId, growth) {
    const def = CROPS[cropId];
    if (!def) return 0;
    if (growth >= def.daysToGrow) return 3;
    if (growth === 0) return 0;
    if (def.daysToGrow === 2) return growth >= 1 ? 2 : 1;
    if (growth === 1) return 1;
    return 2;
  }

  function rectOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Main bootstrapper
  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const sprites = window.VD_SPRITES.buildSprites();
    const maps = buildMaps();
    let state = loadState();

    // DOM refs
    const elDay = document.getElementById('hud-day');
    const elTime = document.getElementById('hud-time');
    const elZone = document.getElementById('hud-zone');
    const elGold = document.getElementById('hud-gold');
    const elWaterFill = document.getElementById('hud-water-fill');
    const elWaterText = document.getElementById('hud-water-text');
    const elHotbar = document.getElementById('hotbar');
    const elPromptPill = document.getElementById('context-prompt');
    const elLive = document.getElementById('sr-announcer');
    const elFade = document.getElementById('screen-fade');
    const elToast = document.getElementById('toast-stack');
    const elMuteBtn = document.getElementById('btn-mute');
    const elPauseBtn = document.getElementById('btn-pause');
    const elSleepBtn = document.getElementById('btn-sleep-quick');
    const elHelpBtn = document.getElementById('btn-help');
    const elBagBtn = document.getElementById('btn-bag');
    const elBagCount = document.getElementById('bag-count');
    const elCoinIcon = document.getElementById('hud-coin-icon');

    // Dialogs (native <dialog>)
    const dlgDialogue = document.getElementById('dlg-dialogue');
    const dlgShipping = document.getElementById('dlg-shipping');
    const dlgShop = document.getElementById('dlg-shop');
    const dlgSleep = document.getElementById('dlg-sleep');
    const dlgSummary = document.getElementById('dlg-summary');
    const dlgHelp = document.getElementById('dlg-help');
    const dlgBag = document.getElementById('dlg-bag');

    const allDialogs = [dlgDialogue, dlgShipping, dlgShop, dlgSleep, dlgSummary, dlgHelp, dlgBag];

    elCoinIcon.src = window.VD_SPRITES.toDataUrl(sprites.icons.coin);

    // Precompute icon data URLs for crisp UI
    const iconUrls = {};
    for (const [k, c] of Object.entries(sprites.icons)) {
      iconUrls[k] = window.VD_SPRITES.toDataUrl(c);
    }

    // Input & runtime state
    const keys = new Set();
    let touchVec = { x: 0, y: 0 };
    let isPaused = false;
    let isTransitioning = false;
    let lastTs = 0;
    let rafId = null;
    let worldTime = 0;
    let stepSoundCooldown = 0;
    let toolAnim = { active: false, type: null, timer: 0, tx: 0, ty: 0 };
    let particles = [];
    let floatTexts = [];
    let fireflies = Array.from({ length: 14 }, (_, i) => ({
      x: (i * 37) % W,
      y: 40 + ((i * 53) % (H - 60)),
      phase: i * 1.3,
      speed: 0.4 + (i % 4) * 0.12,
    }));
    let smokePuffs = [];
    let smokeTimer = 0;
    let autoSleepTriggered = false;
    let boxBounce = 0;

    function isAnyDialogOpen() {
      return allDialogs.some((d) => d && d.open);
    }

    function announce(msg) {
      if (!elLive) return;
      elLive.textContent = '';
      setTimeout(() => {
        elLive.textContent = msg;
      }, 20);
    }

    function toast(msg, kind = 'info') {
      const item = document.createElement('div');
      item.className = `toast toast--${kind}`;
      item.textContent = msg;
      elToast.appendChild(item);
      setTimeout(() => {
        item.classList.add('toast--out');
        setTimeout(() => item.remove(), 260);
      }, 2200);
      // Keep stack tidy
      while (elToast.children.length > 3) {
        elToast.firstChild.remove();
      }
    }

    function spawnParticles(x, y, color, count = 6, spread = 16) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * spread * 2,
          vy: -18 - Math.random() * 24,
          life: 0.38 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: Math.random() > 0.5 ? 2 : 1,
        });
      }
    }

    function spawnFloat(x, y, text, color = '#fff7cf') {
      floatTexts.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
    }

    function updateHotbarUI() {
      elHotbar.innerHTML = '';
      HOTBAR.forEach((slot, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hotbar-slot' + (state.selectedSlot === idx ? ' is-selected' : '');
        btn.setAttribute('aria-pressed', String(state.selectedSlot === idx));
        btn.setAttribute('aria-label', `${slot.label} (tecla ${slot.key})`);
        const img = document.createElement('img');
        img.src = iconUrls[slot.icon];
        img.alt = '';
        btn.appendChild(img);

        const kbd = document.createElement('span');
        kbd.className = 'slot-key';
        kbd.textContent = slot.key;
        btn.appendChild(kbd);

        if (slot.cropId) {
          const count = state.seeds[slot.cropId] || 0;
          const badge = document.createElement('span');
          badge.className = 'slot-count' + (count === 0 ? ' is-empty' : '');
          badge.textContent = count;
          btn.appendChild(badge);
        } else if (slot.id === 'can') {
          const badge = document.createElement('span');
          badge.className = 'slot-count slot-count--water';
          badge.textContent = state.water;
          btn.appendChild(badge);
        }

        btn.addEventListener('click', () => {
          window.VD_AUDIO.unlock();
          state.selectedSlot = idx;
          updateHotbarUI();
        });
        elHotbar.appendChild(btn);
      });
    }

    function updateHud() {
      elDay.textContent = `Día ${state.day}`;
      elTime.textContent = formatClock(state.timeMinutes);
      elZone.textContent = maps[state.mapId].name;
      elGold.textContent = `${state.gold} g`;
      const pct = Math.round((state.water / MAX_WATER) * 100);
      elWaterFill.style.width = `${pct}%`;
      elWaterText.textContent = `${state.water}/${MAX_WATER}`;
      const bagTotal = Object.values(state.inventory).reduce((a, b) => a + b, 0);
      elBagCount.textContent = bagTotal;
      elBagBtn.classList.toggle('has-items', bagTotal > 0);
      updateHotbarUI();
    }

    // Determine player facing tile and nearby context
    function getFacingPoint() {
      const p = state.player;
      const dist = 14;
      let fx = p.x;
      let fy = p.y - 2;
      if (p.dir === 'up') fy -= dist;
      else if (p.dir === 'down') fy += dist;
      else if (p.dir === 'left') fx -= dist;
      else if (p.dir === 'right') fx += dist;
      return { x: fx, y: fy, tx: Math.floor(fx / TILE), ty: Math.floor(fy / TILE) };
    }

    function getNearbyContext() {
      const map = maps[state.mapId];
      const p = state.player;
      const face = getFacingPoint();

      // 1. Check NPCs
      for (const npc of map.npcs) {
        const d = Math.hypot(npc.x - p.x, npc.y - p.y);
        if (d < 28) {
          return { type: 'npc', npc, label: `Hablar con ${npc.name}` };
        }
      }

      // 2. Check interactables
      const pBox = { x: p.x - 10, y: p.y - 10, w: 20, h: 18 };
      const fBox = { x: face.x - 8, y: face.y - 8, w: 16, h: 16 };
      for (const inter of map.interactables) {
        if (rectOverlap(fBox, inter) || rectOverlap(pBox, inter)) {
          return { type: 'interact', inter, label: inter.label };
        }
      }

      // 3. Check soil plot at facing tile (or under feet if standing on it)
      if (map.id === 'farm') {
        const candidates = [
          { tx: face.tx, ty: face.ty },
          { tx: Math.floor(p.x / TILE), ty: Math.floor(p.y / TILE) },
        ];
        for (const c of candidates) {
          if (c.tx >= 0 && c.tx < MAP_W && c.ty >= 0 && c.ty < MAP_H && map.ground[c.ty][c.tx] === 's') {
            const key = `${c.tx},${c.ty}`;
            const plot = state.plots[key];
            if (plot && plot.cropId) {
              const stage = getCropStage(plot.cropId, plot.growth);
              const def = CROPS[plot.cropId];
              if (stage === 3) {
                return { type: 'soil', tx: c.tx, ty: c.ty, label: `Cosechar ${def.name}` };
              }
              if (!plot.watered) {
                return { type: 'soil', tx: c.tx, ty: c.ty, label: `Regar ${def.name}` };
              }
              return { type: 'soil', tx: c.tx, ty: c.ty, label: `${def.name} (${plot.growth}/${def.daysToGrow} d)` };
            }
            const tool = HOTBAR[state.selectedSlot];
            if (plot && plot.tilled) {
              if (tool.cropId) return { type: 'soil', tx: c.tx, ty: c.ty, label: `Plantar ${CROPS[tool.cropId].name}` };
              if (tool.id === 'can' && !plot.watered) return { type: 'soil', tx: c.tx, ty: c.ty, label: 'Regar tierra' };
              return { type: 'soil', tx: c.tx, ty: c.ty, label: plot.watered ? 'Tierra regada' : 'Plantar o regar' };
            }
            return { type: 'soil', tx: c.tx, ty: c.ty, label: tool.id === 'hoe' ? 'Arar tierra' : 'Usar Azada [1]' };
          }
        }
      }

      return null;
    }

    function openDialogSafe(dlg) {
      keys.clear();
      touchVec = { x: 0, y: 0 };
      if (!dlg.open) dlg.showModal();
    }

    // --- Dialog Builders ---
    function openDialogue(name, role, text, extraAction = null) {
      document.getElementById('dlg-dialogue-name').textContent = name;
      document.getElementById('dlg-dialogue-role').textContent = role;
      document.getElementById('dlg-dialogue-text').textContent = text;
      const actionBtn = document.getElementById('dlg-dialogue-extra');
      if (extraAction) {
        actionBtn.hidden = false;
        actionBtn.textContent = extraAction.label;
        actionBtn.onclick = () => {
          dlgDialogue.close();
          extraAction.onClick();
        };
      } else {
        actionBtn.hidden = true;
        actionBtn.onclick = null;
      }
      window.VD_AUDIO.talk();
      openDialogSafe(dlgDialogue);
    }

    function renderShippingDialog() {
      const invList = document.getElementById('ship-inv-list');
      const boxList = document.getElementById('ship-box-list');
      const totalEl = document.getElementById('ship-total-preview');
      const depositAllBtn = document.getElementById('btn-ship-all');

      invList.innerHTML = '';
      boxList.innerHTML = '';
      let invCount = 0;
      let pendingGold = 0;

      Object.values(CROPS).forEach((crop) => {
        const have = state.inventory[crop.id] || 0;
        const inBox = state.shippingBox[crop.id] || 0;
        invCount += have;
        pendingGold += inBox * crop.sellPrice;

        // Inventory row
        const row = document.createElement('div');
        row.className = 'trade-row';
        row.innerHTML = `
          <div class="trade-item">
            <img src="${iconUrls[crop.id]}" alt="" />
            <div>
              <strong>${crop.name}</strong>
              <span class="muted">${crop.sellPrice} g c/u · Tienes ${have}</span>
            </div>
          </div>
          <button type="button" class="btn btn--primary" ${have === 0 ? 'disabled' : ''}>Enviar 1</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          if (state.inventory[crop.id] <= 0) return;
          state.inventory[crop.id] -= 1;
          state.shippingBox[crop.id] += 1;
          boxBounce = 1;
          window.VD_AUDIO.ship();
          saveState(state);
          updateHud();
          renderShippingDialog();
        });
        invList.appendChild(row);

        // Shipping box row
        if (inBox > 0) {
          const brow = document.createElement('div');
          brow.className = 'trade-row trade-row--box';
          brow.innerHTML = `
            <div class="trade-item">
              <img src="${iconUrls[crop.id]}" alt="" />
              <div>
                <strong>${crop.name} ×${inBox}</strong>
                <span class="muted">Subtotal: ${inBox * crop.sellPrice} g</span>
              </div>
            </div>
            <button type="button" class="btn btn--ghost">Sacar 1</button>
          `;
          brow.querySelector('button').addEventListener('click', () => {
            if (state.shippingBox[crop.id] <= 0) return;
            state.shippingBox[crop.id] -= 1;
            state.inventory[crop.id] += 1;
            window.VD_AUDIO.talk();
            saveState(state);
            updateHud();
            renderShippingDialog();
          });
          boxList.appendChild(brow);
        }
      });

      if (boxList.children.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty-hint';
        empty.textContent = 'La caja está vacía. Deposita tus cosechas y duerme para cobrar.';
        boxList.appendChild(empty);
      }

      depositAllBtn.disabled = invCount === 0;
      totalEl.textContent = `${pendingGold} g`;
    }

    document.getElementById('btn-ship-all').addEventListener('click', () => {
      let moved = 0;
      Object.keys(CROPS).forEach((id) => {
        const n = state.inventory[id] || 0;
        if (n > 0) {
          state.shippingBox[id] += n;
          state.inventory[id] = 0;
          moved += n;
        }
      });
      if (moved > 0) {
        boxBounce = 1;
        window.VD_AUDIO.ship();
        toast(`${moved} cultivo${moved === 1 ? '' : 's'} en la caja de envíos.`, 'success');
        saveState(state);
        updateHud();
        renderShippingDialog();
      }
    });

    function openShippingBox() {
      renderShippingDialog();
      openDialogSafe(dlgShipping);
    }

    function renderShopDialog() {
      const list = document.getElementById('shop-list');
      document.getElementById('shop-gold').textContent = `${state.gold} g`;
      list.innerHTML = '';

      Object.values(CROPS).forEach((crop) => {
        const have = state.seeds[crop.id] || 0;
        const canBuy = state.gold >= crop.seedPrice;
        const row = document.createElement('div');
        row.className = 'trade-row';
        row.innerHTML = `
          <div class="trade-item">
            <img src="${iconUrls['seed_' + crop.id]}" alt="" />
            <div>
              <strong>${crop.seedName}</strong>
              <span class="muted">${crop.desc} · Vende por ${crop.sellPrice} g · En bolsa: ${have}</span>
            </div>
          </div>
          <button type="button" class="btn btn--primary" ${canBuy ? '' : 'disabled'}>${crop.seedPrice} g</button>
        `;
        row.querySelector('button').addEventListener('click', () => {
          if (state.gold < crop.seedPrice) return;
          state.gold -= crop.seedPrice;
          state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
          window.VD_AUDIO.coin();
          saveState(state);
          updateHud();
          renderShopDialog();
          toast(`Compraste 1 ${crop.seedName}`, 'success');
        });
        list.appendChild(row);
      });
    }

    function openShop() {
      renderShopDialog();
      openDialogSafe(dlgShop);
    }

    function openBag() {
      const body = document.getElementById('bag-contents');
      body.innerHTML = '';
      const invRows = Object.values(CROPS).map((crop) => {
        const qty = state.inventory[crop.id] || 0;
        const seedQty = state.seeds[crop.id] || 0;
        return `
          <div class="trade-row">
            <div class="trade-item">
              <img src="${iconUrls[crop.id]}" alt="" />
              <div>
                <strong>${crop.name}</strong>
                <span class="muted">Cosechados: ${qty} (${crop.sellPrice} g c/u) · Semillas: ${seedQty}</span>
              </div>
            </div>
          </div>
        `;
      }).join(