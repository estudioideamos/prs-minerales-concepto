(() => {
  const toggle = document.querySelector('.nav-toggle');
  const header = toggle.closest('.header');
  const navigation = document.getElementById(toggle.getAttribute('aria-controls'));
  const compact = matchMedia('(max-width: 610px)');
  const root = document.documentElement;
  let docked = false;
  let dockFrame = 0;

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
  }

  function isExpanded() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  function updateDock() {
    dockFrame = 0;
    const shouldDock = window.scrollY > (docked ? 24 : 56);
    if (docked === shouldDock) return;
    docked = shouldDock;
    if (isExpanded()) {
      if (navigation.contains(document.activeElement)) toggle.focus({preventScroll: true});
      setExpanded(false);
    }
    root.classList.toggle('nav-docked', docked);
  }

  header.dataset.navReady = '';
  toggle.addEventListener('click', () => setExpanded(!isExpanded()));
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setExpanded(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (isExpanded() && !header.contains(event.target)) setExpanded(false);
  });
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setExpanded(false);
  });
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isExpanded()) {
      setExpanded(false);
      toggle.focus();
      event.preventDefault();
    }
  });
  compact.addEventListener('change', () => {
    if (compact.matches && navigation.contains(document.activeElement)) toggle.focus();
    else if (!compact.matches && document.activeElement === toggle) navigation.querySelector('a').focus();
    setExpanded(false);
  });
  window.addEventListener('scroll', () => {
    if (!dockFrame) dockFrame = requestAnimationFrame(updateDock);
  }, {passive: true});
  updateDock();

  const localSections = new Map();
  for (const link of navigation.querySelectorAll('a[href^="#"]')) {
    const section = document.getElementById(link.hash.slice(1));
    if (section) localSections.set(section, link);
  }
  if (localSections.size && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const link = localSections.get(entry.target);
        if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, {rootMargin: '-78px 0px -54% 0px'});
    for (const section of localSections.keys()) observer.observe(section);
  }
})();
