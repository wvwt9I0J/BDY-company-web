/* ═══════════════════════════════════════════════════════════
   BDY SOFTWARE — Anime.js etkileşimleri
   ═══════════════════════════════════════════════════════════ */

/* ── ASCII GÖZ ──────────────────────────────────────────────
   Canvas üzerinde çizilir: her (stil, karakter) çifti bir kez
   önbelleğe (atlas) çizilir, sonra her karede sadece kopyalanır.
   Bu sayede binlerce DOM elemanı ve text-shadow yeniden
   oluşturulmaz; animasyon akıcı kalır.
   ─────────────────────────────────────────────────────────── */
(function () {
  const section = document.getElementById('iletisim');
  const canvas = document.getElementById('asciiEye');
  const artLayer = document.querySelector('.contact-eye');

  if (!section || !canvas || !artLayer || !canvas.getContext) return;

  const ctx = canvas.getContext('2d');
  const anime = window.anime;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (min, max) => min + Math.random() * (max - min);
  const spread = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  // [renk, parıltı rengi, parıltı yarıçapı (px)]
  const STYLES = [
    null,
    ['rgba(226,74,103,.72)', null, 0],        // 1  doku
    ['#7d1c35', null, 0],                     // 2  gölge
    ['#ff526d', 'rgba(255,50,82,.6)', 9],     // 3  kapak çizgisi
    ['#f1e9ed', 'rgba(255,240,247,.35)', 8],  // 4  göz akı
    ['#b7a3b2', null, 0],                     // 5  göz akı gölgesi
    ['#b72b4b', null, 0],                     // 6  damar
    ['#e53955', 'rgba(241,45,77,.55)', 8],    // 7  iris
    ['#ff8ea2', 'rgba(225,78,202,.6)', 8],    // 8  iris halkası
    ['#bf3d68', null, 0],                     // 9  iris lifi
    ['#ff7b88', null, 0],                     // 10 iris açık
    ['#941b37', null, 0],                     // 11 iris koyu
    ['#09070e', 'rgba(0,0,0,.8)', 8],         // 12 göz bebeği
    ['#fff7f4', '#ff8b98', 10],               // 13 parlama
    ['#c23a5c', null, 0],                     // 14 kirpik
    ['#5a1830', null, 0],                     // 15 kapak derisi
    ['#ffc6cf', 'rgba(255,170,190,.5)', 6],   // 16 ıslak alt kapak çizgisi
    ['#7a6676', null, 0],                     // 17 kapak altı gölgeli göz akı
    ['#d4566f', null, 0],                     // 18 iç göz köşesi
  ];
  const S = {
    texture: 1, shadow: 2, lid: 3, sclera: 4, scleraShadow: 5, vein: 6, iris: 7,
    irisRing: 8, irisLine: 9, irisLight: 10, irisDark: 11, pupil: 12, glint: 13,
    lash: 14, skin: 15, water: 16, scleraDim: 17, caruncle: 18,
  };

  const codes = text => Array.from(text, ch => ch.charCodeAt(0));
  const P = {
    texture: codes(' .,:;*+'),
    shadow: codes(' .,:;=+x#'),
    lid: codes(' .,:;-=+*/\\|'),
    sclera: codes(' .,:;!+*#%@'),
    iris: codes(' .,:;irsxX#%@'),
    irisRing: codes(' .:oO*'),
    pupil: codes(' .,:;-=+*#%@'),
  };
  const CH = ch => ch.charCodeAt(0);
  const pick = (pool, intensity) => pool[Math.floor(clamp(intensity, 0, 0.999) * pool.length)];
  const hash = value => {
    let h = value >>> 0;
    h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 3266489917) >>> 0;
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };

  /* ── Göz durumu ── */
  const eye = {
    gx: 0.04, gy: -0.03,   // irisin (bakışın) anlık konumu
    tx: 0.04, ty: -0.03,   // hedef bakış
    fx: 0.04, fy: -0.03,   // fiksasyon noktası
    mx: 0, my: 0,          // mikro sakkad sapması
    pupil: 0.46,
    blink: 0,
  };
  const pointer = { active: false, x: 0, y: 0, lastMove: 0 };
  let nextSaccade = 0;
  let nextMicro = 0;
  let nextBlink = performance.now() + rand(1200, 3200);
  let blinkStart = -1;

  /* ── Izgara ve ölçüler ── */
  let columns = 0;
  let rows = 0;
  let colX, rowY, colCurve, colLash, colU, colL, cellNoise, cellSeed;
  let dpr = 1;
  let cellW = 8;
  let cellH = 12;
  let fontPx = 14;
  let fontFamily = 'monospace';
  let atlas = null;
  let actx = null;
  let slotW = 0;
  let slotH = 0;
  let spriteIndex = null;
  let spriteCount = 0;
  const ATLAS_COLS = 24;
  const ATLAS_ROWS = 20;

  function buildGrid() {
    if (window.innerWidth <= 680) {
      columns = Math.min(120, Math.max(84, Math.floor(window.innerWidth / 4.2)));
      rows = Math.max(36, Math.min(48, Math.round(columns * 0.4)));
    } else {
      columns = Math.min(190, Math.max(120, Math.floor(window.innerWidth / 6)));
      rows = Math.max(48, Math.min(70, Math.round(columns * 0.38)));
    }

    colX = new Float32Array(columns);
    colCurve = new Float32Array(columns);
    colLash = new Float32Array(columns);
    colU = new Float32Array(columns);
    colL = new Float32Array(columns);
    rowY = new Float32Array(rows);
    cellNoise = new Float32Array(columns * rows);
    cellSeed = new Uint32Array(columns * rows);

    for (let c = 0; c < columns; c++) {
      const x = (c - (columns - 1) / 2) / (columns * 0.44);
      const absX = Math.abs(x);
      colX[c] = x;
      colCurve[c] = absX < 1 ? 0.76 * Math.pow(1 - Math.pow(absX, 1.55), 0.82) : 0;
      colLash[c] = hash(c * 2654435761 + 97);
    }
    for (let r = 0; r < rows; r++) {
      rowY[r] = (r - (rows - 1) / 2) / (rows * 0.47);
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const seed = (c * 374761393 + r * 668265263 + c * r * 1442695041) >>> 0;
        cellSeed[r * columns + c] = seed;
        cellNoise[r * columns + c] = (seed % 1000) / 1000;
      }
    }
  }

  function measure() {
    const style = getComputedStyle(canvas);
    fontPx = parseFloat(style.fontSize) || 12;
    fontFamily = style.fontFamily || 'monospace';
    const spacing = parseFloat(style.letterSpacing) || 0;
    const lineHeight = parseFloat(style.lineHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    ctx.font = `700 ${fontPx}px ${fontFamily}`;
    cellW = ctx.measureText('M').width + spacing;
    cellH = Number.isFinite(lineHeight) ? lineHeight : fontPx * 0.88;

    const cssW = Math.ceil(columns * cellW);
    const cssH = Math.ceil(rows * cellH);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    // Glyph atlası: her (stil, karakter) çifti parıltısıyla birlikte bir kez çizilir.
    const pad = Math.ceil(11 * dpr);
    slotW = Math.ceil(cellW * dpr) + pad * 2;
    slotH = Math.ceil(cellH * dpr) + pad * 2;
    atlas = atlas || document.createElement('canvas');
    atlas.width = slotW * ATLAS_COLS;
    atlas.height = slotH * ATLAS_ROWS;
    actx = atlas.getContext('2d');
    spriteIndex = new Int16Array(STYLES.length * 128).fill(-1);
    spriteCount = 0;
  }

  function sprite(style, code) {
    const key = style * 128 + code;
    let index = spriteIndex[key];
    if (index >= 0) return index;
    if (spriteCount >= ATLAS_COLS * ATLAS_ROWS) return -1;

    index = spriteCount++;
    const [color, glow, blur] = STYLES[style];
    const x = (index % ATLAS_COLS) * slotW;
    const y = Math.floor(index / ATLAS_COLS) * slotH;
    actx.save();
    actx.font = `700 ${fontPx * dpr}px ${fontFamily}`;
    actx.textAlign = 'center';
    actx.textBaseline = 'middle';
    actx.fillStyle = color;
    if (glow) {
      actx.shadowColor = glow;
      actx.shadowBlur = blur * dpr;
    }
    actx.fillText(String.fromCharCode(code), x + slotW / 2, y + slotH / 2);
    actx.restore();
    spriteIndex[key] = index;
    return index;
  }

  /* ── Hücre sınıflandırma ── */
  let outCode = 32;
  let frameGeo = null;

  function eyeball(x, y, absX, U, L, noise) {
    const g = frameGeo;
    const lidShade = clamp((y - U) / 0.22, 0, 1);       // üst kapağın gölgesi
    const lowShade = clamp((L - y) / 0.1, 0, 1);
    const shade = lidShade * (0.78 + 0.22 * lowShade);

    // Alt kapak üzerindeki ıslak parlama çizgisi
    if (L - y < 0.055 && noise > 0.6) {
      outCode = noise > 0.86 ? CH('-') : CH('.');
      return S.water;
    }

    const dx = x - g.gx;
    const dy = y - g.gy;
    const ex = dx / g.rx;
    const ey = dy / g.ry;
    const d = Math.sqrt(ex * ex + ey * ey);

    // Kornea yansıması (ışık sol üstten geliyor, iristen daha az hareket eder)
    if (d < 1.02) {
      const qx = (x - g.glintX) / 0.062;
      const qy = (y - g.glintY) / 0.092;
      const q = qx * qx + qy * qy;
      if (q < 1 && (q < 0.4 || noise > 0.3)) {
        outCode = q < 0.35 ? (noise > 0.5 ? CH('@') : CH('#')) : (noise > 0.6 ? CH('*') : CH('+'));
        return S.glint;
      }
      const sx = (x - g.glint2X) / 0.034;
      const sy = (y - g.glint2Y) / 0.05;
      if (sx * sx + sy * sy < 1 && noise > 0.35) {
        outCode = noise > 0.7 ? CH(':') : CH('.');
        return S.glint;
      }
    }

    if (d < g.pupilR) {
      if (d > g.pupilR - 0.05 && noise > 0.5) {
        outCode = pick(P.iris, 0.5 + noise * 0.4);
        return S.irisDark;
      }
      outCode = pick(P.pupil, 0.16 + noise * 0.36);
      return S.pupil;
    }

    if (d < 1) {
      const t = (d - g.pupilR) / (1 - g.pupilR);
      if (d > 0.86) {
        outCode = pick(P.iris, 0.44 + noise * 0.48);
        return S.irisDark;
      }
      if (d > 0.77 && noise > 0.18) {
        outCode = pick(P.irisRing, 0.36 + noise * 0.58);
        return S.irisRing;
      }
      // Lifler göz bebeğiyle birlikte esner (t göz bebeğine göre normalize)
      const angle = Math.atan2(ey, ex);
      const fiber = 0.5 + 0.5 * Math.sin(angle * 19 + Math.sin(angle * 5) * 2.2 + t * 2.6);
      if (t < 0.2 && fiber > 0.45 && noise > 0.35) {
        outCode = pick(P.irisRing, 0.45 + noise * 0.5);
        return S.irisLight;
      }
      if (fiber > 0.8 && noise > 0.2) {
        outCode = pick(P.iris, 0.4 + fiber * 0.5);
        return shade < 0.45 ? S.irisDark : S.irisLine;
      }
      if (fiber < 0.1 && t > 0.3 && noise > 0.3) {
        outCode = pick(P.iris, 0.5 + noise * 0.3);
        return S.irisDark;
      }
      outCode = pick(P.iris, 0.32 + noise * 0.5 + shade * 0.12);
      if (shade < 0.45) return S.irisDark;
      return noise * 0.7 + shade * 0.3 > 0.62 ? S.irisLight : S.iris;
    }

    // Göz akı
    if (x < -0.84 && noise > 0.25) {
      outCode = pick(P.sclera, 0.5 + noise * 0.4);
      return S.caruncle;
    }
    const vein = Math.abs(Math.sin(x * 13 + y * 7) * Math.sin(y * 18 - x * 3));
    if (absX > 0.34 && vein > 0.94 && noise > 0.24) {
      outCode = noise > 0.76 ? CH('/') : CH('.');
      return S.vein;
    }
    const v = (y - U) / Math.max(L - U, 0.001);
    const center = 1 - Math.abs(v - 0.5) * 2;
    const sphere = 1 - absX * absX * 0.55;
    outCode = pick(P.sclera, 0.24 + sphere * 0.26 * shade + center * 0.24 + noise * 0.2);
    if (shade < 0.35) return S.scleraDim;
    return noise > 0.79 ? S.sclera : S.scleraShadow;
  }

  function classify(c, x, y, noise, seed, time) {
    const absX = Math.abs(x);
    const absY = Math.abs(y);
    const k = colCurve[c];

    if (absX < 1.08) {
      const U = colU[c];
      const L = colL[c];
      const du = y - U;
      const dl = y - L;

      // Üst kapak çizgisi
      if (du > -0.05 && du < 0.035) {
        outCode = pick(P.lid, 0.48 + noise * 0.5);
        return S.lid;
      }
      // Alt kapak çizgisi
      if (dl > -0.02 && dl < 0.05) {
        outCode = pick(P.lid, 0.4 + noise * 0.45);
        return noise > 0.3 ? S.lid : S.shadow;
      }
      // Göz küresi
      if (absX < 1 && du >= 0.035 && dl <= -0.02) {
        return eyeball(x, y, absX, U, L, noise);
      }
      // Üst kapak: kirpikler + deri
      if (du <= -0.05) {
        const lashLength = 0.1 * (1 - absX * absX) * (1 - frameGeo.blink * 0.45);
        if (du > -0.05 - lashLength && absX > 0.12 && absX < 0.96 && colLash[c] > 0.42) {
          outCode = x < -0.28 ? CH('\\') : x > 0.28 ? CH('/') : CH('|');
          return S.lash;
        }
        const crease = -k * 1.08 - 0.2;
        if (y > crease) {
          // Göz kapanırken göz küresinin üstünü örten kapak derisi
          if (y > -k * frameGeo.upperOpen + 0.02) {
            if (noise > 0.26) {
              outCode = pick(P.shadow, 0.3 + noise * 0.55);
              return noise > 0.9 ? S.shadow : S.skin;
            }
            return 0;
          }
          if (noise > 0.32) {
            outCode = pick(P.shadow, 0.28 + noise * 0.65);
            return noise > 0.72 ? S.lid : S.shadow;
          }
          return 0;
        }
      }
      // Alt kapak altı
      if (dl >= 0.05 && y < k * 0.92 + 0.2 && noise > 0.32) {
        outCode = pick(P.shadow, 0.28 + noise * 0.65);
        return noise > 0.72 ? S.lid : S.shadow;
      }
    }

    // Etraftaki dağınık doku — yavaşça yanıp söner
    if (absX < 1.36 && absY < 1.2) {
      const tick = Math.floor(time * 0.7 + noise * 11);
      const n = hash(seed ^ Math.imul(tick, 2654435761));
      if (n > 0.935) {
        outCode = pick(P.texture, (n - 0.935) / 0.065);
        return S.texture;
      }
    }

    return 0;
  }

  /* ── Çizim ── */
  function render(time) {
    const { gx, gy, blink } = eye;
    const upperOpen = clamp(1 - gy * 0.8, 0.86, 1.08) * 0.97;   // aşağı bakınca üst kapak iner
    const lowerOpen = clamp(1 + gy * 0.4, 0.94, 1.02);          // yukarı bakınca alt kapak hafif kalkar
    frameGeo = {
      gx, gy, blink, upperOpen,
      rx: 0.38 * (1 - Math.abs(gx) * 1.1),   // yana bakınca iris daralır (perspektif)
      ry: 0.58 * (1 - Math.abs(gy) * 0.5),
      pupilR: eye.pupil,
      glintX: gx * 0.75 - 0.11,
      glintY: gy * 0.75 - 0.2,
      glint2X: gx * 0.75 + 0.14,
      glint2Y: gy * 0.75 + 0.19,
    };

    // Kapaklar göz kırparken ortanın biraz altında buluşur
    for (let c = 0; c < columns; c++) {
      const k = colCurve[c];
      colU[c] = lerp(-k * upperOpen, k * 0.2, blink);
      colL[c] = lerp(k * 0.92 * lowerOpen, k * 0.2, blink);
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cw = cellW * dpr;
    const ch = cellH * dpr;
    const offX = cw / 2 - slotW / 2;
    const offY = ch / 2 - slotH / 2;

    for (let r = 0; r < rows; r++) {
      const y = rowY[r];
      const dy = Math.round(r * ch + offY);
      const base = r * columns;
      for (let c = 0; c < columns; c++) {
        const i = base + c;
        const style = classify(c, colX[c], y, cellNoise[i], cellSeed[i], time);
        if (!style || outCode === 32) continue;
        const index = sprite(style, outCode);
        if (index < 0) continue;
        ctx.drawImage(
          atlas,
          (index % ATLAS_COLS) * slotW, Math.floor(index / ATLAS_COLS) * slotH, slotW, slotH,
          Math.round(c * cw + offX), dy, slotW, slotH,
        );
      }
    }
  }

  /* ── Hareket ── */
  function triggerBlink(now) {
    if (blinkStart >= 0) return;
    blinkStart = now;
    // Bazen arka arkaya iki kez kırpar
    nextBlink = now + (Math.random() < 0.16 ? 360 : rand(2400, 6200));
  }

  function blinkValue(now) {
    if (blinkStart < 0) return 0;
    const elapsed = now - blinkStart;
    if (elapsed < 0) return 0;
    if (elapsed < 75) return (elapsed / 75) ** 2;               // hızlı kapanış
    if (elapsed < 115) return 1;
    if (elapsed < 300) return (1 - (elapsed - 115) / 185) ** 2; // daha yavaş açılış
    blinkStart = -1;
    return 0;
  }

  function update(now, dt) {
    const following = pointer.active && now - pointer.lastMove < 1800;

    if (following) {
      eye.fx = pointer.x;
      eye.fy = pointer.y;
      nextSaccade = now + rand(500, 1200);
    } else if (now >= nextSaccade) {
      // Sakkad: göz ani bir sıçramayla yeni bir noktaya bakar ve orada durur
      const cx = pointer.active ? pointer.x : 0.02;
      const cy = pointer.active ? pointer.y : -0.02;
      const range = pointer.active ? 0.05 : 1;
      const fx = clamp(cx + spread() * 0.13 * range, -0.16, 0.16);
      const fy = clamp(cy + spread() * 0.08 * range, -0.11, 0.11);
      const amplitude = Math.hypot(fx - eye.fx, fy - eye.fy);
      eye.fx = fx;
      eye.fy = fy;
      nextSaccade = now + rand(650, 2600);
      if (amplitude > 0.1 && Math.random() < 0.3) triggerBlink(now + 30);
    }

    if (now >= nextMicro) {
      eye.mx = rand(-0.012, 0.012);
      eye.my = rand(-0.008, 0.008);
      nextMicro = now + rand(260, 820);
    }

    eye.tx = eye.fx + eye.mx * (following ? 0.4 : 1);
    eye.ty = eye.fy + eye.my * (following ? 0.4 : 1);

    const rate = following ? 13 : 30;
    const ease = 1 - Math.exp(-rate * dt);
    eye.gx += (eye.tx - eye.gx) * ease;
    eye.gy += (eye.ty - eye.gy) * ease;

    // Göz bebeği: ilgiyle büyür, sürekli hafifçe nefes alır (hippus)
    const t = now / 1000;
    const pupilTarget = (pointer.active ? 0.53 : 0.45)
      + 0.02 * Math.sin(t * 1.1) + 0.012 * Math.sin(t * 2.9 + 1.3);
    eye.pupil += (pupilTarget - eye.pupil) * (1 - Math.exp(-2.4 * dt));

    if (now >= nextBlink) triggerBlink(now);
    eye.blink = blinkValue(now);
  }

  /* ── Döngü ── */
  let running = false;
  let visible = false;
  let frameId = 0;
  let lastDraw = 0;
  let minInterval = window.innerWidth <= 680 ? 33 : 0;
  let costAvg = 0;

  function frame(now) {
    if (!running) return;
    frameId = requestAnimationFrame(frame);
    const elapsed = now - lastDraw;
    if (elapsed < minInterval - 2) return;
    lastDraw = now;

    update(now, Math.min(elapsed / 1000, 0.05));
    const start = performance.now();
    render(now / 1000);
    // Yavaş cihazlarda kare hızını otomatik olarak 30 fps'e düşür
    costAvg = costAvg * 0.92 + (performance.now() - start) * 0.08;
    if (costAvg > 9) minInterval = 33;
    else if (costAvg < 4 && window.innerWidth > 680) minInterval = 0;
  }

  function start() {
    if (running || reduceMotion || !visible || document.hidden) return;
    running = true;
    lastDraw = performance.now();
    frameId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function setup() {
    buildGrid();
    measure();
    render(performance.now() / 1000);
  }

  setup();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measure();
      render(performance.now() / 1000);
    });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(setup, 140);
  });

  if (reduceMotion) return;

  if (anime) {
    anime.animate(artLayer, {
      opacity: [0.66, 0.8],
      y: [18, 0],
      duration: 900,
      ease: 'out(3)',
      autoplay: anime.onScroll({
        target: '#iletisim',
        enter: 'bottom bottom',
        leave: 'top 20%',
        sync: true,
      }),
    });
  } else {
    console.error('[bdy] Anime.js yüklenemedi. vendor/animejs/anime.umd.min.js dosyasını kontrol edin.');
  }

  section.addEventListener('pointermove', event => {
    const bounds = canvas.getBoundingClientRect();
    const dx = event.clientX - (bounds.left + bounds.width / 2);
    const dy = event.clientY - (bounds.top + bounds.height / 2);
    pointer.active = true;
    pointer.x = clamp(dx / (window.innerWidth * 0.5), -1, 1) * 0.17;
    pointer.y = clamp(dy / (window.innerHeight * 0.5), -1, 1) * 0.12;
    pointer.lastMove = performance.now();
  });

  section.addEventListener('pointerleave', () => {
    pointer.active = false;
    nextSaccade = performance.now() + rand(200, 600);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else stop();
    }).observe(section);
  } else {
    visible = true;
    start();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
})();

(function () {
  const section = document.getElementById('ortaklar');
  const cards = section ? [...section.querySelectorAll('.partner-card')] : [];
  const faces = cards.map(card => card.querySelector('.partner-card__face')).filter(Boolean);
  const orbits = section ? [...section.querySelectorAll('.partner-avatar-orbit')] : [];
  const scans = section ? [...section.querySelectorAll('.partner-card-scan')] : [];
  const anime = window.anime;

  if (!section || !faces.length || !anime || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const { animate, stagger } = anime;
  const faceAnimation = animate(faces, {
    y: [28, 0],
    rotateX: [12, 0],
    duration: 900,
    delay: stagger(140),
    ease: 'out(3)',
    autoplay: false,
  });
  const orbitAnimation = orbits.length ? animate(orbits, {
    rotate: [0, 360],
    duration: 16000,
    delay: stagger(700),
    ease: 'linear',
    loop: true,
    autoplay: false,
  }) : null;
  const scanAnimation = scans.length ? animate(scans, {
    y: ['-24px', '380px'],
    opacity: [0.08, 0.72, 0.08],
    duration: 2600,
    delay: stagger(850),
    ease: 'linear',
    loop: true,
    autoplay: false,
  }) : null;

  const playMotion = () => {
    faceAnimation.play();
    orbitAnimation?.play();
    scanAnimation?.play();
  };
  if ('IntersectionObserver' in window) {
    let introPlayed = false;
    const motionObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        if (!introPlayed) {
          faceAnimation.play();
          introPlayed = true;
        }
        orbitAnimation?.play();
        scanAnimation?.play();
      } else {
        orbitAnimation?.pause();
        scanAnimation?.pause();
      }
    }, { threshold: 0.12 });
    motionObserver.observe(section);
  } else {
    playMotion();
  }

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    cards.forEach(card => {
      const avatar = card.querySelector('.partner-avatar');

      card.addEventListener('pointerenter', () => {
        card.classList.add('is-active');
        if (avatar) {
          animate(avatar, {
            translateX: [0, -3, 2, 0],
            opacity: [1, 0.72, 1],
            duration: 260,
            ease: 'out(3)',
          });
        }
      });

      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty('--partner-tilt-x', `${((0.5 - y) * 7).toFixed(2)}deg`);
        card.style.setProperty('--partner-tilt-y', `${((x - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty('--partner-glow-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--partner-glow-y', `${(y * 100).toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-active');
        card.style.setProperty('--partner-tilt-x', '0deg');
        card.style.setProperty('--partner-tilt-y', '0deg');
        card.style.setProperty('--partner-glow-x', '50%');
        card.style.setProperty('--partner-glow-y', '22%');
      });
    });
  }
})();
