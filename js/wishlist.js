/* CLOUD KITCHEN - wishlist (kept per browser). */
(function () {
  'use strict';
  var CK = window.CK;
  function ids() { return CK.store.get('wishlist', []).filter(CK.getProduct); }

  CK.wishlist = {
    ids: ids,
    has: function (id) { return ids().includes(id); },
    toggle: function (id) {
      var list = ids(), i = list.indexOf(id);
      if (i > -1) list.splice(i, 1); else list.push(id);
      CK.store.set('wishlist', list);
      CK.toast(CK.getProduct(id).name + (i > -1 ? ' removed from wishlist.' : ' saved to wishlist.'));
      CK.$$('[data-wish="' + id + '"]').forEach(function (b) {
        var on = i === -1;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
        var icon = CK.$('i', b); if (icon) icon.className = (on ? 'fa-solid' : 'fa-regular') + ' fa-heart';
      });
      this.badge();
      document.dispatchEvent(new Event('ck:wishlist'));
    },
    badge: function () { CK.$$('[data-wish-count]').forEach(function (e) { e.textContent = ids().length; }); }
  };

  function render() {
    var root = CK.$('#wishlist-root'), list = ids().map(CK.getProduct);
    if (list.length) CK.renderCards(root, list);
    else root.innerHTML = '<div class="empty panel"><i class="fa-regular fa-heart"></i><h2>Your wishlist is empty</h2><p class="muted mb">Tap the heart on any product to save it here.</p><a class="btn" href="products.html">Browse Products</a></div>';
  }

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    CK.wishlist.badge();
    if (!CK.$('#wishlist-root')) return;
    document.addEventListener('ck:wishlist', render);
    render();
  });
})();
