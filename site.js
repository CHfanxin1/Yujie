(() => {
  const versionSwitch = document.querySelector('.switch');
  const versionButtons = [...versionSwitch.querySelectorAll('button')];
  function selectVersion(selected) {
    for (const button of versionButtons) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.dataset.version).hidden = !active;
    }
  }
  selectVersion(versionButtons[0]);
  versionSwitch.hidden = false;
  versionSwitch.addEventListener('click', event => {
    const button = event.target.closest('[data-version]');
    if (button) selectVersion(button);
  });

  const picker = document.querySelector('.court-picker');
  const photo = document.getElementById('court-img');
  const caption = document.getElementById('court-caption');
  function showCourt() {
    const choice = picker.querySelector(':checked');
    const label = choice.closest('label');
    const name = label.querySelector('strong').textContent;
    const city = label.querySelector('small').textContent;
    const file = 'media/' + choice.value;
    const hasSmall = !['chinaopen', 'tourfinals'].includes(choice.value);
    photo.srcset = hasSmall ? file + '-small.webp 720w, ' + file + '.webp 1760w' : '';
    photo.src = file + '.webp';
    photo.alt = name + '的游戏球场，' + city;
    const location = document.createElement('span');
    location.textContent = city;
    caption.replaceChildren(name, location);
  }
  picker.addEventListener('change', showCourt);
  window.addEventListener('pageshow', showCourt);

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
    preview.addEventListener('close', () => previewLink.focus({ preventScroll: true }));
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }

  const links = [...document.querySelectorAll('.page-links a')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (!current) return;
      for (const link of links) {
        if (link.hash === '#' + current.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, { rootMargin: '-10% 0px -75% 0px' });
    links.forEach(link => observer.observe(document.getElementById(link.hash.slice(1))));
  }
  if (!window.gsap) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline({defaults:{duration:0.48, ease:'power2.out', clearProps:'transform,opacity'}})
      .addLabel('intro')
      .from('.athlete img', {scale:1.025, opacity:0.82}, 'intro')
      .from('.genre, #game-title, .lead', {y:8, opacity:0.65, stagger:0.045}, 'intro+=0.03');
  }, document.querySelector('.poster'));
  window.addEventListener('pagehide', () => media.revert(), {once:true});
})();
