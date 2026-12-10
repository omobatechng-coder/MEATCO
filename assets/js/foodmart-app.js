/**
 * MEAT CONNOISSEUR NIGERIA x FOODMART - INTERACTIVE STOREFRONT ENGINE
 * Powers:
 * - FoodMart Header Search Bar (category select + live query routing) & Mobile Search Offcanvas
 * - FoodMart Department Dropdown navigation
 * - Swiper Carousels (Main Hero Bento Slider, Categories, Best Sellers, Chef Picks)
 * - FoodMart Product Cards with native - qty + steppers, Add to WhatsApp Order List, & direct WhatsApp
 * - Homepage Tabbed Products (All / Beef / Goat / Lamb / Specialty)
 * - Full Shop Catalogue (products.html) with URL ?category= & ?q= filtering
 * - Single Product Detail page (product-detail.html) with all Section 7 attributes & Pack selector
 * - Chef & Kitchen page (chef-kitchen.html) cuts & Chef Specification WhatsApp form
 * - Wholesale Quotation Forms (Homepage split banner, b2b.html, bulk-orders.html)
 * - Contact, Special Delivery & 14-Topic FAQ Accordion
 * - Privacy-conscious traffic & enquiry analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  initActiveNavLinks();
  initSearchAndDepartmentNav();
  if (window.MeatConnoisseurOrderBuilder) {
    window.MeatConnoisseurOrderBuilder.init();
  }
  initHomepageStorefront();
  initCataloguePage();
  initProductDetailPage();
  initChefPage();
  initQuoteModal();
  initWhatsAppForms();
  initDynamicFAQ();
  initSwipers();
  initAnalyticsTracking();
});

/* ==================== UTILITIES ==================== */
function escapeHTML(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, t => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[t] || t));
}

function showToast(text, duration = 3600) {
  let toast = document.getElementById('toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.add('is-show');
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove('is-show'), duration);
}
window.showToast = showToast;

/* ==================== 1. NAV, SEARCH & DEPARTMENT ROUTING ==================== */
function initActiveNavLinks() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  const cat = (new URLSearchParams(window.location.search).get('category') || '').toLowerCase();

  document.querySelectorAll('.mc-nav-row .nav-link').forEach(link => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    let active = false;
    if (path === 'products.html') {
      if (cat && href === `products.html?category=${cat}`) active = true;
      else if (!cat && href === 'products.html') active = true;
    } else if (href === path || (path === '' && href === 'index.html')) {
      active = true;
    }
    link.classList.toggle('active', active);
  });
}

function initSearchAndDepartmentNav() {
  // Desktop header search form
  const headerSearchForm = document.getElementById('mc-header-search-form');
  const headerCatSelect = document.getElementById('mc-header-search-cat');
  const headerSearchInput = document.getElementById('mc-header-search-input');

  function runSearch(catVal, queryVal) {
    const params = new URLSearchParams();
    if (catVal && catVal !== 'all') params.set('category', catVal);
    if (queryVal && queryVal.trim()) params.set('q', queryVal.trim());
    const qs = params.toString();
    window.location.href = `products.html${qs ? '?' + qs : ''}`;
  }

  if (headerSearchForm) {
    headerSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runSearch(headerCatSelect ? headerCatSelect.value : 'all', headerSearchInput ? headerSearchInput.value : '');
    });
  }

  // Mobile search offcanvas form
  const mobileSearchForm = document.getElementById('mc-mobile-search-form');
  if (mobileSearchForm) {
    mobileSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('mc-mobile-search-input');
      runSearch('all', input ? input.value : '');
    });
  }

  // Department dropdown
  const deptSelect = document.getElementById('mc-department-select');
  if (deptSelect) {
    deptSelect.addEventListener('change', () => {
      const val = deptSelect.value;
      if (!val) return;
      if (val.endsWith('.html')) window.location.href = val;
      else if (val === 'all') window.location.href = 'products.html';
      else window.location.href = `products.html?category=${encodeURIComponent(val)}`;
    });
  }
}

/* ==================== 2. FOODMART PRODUCT CARD RENDERER ==================== */
function createFoodMartProductCard(product, isSlide = false) {
  const isApproved = product.isPriceApproved;
  const isUnit = product.pricingUnitType === 'unit';
  const waUrl = window.MeatConnoisseurData.generateWhatsAppUrl(product, !isApproved);
  const detailUrl = `product-detail.html?id=${encodeURIComponent(product.id)}`;
  const availCls = product.availability === 'Available' ? 'in-stock' : 'on-order';

  const actionRow = isApproved
    ? `
      <div class="d-flex align-items-center justify-content-between gap-2 mt-2">
        <div class="input-group product-qty" data-unit-type="${isUnit ? 'unit' : 'kg'}">
          <button type="button" class="quantity-left-minus btn btn-danger btn-number" aria-label="Decrease quantity">&minus;</button>
          <input type="number" class="form-control mc-card-qty-input" value="${isUnit ? 1 : 2}" min="${isUnit ? 1 : 0.5}" step="${isUnit ? 1 : 0.5}" aria-label="Quantity for ${escapeHTML(product.name)}">
          <button type="button" class="quantity-right-plus btn btn-success btn-number" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="mc-add-order-link mc-add-to-order-btn" data-add-product-id="${product.id}">
          + Add ${isUnit ? 'Unit' : 'kg'}
        </button>
      </div>
    `
    : `
      <div class="mt-2">
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-mc-gold btn-sm w-100 rounded-3" data-wa-track="quote_product" data-product-name="${escapeHTML(product.name)}">
          Request Quote on WhatsApp &rarr;
        </a>
      </div>
    `;

  const cardInner = `
    <div class="product-item${isSlide ? ' swiper-slide' : ''}" data-id="${product.id}">
      <div>
        <figure>
          <span class="mc-card-badge-cat">${escapeHTML(product.categoryLabel || product.category)}</span>
          <span class="mc-card-badge-avail ${availCls}">${escapeHTML(product.availability)}</span>
          <a href="${detailUrl}" title="${escapeHTML(product.name)}">
            <img src="${product.image}" alt="${escapeHTML(product.name)} - Meat Connoisseur Nigeria" loading="lazy" width="440" height="330">
          </a>
        </figure>
        <h3><a href="${detailUrl}">${escapeHTML(product.name)}</a></h3>
        <div class="mc-card-meta">
          <span class="fw-semibold text-dark">${escapeHTML(product.boneSpec)}</span> &bull; ${escapeHTML(product.packaging)}
        </div>
        <div class="mc-card-meta">${escapeHTML(product.cookingUse)}</div>
      </div>

      <div>
        <span class="price${isApproved ? '' : ' is-quote'}">${escapeHTML(product.priceText)}</span>
        ${actionRow}
        <div class="mc-card-footer-links">
          <a href="${detailUrl}" class="text-secondary">Full Specs &rarr;</a>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="text-success" data-wa-track="product_direct" data-product-name="${escapeHTML(product.name)}">WhatsApp Direct</a>
        </div>
      </div>
    </div>
  `;

  return isSlide ? cardInner : `<div class="col">${cardInner}</div>`;
}

function bindProductCardEvents(scope = document) {
  // FoodMart - / + quantity stepper buttons
  scope.querySelectorAll('.product-qty').forEach(group => {
    if (group.dataset.qtyBound === '1') return;
    group.dataset.qtyBound = '1';
    const minus = group.querySelector('.quantity-left-minus');
    const plus = group.querySelector('.quantity-right-plus');
    const input = group.querySelector('.mc-card-qty-input');
    const isUnit = group.getAttribute('data-unit-type') === 'unit';
    const step = isUnit ? 1 : 1;
    const min = isUnit ? 1 : 0.5;

    if (plus && input) {
      plus.addEventListener('click', (e) => {
        e.preventDefault();
        const cur = Number(input.value) || min;
        input.value = Math.round((cur + step) * 10) / 10;
      });
    }
    if (minus && input) {
      minus.addEventListener('click', (e) => {
        e.preventDefault();
        const cur = Number(input.value) || min;
        const next = Math.round((cur - step) * 10) / 10;
        if (next >= min) input.value = next;
      });
    }
  });

  // Add to WhatsApp Order List buttons
  scope.querySelectorAll('.mc-add-to-order-btn').forEach(btn => {
    if (btn.dataset.addBound === '1') return;
    btn.dataset.addBound = '1';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = btn.getAttribute('data-add-product-id');
      const card = btn.closest('.product-item, .mc-detail-card');
      const qtyInput = card ? card.querySelector('.mc-card-qty-input, #mc-detail-qty-input') : null;
      const qty = qtyInput ? Number(qtyInput.value) : 1;
      if (window.MeatConnoisseurOrderBuilder) {
        window.MeatConnoisseurOrderBuilder.addItem(productId, qty || 1);
      }
    });
  });

  // Wholesale quote modal buttons
  scope.querySelectorAll('.b2b-quote-btn').forEach(btn => {
    if (btn.dataset.qBound === '1') return;
    btn.dataset.qBound = '1';
    btn.addEventListener('click', () => {
      const product = window.MeatConnoisseurData.getProductById(btn.getAttribute('data-product-id'));
      if (product) openQuoteModal(product);
    });
  });

  // WhatsApp direct product click telemetry
  scope.querySelectorAll('[data-wa-track]').forEach(link => {
    if (link.dataset.tBound === '1') return;
    link.dataset.tBound = '1';
    link.addEventListener('click', () => {
      trackEvent('whatsapp_product_click', {
        type: link.getAttribute('data-wa-track'),
        product: link.getAttribute('data-product-name') || ''
      });
    });
  });
}

/* ==================== 3. HOMEPAGE STOREFRONT RENDERER ==================== */
function initHomepageStorefront() {
  if (!window.MeatConnoisseurData) return;

  const tabsMap = {
    'home-tab-all': window.MeatConnoisseurData.getFeaturedProducts().slice(0, 10),
    'home-tab-beef': window.MeatConnoisseurData.getProductsByCategory('beef').slice(0, 10),
    'home-tab-goat': window.MeatConnoisseurData.getProductsByCategory('goat'),
    'home-tab-lamb': window.MeatConnoisseurData.getProductsByCategory('lamb'),
    'home-tab-specialty': window.MeatConnoisseurData.getProductsByCategory('specialty')
  };

  Object.entries(tabsMap).forEach(([elId, list]) => {
    const container = document.getElementById(elId);
    if (!container) return;
    container.innerHTML = list.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(container);
  });

  // Best-Selling / Chef Picks Swiper Carousel on Homepage
  const chefCarouselWrap = document.getElementById('home-chef-carousel-wrapper');
  if (chefCarouselWrap) {
    const chefCuts = window.MeatConnoisseurData.getChefProducts().slice(0, 10);
    chefCarouselWrap.innerHTML = chefCuts.map(p => createFoodMartProductCard(p, true)).join('');
    bindProductCardEvents(chefCarouselWrap);
  }
}

/* ==================== 4. FULL SHOP CATALOGUE PAGE (products.html) ==================== */
function initCataloguePage() {
  const grid = document.getElementById('catalogue-grid');
  if (!grid || !window.MeatConnoisseurData) return;

  const searchInput = document.getElementById('product-search');
  const tabBtns = document.querySelectorAll('.mc-cat-filter-btn');
  const countEl = document.getElementById('catalogue-results-count');
  const titleEl = document.getElementById('catalogue-dynamic-title');

  const urlParams = new URLSearchParams(window.location.search);
  let currentCat = window.MeatConnoisseurData.normalizeCategory(urlParams.get('category') || 'all');
  let currentQuery = urlParams.get('q') || '';

  if (searchInput && currentQuery) searchInput.value = currentQuery;

  const catHeadings = {
    all: 'Official Meat Product Catalogue (36 Cuts)',
    beef: 'Premium Nigerian Beef Cuts (12 Cuts)',
    goat: 'Premium Nigerian Goat Meat (8 Cuts)',
    lamb: 'Fine Dining Lamb Cuts (7 Cuts)',
    specialty: 'Specialty Offal & Whole Animals (9 Items)'
  };

  function render() {
    tabBtns.forEach(btn => {
      const c = window.MeatConnoisseurData.normalizeCategory(btn.dataset.category || 'all');
      const isAct = c === currentCat;
      btn.classList.toggle('btn-mc-primary', isAct);
      btn.classList.toggle('btn-outline-dark', !isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
    if (titleEl && catHeadings[currentCat]) titleEl.textContent = catHeadings[currentCat];

    const items = window.MeatConnoisseurData.searchProducts(currentQuery, currentCat);
    if (countEl) countEl.textContent = `Showing ${items.length} ${items.length === 1 ? 'product' : 'products'}`;

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="text-center p-5 bg-light rounded-4 border">
            <h3 class="h5 mb-2">No cuts found</h3>
            <p class="text-muted mb-3">No products matched "${escapeHTML(currentQuery)}" in this category.</p>
            <button type="button" class="btn btn-mc-primary btn-sm" id="mc-reset-shop-btn">Show All 36 Products</button>
          </div>
        </div>
      `;
      const resetBtn = document.getElementById('mc-reset-shop-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          currentCat = 'all';
          currentQuery = '';
          if (searchInput) searchInput.value = '';
          render();
        });
      }
      return;
    }

    grid.innerHTML = items.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(grid);
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentCat = window.MeatConnoisseurData.normalizeCategory(btn.dataset.category || 'all');
      render();
      trackEvent('category_filter', { category: currentCat });
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentQuery = e.target.value;
      render();
    });
  }

  render();
}

/* ==================== 5. PRODUCT DETAIL PAGE (product-detail.html) ==================== */
function initProductDetailPage() {
  const container = document.getElementById('product-detail-view');
  if (!container || !window.MeatConnoisseurData) return;

  const id = new URLSearchParams(window.location.search).get('id');
  const product = window.MeatConnoisseurData.getProductById(id) || window.MeatConnoisseurData.PRODUCTS_DATA[0];

  document.title = `${product.name} | Meat Connoisseur Nigeria`;
  const crumb = document.getElementById('breadcrumb-product-name');
  if (crumb) crumb.textContent = product.name;

  const isApproved = product.isPriceApproved;
  const isUnit = product.pricingUnitType === 'unit';
  const waUrl = window.MeatConnoisseurData.generateWhatsAppUrl(product, !isApproved);

  const packButtons = (product.packOptions || []).map((p, i) =>
    `<button type="button" class="btn btn-sm ${i === 0 ? 'btn-mc-primary' : 'btn-outline-secondary'} mc-pack-pill" data-pack-val="${escapeHTML(p)}">${escapeHTML(p)}</button>`
  ).join('');

  container.innerHTML = `
    <div class="row g-4 g-lg-5 align-items-start mc-detail-card">
      <div class="col-lg-6">
        <div class="bg-light rounded-4 overflow-hidden border shadow-sm">
          <img src="${product.image}" alt="${escapeHTML(product.name)} - Meat Connoisseur Nigeria" class="img-fluid w-100" style="aspect-ratio:4/3; object-fit:cover;">
        </div>
      </div>
      <div class="col-lg-6">
        <div class="d-flex flex-wrap gap-2 mb-2">
          <span class="badge bg-dark text-warning px-3 py-2">${escapeHTML(product.categoryLabel || product.category)}</span>
          <span class="badge ${product.availability === 'Available' ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'} px-3 py-2">${escapeHTML(product.availability)}</span>
        </div>
        <h1 class="h2 fw-bold mb-2">${escapeHTML(product.name)}</h1>
        <p class="text-muted mb-3">${escapeHTML(product.cutForm)}</p>

        <div class="p-3 rounded-4 mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2" style="background:#fcfaf7; border:1.5px solid #eadcc2;">
          <div>
            <small class="text-uppercase fw-bold text-muted d-block" style="font-size:0.72rem;">Official Small-Order Rate (5kg &ndash; 49.9kg)</small>
            <span class="fs-3 fw-bold" style="color:var(--mc-crimson);">${escapeHTML(product.priceText)}</span>
          </div>
          <div class="text-end">
            <small class="text-uppercase fw-bold text-muted d-block" style="font-size:0.72rem;">50kg+ Wholesale</small>
            <span class="fw-bold" style="color:var(--mc-gold);">Quoted on WhatsApp</span>
          </div>
        </div>

        <p class="mb-3">${escapeHTML(product.description)}</p>

        ${packButtons ? `
          <div class="mb-3">
            <label class="form-label small fw-bold text-uppercase text-muted">Available Pack Options</label>
            <div class="d-flex flex-wrap gap-2">${packButtons}</div>
          </div>
        ` : ''}

        ${isApproved ? `
          <div class="p-3 rounded-4 bg-light border mb-3">
            <div class="d-flex flex-wrap align-items-end gap-2">
              <div>
                <label for="mc-detail-qty-input" class="form-label small fw-bold mb-1">Quantity (${isUnit ? 'units' : 'kg'})</label>
                <input type="number" id="mc-detail-qty-input" class="form-control fw-bold" style="width:110px;" value="${isUnit ? 1 : 2}" min="${isUnit ? 1 : 0.5}" step="${isUnit ? 1 : 0.5}">
              </div>
              <button type="button" class="btn btn-mc-primary btn-lg flex-grow-1 mc-add-to-order-btn" data-add-product-id="${product.id}">
                + Add to WhatsApp Order List
              </button>
            </div>
            <p class="small text-muted mb-0 mt-2">
              <strong>5kg Combined Minimum:</strong> Combine cuts across categories to reach 5kg (official prices). 50kg+ switches automatically to Wholesale Quotation Mode.
            </p>
          </div>
        ` : `
          <div class="alert alert-warning rounded-4 mb-3 small">
            <strong>Quote on Request:</strong> Confirm live availability and tailored pricing directly on WhatsApp.
          </div>
        `}

        <div class="d-grid gap-2 d-sm-flex mb-4">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-mc-whatsapp btn-lg flex-grow-1" data-wa-track="detail_whatsapp" data-product-name="${escapeHTML(product.name)}">
            Order / Enquire on WhatsApp &rarr;
          </a>
          <button type="button" class="btn btn-outline-dark btn-lg b2b-quote-btn" data-product-id="${product.id}">
            50kg+ Wholesale Quote
          </button>
        </div>

        <div class="table-responsive rounded-4 border">
          <table class="table table-sm table-striped mb-0 small">
            <tbody>
              <tr><th class="ps-3" style="width:38%;">Bone Specification</th><td>${escapeHTML(product.boneSpec)}</td></tr>
              <tr><th class="ps-3">Skin / Trim Style</th><td>${escapeHTML(product.skinSpec)}</td></tr>
              <tr><th class="ps-3">Preparation Spec</th><td>${escapeHTML(product.cutForm)}</td></tr>
              <tr><th class="ps-3">Packaging</th><td>${escapeHTML(product.packaging)}</td></tr>
              <tr><th class="ps-3">Storage Condition</th><td>${escapeHTML(product.storageCondition)}</td></tr>
              <tr><th class="ps-3">Intended Cooking Use</th><td>${escapeHTML(product.cookingUse)}</td></tr>
              <tr><th class="ps-3">Dispatch &amp; Cold Chain</th><td>Frozen refrigerated dispatch from Abuja &amp; Jos facilities; zones confirmed on WhatsApp</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('.mc-pack-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.mc-pack-pill').forEach(b => {
        b.classList.remove('btn-mc-primary');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.add('btn-mc-primary');
      btn.classList.remove('btn-outline-secondary');
      const m = (btn.dataset.packVal || '').match(/^(\d+(?:\.\d+)?)\s*(kg|unit)/i);
      const q = document.getElementById('mc-detail-qty-input');
      if (m && q) q.value = m[1];
    });
  });

  bindProductCardEvents(container);

  const relGrid = document.getElementById('related-cuts-grid');
  if (relGrid) {
    const related = window.MeatConnoisseurData.getProductsByCategory(product.category)
      .filter(p => p.id !== product.id)
      .slice(0, 4);
    relGrid.innerHTML = related.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(relGrid);
  }

  trackEvent('product_view', { productId: product.id, productName: product.name });
}

/* ==================== 6. CHEF & KITCHEN PAGE ==================== */
function initChefPage() {
  const chefGrid = document.getElementById('chef-products-grid');
  if (chefGrid && window.MeatConnoisseurData) {
    const cuts = window.MeatConnoisseurData.getChefProducts();
    chefGrid.innerHTML = cuts.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(chefGrid);
  }
}

/* ==================== 7. WHOLESALE QUOTE MODAL ==================== */
function initQuoteModal() {
  const modalForm = document.getElementById('modal-quote-form');
  if (!modalForm) return;
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const product = document.getElementById('modal-product-name')?.value || 'Meat Supply';
    const company = document.getElementById('modal-business-name')?.value || '';
    const type = document.getElementById('modal-business-type')?.value || '';
    const vol = document.getElementById('modal-target-volume')?.value || '';
    const loc = document.getElementById('modal-delivery-hub')?.value || '';
    const notes = document.getElementById('modal-notes')?.value || '';

    const msg = [
      'Hello Meat Connoisseur Nigeria,',
      '',
      'I would like to request a Wholesale Quotation (50kg+):',
      `- Company / Establishment: ${company} (${type})`,
      `- Product / Cut: ${product}`,
      `- Estimated Volume & Frequency: ${vol}`,
      `- Delivery Location: ${loc}`,
      notes ? `- Specifications: ${notes}` : null,
      '',
      'Please provide wholesale pricing and confirm availability and delivery arrangements.',
      '[Ref: MC-WEB-WHOLESALE]'
    ].filter(Boolean).join('\n');

    const wa = window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber;
    trackEvent('whatsapp_wholesale_modal_submit', { product, type });
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp with your wholesale quotation request...');
  });
}

function openQuoteModal(product) {
  const modalEl = document.getElementById('quoteModal');
  if (!modalEl) return;
  const prodInput = document.getElementById('modal-product-name');
  const prodTitle = document.getElementById('modal-header-product');
  if (prodInput) prodInput.value = product.name;
  if (prodTitle) prodTitle.textContent = product.name;
  if (window.bootstrap && window.bootstrap.Modal) {
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }
}

/* ==================== 8. ALL WHATSAPP FORMS ==================== */
function initWhatsAppForms() {
  const waNum = (window.MeatConnoisseurData && window.MeatConnoisseurData.COMPANY_INFO)
    ? window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber : '2348123811208';

  // Homepage Quick Wholesale / Chef Quote Form
  const homeQuoteForm = document.getElementById('mc-home-quote-form');
  if (homeQuoteForm) {
    homeQuoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('hq-name')?.value.trim() || '';
      const channel = document.getElementById('hq-channel')?.value || 'Wholesale (50kg+)';
      const location = document.getElementById('hq-location')?.value.trim() || '';
      const details = document.getElementById('hq-details')?.value.trim() || '';
      const ref = /chef/i.test(channel) ? 'MC-WEB-CHEF' : 'MC-WEB-WHOLESALE';

      const msg = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        `I would like to request a quotation (${channel}):`,
        `- Name / Company: ${name}`,
        `- Delivery Location: ${location}`,
        `- Required Cuts & Quantities: ${details}`,
        '',
        'Please confirm pricing, availability, and delivery arrangements.',
        `[Ref: ${ref}]`
      ].join('\n');

      trackEvent('whatsapp_home_quote_submit', { channel });
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your quotation request...');
    });
  }

  // Chef Specification Form
  const chefForm = document.getElementById('chef-inquiry-form');
  if (chefForm) {
    chefForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I am enquiring through the Chef & Kitchen Supply channel:',
        `- Name: ${document.getElementById('chef-name')?.value.trim() || ''}`,
        `- Kitchen / Business: ${document.getElementById('chef-kitchen')?.value.trim() || 'Independent Kitchen'}`,
        `- Profile: ${document.getElementById('chef-type')?.value || ''}`,
        `- Delivery Location: ${document.getElementById('chef-location')?.value.trim() || ''}`,
        `- Estimated Volume / Frequency: ${document.getElementById('chef-volume')?.value.trim() || ''}`,
        `- Cuts & Specifications: ${document.getElementById('chef-specs')?.value.trim() || ''}`,
        '',
        'Please confirm availability, custom cutting options, and applicable pricing.',
        '[Ref: MC-WEB-CHEF]'
      ].join('\n');
      trackEvent('whatsapp_chef_enquiry', {});
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your Chef & Kitchen specification...');
    });
  }

  // General Commercial / Contact Form
  const commercialForm = document.getElementById('commercial-inquiry-form');
  if (commercialForm) {
    commercialForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const profile = document.getElementById('contact-audience')?.value || document.getElementById('contact-type')?.value || 'General Enquiry';
      const ref = /chef/i.test(profile) ? 'MC-WEB-CHEF' : (/wholesale|hotel|caterer|retailer|bulk|institution/i.test(profile) ? 'MC-WEB-WHOLESALE' : 'MC-WEB-CONTACT');
      const msg = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to make an enquiry:',
        `- Contact Name: ${document.getElementById('contact-name')?.value.trim() || ''}`,
        document.getElementById('contact-company')?.value.trim() ? `- Company / Kitchen: ${document.getElementById('contact-company').value.trim()}` : null,
        document.getElementById('contact-phone')?.value.trim() ? `- Phone / WhatsApp: ${document.getElementById('contact-phone').value.trim()}` : null,
        `- Channel / Profile: ${profile}`,
        `- Delivery Location: ${document.getElementById('contact-location')?.value.trim() || ''}`,
        document.getElementById('contact-quantity')?.value.trim() ? `- Approximate Volume: ${document.getElementById('contact-quantity').value.trim()}` : null,
        `- Products & Specifications: ${document.getElementById('contact-message')?.value.trim() || ''}`,
        '',
        'Please confirm availability, pricing, and delivery arrangements.',
        `[Ref: ${ref}]`
      ].filter(Boolean).join('\n');
      trackEvent('whatsapp_contact_form_submit', { profile, ref });
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your structured enquiry...');
    });
  }
}

/* ==================== 9. DYNAMIC 14-TOPIC FAQ ACCORDION ==================== */
function initDynamicFAQ() {
  const container = document.getElementById('dynamic-faq-list');
  if (!container || !window.MeatConnoisseurData || !window.MeatConnoisseurData.FAQ_DATA) return;
  const waNum = window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber;

  container.innerHTML = window.MeatConnoisseurData.FAQ_DATA.map((faq, idx) => {
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(faq.whatsappPrompt + '\n[Ref: MC-WEB-FAQ]')}`;
    return `
      <div class="accordion-item rounded-4 mb-2 border overflow-hidden" id="${faq.id}">
        <h3 class="accordion-header">
          <button class="accordion-button fw-bold${idx === 0 ? '' : ' collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${faq.id}" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="collapse-${faq.id}">
            ${escapeHTML(faq.question)}
          </button>
        </h3>
        <div id="collapse-${faq.id}" class="accordion-collapse collapse${idx === 0 ? ' show' : ''}" data-bs-parent="#dynamic-faq-list">
          <div class="accordion-body">
            <p class="mb-2">${escapeHTML(faq.answer)}</p>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="fw-bold text-success text-decoration-none small">Ask our sales desk on WhatsApp &rarr;</a>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ==================== 10. SWIPER CAROUSELS (FoodMart) ==================== */
function initSwipers() {
  if (typeof Swiper === 'undefined') return;

  if (document.querySelector('.main-swiper')) {
    new Swiper('.main-swiper', {
      speed: 550,
      autoplay: { delay: 6000, disableOnInteraction: false },
      pagination: { el: '.main-swiper .swiper-pagination', clickable: true }
    });
  }

  if (document.querySelector('.category-carousel')) {
    new Swiper('.category-carousel', {
      slidesPerView: 2,
      spaceBetween: 18,
      speed: 500,
      navigation: { nextEl: '.category-carousel-next', prevEl: '.category-carousel-prev' },
      breakpoints: {
        576: { slidesPerView: 3 },
        992: { slidesPerView: 4 },
        1200: { slidesPerView: 6 }
      }
    });
  }

  if (document.querySelector('.products-carousel')) {
    new Swiper('.products-carousel', {
      slidesPerView: 1.2,
      spaceBetween: 18,
      speed: 500,
      navigation: { nextEl: '.products-carousel-next', prevEl: '.products-carousel-prev' },
      breakpoints: {
        576: { slidesPerView: 2 },
        768: { slidesPerView: 3 },
        1100: { slidesPerView: 4 },
        1400: { slidesPerView: 5 }
      }
    });
  }
}

/* ==================== 11. PRIVACY-CONSCIOUS ANALYTICS ==================== */
function trackEvent(eventName, payload = {}) {
  const data = Object.assign({
    event: eventName,
    timestamp: new Date().toISOString(),
    device: window.innerWidth < 640 ? 'mobile' : (window.innerWidth < 1024 ? 'tablet' : 'desktop')
  }, payload);
  if (window.dataLayer && Array.isArray(window.dataLayer)) {
    window.dataLayer.push(data);
  }
}
window.trackEvent = trackEvent;

function initAnalyticsTracking() {
  trackEvent('page_view', { page: window.location.pathname.split('/').pop() || 'index.html' });
}
