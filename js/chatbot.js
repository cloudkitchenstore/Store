/* CLOUD KITCHEN - simple rule-based chatbot with predefined answers. */
(function () {
  'use strict';
  var CK = window.CK;

  function priceList(list) { return list.map(function (p) { return '• ' + p.name + ': ' + CK.money(p.price) + ' / ' + p.unit; }).join('\n'); }
  function reply(text) {
    var q = text.toLowerCase(), c = CK.config;
    var named = CK.products.filter(function (p) { return q.includes(p.name.toLowerCase()) || q.includes(p.type.toLowerCase().replace(/s$/, '')); });
    if (/custom|wedding|design/.test(q)) return 'Use our Custom Cake Orders page to choose type, flavour, size, weight and design. Order 3 days ahead (14 for wedding cakes). The estimate is confirmed before we bake.';
    if (/deliver|shipping/.test(q)) return 'Delivery is ' + CK.money(c.deliveryFee) + ', and free for orders of ' + CK.money(c.freeDeliveryOver) + ' or more. Delivery areas and times are confirmed with each order.';
    if (/pay|cash|card|bank|wallet/.test(q)) return 'We offer Cash on Delivery, plus demo card, online banking and digital wallet options. Never enter real card or bank details here.';
    if (/hour|open|close|time/.test(q)) return 'Operating hours:\n' + c.hours;
    if (/contact|phone|email|whatsapp|call|where|location/.test(q)) return 'Phone: ' + c.phone + '\nEmail: ' + c.email + '\nLocation: Sri Lanka';
    if (/track|status/.test(q)) return 'Enter your order number on the Order Tracking page.';
    if (/coupon|discount|offer|promo/.test(q)) return Object.keys(CK.coupons).map(function (k) { return k + ': ' + CK.coupons[k].label; }).join('\n');
    if (named.length) return priceList(named.slice(0, 6));
    var cat = /cookie/.test(q) ? 'cookies' : /sweet/.test(q) ? 'sweets' : /short|savou?ry/.test(q) ? 'short-eats' : /cake/.test(q) ? 'cakes' : '';
    if (cat) return CK.categories[cat].name + ':\n' + priceList(CK.products.filter(function (p) { return p.category === cat; }));
    if (/price|cost|how much/.test(q)) return 'Prices start from ' + CK.money(Math.min.apply(null, CK.products.map(function (p) { return p.price; }))) + '. Ask me about cakes, sweets, short-eats or cookies.';
    if (/categor|product|menu|sell/.test(q)) return 'We have four categories: Cakes, Traditional Sweets, Short-Eats and Cookies.';
    if (/\b(hi|hello|hey|ayubowan)\b/.test(q)) return 'Ayubowan! How can I help you today?';
    if (/thank/.test(q)) return 'You are welcome!';
    return 'Sorry, I did not understand. Try asking about products, prices, delivery, payment, custom cakes, hours or contact details.';
  }
  CK.chatReply = reply;

  CK.pages = CK.pages || [];
  CK.pages.push(function () {
    var wrap = document.createElement('div');
    wrap.innerHTML = '<button class="fab chat" aria-label="Open chat assistant" aria-expanded="false"><i class="fa-solid fa-comment-dots"></i></button>' +
      '<section class="chatbox" aria-label="Chat assistant" hidden><div class="chat-head"><b>CK Assistant</b><button class="icon-btn" aria-label="Close chat"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<div class="chat-log" aria-live="polite"></div><div class="chat-chips">' +
      ['Categories', 'Prices', 'Delivery', 'Payment', 'Custom cake', 'Opening hours', 'Contact'].map(function (s) { return '<button class="chip">' + s + '</button>'; }).join('') +
      '</div><form class="chat-form"><input aria-label="Your question" placeholder="Type your question..." maxlength="200"><button class="btn sm" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button></form></section>';
    document.body.appendChild(wrap);
    var fab = CK.$('.fab.chat', wrap), box = CK.$('.chatbox', wrap), log = CK.$('.chat-log', wrap), input = CK.$('input', wrap);
    function say(text, who) {
      var m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = text;
      log.appendChild(m); log.scrollTop = log.scrollHeight;
    }
    function ask(text) { say(text, 'user'); setTimeout(function () { say(reply(text), 'bot'); }, 350); }
    function toggle(open) {
      box.hidden = !open; fab.setAttribute('aria-expanded', open);
      CK.$('.fab.top').style.visibility = open ? 'hidden' : '';
      if (open) { if (!log.children.length) say('Hello! I am the CLOUD KITCHEN assistant. Ask me a question or tap a topic.', 'bot'); input.focus(); }
    }
    fab.onclick = function () { toggle(box.hidden); };
    CK.$('.chat-head button', wrap).onclick = function () { toggle(false); };
    CK.$('.chat-chips', wrap).onclick = function (e) { if (e.target.matches('.chip')) ask(e.target.textContent); };
    CK.$('.chat-form', wrap).onsubmit = function (e) { e.preventDefault(); var v = input.value.trim(); if (v) { ask(v); input.value = ''; } };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) toggle(false); });
  });
})();
