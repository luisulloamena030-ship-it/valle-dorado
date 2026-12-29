// Procedural crisp pixel-art sprite atlas for Valle Dorado
// All sprites are drawn on offscreen canvases and scaled with imageSmoothingEnabled = false.

(function () {
  const TILE = 16;

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  function px(ctx, x, y, color, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  // Deterministic pseudo-random helper for tile textures
  function hash(x, y, seed = 1) {
    let n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function drawFromGrid(ctx, grid, palette, ox = 0, oy = 0) {
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && palette[ch]) {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
    }
  }

  function createGrassTile(variant) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    // Close harmonious base greens so grass reads as a lush meadow rather than a checkerboard
    const bases = ['#62a34c', '#60a14a', '#64a64e', '#5f9f49'];
    ctx.fillStyle = bases[variant % bases.length];
    ctx.fillRect(0, 0, TILE, TILE);

    // Subtle pixel grass blades & dither
    for (let i = 0; i < 12; i++) {
      const gx = Math.floor(hash(i, variant, 11) * TILE);
      const gy = Math.floor(hash(i, variant, 23) * TILE);
      px(ctx, gx, gy, i % 3 === 0 ? '#72b558' : '#559241', 1, 1);
    }

    if (variant === 1) {
      // Soft grass tuft
      px(ctx, 4, 10, '#4f893b');
      px(ctx, 5, 9, '#79bd5e');
      px(ctx, 6, 10, '#4f893b');
    } else if (variant === 2) {
      // Tiny white/yellow wildflower
      px(ctx, 10, 6, '#f7e47a');
      px(ctx, 10, 5, '#fff9e6');
      px(ctx, 9, 6, '#fff9e6');
      px(ctx, 11, 6, '#fff9e6');
      px(ctx, 10, 7, '#4c8639');
    } else if (variant === 3) {
      // Tiny pink blossom
      px(ctx, 4, 5, '#f29cb8');
      px(ctx, 3, 5, '#ffd7e4');
      px(ctx, 5, 5, '#ffd7e4');
      px(ctx, 4, 4, '#ffd7e4');
      px(ctx, 4, 6, '#487f35');
    }
    return c;
  }

  function createPathTile(variant) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#cfa972';
    ctx.fillRect(0, 0, TILE, TILE);
    for (let i = 0; i < 20; i++) {
      const gx = Math.floor(hash(i, variant, 37) * TILE);
      const gy = Math.floor(hash(i, variant, 51) * TILE);
      const col = i % 4 === 0 ? '#b78e59' : i % 3 === 0 ? '#ddb983' : '#c49b63';
      px(ctx, gx, gy, col, i % 5 === 0 ? 2 : 1, 1);
    }
    // Small pebbles
    px(ctx, 3, 4, '#a67f4d', 2, 1);
    px(ctx, 11, 12, '#e3c391', 2, 1);
    return c;
  }

  function createCobbleTile(variant) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#9c9385';
    ctx.fillRect(0, 0, TILE, TILE);
    const stones = [
      [1, 1, 6, 6], [8, 1, 7, 6],
      [1, 8, 4, 7], [6, 8, 6, 7], [13, 8, 2, 7]
    ];
    if (variant % 2 === 1) {
      stones.length = 0;
      stones.push([1, 1, 4, 6], [6, 1, 9, 6], [1, 8, 7, 7], [9, 8, 6, 7]);
    }
    stones.forEach(([x, y, w, h], i) => {
      const shade = ['#bbb2a3', '#b3aa9b', '#c4bbb0', '#aca394'][(i + variant) % 4];
      px(ctx, x, y, shade, w, h);
      px(ctx, x, y, '#d2cabd', w, 1);
      px(ctx, x, y + h - 1, '#92897b', w, 1);
    });
    return c;
  }

  function createWaterTile(frame) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#3b82b6';
    ctx.fillRect(0, 0, TILE, TILE);
    const shift = frame * 3;
    // Animated wave highlights
    px(ctx, (2 + shift) % 14, 3, '#64add9', 4, 1);
    px(ctx, (9 + shift) % 13, 7, '#7cc0e6', 3, 1);
    px(ctx, (4 - shift + 16) % 13, 11, '#58a0cd', 4, 1);
    px(ctx, (11 + shift) % 14, 14, '#2f6d9b', 3, 1);
    px(ctx, (1 + shift) % 14, 8, '#2f6d9b', 2, 1);
    return c;
  }

  function createSoilPlotBase() {
    // Untilled farmable soil (lighter soft earth with tiny clods)
    const { c, ctx } = makeCanvas(TILE, TILE);
    ctx.fillStyle = '#c2925b';
    ctx.fillRect(0, 0, TILE, TILE);
    // Border hint for plot readability
    px(ctx, 0, 0, '#ae7d47', 16, 1);
    px(ctx, 0, 15, '#ae7d47', 16, 1);
    px(ctx, 0, 0, '#ae7d47', 1, 16);
    px(ctx, 15, 0, '#ae7d47', 1, 16);
    for (let i = 0; i < 16; i++) {
      const gx = 1 + Math.floor(hash(i, 2, 91) * 14);
      const gy = 1 + Math.floor(hash(i, 3, 45) * 14);
      px(ctx, gx, gy, i % 2 === 0 ? '#b2824d' : '#cf9f68');
    }
    return c;
  }

  function createTilledSoil(watered) {
    const { c, ctx } = makeCanvas(TILE, TILE);
    const bg = watered ? '#5c3c24' : '#8f5d38';
    const furrow = watered ? '#3d2515' : '#6c4225';
    const ridge = watered ? '#734d30' : '#a87148';
    const edge = watered ? '#4a2f1c' : '#7b4d2b';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, TILE, TILE);
    px(ctx, 0, 0, edge, 16, 1);
    px(ctx, 0, 15, edge, 16, 1);
    px(ctx, 0, 0, edge, 1, 16);
    px(ctx, 15, 0, edge, 1, 16);

    // 3 horizontal furrows
    for (const fy of [3, 7, 11]) {
      px(ctx, 2, fy, ridge, 12, 1);
      px(ctx, 2, fy + 1, furrow, 12, 1);
      px(ctx, 2, fy + 2, watered ? '#4c301c' : '#7c4e2c', 12, 1);
    }
    if (watered) {
      // Subtle moisture sparkle pixels
      px(ctx, 4, 3, '#88a7bf');
      px(ctx, 11, 7, '#88a7bf');
      px(ctx, 6, 11, '#88a7bf');
    }
    return c;
  }

  function createFence(type) {
    // type: 'h' | 'v' | 'post'
    const { c, ctx } = makeCanvas(TILE, TILE);
    if (type === 'h' || type === 'post') {
      // Horizontal rails running continuously through posts
      px(ctx, 0, 6, '#a06f3e', 16, 2);
      px(ctx, 0, 10, '#8c5f33', 16, 2);
      px(ctx, 0, 6, '#be8b54', 16, 1);
      if (type === 'post') {
        // Vertical sturdy post
        px(ctx, 6, 3, '#6e4522', 4, 11);
        px(ctx, 7, 4, '#a67442', 2, 9);
        px(ctx, 6, 3, '#be8c57', 4, 1);
        px(ctx, 5, 13, 'rgba(0,0,0,0.22)', 6, 2);
      }
    } else {
      px(ctx, 6, 0, '#8c5f33', 4, 16);
      px(ctx, 7, 0, '#b5824d', 2, 16);
      px(ctx, 6, 6, '#5c381b', 4, 2);
    }
    return c;
  }

  function createTree(style = 0) {
    // 32x40 pixel lush cozy tree
    const { c, ctx } = makeCanvas(32, 40);
    // Ground shadow
    ctx.fillStyle = 'rgba(20,40,18,0.28)';
    ctx.fillRect(6, 32, 20, 6);
    ctx.fillRect(9, 31, 14, 8);
    // Trunk
    px(ctx, 13, 22, '#5f3b1e', 6, 13);
    px(ctx, 14, 22, '#7d4f2a', 3, 12);
    px(ctx, 12, 33, '#5f3b1e', 8, 2);
    px(ctx, 14, 27, '#4a2c15', 1, 2);

    const greens = style === 0
      ? ['#2d632c', '#3c8037', '#53a342', '#7bc458']
      : ['#2b5f4a', '#387d5e', '#4ea174', '#74c48f'];

    // Layered round canopy
    const blobs = [
      [8, 12, 16, 14, greens[0]],
      [4, 14, 24, 10, greens[0]],
      [6, 7, 20, 14, greens[1]],
      [10, 4, 12, 8, greens[1]],
      [7, 6, 16, 10, greens[2]],
      [9, 10, 14, 8, greens[2]],
      [10, 5, 8, 4, greens[3]],
      [7, 11, 5, 3, greens[3]],
      [19, 10, 4, 3, greens[3]]
    ];
    blobs.forEach(([x, y, w, h, col]) => px(ctx, x, y, col, w, h));

    // Tiny fruit/blossoms on tree
    if (style === 0) {
      px(ctx, 10, 15, '#e85d56', 2, 2);
      px(ctx, 21, 13, '#e85d56', 2, 2);
      px(ctx, 16, 19, '#e85d56', 2, 2);
    } else {
      px(ctx, 12, 14, '#f7e06b', 2, 2);
      px(ctx, 20, 10, '#f7e06b', 2, 2);
    }
    return c;
  }

  function createHouse(theme = 'farm') {
    // 64x64 pixel cottage
    const { c, ctx } = makeCanvas(64, 64);
    const roofDark = theme === 'farm' ? '#8c3b2c' : theme === 'shop' ? '#2c5b7a' : '#734b8a';
    const roofMid = theme === 'farm' ? '#b85038' : theme === 'shop' ? '#3d7ba3' : '#9462b0';
    const roofLight = theme === 'farm' ? '#d46b4c' : theme === 'shop' ? '#5ea0c9' : '#b282cc';
    const wall = theme === 'farm' ? '#f2dfb8' : theme === 'shop' ? '#f0e8d5' : '#ede1d0';
    const wallShade = '#d4bf96';

    // Shadow
    ctx.fillStyle = 'rgba(20,25,18,0.24)';
    ctx.fillRect(6, 56, 54, 7);

    // Chimney
    px(ctx, 45, 4, '#7d736a', 8, 14);
    px(ctx, 46, 4, '#9c9288', 4, 13);
    px(ctx, 44, 3, '#5e554d', 10, 2);

    // Roof base
    for (let i = 0; i < 20; i++) {
      const y = 8 + i;
      const x = Math.max(2, 18 - i);
      const w = 64 - x * 2;
      px(ctx, x, y, i % 4 === 0 ? roofDark : i < 5 ? roofLight : roofMid, w, 1);
    }
    // Roof overhang & tile ridges
    px(ctx, 2, 27, roofDark, 60, 4);
    for (let rx = 4; rx < 60; rx += 6) {
      px(ctx, rx, 28, roofMid, 4, 2);
      px(ctx, rx + 2, 20, roofLight, 2, 1);
      px(ctx, rx, 14, roofLight, 2, 1);
    }
    px(ctx, 18, 7, roofDark, 28, 2);

    // Walls
    px(ctx, 7, 31, wall, 50, 26);
    px(ctx, 7, 31, wallShade, 50, 3);
    // Timber framing
    px(ctx, 6, 30, '#6e4726', 3, 28);
    px(ctx, 55, 30, '#6e4726', 3, 28);
    px(ctx, 6, 56, '#6e4726', 52, 2);
    px(ctx, 6, 42, '#8a5d36', 52, 1);

    // Stone foundation
    px(ctx, 7, 54, '#8b8479', 50, 4);
    for (let sx = 8; sx < 55; sx += 7) {
      px(ctx, sx, 54, '#a69f94', 5, 3);
    }

    // Door (center-left)
    px(ctx, 26, 41, '#543318', 12, 17);
    px(ctx, 27, 42, '#8a562d', 10, 16);
    px(ctx, 28, 43, '#a66b3c', 8, 6);
    px(ctx, 28, 50, '#965d32', 8, 6);
    px(ctx, 34, 49, '#f5cc42', 2, 2); // brass knob
    // Porch step
    px(ctx, 24, 57, '#a89f92', 16, 3);

    // Windows (unlit glass - warm glow drawn dynamically at dusk/night)
    for (const wx of [12, 42]) {
      px(ctx, wx, 42, '#5c3c20', 10, 10);
      px(ctx, wx + 1, 43, '#7bb8db', 8, 8);
      px(ctx, wx + 1, 43, '#a8dbf5', 4, 3);
      px(ctx, wx + 4, 43, '#5c3c20', 2, 8);
      px(ctx, wx + 1, 46, '#5c3c20', 8, 2);
      // Flower box
      px(ctx, wx - 1, 52, '#734723', 12, 3);
      px(ctx, wx + 1, 51, '#53a342', 3, 2);
      px(ctx, wx + 5, 51, '#53a342', 4, 2);
      px(ctx, wx + 2, 50, '#f26d7d', 2, 2);
      px(ctx, wx + 7, 50, '#f5cf53', 2, 2);
    }

    // Small shop awning if shop
    if (theme === 'shop') {
      for (let i = 0; i < 48; i += 6) {
        px(ctx, 8 + i, 33, i % 12 === 0 ? '#d94d43' : '#fff5e6', 6, 4);
      }
      px(ctx, 8, 37, '#8f2e28', 48, 1);
    }

    return c;
  }

  function createShippingBox() {
    const { c, ctx } = makeCanvas(24, 22);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(2, 18, 20, 4);
    // Box body
    px(ctx, 2, 8, '#6e421e', 20, 12);
    px(ctx, 3, 9, '#a66d37', 18, 10);
    // Wood planks
    px(ctx, 3, 12, '#8c5729', 18, 1);
    px(ctx, 3, 16, '#8c5729', 18, 1);
    // Iron corners & bands
    px(ctx, 3, 9, '#4c5057', 2, 10);
    px(ctx, 19, 9, '#4c5057', 2, 10);
    px(ctx, 10, 10, '#e8bd41', 4, 3); // golden clasp
    // Hinged Lid
    px(ctx, 1, 3, '#5c3618', 22, 6);
    px(ctx, 2, 4, '#c28346', 20, 4);
    px(ctx, 2, 4, '#d99e62', 20, 1);
    px(ctx, 3, 4, '#565c63', 2, 4);
    px(ctx, 19, 4, '#565c63', 2, 4);
    return c;
  }

  function createWell() {
    const { c, ctx } = makeCanvas(28, 30);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(3, 25, 22, 4);
    // Stone base
    px(ctx, 4, 15, '#6e6a63', 20, 11);
    px(ctx, 5, 16, '#969086', 18, 9);
    px(ctx, 6, 17, '#3b82b6', 16, 4);
    px(ctx, 8, 18, '#7cc0e6', 5, 1);
    // Rim stones
    for (let x = 5; x < 22; x += 5) {
      px(ctx, x, 14, '#b8b1a4', 4, 2);
      px(ctx, x + 1, 20, '#857f75', 4, 2);
    }
    // Posts
    px(ctx, 4, 4, '#6e4522', 3, 14);
    px(ctx, 21, 4, '#6e4522', 3, 14);
    // Little roof
    px(ctx, 2, 2, '#8c3b2c', 24, 4);
    px(ctx, 4, 0, '#b85038', 20, 3);
    px(ctx, 6, 0, '#d46b4c', 16, 1);
    // Rope & bucket
    px(ctx, 13, 6, '#d1b586', 2, 7);
    px(ctx, 11, 11, '#784c24', 6, 4);
    px(ctx, 12, 11, '#3b82b6', 4, 1);
    return c;
  }

  function createFountain(frame) {
    const { c, ctx } = makeCanvas(32, 30);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(2, 25, 28, 4);
    // Outer stone basin
    px(ctx, 2, 12, '#7d776e', 28, 14);
    px(ctx, 3, 13, '#aba499', 26, 12);
    px(ctx, 5, 14, '#367eb5', 22, 8);
    // Animated water rings
    px(ctx, 7 + (frame % 2), 16, '#87ccf0', 6, 1);
    px(ctx, 19 - (frame % 2), 19, '#87ccf0', 6, 1);
    // Center pedestal
    px(ctx, 13, 7, '#b8b1a6', 6, 11);
    px(ctx, 14, 7, '#cfc8bc', 3, 10);
    px(ctx, 11, 6, '#aba499', 10, 3);
    // Water spout
    if (frame % 2 === 0) {
      px(ctx, 15, 2, '#a8e1ff', 2, 5);
      px(ctx, 12, 4, '#7ac6f0', 2, 2);
      px(ctx, 18, 4, '#7ac6f0', 2, 2);
      px(ctx, 10, 8, '#a8e1ff', 2, 6);
      px(ctx, 20, 8, '#a8e1ff', 2, 6);
    } else {
      px(ctx, 15, 1, '#c9efff', 2, 6);
      px(ctx, 11, 5, '#8dd0f5', 2, 2);
      px(ctx, 19, 5, '#8dd0f5', 2, 2);
      px(ctx, 9, 9, '#94d7fc', 2, 6);
      px(ctx, 21, 9, '#94d7fc', 2, 6);
    }
    return c;
  }

  function createLantern() {
    const { c, ctx } = makeCanvas(12, 26);
    px(ctx, 4, 22, 'rgba(0,0,0,0.22)', 5, 3);
    px(ctx, 5, 6, '#3c4047', 2, 18);
    px(ctx, 4, 22, '#3c4047', 4, 2);
    px(ctx, 3, 4, '#2e3238', 6, 2);
    px(ctx, 3, 6, '#f5d269', 6, 5);
    px(ctx, 4, 7, '#fff7cf', 4, 3);
    px(ctx, 3, 11, '#2e3238', 6, 1);
    px(ctx, 5, 2, '#3c4047', 2, 2);
    return c;
  }

  function createSignpost() {
    const { c, ctx } = makeCanvas(16, 18);
    px(ctx, 5, 15, 'rgba(0,0,0,0.22)', 6, 2);
    px(ctx, 7, 6, '#6e4522', 2, 10);
    px(ctx, 2, 2, '#593618', 12, 7);
    px(ctx, 3, 3, '#b8844c', 10, 5);
    px(ctx, 4, 4, '#6e4522', 6, 1);
    px(ctx, 4, 6, '#6e4522', 8, 1);
    return c;
  }

  function createStall() {
    // Seed market stall for Mateo
    const { c, ctx } = makeCanvas(40, 32);
    px(ctx, 2, 27, 'rgba(0,0,0,0.2)', 36, 4);
    // Counter
    px(ctx, 3, 16, '#6e421e', 34, 13);
    px(ctx, 4, 17, '#a66d37', 32, 10);
    px(ctx, 2, 14, '#c78c4e', 36, 3);
    // Seed pouches on counter
    px(ctx, 7, 11, '#e6d3ad', 5, 4); px(ctx, 8, 12, '#a25ec9', 3, 2); // turnip
    px(ctx, 16, 11, '#e6d3ad', 5, 4); px(ctx, 17, 12, '#eb8328', 3, 2); // carrot
    px(ctx, 25, 11, '#e6d3ad', 5, 4); px(ctx, 26, 12, '#e3a72b', 3, 2); // pumpkin
    // Poles
    px(ctx, 4, 4, '#6e421e', 2, 11);
    px(ctx, 34, 4, '#6e421e', 2, 11);
    // Striped awning
    for (let i = 0; i < 36; i += 6) {
      px(ctx, 2 + i, 2, i % 12 === 0 ? '#3f8c4a' : '#fff7e6', 6, 6);
    }
    px(ctx, 2, 8, '#285e30', 36, 1);
    return c;
  }

  function createBush() {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 2, 12, 'rgba(0,0,0,0.2)', 12, 3);
    px(ctx, 2, 6, '#2e632b', 12, 8);
    px(ctx, 3, 4, '#448c3a', 10, 8);
    px(ctx, 4, 5, '#64b04e', 7, 4);
    px(ctx, 5, 8, '#e85d68', 2, 2);
    px(ctx, 10, 6, '#e85d68', 2, 2);
    return c;
  }

  function createRock() {
    const { c, ctx } = makeCanvas(16, 16);
    px(ctx, 2, 12, 'rgba(0,0,0,0.22)', 12, 3);
    px(ctx, 2, 7, '#5c5e63', 12, 7);
    px(ctx, 4, 5, '#7c7f85', 8, 7);
    px(ctx, 5, 6, '#a0a4ab', 5, 3);
    return c;
  }

  // Crops: 4 stages (0: seed, 1: sprout, 2: growing, 3: mature/harvestable)
  function createCropSprite(cropId, stage) {
    const { c, ctx } = makeCanvas(16, 20);
    if (stage === 0) {
      // Seeds tucked in soil
      const col = cropId === 'turnip' ? '#e8d4ad' : cropId === 'carrot' ? '#e8b36d' : '#f2d98a';
      px(ctx, 4, 13, col, 2, 1);
      px(ctx, 9, 12, col, 2, 1);
      px(ctx, 7, 15, col, 2, 1);
      px(ctx, 11, 14, col, 1, 1);
      return c;
    }
    if (stage === 1) {
      // Tiny sprout
      px(ctx, 7, 13, '#4c9e3e', 2, 3);
      px(ctx, 5, 11, '#73cc58', 3, 2);
      px(ctx, 8, 11, '#64ba4c', 3, 2);
      return c;
    }
    if (cropId === 'turnip') {
      if (stage === 2) {
        px(ctx, 6, 12, '#ebe4f2', 4, 4);
        px(ctx, 6, 12, '#a768c4', 4, 2);
        px(ctx, 5, 7, '#4ca33c', 3, 5);
        px(ctx, 8, 6, '#65bf4f', 3, 6);
        px(ctx, 4, 8, '#7ad15e', 2, 3);
      } else {
        // Plump ripe purple-top turnip
        px(ctx, 4, 11, '#58346e', 8, 6);
        px(ctx, 5, 11, '#f5f0fa', 6, 5);
        px(ctx, 4, 11, '#b66ed9', 8, 3);
        px(ctx, 5, 10, '#cf94eb', 6, 2);
        px(ctx, 6, 13, '#ffffff', 2, 2);
        // Lush leafy crown
        px(ctx, 4, 5, '#429135', 3, 6);
        px(ctx, 7, 3, '#5fbf4b', 3, 7);
        px(ctx, 10, 5, '#429135', 3, 6);
        px(ctx, 6, 4, '#88db67', 2, 3);
      }
    } else if (cropId === 'carrot') {
      if (stage === 2) {
        px(ctx, 6, 13, '#eb862f', 4, 3);
        px(ctx, 4, 7, '#3f8f34', 3, 6);
        px(ctx, 7, 5, '#58b347', 2, 8);
        px(ctx, 9, 7, '#4ba33c', 3, 6);
      } else {
        // Bright orange carrot peeking out
        px(ctx, 5, 11, '#b85014', 6, 7);
        px(ctx, 6, 11, '#f58427', 4, 6);
        px(ctx, 6, 11, '#ffad54', 2, 4);
        px(ctx, 5, 13, '#d9691c', 3, 1);
        // Feathery greens
        px(ctx, 3, 4, '#419436', 3, 7);
        px(ctx, 6, 2, '#64c24f', 4, 9);
        px(ctx, 10, 4, '#419436', 3, 7);
        px(ctx, 5, 3, '#88db67', 2, 4);
      }
    } else if (cropId === 'pumpkin') {
      if (stage === 2) {
        // Vine + golden flower
        px(ctx, 2, 13, '#3c8532', 12, 3);
        px(ctx, 4, 10, '#58b347', 4, 4);
        px(ctx, 9, 9, '#58b347', 4, 4);
        px(ctx, 7, 8, '#f5cf42', 3, 3);
        px(ctx, 8, 9, '#d98f1a', 1, 1);
      } else {
        // Big ribbed pumpkin
        px(ctx, 1, 10, '#8f470c', 14, 8);
        px(ctx, 2, 9, '#d9761c', 12, 9);
        px(ctx, 3, 9, '#f2952c', 10, 8);
        px(ctx, 5, 10, '#ffb94f', 6, 5);
        // Ribs
        px(ctx, 5, 9, '#c46314', 1, 8);
        px(ctx, 10, 9, '#c46314', 1, 8);
        // Stem & leaf
        px(ctx, 7, 6, '#5c3c1b', 2, 4);
        px(ctx, 9, 7, '#58b347', 4, 2);
        px(ctx, 3, 7, '#429135', 3, 2);
      }
    }
    return c;
  }

  // Character builder: 16x22 pixel art sprite
  function createCharacterFrame(opts) {
    const { dir, step, hair, hat, shirt, overalls, skin, accent } = opts;
    const { c, ctx } = makeCanvas(16, 22);
    const bob = step === 0 ? 0 : 1;

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.24)';
    ctx.fillRect(4, 19, 8, 3);

    // Legs / boots
    const leftLegY = step === 1 ? 16 : 17;
    const rightLegY = step === 2 ? 16 : 17;
    px(ctx, 5, leftLegY, overalls, 2, 2);
    px(ctx, 9, rightLegY, overalls, 2, 2);
    px(ctx, 5, leftLegY + 2, '#4a2f1d', 2, 2);
    px(ctx, 9, rightLegY + 2, '#4a2f1d', 2, 2);

    // Torso
    px(ctx, 4, 11 + bob, shirt, 8, 6);
    px(ctx, 5, 12 + bob, overalls, 6, 5);
    px(ctx, 5, 11 + bob, overalls, 1, 2);
    px(ctx, 10, 11 + bob, overalls, 1, 2);
    if (accent && dir === 'down') {
      px(ctx, 6, 13 + bob, accent, 4, 2);
    }

    // Arms
    const armSwing = step === 1 ? -1 : step === 2 ? 1 : 0;
    if (dir === 'down' || dir === 'up') {
      px(ctx, 3, 12 + bob + armSwing, shirt, 1, 3);
      px(ctx, 3, 15 + bob + armSwing, skin, 1, 1);
      px(ctx, 12, 12 + bob - armSwing, shirt, 1, 3);
      px(ctx, 12, 15 + bob - armSwing, skin, 1, 1);
    } else if (dir === 'left') {
      px(ctx, 6, 12 + bob + armSwing, shirt, 2, 3);
      px(ctx, 6, 15 + bob + armSwing, skin, 2, 1);
    } else {
      px(ctx, 8, 12 + bob - armSwing, shirt, 2, 3);
      px(ctx, 8, 15 + bob - armSwing, skin, 2, 1);
    }

    // Head
    px(ctx, 4, 4 + bob, '#3d281c', 8, 7);
    px(ctx, 5, 5 + bob, skin, 6, 6);
    if (dir === 'down') {
      // Hair fringe
      px(ctx, 4, 4 + bob, hair, 8, 2);
      px(ctx, 4, 5 + bob, hair, 1, 3);
      px(ctx, 11, 5 + bob, hair, 1, 3);
      // Eyes & blush
      px(ctx, 6, 7 + bob, '#241a15', 1, 2);
      px(ctx, 9, 7 + bob, '#241a15', 1, 2);
      px(ctx, 5, 9 + bob, '#e89689', 1, 1);
      px(ctx, 10, 9 + bob, '#e89689', 1, 1);
    } else if (dir === 'up') {
      px(ctx, 4, 4 + bob, hair, 8, 7);
      px(ctx, 5, 5 + bob, hair, 6, 5);
    } else if (dir === 'left') {
      px(ctx, 5, 4 + bob, hair, 7, 2);
      px(ctx, 8, 5 + bob, hair, 4, 5);
      px(ctx, 6, 7 + bob, '#241a15', 1, 2);
      px(ctx, 5, 9 + bob, '#e89689', 1, 1);
   