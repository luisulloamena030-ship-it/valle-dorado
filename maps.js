// Crop definitions, maps (farm & town), collisions, and NPCs for Valle Dorado
(function () {
  const MAP_W = 24;
  const MAP_H = 16;
  const TILE = 16;

  const CROPS = {
    turnip: {
      id: 'turnip',
      name: 'Nabo',
      seedName: 'Semillas de Nabo',
      seedPrice: 10,
      sellPrice: 30,
      daysToGrow: 2, // 0 -> 1 -> 2 (mature)
      desc: 'Rápido · 2 días de riego',
      color: '#b66ed9',
    },
    carrot: {
      id: 'carrot',
      name: 'Zanahoria',
      seedName: 'Semillas de Zanahoria',
      seedPrice: 20,
      sellPrice: 65,
      daysToGrow: 3, // 0 -> 1 -> 2 -> 3 (mature)
      desc: 'Equilibrado · 3 días de riego',
      color: '#f58427',
    },
    pumpkin: {
      id: 'pumpkin',
      name: 'Calabaza',
      seedName: 'Semillas de Calabaza',
      seedPrice: 40,
      sellPrice: 135,
      daysToGrow: 4, // 0 -> 1 -> 2 -> 3 -> 4 (mature)
      desc: 'Valioso · 4 días de riego',
      color: '#e6a325',
    },
  };

  function fillRect(grid, x0, y0, w, h, val) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) {
          grid[y][x] = val;
        }
      }
    }
  }

  function makeBaseGround(fill = 'g') {
    return Array.from({ length: MAP_H }, () => Array(MAP_W).fill(fill));
  }

  function buildFarmMap() {
    const ground = makeBaseGround('g');

    // Dirt paths connecting farmhouse, garden, well, and east village road
    fillRect(ground, 3, 5, 3, 3, 'p');      // porch walk
    fillRect(ground, 5, 6, 19, 2, 'p');     // main east-west road to village
    fillRect(ground, 5, 8, 2, 4, 'p');      // side path to well
    fillRect(ground, 2, 10, 4, 2, 'p');     // well plaza
    fillRect(ground, 20, 7, 4, 3, 'p');     // wide entrance to town
    fillRect(ground, 7, 6, 10, 1, 'p');     // north garden path
    fillRect(ground, 7, 12, 10, 1, 'p');    // south garden path
    fillRect(ground, 7, 6, 1, 7, 'p');      // west garden path
    fillRect(ground, 16, 6, 1, 7, 'p');     // east garden path

    // Farmable soil plot (8 x 5 = 40 tiles)
    fillRect(ground, 8, 7, 8, 5, 's');

    // Cozy pond (lower right)
    fillRect(ground, 18, 11, 4, 3, 'w');

    // Borders & static colliders (pixel coords)
    const props = [
      // Top tree line
      { kind: 'tree', x: -6, y: -10, style: 0, col: { x: 2, y: 12, w: 18, h: 16 } },
      { kind: 'tree', x: 112, y: -14, style: 1, col: { x: 118, y: 8, w: 20, h: 14 } },
      { kind: 'tree', x: 156, y: -12, style: 0, col: { x: 162, y: 10, w: 20, h: 14 } },
      { kind: 'tree', x: 204, y: -10, style: 1, col: { x: 210, y: 12, w: 20, h: 14 } },
      { kind: 'tree', x: 256, y: -12, style: 0, col: { x: 262, y: 10, w: 20, h: 14 } },
      { kind: 'tree', x: 308, y: -10, style: 1, col: { x: 314, y: 12, w: 20, h: 14 } },
      { kind: 'tree', x: 350, y: -6, style: 0, col: { x: 356, y: 16, w: 20, h: 16 } },

      // Left edge trees
      { kind: 'tree', x: -8, y: 50, style: 1, col: { x: 0, y: 74, w: 18, h: 16 } },
      { kind: 'tree', x: -8, y: 110, style: 0, col: { x: 0, y: 134, w: 18, h: 16 } },
      { kind: 'tree', x: -6, y: 186, style: 0, col: { x: 2, y: 208, w: 18, h: 18 } },

      // Bottom edge trees & bushes
      { kind: 'tree', x: 34, y: 204, style: 1, col: { x: 40, y: 226, w: 20, h: 20 } },
      { kind: 'tree', x: 84, y: 208, style: 0, col: { x: 90, y: 230, w: 20, h: 20 } },
      { kind: 'bush', x: 144, y: 224, col: { x: 146, y: 230, w: 12, h: 10 } },
      { kind: 'bush', x: 186, y: 226, col: { x: 188, y: 232, w: 12, h: 10 } },
      { kind: 'rock', x: 232, y: 228, col: { x: 234, y: 233, w: 12, h: 10 } },
      { kind: 'tree', x: 350, y: 174, style: 0, col: { x: 356, y: 196, w: 20, h: 22 } },
      { kind: 'tree', x: 294, y: 212, style: 1, col: { x: 300, y: 234, w: 20, h: 20 } },

      // Decorative rocks & bushes near meadow
      { kind: 'bush', x: 290, y: 54, col: { x: 292, y: 60, w: 12, h: 10 } },
      { kind: 'rock', x: 250, y: 56, col: { x: 252, y: 61, w: 12, h: 10 } },
      { kind: 'bush', x: 176, y: 56, col: { x: 178, y: 62, w: 12, h: 10 } },
      { kind: 'rock', x: 24, y: 204, col: { x: 26, y: 209, w: 12, h: 10 } },

      // Farmhouse (player can sleep at front door!)
      { kind: 'houseFarm', x: 32, y: 14, col: { x: 36, y: 26, w: 56, h: 46 } },

      // Shipping Box next to porch
      { kind: 'shippingBox', x: 108, y: 60, col: { x: 110, y: 68, w: 20, h: 13 } },

      // Watering Well on lower-left
      { kind: 'well', x: 34, y: 140, col: { x: 38, y: 152, w: 20, h: 16 } },

      // Signpost pointing to village
      { kind: 'signpost', x: 320, y: 74, col: { x: 323, y: 83, w: 10, h: 8 }, text: '← Granja · Pueblo →' },

      // Warm lanterns
      { kind: 'lantern', x: 96, y: 62, col: { x: 99, y: 80, w: 6, h: 7 }, light: true },
      { kind: 'lantern', x: 342, y: 72, col: { x: 345, y: 90, w: 6, h: 7 }, light: true },
      { kind: 'lantern', x: 262, y: 160, col: { x: 265, y: 178, w: 6, h: 7 }, light: true },
    ];

    // Extra fence segments framing top edge of the farm
    const fences = [];
    for (let x = 6; x <= 23; x++) {
      if (x >= 10 && x <= 14) continue;
      fences.push({ x: x * TILE, y: 2 * TILE, kind: x % 4 === 0 ? 'post' : 'h' });
    }
    // Lower-right pond decorative fence post
    fences.push({ x: 17 * TILE, y: 10 * TILE, kind: 'post' });
    fences.push({ x: 22 * TILE, y: 10 * TILE, kind: 'post' });

    const interactables = [
      { id: 'door_sleep', x: 58, y: 68, w: 14, h: 16, label: 'Dormir', icon: 'sleep' },
      { id: 'shipping_box', x: 108, y: 62, w: 24, h: 22, label: 'Caja de envíos', icon: 'ship' },
      { id: 'well', x: 34, y: 146, w: 28, h: 24, label: 'Recargar regadera', icon: 'water' },
      { id: 'pond', x: 278, y: 166, w: 84, h: 64, label: 'Recargar regadera', icon: 'water' },
      { id: 'sign_farm', x: 318, y: 74, w: 20, h: 18, label: 'Cartel', icon: 'sign', text: '← Granja · Pueblo Valle Dorado →' },
    ];

    // Light sources for dusk/night warm glow
    const lights = [
      { x: 49, y: 62, r: 28 },   // farmhouse left window
      { x: 79, y: 62, r: 28 },   // farmhouse right window
      { x: 102, y: 68, r: 46 },  // porch lantern
      { x: 348, y: 78, r: 48 },  // road lantern
      { x: 268, y: 166, r: 44 }, // pond lantern
    ];

    const exits = [
      { x: 374, y: 104, w: 18, h: 56, to: 'town', spawnX: 28, spawnY: 126, dir: 'right' },
    ];

    return {
      id: 'farm',
      name: 'La Granja',
      ground,
      props,
      fences,
      interactables,
      lights,
      exits,
      npcs: [],
    };
  }

  function buildTownMap() {
    const ground = makeBaseGround('g');

    // Main road entering from the west (farm)
    fillRect(ground, 0, 7, 7, 3, 'p');
    // Cobblestone town plaza
    fillRect(ground, 7, 5, 11, 8, 'c');
    // Walkways to houses
    fillRect(ground, 8, 4, 2, 2, 'c');
    fillRect(ground, 15, 4, 2, 2, 'c');
    // East garden path
    fillRect(ground, 18, 7, 4, 2, 'p');

    const props = [
      // Border trees
      { kind: 'tree', x: -4, y: -8, style: 0, col: { x: 2, y: 14, w: 20, h: 16 } },
      { kind: 'tree', x: 38, y: -12, style: 1, col: { x: 44, y: 10, w: 20, h: 14 } },
      { kind: 'tree', x: 160, y: -14, style: 0, col: { x: 166, y: 8, w: 20, h: 14 } },
      { kind: 'tree', x: 292, y: -10, style: 1, col: { x: 298, y: 12, w: 20, h: 14 } },
      { kind: 'tree', x: 336, y: -8, style: 0, col: { x: 342, y: 14, w: 20, h: 14 } },
      { kind: 'tree', x: 348, y: 58, style: 1, col: { x: 354, y: 80, w: 20, h: 16 } },
      { kind: 'tree', x: 346, y: 128, style: 0, col: { x: 352, y: 150, w: 20, h: 16 } },
      { kind: 'tree', x: 340, y: 196, style: 1, col: { x: 346, y: 218, w: 20, h: 20 } },
      { kind: 'tree', x: 266, y: 212, style: 0, col: { x: 272, y: 234, w: 20, h: 18 } },
      { kind: 'tree', x: 170, y: 214, style: 1, col: { x: 176, y: 236, w: 20, h: 18 } },
      { kind: 'tree', x: 64, y: 210, style: 0, col: { x: 70, y: 232, w: 20, h: 18 } },
      { kind: 'tree', x: -6, y: 178, style: 1, col: { x: 2, y: 200, w: 18, h: 18 } },
      { kind: 'tree', x: -8, y: 42, style: 0, col: { x: 0, y: 66, w: 18, h: 16 } },

      // Town cottages
      { kind: 'houseTown', x: 86, y: 12, col: { x: 90, y: 24, w: 56, h: 46 } },
      { kind: 'houseShop', x: 214, y: 12, col: { x: 218, y: 24, w: 56, h: 46 } },

      // Mateo's Seed Stall
      { kind: 'stall', x: 236, y: 74, col: { x: 239, y: 86, w: 34, h: 18 } },

      // Plaza Fountain (animated!)
      { kind: 'fountain', x: 176, y: 118, col: { x: 179, y: 129, w: 26, h: 16 } },

      // Signpost pointing back to the farm
      { kind: 'signpost', x: 40, y: 82, col: { x: 43, y: 91, w: 10, h: 8 }, text: '← Granja · Plaza del Pueblo' },

      // Bushes & rocks
      { kind: 'bush', x: 158, y: 58, col: { x: 160, y: 64, w: 12, h: 10 } },
      { kind: 'bush', x: 294, y: 146, col: { x: 296, y: 152, w: 12, h: 10 } },
      { kind: 'bush', x: 112, y: 208, col: { x: 114, y: 214, w: 12, h: 10 } },
      { kind: 'rock', x: 312, y: 84, col: { x: 314, y: 89, w: 12, h: 10 } },

      // Plaza lanterns
      { kind: 'lantern', x: 76, y: 80, col: { x: 79, y: 98, w: 6, h: 7 }, light: true },
      { kind: 'lantern', x: 120, y: 176, col: { x: 123, y: 194, w: 6, h: 7 }, light: true },
      { kind: 'lantern', x: 256, y: 176, col: { x: 259, y: 194, w: 6, h: 7 }, light: true },
      { kind: 'lantern', x: 288, y: 76, col: { x: 291, y: 94, w: 6, h: 7 }, light: true },
    ];

    const fences = [];
    for (let x = 2; x <= 21; x++) {
      if (x >= 5 && x <= 17) continue;
      fences.push({ x: x * TILE, y: 3 * TILE, kind: x % 3 === 0 ? 'post' : 'h' });
    }

    const npcs = [
      {
        id: 'clara',
        name: 'Doña Clara',
        role: 'Alcaldesa del Pueblo',
        spriteKey: 'npcClara',
        x: 148,
        y: 138,
        homeX: 148,
        homeY: 138,
        dir: 'down',
        patrol: true,
      },
      {
        id: 'mateo',
        name: 'Mateo',
        role: 'Mercader de Semillas',
        spriteKey: 'npcMateo',
        x: 248,
        y: 108,
        homeX: 248,
        homeY: 108,
        dir: 'down',
        patrol: false,
      },
    ];

    const interactables = [
      { id: 'sign_town', x: 38, y: 82, w: 20, h: 18, label: 'Cartel', icon: 'sign', text: '← Volver a la Granja · Pueblo Valle Dorado' },
      { id: 'stall_shop', x: 234, y: 78, w: 44, h: 28, label: 'Tienda de semillas', icon: 'shop' },
    ];

    const lights = [
      { x: 103, y: 60, r: 28 },
      { x: 133, y: 60, r: 28 },
      { x: 231, y: 60, r: 28 },
      { x: 261, y: 60, r: 28 },
      { x: 82, y: 86, r: 52 },
      { x: 126, y: 182, r: 52 },
      { x: 262, y: 182, r: 52 },
      { x: 294, y: 82, r: 52 },
    ];

    const exits = [
      { x: -10, y: 104, w: 18, h: 56, to: 'farm', spawnX: 356, spawnY: 126, dir: 'left' },
    ];

    return {
      id: 'town',
      name: 'El Pueblo',
      ground,
      props,
      fences,
      interactables,
      lights,
      exits,
      npcs,
    };
  }

  function getClaraDialogue(state) {
    const totalHarvested = state.stats.harvested;
    const gold = state.gold;
    const lines = [
      `¡Hola! Qué alegría verte por Valle Dorado en el Día ${state.day}. La fuente siempre suena más bonita cuando hay visita.`,
      'Consejo de granjera: riega tus cultivos cada mañana. Solo las plantas regadas crecen al llegar el siguiente día.',
      totalHarvested > 0
        ? `¡Ya cosechaste ${totalHarvested} cultivo${totalHarvested === 1 ? '' : 's'}! Deposítalos en la Caja de Envíos junto a tu casa para cobrar al dormir.`
        : '¿Ya probaste la tierra frente a tu casa? Ara con la Azada [1], planta semillas [3-5] y riega con la Regadera [2].',
      gold >= 100
        ? `¡Vaya fortuna! Tienes ${gold} de oro. Mateo tiene semillas de Calabaza que rinden muchísimo.`
        : 'Las Calabazas tardan 4 días en crecer, pero pagan 135 de oro cada una en la Caja de Envíos. ¡Valen la espera!',
    ];
    return lines[(state.claraTalkIndex || 0) % lines.length];
  }

  window.VD_WORLD = {
    MAP_W,
    MAP_H,
    TILE,
    CROPS,
    buildMaps() {
      return {
        farm: buildFarmMap(),
        town: buildTownMap(),
      };
    },
    getClaraDialogue,
  };
})();
