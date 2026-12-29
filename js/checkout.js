/* CLOUD KITCHEN - checkout with SIMULATED payment. No card or bank details are collected. */
(function () {
  'use strict';
  var CK = window.CK;
  var methods = [
    ['Cash on Delivery', 'fa-money-bill-wave', 'Pay the rider when your order arrives.'],
    ['Credit / Debit Card (Demo)', 'fa-credit-card', 'Simulated. No card number or CVV is requested.'],
    ['Online Banking (Demo)', 'fa-building-columns', 'Simulated. No banking login is requested.'],
    ['Digital Wallet (Demo)', 'fa-wallet', 'Simulated. No wallet PIN is requested.']
  ];

  function summary() {
    var box = CK.$('#summary');
    var user = CK.account.current();
    box.innerHTML = '<h3>Order Summary</h3>' + CK.cart.items().map(function (i) {
      var p = CK.getProduct(i.id);
      return '<div class="sum-row"><span>' + p.name + ' × ' + i.qty + '</span><span>' + CK.money(p.price * i.qty) + '</span></div>';
    }).join('') + '<hr class="mb mt">' + CK.cart.couponBox() +
      (user && user.points >= 100 ? '<label class="check mb"><input type="checkbox" id="use-points"' + (CK.store.get('usePoints', false) ? ' checked' : '') + '> Redeem loyalty points (' + user.points + ' available)</label>' : '') +
      CK.cart.summaryRows(CK.cart.totals()) + '<a class="small" href="cart.html">Edit cart</a>';
  }

  function confirmation(root, o) {
    root.innerHTML = '<div class="panel center" style="max-width:720px;margin:auto"><i class="fa-solid fa-circle-check success-icon"></i><h2>Thank you, ' + CK.esc(o.customer.name) + '!</h2>' +
      '<p>Your order number is</p><p class="code" style="display:inline-block">' + o.number + '</p>' +
      '<div class="notice">This is a demonstration. No money was taken and no food will be delivered. Real payments require a secure payment gateway.</div>' +
      '<div style="text-align:left">' + CK.orderDetails(o) + '</div>' +
      '<div class="actions mt" style="justify-content:center"><a class="btn" href="tracking.html?order=' + o.number + '">Track Order</a><a class="btn outline" href="products.html">Continue Shopping</a></div></div>';
    window.scrollTo(0, 0);
  }

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    var root = CK.$('#checkout-root');
    if (!root) return;
    var done = CK.param('order') && CK.orders.find(CK.param('order'));
    if (done) { confirmation(root, done); return; }
    if (!CK.cart.items().length) {
      root.innerHTML = '<div class="empty panel"><i class="fa-solid fa-bag-shopping"></i><h2>Your cart is empty</h2><a class="btn mt" href="products.html">Shop Now</a></div>';
      return;
    }
    var u = CK.account.current() || {};
    function f(name, label, type, extra) {
      return '<div class="field"><label for="c-' + name + '">' + label + '</label><input id="c-' + name + '" name="' + name + '" type="' + type + '" value="' + CK.esc(u[name]) + '" required ' + (extra || '') + '></div>';
    }
    root.innerHTML = '<div class="split"><form class="panel" id="checkout-form" novalidate><h2>Delivery Details</h2><div class="form-row">' +
      f('name', 'Customer name', 'text', 'autocomplete="name"') + f('email', 'Email address', 'email', 'data-rule="email"' + (u.email ? ' readonly' : '')) +
      f('phone', 'Phone number', 'tel', 'data-rule="phone" placeholder="07X XXX XXXX"') + f('city', 'City', 'text') + '</div>' +
      f('address', 'Delivery address', 'text', 'autocomplete="street-address"') + f('postal', 'Postal code', 'text', 'data-rule="postal" inputmode="numeric" maxlength="5"') +
      '<h3 class="mt">Payment Method</h3>' + methods.map(function (m, i) {
        return '<label class="pay-option"><input type="radio" name="payment" value="' + m[0] + '"' + (i === 0 ? ' checked' : '') + '><i class="fa-solid ' + m[1] + '"></i><span><b>' + m[0] + '</b><br><span class="small muted">' + m[2] + '</span></span></label>';
      }).join('') +
      '<div class="notice"><b>Simulated payments.</b> Never enter real card numbers, CVV codes or banking passwords on this site. Real payment processing requires a secure payment gateway.</div>' +
      '<div class="field"><label class="check"><input type="checkbox" name="agree" required> I understand this is a demonstration order.</label></div>' +
      '<button class="btn block" id="place-order">Place Order</button></form><aside class="panel" id="summary"></aside></div>';

    summary();
    CK.cart.wireCoupon(CK.$('#summary'));
    CK.$('#summary').addEventListener('change', function (e) {
      if (e.target.id === 'use-points') { CK.store.set('usePoints', e.target.checked); summary(); }
    });
    document.addEventListener('ck:cart', function () { if (CK.$('#summary') && CK.cart.items().length) summary(); });

    CK.$('#checkout-form').onsubmit = function (e) {
      e.preventDefault();
      if (!CK.validate(this) || !CK.cart.items().length) return;
      var d = CK.formData(this), email = d.email.toLowerCase(), t = CK.cart.totals(), button = CK.$('#place-order');
      var coupon = CK.coupons[t.coupon];
      if (coupon && coupon.firstOrder && CK.orders.all().some(function (o) { return o.email === email && o.type === 'shop'; })) {
        CK.store.remove('coupon'); summary();
        CK.toast('WELCOME10 is for first orders only. It has been removed.', 'error');
        return;
      }
      button.disabled = true;
      button.textContent = d.payment === 'Cash on Delivery' ? 'Placing order…' : 'Simulating payment…';
      setTimeout(function () {
        var order = {
          number: CK.orders.newNumber('CK'), type: 'shop', date: new Date().toISOString(), status: 0, email: email, payment: d.payment,
          customer: { name: d.name, phone: d.phone, address: d.address, city: d.city, postal: d.postal },
          items: CK.cart.items().map(function (i) { var p = CK.getProduct(i.id); return { id: i.id, name: p.name, qty: i.qty, price: p.price }; }),
          totals: t
        };
        if (!CK.orders.add(order)) { button.disabled = false; button.textContent = 'Place Order'; return; }
        var user = CK.account.current();
        if (user && user.email === email)
          CK.account.update({ points: user.points - t.points + Math.floor((t.subtotal - t.discount - t.points) / 100), address: d.address, city: d.city, postal: d.postal, phone: d.phone });
        CK.cart.clear();
        history.replaceState(null, '', 'checkout.html?order=' + order.number);
        confirmation(root, order);
      }, 900);
    };
  });
})();
