/* ═══════════════════════════════════════════════════════════
   BDY SOFTWARE — main.js
   Canlı veri: GitHub (resmî API) + Instagram (en iyi çaba)
   Her şey tarayıcıda çalışır, sunucu gerekmez.
   ═══════════════════════════════════════════════════════════ */

const CONFIG = {
  githubUser: 'wvwt9I0Jgh',
  githubUsers: ['wvwt9I0Jgh', 'wvwt9I0J'],
  instagramUser: 'bdysoftwareco',
  // Pazarlama sitesinde görünmesini istemediğimiz depolar:
  hideRepos: ['wvwt9I0Jgh', 'wvwt9I0J', 'aaaa', 'aaaaaaaaa', 'gelcek'],
  maxRepos: 9,
  cacheTTL: 10 * 60 * 1000, // 10 dk
};

/* ── küçük yardımcılar ── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function readCache(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    if (raw && Date.now() - raw.t < CONFIG.cacheTTL) return raw.v;
  } catch (_) { /* yoksay */ }
  return null;
}
function writeCache(key, v) {
  try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch (_) { /* yoksay */ }
}
function readCacheEvenIfStale(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    return raw?.v || null;
  } catch (_) { return null; }
}

/* ═══════════ BOOT EKRANI ═══════════ */
(function boot() {
  const overlay = $('#boot');
  const video = $('#bootVideo');
  const canvas = $('#bootAscii');
  const skipButton = $('#bootSkip');
  if (!overlay || !video || !canvas || !skipButton) return;

  const storageKey = 'bdy_intro_seen';
  let cleanup = () => {};
  const wasSeen = () => {
    try {
      if (localStorage.getItem(storageKey) === '1') return true;
    } catch (_) { /* storage may be unavailable */ }
    try {
      return sessionStorage.getItem(storageKey) === '1';
    } catch (_) { return false; }
  };
  const markSeen = () => {
    try { localStorage.setItem(storageKey, '1'); } catch (_) { /* storage may be unavailable */ }
    try { sessionStorage.setItem(storageKey, '1'); } catch (_) { /* storage may be unavailable */ }
  };
  const finish = () => {
    if (overlay.classList.contains('done')) return;
    overlay.classList.add('done');
    video.pause();
    cleanup();
    markSeen();
    window.setTimeout(() => overlay.remove(), 700);
    startTyping();
  };

  if (wasSeen() || reducedMotion) {
    finish();
    return;
  }

  const context = canvas.getContext('2d');
  if (!context) {
    finish();
    return;
  }

  const sample = document.createElement('canvas');
  const sampleContext = sample.getContext('2d', { willReadFrequently: true });
  if (!sampleContext) {
    finish();
    return;
  }

  const shades = " .'`^,:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
  let lastFrame = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  let columns = 0;
  let rows = 0;
  let cellWidth = 0;
  let cellHeight = 0;
  let offsetX = 0;
  let offsetY = 0;
  let fontSize = 0;

  const resize = () => {
    const vv = window.visualViewport;
    viewWidth = Math.round(vv ? vv.width : window.innerWidth);
    viewHeight = Math.round(vv ? vv.height : window.innerHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewWidth * ratio);
    canvas.height = Math.round(viewHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const isMobile = viewWidth < 680;
    fontSize = isMobile
      ? Math.max(6.5, Math.min(8.5, viewWidth / 56))
      : Math.max(9.5, Math.min(12.5, viewWidth / 128));
    cellWidth = fontSize * 0.6;
    cellHeight = fontSize * 0.96;

    columns = Math.max(48, Math.min(isMobile ? 110 : 210, Math.floor(viewWidth / cellWidth)));
    rows = Math.max(24, Math.min(isMobile ? 120 : 120, Math.floor(viewHeight / cellHeight)));
    offsetX = (viewWidth - columns * cellWidth) / 2;
    offsetY = (viewHeight - rows * cellHeight) / 2;

    sample.width = columns;
    sample.height = rows;
    sampleContext.imageSmoothingEnabled = true;
    context.font = `700 ${fontSize}px "JetBrains Mono", Consolas, monospace`;
    context.textBaseline = 'top';
  };

  const render = timestamp => {
    if (overlay.classList.contains('done')) return;
    window.requestAnimationFrame(render);
    if (
      timestamp - lastFrame < 42 ||
      video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
      !video.videoWidth ||
      !video.videoHeight
    ) return;
    lastFrame = timestamp;

    sampleContext.clearRect(0, 0, columns, rows);
    const srcAspect = video.videoWidth / video.videoHeight;
    const gridAspect = (columns * cellWidth) / (rows * cellHeight);
    let drawCols = columns;
    let drawRows = rows;
    if (srcAspect > gridAspect) {
      drawRows = (columns * cellWidth) / (srcAspect * cellHeight);
    } else {
      drawCols = (rows * cellHeight * srcAspect) / cellWidth;
    }
    sampleContext.drawImage(
      video,
      (columns - drawCols) / 2,
      (rows - drawRows) / 2,
      drawCols,
      drawRows
    );
    const pixels = sampleContext.getImageData(0, 0, columns, rows).data;
    context.clearRect(0, 0, viewWidth, viewHeight);

    const shadeLen = shades.length;
    for (let row = 0; row < rows; row++) {
      const py = offsetY + row * cellHeight;
      for (let column = 0; column < columns; column++) {
        const offset = (row * columns + column) * 4;
        const red = pixels[offset];
        const green = pixels[offset + 1];
        const blue = pixels[offset + 2];
        const brightness = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;
        if (brightness < 0.06) continue;

        const lum = Math.pow(brightness, 0.85);
        const shadeIndex = Math.min(shadeLen - 1, Math.floor(lum * shadeLen));
        const r = Math.min(255, Math.round(red * 1.12));
        const g = Math.min(255, Math.round(green * 1.12));
        const b = Math.min(255, Math.round(blue * 1.12));
        context.fillStyle = `rgb(${r},${g},${b})`;
        context.fillText(shades[shadeIndex], offsetX + column * cellWidth, py);
      }
    }
  };

  resize();
  const handleResize = () => resize();
  const handleKeydown = event => {
    if (event.key === 'Escape') finish();
  };
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', handleResize);
  window.visualViewport?.addEventListener('resize', handleResize);
  document.addEventListener('keydown', handleKeydown);
  cleanup = () => {
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('orientationchange', handleResize);
    window.visualViewport?.removeEventListener('resize', handleResize);
    document.removeEventListener('keydown', handleKeydown);
  };
  skipButton.addEventListener('click', finish);
  video.addEventListener('ended', finish, { once: true });
  video.addEventListener('error', finish, { once: true });

  window.requestAnimationFrame(render);
  video.muted = true;
  video.playsInline = true;
  video.playbackRate = 1.6;
  video.play().catch(finish);
})();

/* ═══════════ NAV ═══════════ */
(function nav() {
  const btn = $('#navToggle'), links = $('#navLinks');
  if (btn && links) {
    btn.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', e => {
      if (e.target.tagName === 'A') { links.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }

  const ghMenu = $('#ghMenu'), ghBtn = $('#ghMenuBtn');
  if (ghMenu && ghBtn) {
    ghBtn.addEventListener('click', e => {
      e.stopPropagation();
      const open = ghMenu.classList.toggle('open');
      ghBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', e => {
      if (!ghMenu.contains(e.target)) {
        ghMenu.classList.remove('open');
        ghBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        ghMenu.classList.remove('open');
        ghBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();

/* ═══════════ YAZI YAZMA EFEKTİ ═══════════ */
function typeInto(el, text, speed = 34) {
  if (!el) return Promise.resolve();
  if (reducedMotion) { el.textContent = text; return Promise.resolve(); }
  return new Promise(res => {
    let i = 0;
    (function tick() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, speed + Math.random() * 26);
      else res();
    })();
  });
}
function startTyping() {
  // iletişim bölümündeki satır, görünür olunca yazılsın
  const c = $('#typedContact');
  if (c) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      typeInto(c, 'bdy --contact --now');
      return;
    }
    const io = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { typeInto(c, 'bdy --contact --now'); io.disconnect(); }
    }, { threshold: .4 });
    io.observe(c);
  }
}

/* ═══════════ SCROLL REVEAL + SAYAÇLAR ═══════════ */
(function reveal() {
  const els = $$('.reveal');
  if (reducedMotion || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach((en, i) => {
      if (en.isIntersecting) {
        setTimeout(() => en.target.classList.add('in'), i * 70);
        io.unobserve(en.target);
      }
    });
  }, { threshold: .12 });
  els.forEach(e => io.observe(e));
})();

(function counters() {
  const els = $$('.c-num');
  if (!els.length) return;
  const run = el => {
    const suffix = el.dataset.suffix || '';
    if (reducedMotion) { el.textContent = (+el.dataset.count || 0) + suffix; return; }
    const t0 = performance.now(), dur = 1300;
    (function frame(t) {
      const target = +el.dataset.count || 0;
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  };
  if (reducedMotion || !('IntersectionObserver' in window)) {
    els.forEach(run);
    return;
  }
  const io = new IntersectionObserver(es => {
    es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
  }, { threshold: .5 });
  els.forEach(e => io.observe(e));
})();

/* ═══════════ GITHUB — CANLI ═══════════ */
const LANG_COLORS = {
  Python: '#3572A5', TypeScript: '#3178c6', JavaScript: '#f1e05a', HTML: '#e34c26',
  CSS: '#563d7c', 'Jupyter Notebook': '#DA5B0B', Java: '#b07219', 'C++': '#f34b7d',
  C: '#555555', 'C#': '#178600', Go: '#00ADD8', Shell: '#89e051', PHP: '#4F5D95',
  Ruby: '#701516', Kotlin: '#A97BFF', Rust: '#dea584', Vue: '#41b883', Dart: '#00B4AB',
  Swift: '#F05138', default: '#8b98ad',
};

async function fetchGithub(force = false) {
  if (!force) {
    const c = readCache('bdy_gh_v2');
    if (c) return c;
  }
  const accounts = CONFIG.githubUsers?.length ? CONFIG.githubUsers : [CONFIG.githubUser];
  const headers = { Accept: 'application/vnd.github+json' };

  const results = await Promise.allSettled(
    accounts.map(async username => {
      const base = `https://api.github.com/users/${username}`;
      const [uRes, rRes] = await Promise.all([
        timeoutFetch(base, { headers }),
        timeoutFetch(`${base}/repos?sort=pushed&per_page=100`, { headers }),
      ]);
      if (!uRes.ok || !rRes.ok) throw new Error(`github api ${username} ${uRes.status}/${rRes.status}`);
      return { user: await uRes.json(), repos: await rRes.json() };
    })
  );

  const succeeded = results.filter(r => r.status === 'fulfilled').map(r => r.value);
  if (!succeeded.length) {
    const firstErr = results.find(r => r.status === 'rejected')?.reason;
    throw firstErr || new Error('github api error');
  }

  const users = succeeded.map(s => s.user);
  const totalPublicRepos = users.reduce((sum, u) => sum + (u.public_repos || 0), 0);
  const latestUpdatedAt = users
    .map(u => u.updated_at)
    .filter(Boolean)
    .sort((a, b) => new Date(b) - new Date(a))[0] || '';

  const seen = new Set();
  const repos = succeeded
    .flatMap(s => s.repos)
    .filter(r => {
      if (r.fork || CONFIG.hideRepos.includes(r.name)) return false;
      const key = r.full_name || r.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

  const data = {
    user: { public_repos: totalPublicRepos, updated_at: latestUpdatedAt },
    users,
    repos,
  };
  writeCache('bdy_gh_v2', data);
  return data;
}

function trDate(iso) {
  try { return new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch (_) { return iso?.slice(0, 10) || '—'; }
}

function renderRepos({ user, repos }) {
  const grid = $('#repoGrid'), status = $('#repoStatus'), err = $('#repoError');
  if (!grid) return;
  if (status) status.remove();
  if (err) err.hidden = true;

  const shown = repos.slice(0, CONFIG.maxRepos);
  const monthAgo = Date.now() - 30 * 864e5;
  grid.innerHTML = shown.map(r => {
    const fresh = new Date(r.pushed_at).getTime() > monthAgo;
    const lang = r.language || null;
    const dot = lang ? `<span class="lang-dot" style="background:${LANG_COLORS[lang] || LANG_COLORS.default}"></span>${esc(lang)}` : '<span class="lang-dot" style="background:#2a3b5e"></span>—';
    return `
    <a class="repo-card reveal in" href="${esc(r.html_url)}" target="_blank" rel="noopener">
      <h3><span class="rp">~/</span>${esc(r.name)}${fresh ? '<span class="badge-new">YENİ</span>' : ''}</h3>
      <p class="repo-desc">${esc(r.description || 'Açıklama eklenmemiş.')}</p>
      <div class="repo-meta">
        <span>${dot}</span>
        <span>★ ${r.stargazers_count}</span>
        <span>${trDate(r.pushed_at)}</span>
        <span class="go">→</span>
      </div>
    </a>`;
  }).join('');

  // üst bar + sistem kartı + sayaç
  const meta = $('#repoMeta');
  if (meta) meta.textContent = `${user.public_repos} halka açık depo · son push: ${trDate(repos[0]?.pushed_at || user.updated_at)}`;
  const sr = $('#statRepos'); if (sr) sr.textContent = user.public_repos;
  const sp = $('#statPush'); if (sp) sp.textContent = trDate(repos[0]?.pushed_at || user.updated_at);
  const sr2 = $('#statRepos2'); if (sr2) { sr2.dataset.count = user.public_repos; sr2.textContent = user.public_repos; }
  markSync();
}

function renderRepoError() {
  const status = $('#repoStatus'), err = $('#repoError');
  if (status) status.innerHTML = '<span class="pp">[!]</span> canlı bağlantı kurulamadı.';
  if (err) err.hidden = false;
}

async function initGithub(force = false) {
  try {
    const data = await fetchGithub(force);
    renderRepos(data);
  } catch (e) {
    console.warn('[bdy] github hatası:', e);
    const cached = readCacheEvenIfStale('bdy_gh_v2');
    if (cached?.user && cached?.repos) {
      renderRepos(cached);
      const meta = $('#repoMeta');
      if (meta) meta.textContent += ' · önbellekten';
      return;
    }
    renderRepoError();
  }
}

const repoRetry = $('#repoRetry');
if (repoRetry) repoRetry.addEventListener('click', () => {
  repoRetry.disabled = true;
  const status = $('#repoStatus'), err = $('#repoError');
  if (status) {
    status.hidden = false;
    status.innerHTML = '<span class="pg">[▓▓▓░░░░░░░]</span> yeniden bağlanılıyor…';
  }
  if (err) err.hidden = true;
  initGithub(true).finally(() => { repoRetry.disabled = false; });
});

function timeoutFetch(url, opts = {}, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  return fetch(url, { ...opts, signal: ctl.signal }).finally(() => clearTimeout(t));
}

/* ═══════════ MİSC ═══════════ */
function markSync() {
  const el = $('#syncTime');
  if (el) el.textContent = 'son veri senkronu: ' + new Date().toLocaleTimeString('tr-TR');
}

/* matrix efekti — terminal.js çağırır */
function matrixRain(duration = 2600) {
  if (reducedMotion) return;
  const old = $('#matrixCanvas'); if (old) old.remove();
  const cv = document.createElement('canvas');
  cv.id = 'matrixCanvas';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const chars = 'アイウエオカキクケコサシスセソ01<>/$#{}[]();bdysoftware'.split('');
  const colW = 16, cols = Math.ceil(cv.width / colW);
  const drops = Array.from({ length: cols }, () => Math.random() * -50);
  const t0 = performance.now();
  (function frame(t) {
    ctx.fillStyle = 'rgba(7,5,18,.14)';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.font = '14px JetBrains Mono, monospace';
    for (let i = 0; i < cols; i++) {
      ctx.fillStyle = Math.random() > .97 ? '#fbe8ff' : '#c084fc';
      const ch = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(ch, i * colW, drops[i] * colW);
      if (drops[i] * colW > cv.height && Math.random() > .975) drops[i] = 0;
      drops[i]++;
    }
    if (t - t0 < duration) requestAnimationFrame(frame);
    else { cv.classList.add('fade'); setTimeout(() => cv.remove(), 450); }
  })(t0);
}

/* terminal.js için köprü */
window.BDY = {
  CONFIG,
  fetchGithub: (force = false) => fetchGithub(force),
  matrixRain,
  esc,
};

/* ═══════════ BAŞLAT ═══════════ */
(function init() {
  $('#year') && ($('#year').textContent = new Date().getFullYear());
  initGithub();
})();
