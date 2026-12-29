/* CLOUD KITCHEN - home page, catalogue, product details, reviews and contact forms. */
(function () {
  'use strict';
  var CK = window.CK;

  var sampleReviews = [
    { name: 'Sample: Nimali', rating: 5, comment: 'The butter cake was soft and fresh. It tasted just like home.', product: 'Butter Cake' },
    { name: 'Sample: Kasun', rating: 5, comment: 'Kavum and kokis arrived neatly packed for our family gathering.', product: 'Kavum' },
    { name: 'Sample: Fathima', rating: 4, comment: 'Lovely cutlets and rolls. Ordering online was easy.', product: 'Fish Cutlets' }
  ];
  function allReviews() { return CK.store.get('reviews', []).slice().reverse().concat(sampleReviews); }
  function quote(r) {
    return '<figure class="quote">' + CK.stars(r.rating) + '<blockquote>“' + CK.esc(r.comment) + '”</blockquote><strong>' + CK.esc(r.name) + '</strong><span class="small muted">' + CK.esc(r.product || '') + '</span></figure>';
  }

  function newest(n) { return CK.products.slice().sort(function (a, b) { return b.added - a.added; }).slice(0, n); }
  function viewed() { return CK.store.get('viewed', []).map(CK.getProduct).filter(Boolean); }

  /* Recommends from the categories the visitor has viewed, saved or added to the cart. */
  function recommend(exclude, n) {
    var seen = viewed().map(function (p) { return p.id; });
    var interest = seen.concat(CK.wishlist.ids(), CK.cart.items().map(function (i) { return i.id; }));
    var score = {};
    interest.forEach(function (id) { var c = CK.getProduct(id).category; score[c] = (score[c] || 0) + 1; });
    return CK.products.filter(function (p) { return p.status !== 'out' && !interest.includes(p.id) && p.id !== exclude; })
      .sort(function (a, b) { return (score[b.category] || 0) - (score[a.category] || 0) || b.rating - a.rating; }).slice(0, n);
  }

  function home() {
    if (!CK.$('#best-sellers')) return;
    CK.renderCards(CK.$('#best-sellers'), CK.products.filter(function (p) { return p.badge === 'Best Seller'; }).slice(0, 8));
    CK.renderCards(CK.$('#new-products'), newest(4));
    CK.renderCards(CK.$('#recommended'), recommend('', 4));
    var v = viewed().slice(0, 4);
    if (v.length) { CK.$('#recent-section').hidden = false; CK.renderCards(CK.$('#recent'), v); }
    CK.$('#testimonials').innerHTML = allReviews().slice(0, 3).map(quote).join('');

    CK.$('.insta').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var img = CK.$('img', b), d = document.createElement('dialog');
      d.innerHTML = '<button class="icon-btn dialog-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><img src="' + img.getAttribute('src') + '" alt="' + CK.esc(img.alt) + '" style="width:100%;border-radius:12px;margin-top:24px"><p class="center mt">' + CK.esc(img.alt) + '</p>';
      document.body.appendChild(d);
      CK.$('button', d).onclick = function () { d.close(); };
      d.addEventListener('close', function () { d.remove(); });
      d.showModal();
    });
  }

  /* Limited-time offer: counts down to the end of the current month. */
  function countdown() {
    var box = CK.$('.countdown');
    if (!box) return;
    var now = new Date(), end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    function tick() {
      var s = Math.max(0, Math.floor((end - new Date()) / 1000));
      var parts = [['Days', Math.floor(s / 86400)], ['Hours', Math.floor(s / 3600) % 24], ['Mins', Math.floor(s / 60) % 60], ['Secs', s % 60]];
      box.innerHTML = parts.map(function (p) { return '<div><b>' + String(p[1]).padStart(2, '0') + '</b><span class="small">' + p[0] + '</span></div>'; }).join('');
    }
    tick(); setInterval(tick, 1000);
  }

  function catalogue() {
    var grid = CK.$('#catalogue');
    if (!grid) return;
    var fixed = grid.dataset.category || '';
    var search = CK.$('#f-search'), cat = CK.$('#f-category'), sort = CK.$('#f-sort'), stock = CK.$('#f-stock');
    var type = '';
    search.value = CK.param('q') || '';
    if (fixed) { cat.value = fixed; cat.closest('div').hidden = true; }
    else if (CK.categories[CK.param('category')]) cat.value = CK.param('category');

    function chips() {
      var box = CK.$('#chips'), c = cat.value;
      var names = c ? Array.from(new Set(CK.products.filter(function (p) { return p.category === c; }).map(function (p) { return p.type; }))) : [];
      box.innerHTML = names.length ? [''].concat(names).map(function (n) {
        return '<button class="chip ' + (n === type ? 'active' : '') + '" data-type="' + n + '">' + (n || 'All') + '</button>';
      }).join('') : '';
    }
    function apply() {
      var q = search.value.trim().toLowerCase();
      var list = CK.products.filter(function (p) {
        return (!cat.value || p.category === cat.value) && (!type || p.type === type) && (!stock.value || p.status === stock.value) &&
          (!q || (p.name + ' ' + p.type + ' ' + p.description + ' ' + CK.categories[p.category].name).toLowerCase().includes(q));
      });
      var sorters = {
        low: function (a, b) { return a.price - b.price; }, high: function (a, b) { return b.price - a.price; },
        az: function (a, b) { return a.name.localeCompare(b.name); }, za: function (a, b) { return b.name.localeCompare(a.name); },
        rating: function (a, b) { return b.rating - a.rating; }, new: function (a, b) { return b.added - a.added; }
      };
      if (sorters[sort.value]) list.sort(sorters[sort.value]);
      CK.$('#result-count').textContent = list.length + ' product' + (list.length === 1 ? '' : 's');
      if (list.length) CK.renderCards(grid, list);
      else grid.innerHTML = '<div class="empty"><i class="fa-solid fa-magnifying-glass"></i><h3>No products found</h3><p class="muted">Try another search or filter.</p></div>';
    }
    CK.$('#chips').addEventListener('click', function (e) {
      if (!e.target.matches('.chip')) return;
      type = e.target.dataset.type; chips(); apply();
    });
    search.addEventListener('input', apply);
    sort.addEventListener('change', apply);
    stock.addEventListener('change', apply);
    cat.addEventListener('change', function () { type = ''; chips(); apply(); });
    chips(); apply();
  }

  function detail() {
    var root = CK.$('#product-root');
    if (!root) return;
    var p = CK.getProduct(CK.param('id'));
    if (!p) {
      root.innerHTML = '<div class="empty panel"><i class="fa-solid fa-cookie-bite"></i><h2>Product not found</h2><a class="btn mt" href="products.html">View All Products</a></div>';
      return;
    }
    var c = CK.categories[p.category], out = p.status === 'out', wished = CK.wishlist.has(p.id);
    document.title = p.name + ' | CLOUD KITCHEN';
    CK.$('meta[name="description"]').content = p.description;
    root.innerHTML = '<p class="crumbs mb"><a href="index.html">Home</a> / <a href="' + c.page + '">' + c.name + '</a> / ' + p.name + '</p><div class="detail">' +
      '<div><img class="gallery-main" src="' + p.image + '" alt="' + CK.esc(p.name) + '"><div class="thumbs">' + p.gallery.map(function (g, i) {
        var label = i === 0 ? 'Main view' : /-2\./.test(g) ? 'Close-up' : 'Original photo';
        return '<button class="' + (i ? '' : 'active') + '" data-img="' + g + '" aria-label="' + label + '"><img src="' + g + '" alt=""></button>';
      }).join('') + '</div>' + (/\.svg$/.test(p.image) ? '<p class="small muted">Illustration: a photo is coming soon.</p>' : '') + '</div>' +
      '<div><h1>' + p.name + '</h1><p>' + CK.stars(p.rating) + ' <span class="small muted">' + p.rating.toFixed(1) + ' (demo rating)</span></p>' +
      '<p class="price" style="font-size:1.7rem">' + CK.money(p.price) + ' <span class="small muted">/ ' + p.unit + '</span></p>' +
      '<p><span class="badge ' + (out ? 'out' : p.status === 'in' ? 'in' : 'pre') + '">' + CK.statusLabel[p.status] + '</span></p><p class="mt">' + p.description + '</p>' +
      '<p class="mt small"><b>Ingredients / details:</b> ' + p.details + '</p><p class="small muted">Product ID: ' + p.id + ' · Category: ' + c.name + '. Ask us about allergies before ordering.</p>' +
      '<div class="actions mt"><div class="qty"><button data-step="-1" aria-label="Decrease">−</button><span id="detail-qty">1</span><button data-step="1" aria-label="Increase">+</button></div>' +
      '<button class="btn" data-add="' + p.id + '" data-use-qty' + (out ? ' disabled' : '') + '><i class="fa-solid fa-cart-plus"></i> ' + (out ? 'Sold Out' : 'Add to Cart') + '</button>' +
      '<button class="btn outline ' + (wished ? 'active' : '') + '" data-wish="' + p.id + '" aria-pressed="' + wished + '"><i class="' + (wished ? 'fa-solid' : 'fa-regular') + ' fa-heart"></i> Wishlist</button></div>' +
      (p.category === 'cakes' ? '<p class="mt"><a href="custom-cake.html">Want it personalised? Design a custom cake →</a></p>' : '') + '</div></div>';

    if (p.gallery.length < 2) CK.$('.thumbs').hidden = true;

    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-img]'), s = e.target.closest('[data-step]');
      if (t) {
        CK.$('.gallery-main').src = t.dataset.img;
        CK.$$('.thumbs button').forEach(function (b) { b.classList.toggle('active', b === t); });
      }
      if (s) { var q = CK.$('#detail-qty'); q.textContent = Math.max(1, Math.min(50, Number(q.textContent) + Number(s.dataset.step))); }
    });

    CK.renderCards(CK.$('#related'), CK.products.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 4));
    var others = viewed().filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    if (others.length) { CK.$('#recent-section').hidden = false; CK.renderCards(CK.$('#recent'), others); }
    CK.store.set('viewed', [p.id].concat(CK.store.get('viewed', []).filter(function (i) { return i !== p.id; })).slice(0, 8));
  }

  function reviews() {
    var form = CK.$('#review-form');
    if (!form) return;
    CK.$('#r-product').innerHTML = '<option value="">General feedback</option>' + CK.products.map(function (p) { return '<option>' + p.name + '</option>'; }).join('');
    function render() {
      var list = allReviews(), avg = list.reduce(function (s, r) { return s + r.rating; }, 0) / list.length;
      CK.$('#review-average').innerHTML = CK.stars(avg) + ' <b>' + avg.toFixed(1) + '</b> from ' + list.length + ' reviews (includes samples)';
      CK.$('#review-list').innerHTML = list.map(quote).join('');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var rating = form.querySelector('input[name="rating"]:checked');
      if (!CK.validate(form)) return;
      if (!rating) { CK.toast('Please choose a star rating.', 'error'); return; }
      var d = CK.formData(form), list = CK.store.get('reviews', []);
      list.push({ name: d.name, rating: Number(rating.value), comment: d.comment, product: d.product });
      if (!CK.store.set('reviews', list)) return;
      form.reset(); render(); CK.toast('Thank you for your review!');
    });
    render();
  }

  /* Contact and inquiry forms: saved locally, with an optional email hand-off. */
  function contact() {
    CK.$$('form[data-message]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!CK.validate(form)) return;
        var d = CK.formData(form), list = CK.store.get('messages', []);
        d.kind = form.dataset.message; d.date = new Date().toISOString();
        list.push(d);
        if (!CK.store.set('messages', list)) return;
        var body = Object.keys(d).filter(function (k) { return k !== 'date' && k !== 'kind'; }).map(function (k) { return k + ': ' + d[k]; }).join('\n');
        CK.$('.form-status', form).innerHTML = '<div class="notice">Thank you! Your ' + d.kind + ' is saved in this browser (demo, not sent). <a href="mailto:' + CK.config.email + '?subject=' + encodeURIComponent('Website ' + d.kind) + '&body=' + encodeURIComponent(body) + '">Send it by email instead</a>.</div>';
        form.reset();
      });
    });
    var map = CK.$('#map');
    if (map && /^https:\/\/www\.google\.com\/maps\/embed/.test(CK.config.mapEmbedUrl))
      map.innerHTML = '<iframe src="' + CK.esc(CK.config.mapEmbedUrl) + '" title="Map" loading="lazy"></iframe>';
  }

  CK.pages = CK.pages || [];
  CK.pages.push(home, countdown, catalogue, detail, reviews, contact);
})();
