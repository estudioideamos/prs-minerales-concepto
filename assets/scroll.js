(() => {
  if (typeof window.Lenis !== 'function') return;

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const expedition = document.querySelector('#expedition');
  let lenis;

  function syncScroll() {
    if (preference.matches) {
      lenis?.destroy();
      lenis = undefined;
      return;
    }
    lenis ||= new window.Lenis({
      autoRaf: true,
      smoothWheel: true,
      wheelMultiplier: .52,
      lerp: .075,
      anchors: true,
      stopInertiaOnNavigate: true,
      prevent: (element) => element.matches('textarea, .iti__country-list'),
    });
  }

  if (expedition) {
    const observer = new MutationObserver(() => {
      if (expedition.open) lenis?.reset();
    });
    observer.observe(expedition, {attributes: true, attributeFilter: ['open']});
  }

  preference.addEventListener('change', syncScroll);
  syncScroll();
})();
