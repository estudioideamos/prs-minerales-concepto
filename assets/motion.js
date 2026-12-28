(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = document.querySelector('.hero');
  const cover = hero?.querySelector('.hero-image img');
  const expedition = document.querySelector('#expedition');
  const deferredPhotos = document.querySelectorAll('[data-defer-photo]');
  const scenes = [hero, expedition].filter(Boolean).map((host) => ({
    host,
    canvas: null,
    context: null,
    particles: [],
    visible: false,
    width: 0,
    height: 0,
  }));

  let lightSprite;
  let dustFrame = 0;
  let lastPaint = 0;
  let scrollFrame = 0;
  let pointerFrame = 0;
  let pointerPosition;
  let caveView = {yaw: 0, pitch: 0, position: 0, zoom: 1};

  expedition?.addEventListener('expeditionview', (event) => { caveView = event.detail; });

  function makeLightSprite() {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 24;
    const context = sprite.getContext('2d');
    if (!context) return null;
    const glow = context.createRadialGradient(12, 12, 0, 12, 12, 12);
    glow.addColorStop(0, '#effbff');
    glow.addColorStop(.17, '#c7f7ff');
    glow.addColorStop(.36, '#75dbff9c');
    glow.addColorStop(1, '#52b7ff00');
    context.fillStyle = glow;
    context.fillRect(0, 0, 24, 24);
    return sprite;
  }

  function sizeScene(scene) {
    if (!scene.canvas) return;
    scene.width = scene.host.clientWidth;
    scene.height = scene.host.clientHeight;
    if (!scene.width || !scene.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.25, 1500 / scene.width);
    scene.canvas.width = Math.max(1, Math.round(scene.width * ratio));
    scene.canvas.height = Math.max(1, Math.round(scene.height * ratio));
    scene.context.setTransform(scene.canvas.width / scene.width, 0, 0, scene.canvas.height / scene.height, 0, 0);
  }

  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver((entries) => {
    for (const entry of entries) sizeScene(scenes.find((scene) => scene.host === entry.target));
  }) : null;

  function addDust(scene) {
    if (scene.canvas || reducedMotion.matches || (scene.host === hero && cover && !cover.complete)) return;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    lightSprite ||= makeLightSprite();
    if (!lightSprite) return;
    canvas.className = 'fx-dust';
    canvas.setAttribute('aria-hidden', 'true');
    if (scene.host === hero) scene.host.querySelector('.hero-shade').after(canvas);
    else scene.host.insertBefore(canvas, scene.host.querySelector('.world-vignette'));
    scene.canvas = canvas;
    scene.context = context;
    scene.particles = Array.from({length: scene.host === hero ? 70 : 54}, () => ({
      x: scene.host === hero ? .24 + Math.random() * .76 : Math.random(),
      y: Math.random(),
      depth: Math.random(),
      phase: Math.random() * Math.PI * 2,
    }));
    sizeScene(scene);
    resizeObserver?.observe(scene.host);
  }

  function sceneIsActive(scene) {
    return scene.canvas && scene.visible && scene.width && scene.height &&
      (expedition?.open ? scene.host === expedition : scene.host === hero);
  }

  function syncDust() {
    const shouldPaint = !reducedMotion.matches && !document.hidden && scenes.some(sceneIsActive);
    if (shouldPaint && !dustFrame) dustFrame = requestAnimationFrame(paintDust);
    if (!shouldPaint && dustFrame) {
      cancelAnimationFrame(dustFrame);
      dustFrame = 0;
    }
  }

  function paintDust(time) {
    dustFrame = 0;
    if (!reducedMotion.matches && !document.hidden && time - lastPaint > 31) {
      lastPaint = time;
      const seconds = time / 1000;
      for (const scene of scenes) {
        if (!sceneIsActive(scene)) continue;
        const {context, width, height, particles} = scene;
        context.clearRect(0, 0, width, height);
        const inHero = scene.host === hero;
        const count = width < 600 ? (inHero ? 36 : 25) : particles.length;
        for (let index = 0; index < count; index++) {
          const particle = particles[index];
          const phase = particle.phase + seconds * (.24 + particle.depth * .28);
          const shiftX = inHero ? 0 : -caveView.yaw * (.17 + particle.depth * .48);
          const shiftY = inHero ? 0 : caveView.pitch * (.18 + particle.depth * .58) - caveView.position * .022 * particle.depth;
          const x = ((particle.x + 1 + shiftX) % 1) * width + Math.sin(phase) * (5 + 19 * particle.depth);
          const travel = (particle.y + 2 + shiftY - (seconds * (.004 + particle.depth * .012)) % 1) % 1;
          const y = travel * height;
          const size = (4 + particle.depth * (inHero ? 13 : 10)) * (inHero ? 1 : 1 + (caveView.zoom - 1) * .19 * particle.depth);
          const pulse = .64 + .34 * Math.sin(phase * 2);
          context.globalAlpha = (inHero ? .27 + particle.depth * .56 : .16 + particle.depth * .42) * pulse;
          context.drawImage(lightSprite, x - size / 2, y - size / 2, size, size);
          if (inHero && index % 9 === 0 && pulse > .76) {
            const flare = (pulse - .76) * 4.3;
            context.globalAlpha = flare * .67;
            context.fillStyle = '#cefaff';
            context.fillRect(x - size * .45, y, size * .9, .65);
            context.fillRect(x, y - size * .45, .65, size * .9);
          }
        }
        context.globalAlpha = 1;
      }
    }
    syncDust();
  }

  function updateScroll() {
    scrollFrame = 0;
    if (reducedMotion.matches) return;
    const height = Math.max(1, root.scrollHeight - root.clientHeight);
    root.style.setProperty('--fx-progress', Math.min(1, Math.max(0, window.scrollY / height)));
    if (hero) hero.style.setProperty('--fx-scroll-y', Math.min(12, Math.max(0, window.scrollY * .032)) + 'px');
  }

  function requestScrollUpdate() {
    if (!scrollFrame && !reducedMotion.matches) scrollFrame = requestAnimationFrame(updateScroll);
  }

  function updatePointer() {
    pointerFrame = 0;
    if (!pointerPosition || reducedMotion.matches) return;
    const {element, x, y} = pointerPosition;
    const bounds = element.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const relativeX = Math.min(1, Math.max(0, (x - bounds.left) / bounds.width));
    const relativeY = Math.min(1, Math.max(0, (y - bounds.top) / bounds.height));
    element.style.setProperty('--fx-x', (relativeX * 100).toFixed(1) + '%');
    element.style.setProperty('--fx-y', (relativeY * 100).toFixed(1) + '%');
    if (element === hero) {
      hero.style.setProperty('--fx-pan-x', ((.5 - relativeX) * 28).toFixed(1) + 'px');
      hero.style.setProperty('--fx-pan-y', ((.5 - relativeY) * 15).toFixed(1) + 'px');
    }
  }

  function updatePreference() {
    root.classList.toggle('motion-enabled', !reducedMotion.matches);
    if (!reducedMotion.matches) {
      for (const scene of scenes) {
        if (scene.visible) addDust(scene);
      }
      requestScrollUpdate();
    }
    syncDust();
  }

  if ('IntersectionObserver' in window) {
    const photoObserver = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.removeAttribute('data-defer-photo');
        photoObserver.unobserve(target);
      }
    }, {rootMargin: '360px 0px'});
    deferredPhotos.forEach((photo) => photoObserver.observe(photo));

    const ambientObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle('fx-in-view', entry.isIntersecting);
        const scene = scenes.find((candidate) => candidate.host === entry.target);
        if (!scene) continue;
        scene.visible = entry.isIntersecting;
        if (scene.visible) addDust(scene);
      }
      syncDust();
    });
    const ambientTargets = new Set([
      ...scenes.map((scene) => scene.host),
      ...document.querySelectorAll('.catalog-hero,.material-story,.contact,.catalog-help-panel'),
    ]);
    for (const target of ambientTargets) ambientObserver.observe(target);

    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!reducedMotion.matches) entry.target.classList.add('fx-revealed');
        revealObserver.unobserve(entry.target);
      }
    }, {threshold: .1});
    const reveals = document.querySelectorAll('.about > div,.material-story-copy,.contact-details,.contact-form,.catalog-help-copy,.card');
    reveals.forEach((element, index) => {
      if (element.classList.contains('card')) element.style.setProperty('--fx-delay', (index % 3) * 55 + 'ms');
      revealObserver.observe(element);
    });
  } else deferredPhotos.forEach((photo) => photo.removeAttribute('data-defer-photo'));

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !finePointer.matches || reducedMotion.matches) return;
    const element = event.target.closest('.hero,.card,.contact-form,.catalog-help-panel');
    if (!element) return;
    pointerPosition = {element, x: event.clientX, y: event.clientY};
    if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointer);
  }, {passive: true});
  cover?.addEventListener('load', () => {
    const scene = scenes.find(({host}) => host === hero);
    if (scene.visible) addDust(scene);
    syncDust();
  }, {once: true});
  hero?.addEventListener('pointerleave', () => {
    if (pointerPosition?.element === hero) pointerPosition = null;
    hero.style.removeProperty('--fx-pan-x');
    hero.style.removeProperty('--fx-pan-y');
  });
  window.addEventListener('scroll', requestScrollUpdate, {passive: true});
  window.addEventListener('resize', () => {
    if (!resizeObserver) scenes.forEach(sizeScene);
    requestScrollUpdate();
  });
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('motion-paused', document.hidden);
    syncDust();
  });
  reducedMotion.addEventListener('change', updatePreference);
  updatePreference();
})();
