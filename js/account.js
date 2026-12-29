/* CLOUD KITCHEN - DEMONSTRATION accounts stored in LocalStorage.
   A real website must authenticate on a secure server with proper password hashing. */
(function () {
  'use strict';
  var CK = window.CK;

  function users() { return CK.store.get('users', []); }
  function hash(text) {
    if (window.crypto && crypto.subtle) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      });
    }
    var h = 5381;
    for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
    return Promise.resolve('demo' + h.toString(16));
  }

  CK.account = {
    current: function () {
      var email = CK.store.get('session', '');
      return users().find(function (u) { return u.email === email; }) || null;
    },
    update: function (changes) {
      var email = CK.store.get('session', '');
      CK.store.set('users', users().map(function (u) { return u.email === email ? Object.assign(u, changes) : u; }));
    }
  };

  function field(id, label, type, extra, value) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" name="' + id.split('-').pop() + '" type="' + type + '" value="' + CK.esc(value) + '" ' + (extra || '') + '></div>';
  }

  function renderGuest(root) {
    root.innerHTML = '<div class="notice"><b>Demonstration only.</b> Accounts are saved in this browser. Do not use a real password. Production websites need secure backend authentication and password hashing.</div>' +
      '<div class="grid grid-2"><form class="panel" id="login-form" novalidate><h2>Login</h2>' +
      field('login-email', 'Email', 'email', 'required data-rule="email" autocomplete="username"') +
      field('login-password', 'Password', 'password', 'required autocomplete="current-password"') +
      '<button class="btn block">Login</button></form>' +
      '<form class="panel" id="register-form" novalidate><h2>Register</h2>' +
      field('reg-name', 'Full name', 'text', 'required autocomplete="name"') +
      field('reg-email', 'Email', 'email', 'required data-rule="email"') +
      field('reg-phone', 'Phone', 'tel', 'required data-rule="phone"') +
      field('reg-password', 'Password (min. 6 characters)', 'password', 'required data-rule="password" autocomplete="new-password"') +
      field('reg-confirm', 'Confirm password', 'password', 'required autocomplete="new-password"') +
      '<button class="btn block">Create Account</button></form></div>';

    CK.$('#login-form').onsubmit = function (e) {
      e.preventDefault();
      if (!CK.validate(this)) return;
      var d = CK.formData(this);
      hash(this.elements.password.value).then(function (h) {
        var u = users().find(function (x) { return x.email === d.email.toLowerCase() && x.hash === h; });
        if (!u) { CK.toast('Incorrect email or password.', 'error'); return; }
        CK.store.set('session', u.email); location.reload();
      });
    };
    CK.$('#register-form').onsubmit = function (e) {
      e.preventDefault();
      if (!CK.validate(this)) return;
      var d = CK.formData(this), pass = this.elements.password.value, email = d.email.toLowerCase();
      if (pass !== this.elements.confirm.value) { CK.toast('Passwords do not match.', 'error'); return; }
      if (users().some(function (u) { return u.email === email; })) { CK.toast('An account with this email already exists.', 'error'); return; }
      hash(pass).then(function (h) {
        var list = users();
        list.push({ name: d.name, email: email, phone: d.phone, hash: h, address: '', city: '', postal: '', birthday: '', points: 100 });
        CK.store.set('users', list); CK.store.set('session', email); location.reload();
      });
    };
  }

  function renderMember(root, user) {
    var orders = CK.store.get('orders', []).filter(function (o) { return o.email === user.email; }).reverse();
    var spent = orders.reduce(function (s, o) { return s + (o.type === 'shop' ? o.totals.total : 0); }, 0);
    root.innerHTML = '<div class="row-between mb"><h2>Hello, ' + CK.esc(user.name) + '</h2><button class="btn outline sm" id="logout">Logout</button></div>' +
      '<div class="grid grid-3 mb"><div class="feature"><i class="fa-solid fa-box"></i><h3>' + orders.length + '</h3><p>Orders placed</p></div>' +
      '<div class="feature"><i class="fa-solid fa-wallet"></i><h3>' + CK.money(spent) + '</h3><p>Total shop orders</p></div>' +
      '<div class="feature"><i class="fa-solid fa-gift"></i><h3>' + user.points + ' points</h3><p class="small">Demo loyalty: 1 point per Rs. 100. Redeem 100 points for Rs. 100 at checkout.</p></div></div>' +
      '<div class="split"><div class="panel" id="history"><h3>Order History</h3>' +
      (orders.length ? orders.map(CK.orderCard).join('') : '<p class="muted">No orders yet. <a href="products.html">Start shopping</a>.</p>') +
      '</div><form class="panel" id="profile-form" novalidate><h3>Profile & Delivery Details</h3>' +
      field('p-name', 'Full name', 'text', 'required', user.name) +
      field('p-phone', 'Phone', 'tel', 'required data-rule="phone"', user.phone) +
      field('p-address', 'Delivery address', 'text', '', user.address) +
      field('p-city', 'City', 'text', '', user.city) +
      field('p-postal', 'Postal code', 'text', 'data-rule="postal" inputmode="numeric"', user.postal) +
      field('p-birthday', 'Birthday (for cake reminders)', 'date', '', user.birthday) +
      '<button class="btn block">Save Details</button><a class="btn outline block mt" href="wishlist.html">View Wishlist</a></form></div>';

    CK.$('#logout').onclick = function () { CK.store.remove('session'); CK.store.remove('usePoints'); location.reload(); };
    CK.$('#profile-form').onsubmit = function (e) {
      e.preventDefault();
      if (!CK.validate(this)) return;
      CK.account.update(CK.formData(this));
      CK.toast('Your details have been saved.');
    };
  }

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    var root = CK.$('#account-root');
    if (!root) return;
    var user = CK.account.current();
    if (user) renderMember(root, user); else renderGuest(root);
  });
})();
