// Marca a aba da seção que está na tela
document.addEventListener('DOMContentLoaded', function () {
  var tabs = document.querySelectorAll('.tabs a[href^="#"]');
  var targets = {};

  tabs.forEach(function (tab) {
    var id = tab.getAttribute('href').slice(1);
    var section = document.getElementById(id);
    if (section) targets[id] = { tab: tab, section: section };
  });

  if (!('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tabs.forEach(function (t) {
          t.classList.remove('is-active');
          t.removeAttribute('aria-current');
        });
        var current = targets[entry.target.id];
        if (current && entry.target.id !== 'inicio') {
          current.tab.classList.add('is-active');
          current.tab.setAttribute('aria-current', 'true');
        }
      });
    },
    { rootMargin: '-30% 0px -60% 0px' }
  );

  Object.keys(targets).forEach(function (id) {
    observer.observe(targets[id].section);
  });

  // Entrada suave dos elementos ao rolar a página
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  var items = document.querySelectorAll(
    '.label, .paper-card, .contact-card, .software li, .chips li, .contact-lead, .thanks, .case-header, .section-title, .section p, .case-meta > div, .shot, .sticky-note, .case-actions'
  );
  var reveal = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        reveal.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  items.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
    el.addEventListener('transitionend', function clear(e) {
      if (e.propertyName !== 'opacity') return;
      el.style.transitionDelay = '';
      el.removeEventListener('transitionend', clear);
    });
    reveal.observe(el);
  });
});
