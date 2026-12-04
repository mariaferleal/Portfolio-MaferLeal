// Marca a aba da seção que está na tela
document.addEventListener('DOMContentLoaded', function () {
  // Tela de carregamento (só na primeira visita da sessão)
  var root = document.documentElement;
  var loader = document.getElementById('loader');
  if (loader && root.classList.contains('has-loader')) {
    var hidden = false;
    var hideLoader = function () {
      if (hidden) return;
      hidden = true;
      var wait = Math.max(0, 1100 - performance.now());
      setTimeout(function () {
        root.classList.add('is-ready');
        document.dispatchEvent(new Event('mafer:ready'));
        loader.classList.add('is-done');
        try { sessionStorage.setItem('mafer-loaded', '1'); } catch (e) {}
        setTimeout(function () { loader.remove(); }, 800);
      }, wait);
    };
    if (document.readyState === 'complete') hideLoader();
    else window.addEventListener('load', hideLoader);
    setTimeout(hideLoader, 4000);
  } else if (loader) {
    loader.remove();
  }

  // Barra de progresso da rolagem
  var progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  var ticking = false;
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
    progress.style.transform = 'scaleX(' + p + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // Menu rolável no celular, com sinal de que ainda tem abas para o lado
  var bar = document.querySelector('.tabs');
  function updateMore() {
    if (!bar) return;
    var more = bar.scrollWidth - bar.clientWidth - bar.scrollLeft > 4;
    bar.classList.toggle('has-more', more);
  }
  function centerTab(tab) {
    if (!bar || bar.scrollWidth <= bar.clientWidth) return;
    var left = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
    bar.scrollTo({ left: left, behavior: 'smooth' });
  }
  if (bar) {
    bar.addEventListener('scroll', updateMore, { passive: true });
    window.addEventListener('resize', updateMore);
    updateMore();
  }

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
          centerTab(current.tab);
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
  var pending = [];
  items.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
    el.addEventListener('transitionend', function clear(e) {
      if (e.propertyName !== 'opacity') return;
      el.style.transitionDelay = '';
      el.removeEventListener('transitionend', clear);
    });
    pending.push(el);
  });
  function startReveal() {
    pending.forEach(function (el) { reveal.observe(el); });
  }
  if (root.classList.contains('has-loader') && !root.classList.contains('is-ready')) {
    document.addEventListener('mafer:ready', startReveal);
  } else {
    startReveal();
  }
});
