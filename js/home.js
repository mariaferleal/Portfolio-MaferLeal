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
});
