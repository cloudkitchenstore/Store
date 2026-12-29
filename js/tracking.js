/* CLOUD KITCHEN - orders, order details and the progress tracker. */
(function () {
  'use strict';
  var CK = window.CK;
  CK.statuses = ['Order Received', 'Order Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
  var icons = ['fa-receipt', 'fa-circle-check', 'fa-kitchen-set', 'fa-motorcycle', 'fa-house-circle-check'];

  CK.orders = {
    all: function () { return CK.store.get('orders', []); },
    find: function (no) { return this.all().find(function (o) { return o.number === no.trim().toUpperCase(); }); },
    add: function (order) { var list = this.all(); list.push(order); return CK.store.set('orders', list); },
    setStatus: function (no, status) {
      CK.store.set('orders', this.all().map(function (o) { if (o.number === no) o.status = status; return o; }));
    },
    newNumber: function (prefix) {
      var no;
      do { no = prefix + '-' + CK.dateInput(0).replace(/-/g, '').slice(2) + '-' + Math.floor(1000 + Math.random() * 9000); }
      while (this.find(no));
      return no;
    }
  };

  CK.orderCard = function (o) {
    return '<div class="order-card"><div class="row-between"><b>' + CK.esc(o.number) + '</b><span class="badge">' + CK.statuses[o.status] + '</span></div>' +
      '<p class="small muted">' + new Date(o.date).toLocaleString('en-LK') + ' · ' + (o.type === 'custom' ? 'Custom cake, estimate ' : 'Total ') + CK.money(o.totals.total) + '</p>' +
      '<a class="btn sm outline" href="tracking.html?order=' + encodeURIComponent(o.number) + '">View Details & Track</a></div>';
  };

  CK.orderDetails = function (o) {
    var rows = o.items.map(function (i) { return '<tr><td>' + CK.esc(i.name) + '</td><td>' + i.qty + '</td><td>' + CK.money(i.price * i.qty) + '</td></tr>'; }).join('');
    var t = o.totals;
    return '<div class="table-wrap"><table><thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (o.type === 'shop' ? CK.cart.summaryRows(t) : '<div class="sum-row total"><span>Estimated price</span><span>' + CK.money(t.total) + '</span></div><p class="small muted">Final price is confirmed by CLOUD KITCHEN.</p>') +
      '<p class="mt small"><b>Customer:</b> ' + CK.esc(o.customer.name) + ' · ' + CK.esc(o.customer.phone) + ' · ' + CK.esc(o.email) +
      '<br><b>Deliver to:</b> ' + CK.esc([o.customer.address, o.customer.city, o.customer.postal].filter(Boolean).join(', ') || 'To be confirmed') +
      (o.customer.date ? '<br><b>Preferred date:</b> ' + CK.esc(o.customer.date) : '') +
      '<br><b>Payment:</b> ' + CK.esc(o.payment) + '</p>' +
      (o.image ? '<p class="small mt"><b>Reference image:</b></p><img src="' + CK.esc(o.image) + '" alt="Customer reference" style="max-width:220px;border-radius:12px">' : '');
  };

  function seedSample() {
    if (CK.orders.find('CK-DEMO-1001')) return;
    CK.orders.add({
      number: 'CK-DEMO-1001', type: 'shop', date: new Date().toISOString(), status: 2, email: 'sample@example.com', payment: 'Cash on Delivery',
      customer: { name: 'Sample Customer', phone: '+94 XX XXX XXXX', address: 'Sample address', city: 'Sample city', postal: '00000' },
      items: [{ name: 'Butter Cake', qty: 1, price: 2400 }, { name: 'Fish Cutlets', qty: 2, price: 1000 }],
      totals: { subtotal: 4400, delivery: 350, discount: 0, coupon: '', points: 0, total: 4750 }
    });
  }

  function show(no) {
    var root = CK.$('#tracking-result'), o = CK.orders.find(no);
    if (!o) {
      root.innerHTML = '<div class="panel center"><h3>Order not found</h3><p class="muted">Check the number and try again. Orders are only visible in the browser where they were placed.</p></div>';
      return;
    }
    root.innerHTML = '<div class="panel"><div class="row-between"><h2>' + CK.esc(o.number) + '</h2><span class="badge">' + CK.statuses[o.status] + '</span></div>' +
      '<ol class="tracker">' + CK.statuses.map(function (s, i) {
        return '<li class="step ' + (i <= o.status ? 'done' : '') + (i === o.status && i < 4 ? ' current' : '') + '"><i class="fa-solid ' + icons[i] + '"></i><div>' + s + '</div></li>';
      }).join('') + '</ol>' +
      '<div class="notice"><b>Academic simulation:</b> use these buttons to move the order through each stage.<div class="actions mt"><button class="btn sm" id="advance"' + (o.status >= 4 ? ' disabled' : '') + '>Simulate Next Status</button><button class="btn sm outline" id="reset-status">Restart</button></div></div>' +
      '<h3 class="mt">Order Details</h3>' + CK.orderDetails(o) + '</div>';
    CK.$('#advance').onclick = function () { CK.orders.setStatus(o.number, o.status + 1); show(o.number); };
    CK.$('#reset-status').onclick = function () { CK.orders.setStatus(o.number, 0); show(o.number); };
  }

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    var form = CK.$('#tracking-form');
    if (!form) return;
    seedSample();
    form.onsubmit = function (e) { e.preventDefault(); if (CK.validate(form)) show(form.elements.order.value); };
    var no = CK.param('order');
    if (no) { form.elements.order.value = no; show(no); }
  });
})();
