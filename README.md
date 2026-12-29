# CLOUD KITCHEN

An academic e-commerce website for a homemade bakery and food delivery business in Sri Lanka.
It is a static site: no server, database or build step.

> Demonstration only. No real orders, payments or messages are sent. Sample reviews, ratings,
> prices and product details are placeholders.

## Business description
CLOUD KITCHEN is an online homemade bakery and traditional food business offering fresh,
hygienically prepared cakes, traditional Sri Lankan sweets, short-eats and cookies, with a
convenient online ordering and delivery platform.

## Assignment requirements
| Requirement | Where to find it |
|---|---|
| Company information | about.html, footer |
| Product and service information | products.html, category pages, product.html |
| Payment options | checkout.html (COD, card, online banking, wallet; all simulated) |
| Advertising and digital marketing | Home banners and campaigns, coupons, newsletter, gallery, blog, SEO tags |
| Customer feedback and engagement | reviews.html, faq.html, contact.html forms, chatbot |
| Contact information | contact.html, footer, WhatsApp button |

## Features
- 22 products with search, category and type filters, availability filter, price/name/rating sorting
- Product details with image gallery, related and recently viewed items
- Cart, wishlist, quantities, delivery fee, totals
- Coupons: `WELCOME10` (10%, first order), `NEWYEAR15` (15% over Rs. 5,000), `SWEET5` (5% over Rs. 2,000)
- Custom cake orders with live estimate and reference image preview
- Simulated checkout, unique order numbers, order history
- Order tracking with a five-stage progress bar (sample order: `CK-DEMO-1001`)
- Demo registration and login, saved delivery details, loyalty points
- Recommendations, limited-time countdown, newsletter popup, chatbot, toasts, loading animation

## Technologies
HTML5, CSS3 (Grid and Flexbox), vanilla JavaScript, LocalStorage, Font Awesome 6 and Google Fonts
(both loaded from a CDN). Bootstrap was not used; the layout is custom CSS.
Product photos were supplied for the project. The logo is original SVG artwork.

## Photo credits
Photos are used for academic demonstration and belong to their owners, including foodviva.com
(sponge cake), roshis_food_melodies (kokis), jay © senanayake (kavum) and Ufton Weddings (wedding cake). Get permission, or
replace them with your own photos, before publishing the site for real business use.

## Folder structure
```
cloud-kitchen/
├── index.html  about.html  products.html  product.html
├── cakes.html  sweets.html  short-eats.html  cookies.html
├── custom-cake.html  cart.html  checkout.html  account.html
├── wishlist.html  tracking.html  reviews.html  faq.html  contact.html  blog.html
├── css/    style.css, responsive.css
├── js/     products.js     catalogue
│           main.js         settings, header, footer, helpers
│           cart.js  wishlist.js  checkout.js  account.js  tracking.js
│           custom-cake.js  content.js  chatbot.js
├── images/ logo.svg, logo.png, banner/ cakes/ sweets/ short-eats/ cookies/ other/
├── README.md
└── .nojekyll
```

## Run locally
Double-click `index.html`. An internet connection is needed for icons and fonts.
For behaviour closest to GitHub Pages, run `python -m http.server 8000` in this folder
and open http://localhost:8000.

## Upload to GitHub
**In the browser**
1. Sign in to GitHub, choose **New repository**, name it `cloud-kitchen`, make it **Public**, and create it.
2. Choose **uploading an existing file**.
3. Drag in the *contents* of this folder (not the folder itself), so `index.html` is at the top level.
4. Commit the changes.

`.nojekyll` is a hidden file. If it did not upload, use **Add file → Create new file**, name it
`.nojekyll` and commit.

**With Git**
```bash
cd cloud-kitchen
git init
git add .
git commit -m "Add CLOUD KITCHEN website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cloud-kitchen.git
git push -u origin main
```

## Enable GitHub Pages
1. Open the repository, then **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then **Save**.
4. Wait a few minutes. The site appears at `https://YOUR-USERNAME.github.io/cloud-kitchen/`.

All file paths are relative, so the project URL works without changes.

## Update the website
Edit files on GitHub (pencil icon), or locally and then:
```bash
git add . && git commit -m "Update website" && git push
```
| To change | Edit |
|---|---|
| Phone, email, WhatsApp, social links, map, delivery fee | `CK.config` at the top of `js/main.js` |
| Products and prices | `js/products.js` |
| Coupons | top of `js/cart.js` |
| Custom cake prices | top of `js/custom-cake.js` |
| Colours | `:root` in `css/style.css` |

If you change the delivery fee or opening hours, also update the text in `faq.html` and `contact.html`.

**Adding a photo:** save it as, for example, `images/sweets/kokis.jpg` and `kokis-3.jpg` (full photo),
then add `'kokis': false` to the `photos` list in `js/products.js`. Use photos you took or are licensed to use.

## Limitations
- Data lives in one browser's LocalStorage. It is not shared between devices, and clearing browser data removes it.
- Accounts are not secure. Real sites need server-side authentication and salted password hashing.
- Real payments need a secure payment gateway. Never collect card details on a static site.
- Coupons, prices and totals run in the browser, so a user could alter them. A real shop must check them on a server.
