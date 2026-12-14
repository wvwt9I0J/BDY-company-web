import * as THREE from '../node_modules/three/build/three.module.js';

(() => {
  const section = document.getElementById('iletisim');
  const canvas = document.getElementById('contactFluidCanvas');

  if (!section || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uGrid: { value: new THREE.Vector2(120, 90) },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uPointerStrength: { value: 0.16 },
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    });
  } catch (error) {
    console.error('[bdy] Three.js akışkan katmanı başlatılamadı.', error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 0.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uGrid;
      uniform vec2 uPointer;
      uniform float uPointerStrength;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 3; i++) {
          value += amplitude * noise(p);
          p = p * 2.03 + vec2(13.7, 7.1);
          amplitude *= 0.5;
        }
        return value;
      }

      void main() {
        vec2 cell = floor(vUv * uGrid) / uGrid;
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = (cell - 0.5) * vec2(aspect, 1.0);
        vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);
        vec2 delta = p - pointer;
        float influence = exp(-length(delta) * 5.0) * uPointerStrength;
        float angle = atan(delta.y, delta.x);
        float time = uTime * 0.22;

        vec2 swirl = vec2(-sin(angle), cos(angle)) * influence * 0.18;
        vec2 drift = vec2(
          sin(p.y * 6.0 + time) + cos(p.x * 3.0 - time * 0.7),
          cos(p.x * 5.0 - time * 0.8) + sin(p.y * 3.0 + time)
        ) * 0.025;
        vec2 warped = p + drift + swirl;
        float flow = fbm(warped * 3.6 + vec2(time, -time * 0.7));
        float stream = sin((warped.x * 2.0 + warped.y * 1.4) * 12.0 + flow * 9.0 - time * 1.5);
        float density = flow + stream * 0.12;
        float ink = smoothstep(0.4, 0.68, density);
        float highlight = smoothstep(0.56, 0.78, density) * (1.0 - smoothstep(0.1, 0.52, abs(stream)));
        float edgeFade = 1.0 - smoothstep(0.38, 0.92, length(p));
        float pixelNoise = step(0.996, hash(floor(vUv * uGrid)));

        vec3 color = mix(vec3(0.1, 0.04, 0.18), vec3(0.55, 0.2, 0.76), ink);
        color = mix(color, vec3(0.9, 0.42, 0.88), highlight);
        color += pixelNoise * vec3(0.24, 0.16, 0.34);
        float alpha = (0.1 + ink * 0.48 + highlight * 0.24 + pixelNoise * 0.12) * edgeFade;

        gl_FragColor = vec4(color, alpha);
      }
    `,
  });

  const plane = new THREE.Mesh(geometry, material);
  plane.frustumCulled = false;
  scene.add(plane);

  const draw = () => renderer.render(scene, camera);
  let inViewport = false;
  let running = false;
  let frameId = 0;
  let lastFrame = 0;
  let visibilityObserver = null;
  let resizeObserver = null;

  function resize() {
    const bounds = section.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    renderer.setSize(width, height, false);
    uniforms.uResolution.value.set(width, height);
    uniforms.uGrid.value.set(
      Math.max(72, Math.min(190, Math.round(width / 6))),
      Math.max(70, Math.min(150, Math.round(height / 6))),
    );
    draw();
  }

  function stop() {
    running = false;
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = 0;
  }

  function renderFrame(now) {
    if (!running || document.hidden) {
      stop();
      return;
    }

    frameId = window.requestAnimationFrame(renderFrame);
    if (now - lastFrame < 33) return;

    uniforms.uTime.value += Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    draw();
  }

  function start() {
    if (reducedMotion || !inViewport || document.hidden || running) return;
    running = true;
    lastFrame = performance.now();
    frameId = window.requestAnimationFrame(renderFrame);
  }

  resize();
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(section);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    visibilityObserver = new IntersectionObserver(entries => {
      inViewport = entries[0].isIntersecting;
      if (inViewport) start();
      else stop();
    });
    visibilityObserver.observe(section);
  } else {
    inViewport = true;
    start();
  }

  const pointer = { x: 0.5, y: 0.5, strength: 0.16 };
  section.addEventListener('pointermove', event => {
    if (reducedMotion) return;
    const bounds = section.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = 1 - (event.clientY - bounds.top) / bounds.height;

    window.anime.animate(pointer, {
      x,
      y,
      strength: 0.9,
      duration: 520,
      ease: 'out(3)',
      onUpdate: () => {
        uniforms.uPointer.value.set(pointer.x, pointer.y);
        uniforms.uPointerStrength.value = pointer.strength;
      },
    });
  });

  section.addEventListener('pointerleave', () => {
    if (reducedMotion) return;
    window.anime.animate(pointer, {
      x: 0.5,
      y: 0.5,
      strength: 0.16,
      duration: 800,
      ease: 'out(3)',
      onUpdate: () => {
        uniforms.uPointer.value.set(pointer.x, pointer.y);
        uniforms.uPointerStrength.value = pointer.strength;
      },
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  window.addEventListener('pagehide', () => {
    stop();
    visibilityObserver?.disconnect();
    resizeObserver?.disconnect();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  }, { once: true });
})();
