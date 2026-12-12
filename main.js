(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* mobile menu */
  var btn = $('#mobile-menu-open'), drawer = $('#mobile-nav-drawer');
  if (btn && drawer) btn.addEventListener('click', function () {
    var open = drawer.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* products filter */
  var tabs = $$('.tab'), cards = $$('.product-card');
  function applyFilter(cat) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-filter') === cat ? 'true' : 'false'); });
    cards.forEach(function (c) { c.hidden = !(cat === 'all' || c.getAttribute('data-category') === cat); });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { applyFilter(t.getAttribute('data-filter')); }); });
  var h = location.hash.replace('#', '').toLowerCase();
  if (tabs.length && (h === 'vegetables' || h === 'grains' || h === 'fruits')) applyFilter(h);

  /* product details */
  var P = window.HV_PRODUCTS;
  if (P) {
    var slugs = Object.keys(P), sw = $('#commodity-switcher');
    var arrow = '<svg class="ico" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>';
    var render = function (slug) {
      if (!P[slug]) slug = 'potatoes';
      var p = P[slug];
      if (sw) sw.value = slug;
      document.title = p.name + ' \u2014 H Ventures & Impex | Product Details';
      $('#detail-title').textContent = p.name;
      $('#detail-category').textContent = p.category;
      $('#detail-category-crumb').textContent = p.category;
      $('#detail-description').textContent = p.desc;
      var img = $('#detail-image'); img.src = p.img; img.alt = p.name + ' sourced from Pakistan';
      $('#detail-cta-text').textContent = 'Contact Us About ' + p.name;
      $('#detail-inquiry-cta').href = 'trade-inquiry.html?product=' + encodeURIComponent(p.name);
      $('#detail-points').innerHTML = p.points.map(function (pt) {
        return '<li><svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><span>' + pt + '</span></li>';
      }).join('');
      var rel = slugs.filter(function (s) { return s !== slug && P[s].category === p.category; });
      slugs.forEach(function (s) { if (s !== slug && rel.indexOf(s) < 0 && rel.length < 3) rel.push(s); });
      $('#related-grid').innerHTML = rel.slice(0, 3).map(function (s) {
        var r = P[s];
        return '<article class="prod"><a class="pic" href="?product=' + s + '"><img src="' + r.img + '" alt="' + r.name + '" loading="lazy"><span class="tag">' + r.category + '</span></a>' +
          '<div class="body"><h3>' + r.name + '</h3><p>' + r.desc + '</p></div>' +
          '<div class="foot"><a class="btn btn-ghost" href="?product=' + s + '">View ' + r.name + '</a></div></article>';
      }).join('');
    };
    var q = new URLSearchParams(location.search);
    render((q.get('product') || location.hash.replace('#', '') || 'potatoes').toLowerCase());
    if (sw) sw.addEventListener('change', function () { render(sw.value); });
  }

  /* trade inquiry preselect */
  var pre = new URLSearchParams(location.search).get('product'), sel = $('#trade-product-select');
  if (pre && sel) for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value.toLowerCase() === pre.toLowerCase()) { sel.selectedIndex = i; break; }
  }

  /* inquiry forms: validate, then open the email client (same behaviour as before) */
  $$('form[data-mail]').forEach(function (form) {
    var note = $('.note', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var miss = $$('[required]', form).some(function (f) { return !f.value.trim(); });
      note.hidden = false;
      if (miss) {
        note.className = 'note err full';
        note.textContent = 'Please complete all required fields marked with *.';
        return;
      }
      var v = function (n) { return form.elements[n] ? form.elements[n].value.trim() : ''; };
      var lines = $$('input,select', form).map(function (f) {
        return f.getAttribute('data-label') + ': ' + (f.value.trim() || 'Not specified');
      }).join('\n');
      var subject = form.getAttribute('data-prefix') + ': ' + v('productInterest') + ' \u2014 ' + v('fullName');
      note.className = 'note ok full';
      note.textContent = 'Your email client is opening to send this inquiry directly to hamza@hvimpex.com.';
      location.href = 'mailto:hamza@hvimpex.com?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines + '\n\nRequirements:\n' + v('requirements'));
    });
  });
})();
