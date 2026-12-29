/* CLOUD KITCHEN - shared settings, storage, header, footer and helpers. */
(function () {
  'use strict';
  var CK = window.CK = window.CK || {};

  /* ===== EDIT YOUR BUSINESS DETAILS HERE ===== */
  CK.config = {
    name: 'CLOUD KITCHEN',
    email: 'cloudkitchen@example.com',
    phone: '+94 XX XXX XXXX',
    whatsapp: '94XXXXXXXXX',        // digits only, e.g. country code then number
    facebook: '',                   // paste your page URL
    instagram: '',
    tiktok: '',
    mapEmbedUrl: '',                // Google Maps > Share > Embed a map > the src URL
    deliveryFee: 350,
    freeDeliveryOver: 7500,
    hours: 'Monday – Saturday: 8.00 AM – 8.00 PM, Sunday: 9.00 AM – 5.00 PM'
  };

  /* ----- storage ----- */
  CK.store = {
    get: function (key, fallback) {
      try { var v = JSON.parse(localStorage.getItem('ck_' + key)); return v === null ? fallback : v; }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('ck_' + key, JSON.stringify(value)); return true; }
      catch (e) { CK.toast('Your browser storage is full or blocked.', 'error'); return false; }
    },
    remove: function (key) { try { localStorage.removeItem('ck_' + key); } catch (e) { /* ignore */ } }
  };

  /* ----- helpers ----- */
  CK.$ = function (s, root) { return (root || document).querySelector(s); };
  CK.$$ = function (s, root) { return Array.from((root || document).querySelectorAll(s)); };
  CK.esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  CK.money = function (n) { return 'Rs. ' + Math.round(n).toLocaleString('en-LK'); };
  CK.param = function (k) { return new URLSearchParams(location.search).get(k); };
  CK.dateInput = function (daysAhead) {
    var d = new Date(); d.setDate(d.getDate() + daysAhead);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  CK.stars = function (n) {
    var full = Math.round(n), s = '';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= full ? 'fa-solid' : 'fa-regular') + ' fa-star" aria-hidden="true"></i>';
    return '<span class="stars" role="img" aria-label="Rated ' + n + ' out of 5">' + s + '</span>';
  };
  CK.toast = function (message, type) {
    var box = CK.$('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = message;
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  };

  /* ----- form validation ----- */
  CK.rules = {
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Enter a valid email address.'; },
    phone: function (v) { return /^(\+94|0)\d{9}$/.test(v.replace(/[\s-]/g, '')) || 'Enter a Sri Lankan number, e.g. 07X XXX XXXX.'; },
    postal: function (v) { return /^\d{5}$/.test(v) || 'Postal code must be 5 digits.'; },
    password: function (v) { return v.length >= 6 || 'Use at least 6 characters.'; }
  };
  CK.validate = function (form) {
    var ok = true, first = null;
    CK.$$('.error', form).forEach(function (e) { e.remove(); });
    CK.$$('input,select,textarea', form).forEach(function (el) {
      if (el.type === 'radio' || el.type === 'file') return;
      var v = el.value.trim(), msg = '', wrap = el.closest('.field') || el.parentNode;
      wrap.classList.remove('invalid');
      el.removeAttribute('aria-invalid');
      if (el.required && (el.type === 'checkbox' ? !el.checked : !v)) msg = 'This field is required.';
      else if (v && el.dataset.rule) { var r = CK.rules[el.dataset.rule](v); if (r !== true) msg = r; }
      else if (v && el.type === 'date' && el.min && v < el.min) msg = 'Choose ' + el.min + ' or later.';
      else if (v && el.minLength > 0 && v.length < el.minLength) msg = 'Please write at least ' + el.minLength + ' characters.';
      if (msg) {
        ok = false; first = first || el;
        wrap.classList.add('invalid'); el.setAttribute('aria-invalid', 'true');
        var s = document.createElement('span'); s.className = 'error'; s.textContent = msg; wrap.appendChild(s);
      }
    });
    if (first) first.focus();
    return ok;
  };
  CK.formData = function (form) {
    var o = {};
    new FormData(form).forEach(function (v, k) { if (typeof v === 'string') o[k] = v.trim(); });
    return o;
  };

  /* ----- product cards ----- */
  CK.badgeClass = function (b) { return b === 'New Arrival' ? 'new' : b === 'Special Offer' ? 'offer' : ''; };
  CK.card = function (p) {
    var wished = CK.wishlist && CK.wishlist.has(p.id), out = p.status === 'out';
    var badge = out ? '<span class="badge out card-badge">Out of Stock</span>'
      : p.badge ? '<span class="badge card-badge ' + CK.badgeClass(p.badge) + '">' + p.badge + '</span>' : '';
    return '<article class="card reveal">' +
      '<div class="card-img"><a href="product.html?id=' + p.id + '"><img src="' + p.image + '" alt="' + CK.esc(p.name) + ' by CLOUD KITCHEN" loading="lazy"></a>' + badge +
      '<button class="icon-btn wish ' + (wished ? 'active' : '') + '" data-wish="' + p.id + '" aria-pressed="' + !!wished + '" aria-label="Wishlist ' + CK.esc(p.name) + '"><i class="' + (wished ? 'fa-solid' : 'fa-regular') + ' fa-heart"></i></button></div>' +
      '<div class="card-body"><h3><a href="product.html?id=' + p.id + '">' + p.name + '</a></h3>' +
      '<div>' + CK.stars(p.rating) + ' <span class="small muted">' + p.rating.toFixed(1) + '</span></div>' +
      '<p>' + p.description + '</p>' +
      '<span class="badge ' + (p.status === 'in' ? 'in' : p.status === 'out' ? 'out' : 'pre') + '" style="align-self:flex-start">' + CK.statusLabel[p.status] + '</span>' +
      '<div class="card-foot"><span><span class="price">' + CK.money(p.price) + '</span> <span class="small muted">/ ' + p.unit + '</span></span>' +
      '<button class="btn sm" data-add="' + p.id + '"' + (out ? ' disabled' : '') + '><i class="fa-solid fa-cart-plus"></i> ' + (out ? 'Sold Out' : 'Add to Cart') + '</button></div></div></article>';
  };
  CK.renderCards = function (el, list) {
    if (el) el.innerHTML = list.map(CK.card).join('');
  };

  /* ----- header and footer ----- */
  var page = location.pathname.split('/').pop() || 'index.html';
  function link(href, text) { return '<a href="' + href + '"' + (page === href ? ' class="active" aria-current="page"' : '') + '>' + text + '</a>'; }
  function social(name, icon) {
    var url = CK.config[name];
    var label = name.charAt(0).toUpperCase() + name.slice(1);
    return url ? '<a href="' + CK.esc(url) + '" target="_blank" rel="noopener" aria-label="' + label + '"><i class="' + icon + '"></i></a>'
      : '<button type="button" data-placeholder="' + label + '" aria-label="' + label + '"><i class="' + icon + '"></i></button>';
  }
  CK.socialLinks = function () {
    return '<div class="social">' + social('facebook', 'fa-brands fa-facebook-f') + social('instagram', 'fa-brands fa-instagram') +
      social('tiktok', 'fa-brands fa-tiktok') + '<button type="button" data-whatsapp aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></button></div>';
  };
  CK.openWhatsApp = function (text) {
    var n = CK.config.whatsapp;
    if (!/^\d{9,15}$/.test(n)) { CK.toast('WhatsApp number is a placeholder. Set it in js/main.js.'); return; }
    window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(text || 'Hello CLOUD KITCHEN!'), '_blank', 'noopener');
  };

  function buildLayout() {
    var header = CK.$('#site-header');
    var cats = Object.keys(CK.categories).map(function (k) { var c = CK.categories[k]; return link(c.page, c.name); }).join('');
    var user = CK.account && CK.account.current();
    header.className = 'header';
    header.innerHTML =
      '<div class="topbar">First order? Use <b>WELCOME10</b> for 10% off · Free delivery over ' + CK.money(CK.config.freeDeliveryOver) + '</div>' +
      '<div class="container nav">' +
      '<button class="icon-btn burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><i class="fa-solid fa-bars"></i></button>' +
      '<a class="logo" href="index.html"><img src="images/logo.svg" alt=""><span>CLOUD KITCHEN<small>HOMEMADE BAKERY</small></span></a>' +
      '<nav class="menu" id="menu" aria-label="Main">' + link('index.html', 'Home') + link('about.html', 'About') +
      '<div class="drop"><button class="drop-btn" aria-expanded="false">Shop <i class="fa-solid fa-chevron-down small"></i></button><div class="drop-menu">' + link('products.html', 'All Products') + cats + '</div></div>' +
      link('custom-cake.html', 'Custom Orders') + link('blog.html', 'Blog') + link('contact.html', 'Contact') + '</nav>' +
      '<div class="nav-icons">' +
      '<button class="icon-btn" id="search-toggle" aria-label="Search" aria-expanded="false"><i class="fa-solid fa-magnifying-glass"></i></button>' +
      '<a class="icon-btn" href="wishlist.html" aria-label="Wishlist"><i class="fa-regular fa-heart"></i><span class="count" data-wish-count>0</span></a>' +
      '<a class="icon-btn" href="cart.html" aria-label="Shopping cart"><i class="fa-solid fa-bag-shopping"></i><span class="count" data-cart-count>0</span></a>' +
      '<a class="account-link" href="account.html" aria-label="Account"><i class="fa-regular fa-user"></i><span>' + (user ? CK.esc(user.name.split(' ')[0]) : 'Login / Register') + '</span></a>' +
      '</div></div>' +
      '<div class="search-panel" hidden><div class="container"><form action="products.html" role="search"><input type="search" name="q" placeholder="Search cakes, sweets, cookies..." aria-label="Search products" autocomplete="off"><button class="btn">Search</button></form><div class="search-results"></div></div></div>';

    var footer = CK.$('#site-footer');
    footer.className = 'footer';
    footer.innerHTML = '<div class="container"><div class="grid">' +
      '<div><h3>CLOUD KITCHEN</h3><p>Online homemade bakery and food delivery in Sri Lanka. Cakes, traditional sweets, short-eats and cookies, freshly prepared with care.</p>' + CK.socialLinks() + '</div>' +
      '<div><h3>Quick Links</h3><ul><li><a href="about.html">About Us</a></li><li><a href="custom-cake.html">Custom Cakes</a></li><li><a href="tracking.html">Track Order</a></li><li><a href="reviews.html">Reviews</a></li><li><a href="faq.html">FAQ</a></li><li><a href="blog.html">Blog / Recipes</a></li><li><a href="account.html">My Account</a></li></ul></div>' +
      '<div><h3>Categories</h3><ul><li><a href="products.html">All Products</a></li>' + Object.keys(CK.categories).map(function (k) { return '<li><a href="' + CK.categories[k].page + '">' + CK.categories[k].name + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h3>Contact</h3><ul><li><i class="fa-solid fa-location-dot"></i> Sri Lanka</li><li><i class="fa-solid fa-phone"></i> <a href="tel:' + CK.config.phone.replace(/\s/g, '') + '">' + CK.config.phone + '</a></li><li><i class="fa-solid fa-envelope"></i> <a href="mailto:' + CK.config.email + '">' + CK.config.email + '</a></li><li><i class="fa-regular fa-clock"></i> ' + CK.config.hours + '</li></ul></div>' +
      '</div><p class="copy">© ' + new Date().getFullYear() + ' CLOUD KITCHEN. Academic demonstration website. No real orders or payments are processed.</p></div>';

    var extras = document.createElement('div');
    extras.innerHTML = '<button class="fab whatsapp" data-whatsapp aria-label="Chat on WhatsApp"><i class="fa-brands fa-whatsapp"></i></button>' +
      '<button class="fab top" aria-label="Back to top" hidden><i class="fa-solid fa-arrow-up"></i></button>';
    document.body.appendChild(extras);
  }

  function wireLayout() {
    var menu = CK.$('#menu'), burger = CK.$('.burger'), panel = CK.$('.search-panel'), toggle = CK.$('#search-toggle'), drop = CK.$('.drop');
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      burger.firstElementChild.className = 'fa-solid ' + (open ? 'fa-xmark' : 'fa-bars');
    });
    CK.$('.drop-btn').addEventListener('click', function () { this.setAttribute('aria-expanded', drop.classList.toggle('open')); });
    toggle.addEventListener('click', function () {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', !panel.hidden);
      if (!panel.hidden) CK.$('input', panel).focus();
    });
    CK.$('input', panel).addEventListener('input', function () {
      var q = this.value.trim().toLowerCase(), out = CK.$('.search-results', panel);
      if (!q) { out.innerHTML = ''; return; }
      var hits = CK.products.filter(function (p) { return (p.name + ' ' + p.type + ' ' + CK.categories[p.category].name).toLowerCase().includes(q); }).slice(0, 6);
      out.innerHTML = hits.length ? hits.map(function (p) {
        return '<a href="product.html?id=' + p.id + '"><img src="' + p.image + '" alt=""><span>' + p.name + '<br><small>' + CK.money(p.price) + '</small></span></a>';
      }).join('') : '<p class="muted small">No products match your search.</p>';
    });
    var top = CK.$('.fab.top');
    window.addEventListener('scroll', function () { top.hidden = window.scrollY < 400; }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add],[data-wish],[data-whatsapp],[data-placeholder],[data-copy]');
      if (!t) return;
      if (t.dataset.add) {
        var q = CK.$('#detail-qty');
        CK.cart.add(t.dataset.add, t.hasAttribute('data-use-qty') && q ? Number(q.textContent) : 1);
      } else if (t.dataset.wish) CK.wishlist.toggle(t.dataset.wish);
      else if (t.hasAttribute('data-whatsapp')) CK.openWhatsApp();
      else if (t.dataset.placeholder) CK.toast(t.dataset.placeholder + ' link is a placeholder. Add it in js/main.js.');
      else if (t.dataset.copy) {
        var code = t.dataset.copy;
        var done = function () { CK.toast('Coupon ' + code + ' copied.'); };
        if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, function () { CK.toast('Your code is ' + code); });
        else CK.toast('Your code is ' + code);
      }
    });
  }

  /* ----- newsletter ----- */
  CK.subscribe = function (form) {
    if (!CK.validate(form)) return false;
    var email = form.elements.email.value.trim().toLowerCase(), list = CK.store.get('subscribers', []);
    if (list.includes(email)) CK.toast('That email is already subscribed.');
    else { list.push(email); CK.store.set('subscribers', list); CK.toast('Subscribed! (Saved in this browser only.)'); }
    form.reset();
    return true;
  };
  function newsletterPopup() {
    if (['checkout.html', 'account.html', 'cart.html', 'custom-cake.html'].includes(page) || CK.store.get('popupSeen', false)) return;
    setTimeout(function () {
      if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || !CK.$('.chatbox[hidden]')) return;
      var d = document.createElement('dialog');
      d.innerHTML = '<button class="icon-btn dialog-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><div class="center"><img src="images/cakes/custom-cake.jpg" alt="" style="height:150px;margin:auto;border-radius:14px"><h2>Sweet news in your inbox</h2><p class="muted mb">Get seasonal offers and new bakes. Demo sign-up only.</p></div><form novalidate><div class="field"><input type="email" name="email" data-rule="email" required placeholder="Your email" aria-label="Your email"></div><button class="btn block">Subscribe</button></form>';
      document.body.appendChild(d);
      CK.store.set('popupSeen', true);
      CK.$('.dialog-close', d).onclick = function () { d.close(); };
      CK.$('form', d).onsubmit = function (e) { e.preventDefault(); if (CK.subscribe(this)) d.close(); };
      d.showModal();
    }, 12000);
  }

  /* Each feature file adds its start-up function here. */
  CK.pages = CK.pages || [];
  document.addEventListener('DOMContentLoaded', function () {
    buildLayout();
    wireLayout();
    CK.$$('[data-cfg]').forEach(function (a) {
      var key = a.dataset.cfg, v = CK.config[key];
      a.textContent = v;
      a.href = key === 'phone' ? 'tel:' + v.replace(/\s/g, '') : 'mailto:' + v;
    });
    CK.pages.forEach(function (init) { init(); });
    CK.$$('form[data-newsletter]').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); CK.subscribe(f); }); });
    newsletterPopup();
  });
})();
