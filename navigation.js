// Native hash URLs keep links, browser history and shared URLs working.
(() => {
  const panels = [...document.querySelectorAll('[data-view]')];
  const main = document.getElementById('main');
  const header = document.querySelector('header');
  const links = [...document.querySelectorAll('header > .brand, header > nav:not(.language-switch) a')];
  const compactHeader = window.matchMedia('(max-width: 900px)');
  // Keep the document height independent of the compact header's animation.
  const headerSpace = document.createElement('div');
  headerSpace.setAttribute('aria-hidden', 'true');
  header.before(headerSpace);
  header.classList.add('header--floating');
  let lastScrollY = Math.max(0, window.scrollY);
  let direction = 0;
  let distance = 0;

  function measureHeader() {
    const wasCompact = header.classList.contains('header--compact');
    header.classList.add('header--measuring');
    header.classList.remove('header--compact');
    headerSpace.style.height = `${header.getBoundingClientRect().height}px`;
    header.classList.toggle('header--compact', compactHeader.matches && wasCompact);
    // Flush layout before restoring transitions after a resize.
    header.getBoundingClientRect();
    header.classList.remove('header--measuring');
    lastScrollY = Math.max(0, window.scrollY);
    direction = 0;
    distance = 0;
  }

  function updateHeaderOnScroll() {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const scrollY = Math.min(maxScroll, Math.max(0, window.scrollY));
    const delta = scrollY - lastScrollY;
    lastScrollY = scrollY;
    if (!compactHeader.matches || scrollY <= 40) {
      header.classList.remove('header--compact');
      direction = 0;
      distance = 0;
      return;
    }
    if (!delta) return;
    const nextDirection = Math.sign(delta);
    distance = nextDirection === direction ? distance + Math.abs(delta) : Math.abs(delta);
    direction = nextDirection;
    if (distance >= 24) {
      header.classList.toggle('header--compact', direction > 0);
      distance = 0;
    }
  }

  measureHeader();
  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  window.addEventListener('resize', measureHeader);
  window.addEventListener('load', measureHeader);
  compactHeader.addEventListener('change', measureHeader);
  document.fonts?.ready.then(measureHeader);
  function showView(moveFocus = false) {
    const hash = window.location.hash.slice(1);
    const name = hash === 'towercellar' ? 'games' : hash;
    const selected = (hash === 'main'
      ? panels.find(panel => !panel.hidden)
      : panels.find(panel => panel.dataset.view === name)) || panels[0];
    panels.forEach(panel => { panel.hidden = panel !== selected; });
    links.forEach(link => {
      if (link.hash === '#' + selected.dataset.view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.body.classList.add('view-layout');
    if (moveFocus) {
      if (hash === 'main') main.focus({ preventScroll: true });
      else {
        const heading = selected.querySelector('h1,h2');
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
      window.scrollTo(0, 0);
    }
  }
  window.addEventListener('hashchange', () => showView(true));
  showView();
})();
