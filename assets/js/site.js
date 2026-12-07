// Menu (☰), filters and gallery lightbox. No dependencies.
(function () {
  // ☰ menu
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('site-menu');
  if (burger && menu) {
    var setOpen = function (open) {
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(menu.hidden);
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); burger.focus(); }
    });
  }

  // Generic filtering: buttons carry data-filter="<key>" data-value="<value>",
  // items carry data-<key>="<value>" inside a [data-filter-scope] container.
  document.querySelectorAll('[data-filter-scope]').forEach(function (scope) {
    var state = {};
    var buttons = scope.querySelectorAll('[data-filter]');
    var items = scope.querySelectorAll('[data-item]');
    var groups = scope.querySelectorAll('[data-group]');
    var showWhen = scope.querySelectorAll('[data-show-when]');

    buttons.forEach(function (b) {
      if (b.getAttribute('aria-pressed') === 'true') state[b.dataset.filter] = b.dataset.value;
    });

    function apply() {
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', state[b.dataset.filter] === b.dataset.value ? 'true' : 'false');
      });
      showWhen.forEach(function (el) {
        var parts = el.dataset.showWhen.split('=');
        if (state[parts[0]] === parts[1]) el.removeAttribute('data-hidden');
        else el.setAttribute('data-hidden', '');
      });
      items.forEach(function (it) {
        var ok = Object.keys(state).every(function (k) {
          var v = state[k];
          if (v === 'all') return it.dataset.excludeAll !== k;
          var own = it.dataset[k];
          return own === undefined || own === '' ? false : own === v;
        });
        // A sub-filter only applies while its parent filter allows it.
        if (ok) it.removeAttribute('data-hidden'); else it.setAttribute('data-hidden', '');
      });
      groups.forEach(function (g) {
        var visible = g.querySelectorAll('[data-item]:not([data-hidden])').length;
        if (visible) g.removeAttribute('data-hidden'); else g.setAttribute('data-hidden', '');
      });
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        state[b.dataset.filter] = b.dataset.value;
        var resets = b.dataset.resets;
        if (resets) state[resets] = 'all';
        apply();
      });
    });
    apply();
  });

  // Gallery lightbox
  var box = document.querySelector('.lightbox');
  if (box) {
    var img = box.querySelector('img');
    var cap = box.querySelector('.lightbox-caption');
    var closeBtn = box.querySelector('.lightbox-close');
    var last = null;
    var close = function () { box.hidden = true; if (last) last.focus(); };
    document.querySelectorAll('.tile').forEach(function (t) {
      t.addEventListener('click', function () {
        last = t;
        img.src = t.dataset.full;
        img.alt = t.dataset.caption;
        cap.textContent = t.dataset.caption;
        box.hidden = false;
        closeBtn.focus();
      });
    });
    closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  }
})();
