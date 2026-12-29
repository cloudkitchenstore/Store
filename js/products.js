/* CLOUD KITCHEN - product catalogue.
   To change a product, edit its line. To use a real photo, put it in images/
   and change the "image" path (and "gallery"). Prices are in LKR.           */
(function () {
  'use strict';
  window.CK = window.CK || {};

  CK.categories = {
    cakes: { name: 'Cakes', page: 'cakes.html', image: 'images/cakes/butterfly-cake.jpg', blurb: 'Birthday, wedding, butter, ribbon and custom cakes.' },
    sweets: { name: 'Traditional Sweets', page: 'sweets.html', image: 'images/sweets/pani-walalu.jpg', blurb: 'Kavum, kokis, aluwa and other Sri Lankan favourites.' },
    'short-eats': { name: 'Short-Eats', page: 'short-eats.html', image: 'images/short-eats/cutlets.jpg', blurb: 'Rolls, patties, cutlets, pastries and sandwiches.' },
    cookies: { name: 'Cookies', page: 'cookies.html', image: 'images/cookies/butter-cookies.jpg', blurb: 'Crunchy, chewy and baked in small batches.' }
  };

  // id, name, category, type, price, unit, rating, status, badge, added (bigger = newer), image, description, details
  var rows = [
        ['CK001','Birthday Cake','cakes','Birthday Cakes',4500,'1 kg',4.9,'preorder','Best Seller',5,'cakes/birthday-cake','Pink-and-white wave buttercream with gold pearls and butterflies.','Wheat flour, eggs, butter, sugar, milk. Order 2 days ahead.'],
        ['CK002','Butterfly Deluxe Birthday Cake','cakes','Birthday Cakes',5200,'1 kg',4.8,'preorder','New Arrival',22,'cakes/butterfly-cake','Pink ombre layers with gold trim, pearls and butterfly toppers.','Wheat flour, eggs, butter, sugar, cream. Decorations may include non-edible toppers. Order 3 days ahead.'],
        ['CK003','Three-Tier Wedding Cake','cakes','Wedding Cakes',28000,'4 kg',5.0,'preorder','',8,'cakes/wedding-cake','Three ivory buttercream tiers. Fresh flower styling is confirmed with your order.','Wheat flour, eggs, butter, icing sugar. Order 2 weeks ahead.'],
        ['CK004','Vanilla Sponge Cake','cakes','Normal Cakes',2200,'500 g',4.6,'in','',2,'cakes/vanilla-sponge','A light, golden everyday sponge.','Wheat flour, eggs, sugar, butter, vanilla.'],
        ['CK005','Chocolate Cake','cakes','Chocolate Cakes',3800,'1 kg',4.9,'in','Best Seller',6,'cakes/chocolate-cake','Moist layered cocoa sponge with silky chocolate frosting.','Wheat flour, cocoa, dark chocolate, eggs, butter, cream.'],
    ['CK006','Butter Cake','cakes','Butter Cakes',2400,'1 kg',4.8,'in','Best Seller',1,'cakes/butter-cake','The classic Sri Lankan butter cake, golden and tender.','Butter, sugar, eggs, wheat flour, vanilla.'],
        ['CK007','Ribbon Cake','cakes','Ribbon Cakes',2900,'1 kg',4.7,'in','',7,'cakes/ribbon-cake','White, pink and orange sponge layers joined with butter icing.','Butter, sugar, eggs, wheat flour, food colouring.'],
        ['CK008','Customised Celebration Cake','cakes','Customised Cakes',6000,'1 kg',4.9,'preorder','New Arrival',21,'cakes/custom-cake','Your colours, flavour and message. The photo shows a minimal heart design.','Ingredients depend on the chosen flavour. Order 3 days ahead.'],
    ['CK009','Kavum','sweets','Kavum',900,'10 pieces',4.8,'in','Best Seller',9,'sweets/kavum','Golden konda kavum made with rice flour and kithul treacle.','Rice flour, kithul treacle, coconut oil.'],
    ['CK010','Kokis','sweets','Kokis',750,'12 pieces',4.7,'in','',10,'sweets/kokis','Crisp flower-shaped kokis, a New Year table essential.','Rice flour, coconut milk, egg, turmeric, coconut oil.'],
        ['CK011','Aluwa','sweets','Aluwa',850,'12 pieces',4.6,'in','Special Offer',11,'sweets/aluwa','Diamond-cut aluwa with a soft, powdery bite.','Rice flour, sugar or treacle, cashew, cardamom.'],
    ['CK012','Weli Thalapa','sweets','Weli Thalapa',950,'8 pieces',4.5,'preorder','',12,'sweets/weli-thalapa','Traditional treacle and coconut sweet with a grainy, rich texture.','Roasted rice flour, kithul treacle, coconut, spices.'],
    ['CK013','Pani Walalu','sweets','Pani Walalu',1200,'8 pieces',4.9,'in','New Arrival',20,'sweets/pani-walalu','Crispy spiral coils soaked in fragrant treacle syrup.','Urad dal, rice flour, kithul treacle, coconut oil.'],
    ['CK014','Vegetable Rolls','short-eats','Rolls',1000,'10 pieces',4.7,'in','Best Seller',13,'short-eats/rolls','Crumb-coated rolls with a spiced potato and vegetable filling.','Wheat flour, potato, carrot, leek, egg, breadcrumbs.'],
    ['CK015','Club Sandwiches','short-eats','Sandwiches',1400,'6 pieces',4.5,'in','',14,'short-eats/sandwiches','Fresh triangle sandwiches with egg, salad and chicken.','Bread, chicken, egg, lettuce, tomato, mayonnaise.'],
        ['CK016','Cream Cheese Pastries','short-eats','Pastries',1500,'10 pieces',4.6,'in','',15,'short-eats/pastries','Flaky puff pastry with a cream cheese filling and sweet glaze.','Wheat flour, butter, cream cheese, sugar, egg.'],
    ['CK017','Meat Patties','short-eats','Patties',1100,'10 pieces',4.7,'in','Special Offer',16,'short-eats/patties','Crimped half-moon patties with a spiced minced meat filling.','Wheat flour, butter, minced meat, onion, turmeric, spices.'],
    ['CK018','Fish Cutlets','short-eats','Cutlets',1000,'12 pieces',4.8,'in','Best Seller',17,'short-eats/cutlets','Crunchy round cutlets, perfect for parties and tea time.','Fish, potato, onion, chilli, egg, breadcrumbs.'],
    ['CK019','Chocolate Chip Cookies','cookies','Chocolate Chip Cookies',1300,'12 pieces',4.9,'in','Best Seller',18,'cookies/choc-chip','Chewy centres, crisp edges and plenty of chocolate chips.','Wheat flour, butter, brown sugar, egg, chocolate chips.'],
        ['CK020','Butter Cookies','cookies','Butter Cookies',1100,'250 g',4.6,'in','Best Seller',3,'cookies/butter-cookies','Melt-in-the-mouth piped butter swirls.','Butter, wheat flour, sugar, egg, vanilla.'],
    ['CK021','Chocolate Cookies','cookies','Chocolate Cookies',1250,'12 pieces',4.7,'out','',4,'cookies/chocolate-cookies','Double-chocolate cookies with a deep cocoa flavour.','Wheat flour, cocoa, butter, sugar, egg, chocolate.'],
        ['CK022','Homemade Oat Cookies','cookies','Homemade Cookies',1150,'12 pieces',4.5,'in','New Arrival',19,'cookies/oat-cookies','Chunky oat cookies with dates and chocolate chips.','Oats, dates, chocolate chips. Ask us about other ingredients and allergens.']
  ];

  // true = photo with close-up view, false = photo only. Anything not listed is an illustration.
  var photos = { 'kokis': false, 'rolls': true, 'patties': true, 'choc-chip': true, 'weli-thalapa': true, 'birthday-cake': true, 'butterfly-cake': true, 'wedding-cake': true, 'vanilla-sponge': false, 'chocolate-cake': true, 'butter-cake': true, 'ribbon-cake': true, 'custom-cake': true, 'kavum': false, 'aluwa': true, 'pani-walalu': true, 'sandwiches': true, 'pastries': true, 'cutlets': true, 'butter-cookies': true, 'chocolate-cookies': true, 'oat-cookies': true };
  function key(path) { return path.split('/').pop(); }
  function hasPhoto(path) { return key(path) in photos; }
  function gallery(path) {
    var base = 'images/' + path;
    if (!hasPhoto(path)) return [base + '.svg'];
    return (photos[key(path)] ? [base + '.jpg', base + '-2.jpg'] : [base + '.jpg']).concat(base + '-3.jpg');
  }

  CK.products = rows.map(function (r) {
    return {
      id: r[0], name: r[1], category: r[2], type: r[3], price: r[4], unit: r[5], rating: r[6],
      status: r[7], badge: r[8], added: r[9],
      image: 'images/' + r[10] + (hasPhoto(r[10]) ? '.jpg' : '.svg'),
      gallery: gallery(r[10]),
      description: r[11], details: r[12]
    };
  });

  CK.statusLabel = { in: 'In Stock', preorder: 'Made to Order', out: 'Out of Stock' };
  CK.getProduct = function (id) { return CK.products.find(function (p) { return p.id === id; }); };
})();
