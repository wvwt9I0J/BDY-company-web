/* ═══════════════════════════════════════════════════════════
   BDY SOFTWARE — Anime.js etkileşimleri
   ═══════════════════════════════════════════════════════════ */

(function () {
  const section = document.getElementById('iletisim');
  const art = document.getElementById('asciiEye');
  const artLayer = document.querySelector('.contact-eye');

  if (!section || !art || !artLayer) return;

  const anime = window.anime;
  const iris = { x: 0.04, y: -0.03 };
  const glyphs = {
    texture: ' .,:;*+',
    shadow: ' .,:;=+x#',
    lid: ' .,:;-=+*/\\|',
    sclera: ' .,:;!+*#%@',
    iris: ' .,:;irsxX#%@',
    irisRing: ' .:oO*',
    pupil: ' .,:;-=+*#%@',
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let columns = 0;
  let rows = 0;
  let renderQueued = false;

  function gridSize() {
    if (window.innerWidth <= 680) {
      columns = Math.min(120, Math.max(84, Math.floor(window.innerWidth / 4.2)));
      rows = Math.max(36, Math.min(48, Math.round(columns * 0.4)));
    } else {
      columns = Math.min(190, Math.max(120, Math.floor(window.innerWidth / 6)));
      rows = Math.max(48, Math.min(70, Math.round(columns * 0.38)));
    }
  }

  function glyph(pool, intensity) {
    const index = Math.floor(clamp(intensity, 0, 0.999) * pool.length);
    return pool[index];
  }

  function sampleCell(column, row) {
    const x = (column - (columns - 1) / 2) / (columns * 0.44);
    const y = (row - (rows - 1) / 2) / (rows * 0.47);
    const absX = Math.abs(x);
    const absY = Math.abs(y);
    const seed = (column * 374761393 + row * 668265263 + column * row * 1442695041) >>> 0;
    const noise = (seed % 1000) / 1000;
    const curve = absX < 1 ? 0.76 * Math.pow(1 - Math.pow(absX, 1.55), 0.82) : 0;
    const edge = absY - curve;
    const dx = x - iris.x;
    const dy = y - iris.y;
    const irisDistance = Math.sqrt((dx / 0.38) ** 2 + (dy / 0.58) ** 2);

    if (absX < 1.08 && edge > -0.045 && edge < 0.055) {
      return ['ascii-char--lid', glyph(glyphs.lid, 0.48 + noise * 0.5)];
    }

    if (absX < 1 && edge < 0) {
      if (irisDistance < 0.5) {
        if (dx < -0.07 && dy < -0.13 && irisDistance < 0.34 && noise > 0.35) {
          return ['ascii-char--glint', noise > 0.78 ? '*' : '.'];
        }
        return ['ascii-char--pupil', glyph(glyphs.pupil, 0.16 + noise * 0.36)];
      }
      if (irisDistance < 1) {
        if (irisDistance > 0.78) {
          return ['ascii-char--iris-dark', glyph(glyphs.iris, 0.44 + noise * 0.48)];
        }
        if (irisDistance > 0.7 && noise > 0.18) {
          return ['ascii-char--iris-ring', glyph(glyphs.irisRing, 0.36 + noise * 0.58)];
        }
        const fiber = Math.abs(Math.sin(Math.atan2(dy, dx) * 17 + irisDistance * 29));
        if (irisDistance > 0.54 && fiber > 0.72 && noise > 0.2) {
          return ['ascii-char--iris-line', glyph(glyphs.iris, 0.38 + fiber * 0.5)];
        }
        return [noise > 0.62 ? 'ascii-char--iris-light' : 'ascii-char--iris', glyph(glyphs.iris, 0.36 + noise * 0.58)];
      }

      const vein = Math.abs(Math.sin(x * 13 + y * 7) * Math.sin(y * 18 - x * 3));
      if (absX > 0.34 && vein > 0.94 && noise > 0.24) {
        return ['ascii-char--vein', noise > 0.76 ? '/' : '.'];
      }
      return [noise > 0.79 ? 'ascii-char--sclera' : 'ascii-char--sclera-shadow', glyph(glyphs.sclera, 0.34 + (1 - absY / curve) * 0.44 + noise * 0.2)];
    }

    if (absX < 1.16 && edge > 0 && edge < 0.2 && noise > 0.32) {
      return [noise > 0.72 ? 'ascii-char--lid' : 'ascii-char--shadow', glyph(glyphs.shadow, 0.28 + noise * 0.65)];
    }

    if (absX < 1.36 && absY < 1.2 && noise > 0.93) {
      return ['ascii-char--texture', glyph(glyphs.texture, noise)];
    }

    return ['', ' '];
  }

  function renderEye() {
    const fragment = document.createDocumentFragment();

    for (let row = 0; row < rows; row++) {
      let activeClass = '';
      let run = '';

      const flushRun = () => {
        if (!run) return;
        if (activeClass) {
          const span = document.createElement('span');
          span.className = activeClass;
          span.textContent = run;
          fragment.appendChild(span);
        } else {
          fragment.appendChild(document.createTextNode(run));
        }
        run = '';
      };

      for (let column = 0; column < columns; column++) {
        const [className, character] = sampleCell(column, row);
        if (className !== activeClass) {
          flushRun();
          activeClass = className;
        }
        run += character;
      }

      flushRun();
      if (row < rows - 1) fragment.appendChild(document.createTextNode('\n'));
    }

    art.replaceChildren(fragment);
  }

  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      renderEye();
    });
  }

  gridSize();
  renderEye();

  if (!anime) {
    console.error('[bdy] Anime.js yüklenemedi. vendor/animejs/anime.umd.min.js dosyasını kontrol edin.');
    return;
  }

  const { animate, onScroll } = anime;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) return;

  const scrollOptions = {
    target: '#iletisim',
    enter: 'bottom bottom',
    leave: 'top 20%',
    sync: true,
  };

  animate(artLayer, {
    opacity: [0.66, 0.8],
    y: [18, 0],
    duration: 900,
    ease: 'out(3)',
    autoplay: onScroll(scrollOptions),
  });

  let eyeVisible = false;
  let pointerActive = false;
  const idleGaze = animate(iris, {
    x: [0.04, -0.05, 0.07, 0.04],
    y: [-0.03, 0.02, -0.06, -0.03],
    duration: 7200,
    ease: 'inOut(3)',
    loop: true,
    autoplay: false,
    onUpdate: queueRender,
  });

  section.addEventListener('pointerenter', () => {
    pointerActive = true;
    idleGaze.pause();
  });

  section.addEventListener('pointermove', event => {
    const bounds = section.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.34;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.24;

    animate(iris, {
      x: clamp(x, -0.17, 0.17),
      y: clamp(y, -0.12, 0.12),
      duration: 320,
      ease: 'out(3)',
      onUpdate: queueRender,
    });
  });

  section.addEventListener('pointerleave', () => {
    pointerActive = false;
    if (eyeVisible) {
      idleGaze.play();
    } else {
      animate(iris, { x: 0.04, y: -0.03, duration: 420, ease: 'out(3)', onUpdate: queueRender });
    }
  });

  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver(entries => {
      eyeVisible = entries[0].isIntersecting;
      if (eyeVisible && !pointerActive) {
        idleGaze.play();
      } else {
        idleGaze.pause();
      }
    });
    visibilityObserver.observe(section);
  } else {
    eyeVisible = true;
    idleGaze.play();
  }

  window.setInterval(() => {
    if (eyeVisible) {
      animate(art, { scaleY: [1, 0.08, 1], duration: 260, ease: 'inOut(3)' });
    }
  }, 3900);

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      gridSize();
      renderEye();
    }, 140);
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
