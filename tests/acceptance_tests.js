/**
 * MEAT CONNOISSEUR NIGERIA - AUTOMATED SECTION 23 ACCEPTANCE TEST SUITE
 * Verifies:
 * 1. Sales Channel & Order Builder Thresholds (<5kg blocked, 5kg small order, 49.9kg small order, 50kg wholesale, 100kg wholesale, no auto discount)
 * 2. WhatsApp Message Formatting & URL Encoding (number, products, quantities, special chars, customer fields, chef/wholesale templates)
 * 3. Absolute No-Online-Payment Compliance (zero Paystack/Flutterwave/card/checkout/Pay now across all public HTML & JS)
 * 4. Brand, Contact, Location & Claims Compliance (official circular logo, +234 812 381 1208, meatconnoisseurng@gmail.com, no Lagos HQ, no unsupported certification badges)
 * 5. Website Integrity (all 36 official catalogue products, all local images & links exist, valid canonical tags)
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const data = require(path.join(ROOT, 'assets/js/products-data.js'));
const ob = require(path.join(ROOT, 'assets/js/order-builder.js'));

let passed = 0;
let failed = 0;
const failures = [];

function test(group, name, fn) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] (${group}) ${name}`);
  } catch (err) {
    failed++;
    failures.push({ group, name, error: err.message });
    console.error(`  [FAIL] (${group}) ${name}: ${err.message}`);
  }
}

const PUBLIC_HTML_FILES = fs.readdirSync(ROOT).filter(f => f.endsWith('.html'));

console.log('\n=== 1. SALES CHANNEL & ORDER BUILDER TESTS ===');

test('Sales', 'Official catalogue contains all 36 products across 4 categories', () => {
  assert.strictEqual(data.PRODUCTS_DATA.length, 36);
  assert.strictEqual(data.getProductsByCategory('beef').length, 12);
  assert.strictEqual(data.getProductsByCategory('goat').length, 8);
  assert.strictEqual(data.getProductsByCategory('lamb').length, 7);
  assert.strictEqual(data.getProductsByCategory('specialty').length, 9);
});

test('Sales', 'Official catalogue benchmark prices match September 2026 schedule exactly', () => {
  assert.strictEqual(data.getProductById('beef-fillet').price, 15000);
  assert.strictEqual(data.getProductById('beef-ribeye').price, 14000);
  assert.strictEqual(data.getProductById('diced-beef-stew').price, 11000);
  assert.strictEqual(data.getProductById('minced-beef').price, 11500);
  assert.strictEqual(data.getProductById('goat-pepper-soup').price, 12500);
  assert.strictEqual(data.getProductById('lamb-rack').price, 18000);
  assert.strictEqual(data.getProductById('lamb-chops').price, 17000);
  assert.strictEqual(data.getProductById('whole-lamb').priceText, 'Quote on Request');
  assert.strictEqual(data.getProductById('whole-ram').priceText, 'Quote on Request');
  assert.strictEqual(data.getProductById('whole-pork').priceText, 'Quote on Request');
  assert.strictEqual(data.getProductById('guinea-fowl').priceText, 'Quote on Request');
});

test('Sales', 'Lamb Chops price reconciliation conflict is flagged for management review', () => {
  const chops = data.getProductById('lamb-chops');
  assert.ok(chops.priceAuditFlag && chops.priceAuditFlag.includes('15,000'), 'Expected Fraser Suites ₦15,000/kg audit flag');
});

test('Sales', 'Combined order below 5kg (4.9kg) is blocked from sending as standard order', () => {
  const res = ob.evaluateOrder([
    { id: 'diced-beef-stew', qty: 2 },
    { id: 'minced-beef', qty: 1 },
    { id: 'goat-pepper-soup', qty: 1.9 }
  ]);
  assert.strictEqual(res.totalKg, 4.9);
  assert.strictEqual(res.mode, 'below_minimum');
  assert.strictEqual(res.canSend, false);
  assert.strictEqual(res.whatsappUrl, '');
  assert.ok(res.statusMessage.includes('Our minimum order is 5kg. Please add more products or increase your quantities to continue.'));
});

test('Sales', 'Combined 5kg multi-product order passes and uses official price list', () => {
  const res = ob.evaluateOrder([
    { id: 'diced-beef-stew', qty: 2 },
    { id: 'minced-beef', qty: 1 },
    { id: 'goat-pepper-soup', qty: 2 }
  ], { name: 'Amina Bello', location: 'Wuse II, Abuja' });
  assert.strictEqual(res.totalKg, 5);
  assert.strictEqual(res.mode, 'small_order');
  assert.strictEqual(res.canSend, true);
  assert.strictEqual(res.indicativeSubtotal, (2 * 11000) + (1 * 11500) + (2 * 12500));
  assert.ok(res.message.includes('Total quantity: 5kg'));
  assert.ok(res.message.includes('Name: Amina Bello'));
  assert.ok(res.message.includes('Delivery location: Wuse II, Abuja'));
  assert.ok(res.message.includes('[Ref: MC-WEB-RETAIL]'));
});

test('Sales', '49.9kg order remains in Small Order Official Price List mode', () => {
  const res = ob.evaluateOrder([{ id: 'diced-beef-stew', qty: 49.9 }]);
  assert.strictEqual(res.totalKg, 49.9);
  assert.strictEqual(res.mode, 'small_order');
  assert.strictEqual(res.canSend, true);
  assert.strictEqual(res.indicativeSubtotal, Math.round(49.9 * 11000));
});

test('Sales', '50kg order switches automatically to Wholesale Quotation Mode with NO auto discount', () => {
  const res = ob.evaluateOrder([{ id: 'diced-beef-stew', qty: 50 }], {
    company: 'Abuja Palace Hotel',
    name: 'Chef Musa',
    location: 'Maitama, Abuja'
  });
  assert.strictEqual(res.totalKg, 50);
  assert.strictEqual(res.mode, 'wholesale');
  assert.strictEqual(res.canSend, true);
  assert.strictEqual(res.indicativeSubtotal, null, 'Wholesale mode must not present retail subtotal as bulk quote');
  assert.ok(res.message.includes('request a wholesale quotation'));
  assert.ok(!/discount/i.test(res.message), 'Wholesale message must not apply automatic discount');
  assert.ok(res.message.includes('Company: Abuja Palace Hotel'));
  assert.ok(res.message.includes('[Ref: MC-WEB-WHOLESALE]'));
});

test('Sales', '100kg multi-product order generates Wholesale Quotation enquiry', () => {
  const res = ob.evaluateOrder([
    { id: 'diced-beef-stew', qty: 50 },
    { id: 'goat-pepper-soup', qty: 25 },
    { id: 'lamb-chops', qty: 25 }
  ]);
  assert.strictEqual(res.totalKg, 100);
  assert.strictEqual(res.mode, 'wholesale');
  assert.ok(res.message.includes('Total quantity: 100kg'));
  assert.ok(res.message.includes('Lamb Chops (Loin / Cutlets): 25kg'));
});

console.log('\n=== 2. WHATSAPP ENCODING & ROUTING TESTS ===');

test('WhatsApp', 'WhatsApp URL uses exact official number 2348123811208 and valid URL encoding', () => {
  const res = ob.evaluateOrder(
    [{ id: 'beef-sirloin', qty: 5 }],
    { name: 'Chidi & Co.', location: 'Plot 12, Wuse II (Abuja)' }
  );
  assert.ok(res.whatsappUrl.startsWith('https://wa.me/2348123811208?text='));
  const decoded = decodeURIComponent(res.whatsappUrl.split('?text=')[1]);
  assert.ok(decoded.includes('Beef Sirloin / Striploin: 5kg'));
  assert.ok(decoded.includes('Chidi & Co.'));
  assert.ok(decoded.includes('Plot 12, Wuse II (Abuja)'));
});

test('WhatsApp', 'Chef enquiry helper uses Chef message format and ref tag', () => {
  const url = data.generateChefWhatsAppUrl('4x 250g sirloin portions');
  assert.ok(url.startsWith('https://wa.me/2348123811208?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Chef / Professional Kitchen'));
  assert.ok(decoded.includes('[Ref: MC-WEB-CHEF]'));
});

console.log('\n=== 3. ABSOLUTE NO-ONLINE-PAYMENT TESTS ===');

test('Payment', 'Zero payment gateway / checkout / card fields across all public HTML and JS', () => {
  const forbidden = [
    /paystack/i,
    /flutterwave/i,
    /\bpay now\b/i,
    /\bpay securely\b/i,
    /\bmake payment\b/i,
    /card number|cvv|credit card|debit card/i,
    /payment success/i
  ];
  const filesToCheck = [
    ...PUBLIC_HTML_FILES.map(f => path.join(ROOT, f)),
    path.join(ROOT, 'assets/js/foodmart-app.js'),
    path.join(ROOT, 'assets/js/order-builder.js'),
    path.join(ROOT, 'assets/js/products-data.js')
  ];
  for (const fp of filesToCheck) {
    const content = fs.readFileSync(fp, 'utf8');
    for (const rx of forbidden) {
      assert.ok(!rx.test(content), `Forbidden payment term ${rx} found in ${path.basename(fp)}`);
    }
  }
});

console.log('\n=== 4. BRAND, CONTACT, LOCATION & CLAIMS COMPLIANCE TESTS ===');

test('Brand', 'All public HTML pages use exact official logo.png in header AND footer (no MC monogram substitute)', () => {
  for (const fn of PUBLIC_HTML_FILES) {
    const html = fs.readFileSync(path.join(ROOT, fn), 'utf8');
    assert.ok(html.includes('assets/images/logo.png'), `${fn} missing assets/images/logo.png`);
    assert.ok(html.includes('class="footer-logo-img"'), `${fn} footer missing exact circular logo img`);
    assert.ok(!html.includes('class="brand-monogram"'), `${fn} still has old text monogram instead of official logo`);
  }
});

test('Brand', 'Zero outdated contact details (802 215 8714 / info@meatconnoisseur.ng) across site', () => {
  for (const fn of PUBLIC_HTML_FILES) {
    const html = fs.readFileSync(path.join(ROOT, fn), 'utf8');
    assert.ok(!/802\s*215\s*8714/i.test(html), `Old phone found in ${fn}`);
    assert.ok(!/info@meatconnoisseur/i.test(html), `Old email found in ${fn}`);
    assert.ok(html.includes('2348123811208'), `${fn} missing official WhatsApp number`);
    assert.ok(html.includes('meatconnoisseurng@gmail.com'), `${fn} missing official email`);
  }
});

test('Brand', 'Zero outdated Lagos HQ claims or unsupported certification badges across site', () => {
  const forbiddenClaims = [
    /Lagos Operating Base/i,
    /Lagos Core/i,
    /Headquartered in Lagos/i,
    /HACCP Certified/i,
    /NAFDAC Certified/i,
    /SON Certified/i,
    /real-time fleet monitoring/i,
    /state-of-the-art facility/i,
    /guaranteed yield/i
  ];
  for (const fn of PUBLIC_HTML_FILES) {
    const html = fs.readFileSync(path.join(ROOT, fn), 'utf8');
    for (const rx of forbiddenClaims) {
      assert.ok(!rx.test(html), `Forbidden claim ${rx} found in ${fn}`);
    }
  }
});

console.log('\n=== 5. WEBSITE INTEGRITY & ASSET VERIFICATION TESTS ===');

test('Website', 'Every product image referenced in products-data.js exists and is non-empty', () => {
  for (const p of data.PRODUCTS_DATA) {
    const imgPath = path.join(ROOT, p.image);
    assert.ok(fs.existsSync(imgPath), `Missing image ${p.image} for ${p.name}`);
    assert.ok(fs.statSync(imgPath).size > 5000, `Image too small/corrupt: ${p.image}`);
  }
});

test('Website', 'Every local href and src across all public HTML pages resolves to an existing file', () => {
  for (const fn of PUBLIC_HTML_FILES) {
    const html = fs.readFileSync(path.join(ROOT, fn), 'utf8');
    const matches = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
    for (const ref of matches) {
      if (/^(https?:|mailto:|tel:|#|javascript:)/i.test(ref)) continue;
      const cleanRef = ref.split('#')[0].split('?')[0];
      if (!cleanRef) continue;
      const target = path.join(ROOT, cleanRef);
      assert.ok(fs.existsSync(target), `Broken local reference "${ref}" in ${fn}`);
    }
  }
});

test('Website', 'All public HTML pages have canonical www.meatconnoisseur.com.ng tags and load FoodMart + Order Builder assets', () => {
  for (const fn of PUBLIC_HTML_FILES) {
    const html = fs.readFileSync(path.join(ROOT, fn), 'utf8');
    assert.ok(html.includes('rel="canonical" href="https://www.meatconnoisseur.com.ng/'), `${fn} missing canonical tag`);
    assert.ok(html.includes('assets/js/order-builder.js'), `${fn} missing order-builder.js`);
    assert.ok(html.includes('assets/js/foodmart-app.js'), `${fn} missing foodmart-app.js`);
    assert.ok(html.includes('assets/foodmart/css/mc-foodmart.css'), `${fn} missing mc-foodmart.css`);
  }
});

test('Website', 'All 14 FAQ items exist with WhatsApp prompts', () => {
  assert.strictEqual(data.FAQ_DATA.length, 14);
  for (const f of data.FAQ_DATA) {
    assert.ok(f.question && f.answer && f.whatsappPrompt);
  }
});

console.log(`\n========================================`);
console.log(`ACCEPTANCE TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
}
