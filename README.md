# Meat Connoisseur Nigeria — Website Upgrade & Direct Sales Integration

Official static HTML5 / Vanilla CSS / Vanilla JavaScript website for **Meat Connoisseur Nigeria** (`https://www.meatconnoisseur.com.ng/`), upgraded for cPanel / Apache hosting with zero backend runtime dependencies.

## Commercial Model Implemented
- **Shop for Home (5kg – 49.9kg combined):** Exact official product prices from the 23 September 2026 Commercial Product Catalogue & Price List (36 products across Beef, Goat, Lamb, and Specialty Offal & Whole Animals). Customers can combine cuts to meet the **5kg minimum order**.
- **Chef & Kitchen Supply (`chef-kitchen.html`):** Dedicated channel for professional chefs, private chefs, small restaurants, and caterers covering custom cuts, steak portioning, 80/20 & 90/10 mince ratios, and recurring supply schedules.
- **Wholesale & Business Supply (50kg+):** Orders reaching **50kg** automatically switch the WhatsApp Order Builder into **Wholesale Quotation Mode** with no automatic discount and no retail subtotal presented as a bulk quote.
- **100% WhatsApp-First Commerce:** Zero online payment gateways, zero card fields, zero automated checkout. All enquiries, availability checks, confirmations, and payment arrangements take place via official WhatsApp **`+234 812 381 1208`** (`https://wa.me/2348123811208`).

## cPanel Deployment Guide
1. Back up your existing `public_html/` folder in cPanel File Manager.
2. Upload the deployment package (`meat-connoisseur-nigeria-upgraded-cpanel.zip`) to `public_html/` and extract its contents so `index.html`, `.htaccess`, `robots.txt`, `sitemap.xml`, `assets/`, and all `.html` pages sit at the root of `public_html/`.
3. Verify `.htaccess` is active (enforces HTTPS + canonical `https://www.meatconnoisseur.com.ng/`, consolidates `/index.html`, `/contact/`, `/collection/`, enables gzip compression & caching, disables directory indexing).
4. **Secure `/admin/`:** In cPanel, open **Directory Privacy** and password-protect `public_html/admin/` so only authorised staff can access `admin/catalogue-manager.html`.
5. Clear any CDN/browser cache and run a live check on desktop and mobile.

## Updating Official Small-Order Prices Without a Developer
- Open `/admin/catalogue-manager.html` (password-protected) or edit `assets/js/products-data.js` directly.
- Public small-order rates and availability are managed in `PRODUCTS_DATA`; wholesale rates are never stored in public code.

## Running Automated Acceptance Tests
```bash
node tests/acceptance_tests.js
```
