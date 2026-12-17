/* ═══════════════════════════════════════════════════════════
   BDY-CLI — pazarlama amaçlı gerçek interaktif terminal.
   Komutlar: yardim, hizmetler, projeler (canlı), neofetch, matrix…
   ═══════════════════════════════════════════════════════════ */

(function () {
  const out = document.getElementById('termOut');
  const input = document.getElementById('termInput');
  const body = document.getElementById('termBody');
  if (!out || !input || !body) return;

  const C = window.BDY?.CONFIG || { githubUser: 'wvwt9I0Jgh', githubUsers: ['wvwt9I0Jgh', 'wvwt9I0J'], instagramUser: 'bdysoftwareco' };
  const esc = window.BDY?.esc || (s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const GH_USERS = C.githubUsers || [C.githubUser || 'wvwt9I0Jgh'];
  const GH = `https://github.com/${GH_USERS[0]}`;
  const IG = `https://www.instagram.com/${C.instagramUser}/`;
  const link = (href, label) => `<a class="t-link" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const ghLinks = () => GH_USERS.map(u => link(`https://github.com/${u}`, '@' + u)).join(' · ');

  function print(html, cls = '') {
    const div = document.createElement('div');
    if (cls) div.className = cls;
    div.innerHTML = html;
    out.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }
  const pre = (text, cls = '') => print(`<pre>${esc(text)}</pre>`, cls);

  /* ── ASCII parçaları ── */
  const ASCII_BDY =
`██████╗ ██████╗ ██╗   ██╗
██╔══██╗██╔══██╗╚██╗ ██╔╝
██████╔╝██║  ██║ ╚████╔╝
██╔══██╗██║  ██║  ╚██╔╝
██████╔╝██████╔╝   ██║
╚═════╝ ╚═════╝    ╚═╝`;

  const ASCII_FULL =
`██████╗ ██████╗ ██╗   ██╗
██╔══██╗██╔══██╗╚██╗ ██╔╝
██████╔╝██║  ██║ ╚████╔╝
██╔══██╗██║  ██║  ╚██╔╝
██████╔╝██████╔╝   ██║
╚═════╝ ╚═════╝    ╚═╝

███████╗ ██████╗ ███████╗████████╗██╗    ██╗ █████╗ ██████╗ ███████╗
██╔════╝██╔═══██╗██╔════╝╚══██╔══╝██║    ██║██╔══██╗██╔══██╗██╔════╝
███████╗██║   ██║█████╗     ██║   ██║ █╗ ██║███████║██████╔╝█████╗
╚════██║██║   ██║██╔══╝     ██║   ██║███╗██║██╔══██║██╔══██╗██╔══╝
███████║╚██████╔╝██║        ██║   ╚███╔███╔╝██║  ██║██║  ██║███████╗
╚══════╝ ╚═════╝ ╚═╝        ╚═╝    ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝`;

  const QUOTES = [
    '“Herhangi bir aptal bilgisayara kod yazdırabilir. Gerçek geliştirici okunabilir kod yazar.” — Martin Fowler',
    '“Önce çalışır, sonra güzelleşir, en son hızlandırılır.” — Boots & Cats Yazım Kuralı',
    '“En iyi kod, yazılması gerekmayan koddur.”',
    '“Bug' + "'" + 'ün/test: her şey. Yarın/test: hiçbir şey.”',
    '“Kahve içmeden commit atmak, kör uçmak gibidir.”',
  ];

  /* ── komutlar ── */
  const commands = {
    yardim() {
      print(`<span class="t-cmd">bdy-cli</span> — kullanılabilir komutlar:\n`);
      print(`  <span class="t-cmd">yardim</span>          bu listeyi gösterir
  <span class="t-cmd">hizmetler</span>      ne iş yapıyoruz?
  <span class="t-cmd">projeler</span>       GitHub'dan <span class="t-ok">canlı</span> son depolar
  <span class="t-cmd">ortaklarımız</span>  ortaklarımız ve destekçilerimiz
  <span class="t-cmd">neofetch</span>       sistem kartı
  <span class="t-cmd">github</span>         GitHub profilimiz
  <span class="t-cmd">instagram</span>      Instagram hesabımız
  <span class="t-cmd">iletisim</span>       bize nasıl ulaşılır
  <span class="t-cmd">konum</span>          neredeyiz?
  <span class="t-cmd">whoami</span>         kim bu?
  <span class="t-cmd">tarih</span>          şu an
  <span class="t-cmd">ascii</span>          logo (klasik)
  <span class="t-cmd">motivasyon</span>     günün sözü
  <span class="t-cmd">matrix</span>         tavsiye edilmez…
  <span class="t-cmd">temizle</span>        ekranı siler
  <span class="t-cmd">versiyon</span>       sürüm bilgisi`);
      print(`\n<span class="t-dim">ipucu: ↑/↓ ile geçmiş, 'projeler' gerçek zamanlı çeker.</span>`);
    },

    hizmetler() {
      print(`01 ▸ <span class="t-cmd">WEB TASARIM &amp; FULL-STACK</span> — hızlı, ölçeklenebilir, modern
02 ▸ <span class="t-cmd">BOT &amp; OTOMASYON</span>        — 7/24 çalışan bot ve veri sistemleri
03 ▸ <span class="t-cmd">ÖZEL SCRIPT</span>            — hafif, optimize, işini yapan kod
04 ▸ <span class="t-cmd">YAZILIM GİRİŞİMLERİ</span>     — fikirden ürüne full-stack dönüşüm`);
    },

    async projeler() {
      print(`<span class="t-dim">api.github.com üzerinden tüm depolar sorgulanıyor…</span>`);
      try {
        const { repos } = await window.BDY.fetchGithub();
        const top = repos.slice(0, 5);
        if (!top.length) { print('<span class="t-err">gösterilecek depo yok.</span>'); return; }
        top.forEach(r => {
          print(`~/<span class="t-cmd">${esc(r.name)}</span> <span class="t-dim">[${esc(r.language || '—')} · ★${r.stargazers_count}]</span>\n   ${esc(r.description || 'açıklama yok')} ${link(r.html_url, '→ aç')}`);
        });
        print(`\n<span class="t-ok">✓</span> son ${top.length} depo canlı çekildi — <span class="t-dim">geri kalanı için:</span> ${ghLinks()}`);
      } catch (e) {
        print(`<span class="t-err">✗ github'a ulaşılamadı (${esc(e.message)})</span> — ${ghLinks()}`);
      }
    },

    github() {
      print(`github profilleri: ${ghLinks()}\n<span class="t-dim">tüm projelerimiz orada — her şey herkese açık.</span>`);
    },

    instagram() {
      print(`instagram: ${link(IG, '@' + C.instagramUser)}\n<span class="t-dim">günlük geliştirme, projeler ve arka plan — hepsi orada.</span>`);
    },

    ortaklarımız() {
      print(`<span class="t-cmd">ORTAKLARIMIZ &amp; DESTEKÇİLERİMİZ</span>

<span class="t-acc">Can — codedByCan</span>
GitHub:   ${link('https://github.com/codedByCan', 'github.com/codedByCan')}
YouTube:  ${link('https://www.youtube.com/@quickpanelnet/videos', 'QuickPanel videoları')}

<span class="t-acc">03 Ajans — den1slv</span>
Web:      ${link('https://03ajans.com/', '03ajans.com')}
Instagram: ${link('https://www.instagram.com/den1slv/?hl=tr', '@den1slv')}`);
    },

    ortaklar() { commands.ortaklarımız(); },

    iletisim() {
      print(`en hızlı kanal:  instagram DM → ${link(IG, '@' + C.instagramUser)}
kod tarafı:      github → ${ghLinks()}
dönüş süresi:    <span class="t-ok">≤ 24 saat</span>`);
    },

    whoami() { print(`guest — ama meraklı bir guest. <span class="t-dim">(bizimle çalışmak ister misin? 'iletisim')</span>`); },
    konum() { print(`İstanbul, Türkiye 🇹🇷 <span class="t-dim">— uzaktan çalışmaya açığız</span>`); },
    tarih() { print(new Date().toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'medium' })); },
    ascii() { pre(ASCII_FULL, 't-cmd'); },
    motivasyon() { print(QUOTES[Math.floor(Math.random() * QUOTES.length)], 't-acc'); },
    versiyon() { print(`bdy-cli v2.6 — <span class="t-dim">el yapımı, şablon değil</span>`); },
    temizle() { out.innerHTML = ''; },
    clear() { commands.temizle(); },

    neofetch() {
      const pad = ' '.repeat(28); // ASCII satırları 26 kr — kesilmemesi için
      const rows = [
        ['', 'guest@bdysoftware'],
        ['', '──────────────────'],
        [ASCII_BDY.split('\n')[0], 'os:      bdy-os 2026.12'],
        [ASCII_BDY.split('\n')[1], 'host:    bdysoftware.co'],
        [ASCII_BDY.split('\n')[2], 'shell:   bdy-cli v2.6'],
        [ASCII_BDY.split('\n')[3], 'stack:   python · node · react'],
        [ASCII_BDY.split('\n')[4], 'uptime:  7/24'],
        [ASCII_BDY.split('\n')[5], 'theme:   terminal / pixel'],
      ];
      pre(rows.map(r => (r[0] + pad).slice(0, pad.length) + r[1]).join('\n'), 't-cmd');
      print(`<span class="t-dim">canlı repo sayısı için: 'projeler'</span>`);
    },

    matrix() {
      print(`<span class="t-ok">✓</span> follows rabbit… <span class="t-dim">(3 sn sonra geri dönüyor)</span>`);
      window.BDY?.matrixRain(2800);
    },

    sudo() { print(`<span class="t-err">guest sudo grubunda değil. Bu olay rapor edilecek.</span> <span class="t-dim">(şaka — ama 'iletisim' gerçek)</span>`); },
    bdy() { print(`<span class="t-cmd">BDY SOFTWARE</span> — github tabanlı, dinamik, iş bitirici.\n<span class="t-dim">bu siteyi de biz yaptık.</span>`); },
  };

  /* ── çalıştırma ── */
  const history = [];
  let hIdx = -1;

  function run(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    print(`<span class="prompt-g">guest@bdy</span><span class="prompt-c">:~$</span> ${esc(cmd)}`);
    history.unshift(cmd); hIdx = -1;
    const [name, ...args] = cmd.toLowerCase().split(/\s+/);
    const fn = commands[name];
    if (fn) {
      const r = fn(args);
      if (r instanceof Promise) r.catch(e => print(`<span class="t-err">✗ beklenmeyen hata: ${esc(e.message)}</span>`));
    } else {
      print(`<span class="t-err">bdy: komut bulunamadı:</span> ${esc(name)} — <span class="t-dim">'yardim' deneyin</span>`);
    }
  }

  /* ── giriş alanı ── */
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { run(input.value); input.value = ''; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx < history.length - 1) input.value = history[++hIdx] || ''; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.max(-1, hIdx - 1); input.value = hIdx === -1 ? '' : history[hIdx]; }
  });
  body.addEventListener('click', () => {
    if (!getSelection().toString()) input.focus();
  });

  /* ── karşılama + otomatik demo ── */
  pre(ASCII_BDY, 't-cmd');
  print(`<span class="t-cmd">BDY-CLI v2.6</span> — interaktif terminal. <span class="t-dim">(gerçekten çalışıyor)</span>`);
  print(`<span class="t-dim">komutları deneyin:</span> yardim · projeler · neofetch · matrix\n`);

  let demoRan = sessionStorage.getItem('bdy_cli_demo');
  if (!demoRan && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      if (es[0].isIntersecting) {
        io.disconnect();
        sessionStorage.setItem('bdy_cli_demo', '1');
        // görsel demo: komutu harf harf yazıp çalıştır
        const demo = 'neofetch';
        let i = 0;
        const t = setInterval(() => {
          input.value = demo.slice(0, ++i);
          if (i >= demo.length) {
            clearInterval(t);
            setTimeout(() => { run(demo); input.value = ''; }, 380);
          }
        }, 95);
      }
    }, { threshold: .5 });
    io.observe(body);
  }
})();
