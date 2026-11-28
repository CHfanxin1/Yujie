(() => {
  const previewLink = document.querySelector('[data-match-preview]');
  const preview = document.getElementById('match-preview');

  if (typeof preview.showModal === 'function') {
    previewLink.setAttribute('aria-haspopup', 'dialog');
    previewLink.setAttribute('aria-controls', preview.id);
    previewLink.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.showModal();
    });
    preview.addEventListener('click', event => {
      if (event.target !== preview) return;
      const box = preview.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
        preview.close();
      }
    });
    preview.addEventListener('close', () => previewLink.focus({ preventScroll: true }));
  }

  const links = [...document.querySelectorAll('.page-links a')];
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (!current) return;
      for (const link of links) {
        if (link.hash === '#' + current.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, { rootMargin: '-23% 0px -75% 0px' });
    for (const link of links) sectionObserver.observe(document.getElementById(link.hash.slice(1)));
  }

  const strokes = document.querySelector('.strokes');
  let scrollControl;
  function localizePause() {
    const button = strokes.querySelector('.loop-pause');
    if (!button) return;
    if (scrollControl !== button) {
      scrollControl = button;
      if (!strokes.classList.contains('is-paused')) button.click();
    }
    const paused = strokes.classList.contains('is-paused');
    button.setAttribute('aria-label', '滚动浏览击球动作');
    button.setAttribute('aria-pressed', String(!paused));
    button.title = paused ? '滚动浏览击球动作' : '暂停滚动';
  }
  new MutationObserver(localizePause).observe(strokes, { attributes: true, attributeFilter: ['class'], childList: true });

  if (location.protocol === 'file:') {
    const script = document.createElement('script');
    script.src = 'assets/offline-motion.js';
    document.head.appendChild(script);
  } else {
    Promise.all([import('./assets/system.js'), import('./assets/motion/motion.js')]).catch(() => {
      document.documentElement.classList.add('m-enter-done');
    });
  }
})();
