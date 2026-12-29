/* CLOUD KITCHEN - shopping cart, coupons, totals and cart page. */
(function () {
  'use strict';
  var CK = window.CK;

  CK.coupons = {
    WELCOME10: { rate: 0.10, min: 0, firstOrder: true, label: '10% off your first order' },
    NEWYEAR15: { rate: 0.15, min: 5000, label: '15% off orders over Rs. 5,000' },
    SWEET5: { rate: 0.05, min: 2000, label: '5% off orders over Rs. 2,000' }
  };

  function items() {
    return CK.store.get('cart', []).filter(function (i) { var p = CK.getProduct(i.id); return p && p.status !== 'out' && i.qty > 0; });
  }
  function save(list) { CK.store.set('cart', list); CK.cart.badge(); document.dispatchEvent(new Event('ck:cart')); }

  CK.cart = {
    items: items,
    count: function () { return items().reduce(function (n, i) { return n + i.qty; }, 0); },
    add: function (id, qty) {
      var p = CK.getProduct(id);
      if (!p || p.status === 'out') { CK.toast('Sorry, this item is out of stock.', 'error'); return; }
      var list = items(), found = list.find(function (i) { return i.id === id; });
      if (found) found.qty = Math.min(50, found.qty + (qty || 1));
      else list.push({ id: id, qty: qty || 1 });
      save(list);
      CK.toast(p.name + ' added to cart.');
    },
    setQty: function (id, qty) {
      var list = items();
      list.forEach(function (i) { if (i.id === id) i.qty = Math.max(1, Math.min(50, qty)); });
      save(list);
    },
    remove: function (id) { save(items().filter(function (i) { return i.id !== id; })); },
    clear: function () { CK.store.remove('coupon'); CK.store.remove('usePoints'); save([]); },
    badge: function () { CK.$$('[data-cart-count]').forEach(function (e) { e.textContent = CK.cart.count(); }); },

    /* Returns '' when the coupon can be used, otherwise the reason it cannot. */
    couponProblem: function (code, subtotal) {
      var c = CK.coupons[code];
      if (!c) return 'That coupon code is not valid.';
      if (subtotal < c.min) return code + ' needs a subtotal of at least ' + CK.money(c.min) + '.';
      var user = CK.account.current();
      if (c.firstOrder && user && CK.store.get('orders', []).some(function (o) { return o.email === user.email && o.type === 'shop'; }))
        return code + ' is for first orders only.';
      return '';
    },
    totals: function () {
      var subtotal = items().reduce(function (s, i) { return s + CK.getProduct(i.id).price * i.qty; }, 0);
      var code = CK.store.get('coupon', ''), discount = 0;
      if (code && !this.couponProblem(code, subtotal)) discount = Math.round(subtotal * CK.coupons[code].rate);
      else code = '';
      var delivery = subtotal === 0 || subtotal >= CK.config.freeDeliveryOver ? 0 : CK.config.deliveryFee;
      var user = CK.account.current(), points = 0;
      if (user && CK.store.get('usePoints', false)) points = Math.min(Math.floor(user.points / 100) * 100, Math.floor((subtotal - discount) / 100) * 100);
      return { subtotal: subtotal, discount: discount, coupon: code, delivery: delivery, points: points, total: subtotal - discount - points + delivery };
    },
    applyCoupon: function (raw) {
      var code = raw.trim().toUpperCase();
      var problem = code ? this.couponProblem(code, this.totals().subtotal) : 'Enter a coupon code.';
      if (problem) { CK.toast(problem, 'error'); return false; }
      CK.store.set('coupon', code);
      CK.toast('Coupon applied: ' + CK.coupons[code].label + '.');
      document.dispatchEvent(new Event('ck:cart'));
      return true;
    },
    summaryRows: function (t) {
      function row(a, b, cls) { return '<div class="sum-row ' + (cls || '') + '"><span>' + a + '</span><span>' + b + '</span></div>'; }
      return row('Subtotal', CK.money(t.subtotal)) +
        row('Delivery fee', t.delivery ? CK.money(t.delivery) : 'Free') +
        row('Discount' + (t.coupon ? ' (' + t.coupon + ')' : ''), '− ' + CK.money(t.discount)) +
        (t.points ? row('Loyalty points', '− ' + CK.money(t.points)) : '') +
        row('Final total', CK.money(t.total), 'total');
    },
    couponBox: function () {
      var code = CK.store.get('coupon', '');
      return '<div class="field"><label for="coupon">Coupon code</label><div style="display:flex;gap:8px"><input id="coupon" placeholder="e.g. WELCOME10" value="' + CK.esc(code) + '"><button type="button" class="btn sm" data-coupon="apply">Apply</button></div>' +
        (code ? '<button type="button" class="btn sm outline mt" data-coupon="remove">Remove ' + CK.esc(code) + '</button>' : '') + '</div>';
    },
    wireCoupon: function (root) {
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-coupon]');
        if (!b) return;
        if (b.dataset.coupon === 'apply') CK.cart.applyCoupon(CK.$('#coupon', root).value);
        else { CK.store.remove('coupon'); document.dispatchEvent(new Event('ck:cart')); }
      });
      root.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.id === 'coupon') { e.preventDefault(); CK.cart.applyCoupon(e.target.value); }
      });
    }
  };

  function renderCartPage() {
    var root = CK.$('#cart-root'), list = items();
    if (!list.length) {
      root.innerHTML = '<div class="empty panel"><i class="fa-solid fa-bag-shopping"></i><h2>Your cart is empty</h2><p class="muted mb">Freshly baked treats are waiting.</p><a class="btn" href="products.html">Shop Now</a></div>';
      return;
    }
    var t = CK.cart.totals();
    root.innerHTML = '<div class="split"><div class="panel">' + list.map(function (i) {
      var p = CK.getProduct(i.id);
      return '<div class="line"><a href="product.html?id=' + p.id + '"><img src="' + p.image + '" alt="' + CK.esc(p.name) + '"></a>' +
        '<div><b>' + p.name + '</b><br><span class="small muted">' + CK.money(p.price) + ' / ' + p.unit + '</span></div>' +
        '<div class="qty"><button data-q="-1" data-id="' + p.id + '" aria-label="Decrease quantity">−</button><span>' + i.qty + '</span><button data-q="1" data-id="' + p.id + '" aria-label="Increase quantity">+</button></div>' +
        '<b class="line-total">' + CK.money(p.price * i.qty) + '</b>' +
        '<button class="icon-btn" data-remove="' + p.id + '" aria-label="Remove ' + CK.esc(p.name) + '"><i class="fa-solid fa-trash-can"></i></button></div>';
    }).join('') + '<div class="row-between mt"><a class="btn outline sm" href="products.html">Continue Shopping</a><button class="btn outline sm" data-clear>Clear Cart</button></div></div>' +
      '<aside class="panel"><h3>Order Summary</h3>' + CK.cart.couponBox() + CK.cart.summaryRows(t) +
      '<a class="btn block mt" href="checkout.html">Proceed to Checkout</a></aside></div>';
  }

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    CK.cart.badge();
    var root = CK.$('#cart-root');
    if (!root) return;
    CK.cart.wireCoupon(root);
    root.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]'), r = e.target.closest('[data-remove]');
      if (q) { var item = items().find(function (i) { return i.id === q.dataset.id; }); CK.cart.setQty(q.dataset.id, item.qty + Number(q.dataset.q)); }
      if (r) { CK.cart.remove(r.dataset.remove); CK.toast('Item removed.'); }
      if (e.target.closest('[data-clear]') && confirm('Remove all items from your cart?')) CK.cart.clear();
    });
    document.addEventListener('ck:cart', renderCartPage);
    renderCartPage();
  });
})();
