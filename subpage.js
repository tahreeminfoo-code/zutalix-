/* Tiny script for product pages (menu button + year). script.js is not used on these pages. */
(() => {
  const links = document.getElementById('links'), burger = document.getElementById('burger');
  function setMenu(open) {
    burger.classList.toggle('open', open);
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) setMenu(false); });
  window.addEventListener('resize', () => { if (innerWidth > 820) setMenu(false); });
  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();
