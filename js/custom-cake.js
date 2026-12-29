/* CLOUD KITCHEN - custom cake order form and price estimate. */
(function () {
  'use strict';
  var CK = window.CK;
  var opts = {
    type: { 'Birthday Cake': 0, 'Wedding Cake': 6000, 'Anniversary Cake': 500, 'Celebration Cake': 0 },
    flavour: { 'Vanilla': 0, 'Butter': 0, 'Chocolate': 400, 'Ribbon': 300, 'Coffee': 300, 'Red Velvet': 700 },
    size: { '6 inch round': 0, '8 inch round': 300, '10 inch round': 700, 'Two tier': 3500, 'Three tier': 7000 },
    weight: { '1 kg': 3800, '1.5 kg': 5500, '2 kg': 7200, '3 kg': 10500, '5 kg': 17000 },
    design: { 'Simple buttercream': 0, 'Floral': 1200, 'Cartoon / theme': 2000, 'Photo print': 1500, 'Fondant premium': 3500 }
  };

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    var form = CK.$('#cake-form');
    if (!form) return;
    var image = '', els = form.elements;
    Object.keys(opts).forEach(function (k) {
      els[k].innerHTML = Object.keys(opts[k]).map(function (o) { return '<option>' + o + '</option>'; }).join('');
    });
    if (CK.param('type') === 'wedding') els.type.value = 'Wedding Cake';
    var user = CK.account.current();
    if (user) ['name', 'email', 'phone'].forEach(function (k) { els[k].value = user[k]; });

    function estimate() {
      return Object.keys(opts).reduce(function (s, k) { return s + opts[k][els[k].value]; }, 0);
    }
    function refresh() {
      var days = els.type.value === 'Wedding Cake' ? 14 : 3;
      els.date.min = CK.dateInput(days);
      CK.$('#date-help').textContent = 'At least ' + days + ' days from today.';
      CK.$('#estimate').textContent = CK.money(estimate());
      CK.$('#preview').innerHTML = Object.keys(opts).map(function (k) {
        return '<div class="sum-row"><span>' + k.charAt(0).toUpperCase() + k.slice(1) + '</span><span>' + els[k].value + '</span></div>';
      }).join('') + (els.message.value.trim() ? '<div class="sum-row"><span>Message</span><span>“' + CK.esc(els.message.value.trim()) + '”</span></div>' : '');
    }
    form.addEventListener('input', refresh);
    refresh();

    els.photo.addEventListener('change', function () {
      var file = this.files[0], out = CK.$('#photo-preview');
      image = ''; out.innerHTML = '';
      if (!file) return;
      if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
        this.value = ''; CK.toast('Choose a JPG, PNG, WebP or GIF under 5 MB.', 'error'); return;
      }
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var scale = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = img.width * scale; c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        image = c.toDataURL('image/jpeg', 0.75);
        out.innerHTML = '<img src="' + image + '" alt="Your reference preview" style="max-width:200px;border-radius:12px;margin-top:8px">';
        URL.revokeObjectURL(url);
      };
      img.onerror = function () { CK.toast('That image could not be read.', 'error'); URL.revokeObjectURL(url); };
      img.src = url;
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!CK.validate(form)) return;
      var d = CK.formData(form), price = estimate();
      var summaryText = d.type + ': ' + d.flavour + ', ' + d.size + ', ' + d.weight + ', ' + d.design +
        (d.message ? '. Message: "' + d.message + '"' : '') + (d.requirements ? '. Notes: ' + d.requirements : '');
      var order = {
        number: CK.orders.newNumber('CKC'), type: 'custom', date: new Date().toISOString(), status: 0, email: d.email.toLowerCase(),
        payment: 'To be arranged after price confirmation', image: image,
        customer: { name: d.name, phone: d.phone, address: d.address, city: '', postal: '', date: d.date },
        items: [{ name: summaryText, qty: 1, price: price }],
        totals: { total: price }
      };
      if (!CK.orders.add(order)) return;
      var root = CK.$('#cake-root');
      root.innerHTML = '<div class="panel center" style="max-width:720px;margin:auto"><i class="fa-solid fa-cake-candles success-icon"></i><h2>Custom order submitted</h2><p>Your reference number is</p><p class="code" style="display:inline-block">' + order.number + '</p>' +
        '<div class="notice">The price shown is an estimate. CLOUD KITCHEN confirms the final price before preparation. (Demonstration: nothing is sent to a server.)</div>' +
        '<div style="text-align:left">' + CK.orderDetails(order) + '</div><div class="actions mt" style="justify-content:center"><a class="btn" href="tracking.html?order=' + order.number + '">Track Order</a><a class="btn outline" href="custom-cake.html">New Custom Order</a></div></div>';
      window.scrollTo(0, 0);
    });
  });
})();
