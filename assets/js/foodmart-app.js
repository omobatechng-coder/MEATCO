/**
 * MEAT CONNOISSEUR NIGERIA — 100% FAITHFUL FOODMART v1.0.0 STOREFRONT ENGINE
 * Preserves all FoodMart v1.0.0 effects: Preloader fadeOut, 4 Swiper carousels
 * (main-swiper, category-carousel, brand-carousel, multi products-carousel),
 * Chocolat lightbox, Jarallax parallax, FoodMart product card -/+ steppers,
 * wishlist toggle, tabs, search bar, and Meat Connoisseur WhatsApp Order Builder.
 * ZERO online payment gateways or card checkout workflows.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initFoodMartPreloader();
  if (window.MeatConnoisseurOrderBuilder && typeof window.MeatConnoisseurOrderBuilder.init === 'function') {
    window.MeatConnoisseurOrderBuilder.init();
  }
  initHeaderSearchAndDept();
  initHomepageFoodMartSections();
  initProductsPage();
  initProductDetailPage();
  initChefKitchenPage();
  initFoodMartSwipers();
  initFoodMartEffects();
  initWhatsAppForms();
  initQuoteModal();
  initResourcesFaq();
  initAnalyticsHooks();
});

/* ==================== 0. FOODMART PRELOADER & EFFECTS ==================== */
function initFoodMartPreloader() {
  const preloader = document.querySelector('.preloader-wrapper');
  if (!preloader) return;
  const hidePreloader = () => {
    if (preloader.dataset.hidden === '1') return;
    preloader.dataset.hidden = '1';
    if (window.jQuery) {
      window.jQuery('.preloader-wrapper').fadeOut(300);
    } else {
      preloader.style.transition = 'opacity 0.3s ease';
      preloader.style.opacity = '0';
      setTimeout(() => { preloader.style.display = 'none'; }, 320);
    }
    document.body.classList.remove('preloader-site');
  };
  document.body.classList.add('preloader-site');
  window.addEventListener('load', hidePreloader);
  setTimeout(hidePreloader, 900);
}

function initFoodMartEffects() {
  if (typeof window.Chocolat === 'function') {
    const links = document.querySelectorAll('.image-link');
    if (links.length) {
      window.Chocolat(links, { imageSize: 'contain', loop: true });
    }
  }
  if (typeof window.jarallax === 'function') {
    const j1 = document.querySelectorAll('.jarallax');
    if (j1.length) window.jarallax(j1);
    const j2 = document.querySelectorAll('.jarallax-keep-img');
    if (j2.length) window.jarallax(j2, { keepImg: true });
  }
}

/* ==================== UTILITIES ==================== */
function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  let toast = document.getElementById('mc-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'mc-toast';
    toast.className = 'toast-notice';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('is-show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('is-show'), 3200);
}
window.mcShowToast = showToast;
window.showToast = showToast;

/* ==================== 1. HEADER SEARCH BAR & DEPARTMENTS ==================== */
function initHeaderSearchAndDept() {
  const headerSearchForm = document.getElementById('search-form');
  const headerSearchInput = document.getElementById('mc-header-search-input');
  const headerCatSelect = document.getElementById('mc-header-category-select');
  const headerSearchIconBtn = document.getElementById('mc-header-search-trigger');

  const runSearch = (category, query) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (query && query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    window.location.href = `products.html${qs ? '?' + qs : ''}`;
  };

  if (headerSearchForm) {
    headerSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      runSearch(headerCatSelect ? headerCatSelect.value : 'all', headerSearchInput ? headerSearchInput.value : '');
    });
  }
  if (headerSearchIconBtn) {
    headerSearchIconBtn.addEventListener('click', () => {
      runSearch(headerCatSelect ? headerCatSelect.value : 'all', headerSearchInput ? headerSearchInput.value : '');
    });
  }

  const mobileSearchForm = document.getElementById('mc-mobile-search-form');
  if (mobileSearchForm) {
    mobileSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('mc-mobile-search-input');
      runSearch('all', input ? input.value : '');
    });
  }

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

/* ==================== 2. EXACT FOODMART PRODUCT CARD RENDERER ==================== */
function createFoodMartProductCard(product, isSlide = false) {
  const isApproved = product.isPriceApproved;
  const isUnit = product.pricingUnitType === 'unit';
  const waUrl = window.MeatConnoisseurData.generateWhatsAppUrl(product, !isApproved);
  const detailUrl = `product-detail.html?id=${encodeURIComponent(product.id)}`;
  const badgeClass = product.availability === 'Available' ? 'bg-success' : 'bg-primary text-dark';

  const actionRow = isApproved
    ? `
      <div class="d-flex align-items-center justify-content-between mt-2">
        <div class="input-group product-qty" data-unit-type="${isUnit ? 'unit' : 'kg'}">
          <span class="input-group-btn">
            <button type="button" class="quantity-left-minus btn btn-danger btn-number" data-type="minus" aria-label="Decrease quantity">
              <svg width="16" height="16"><use xlink:href="#minus"></use></svg>
            </button>
          </span>
          <input type="number" class="form-control input-number mc-card-qty-input" value="${isUnit ? 1 : 2}" min="${isUnit ? 1 : 0.5}" step="${isUnit ? 1 : 0.5}" aria-label="Quantity for ${escapeHTML(product.name)}">
          <span class="input-group-btn">
            <button type="button" class="quantity-right-plus btn btn-success btn-number" data-type="plus" aria-label="Increase quantity">
              <svg width="16" height="16"><use xlink:href="#plus"></use></svg>
            </button>
          </span>
        </div>
        <button type="button" class="nav-link mc-add-link mc-add-to-order-btn" data-add-product-id="${product.id}">
          Add to Order <svg width="18" height="18"><use xlink:href="#cart"></use></svg>
        </button>
      </div>
    `
    : `
      <div class="mt-2">
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm w-100 rounded-2 fw-bold text-dark" data-wa-track="quote_product" data-product-name="${escapeHTML(product.name)}">
          Request Quote on WhatsApp &rarr;
        </a>
      </div>
    `;

  const cardInner = `
    <div class="product-item${isSlide ? ' swiper-slide' : ''}" data-id="${product.id}">
      <div>
        <span class="badge ${badgeClass} position-absolute m-3 mc-avail-badge">${escapeHTML(product.availability)}</span>
        <button type="button" class="btn-wishlist border" title="Save cut to favourites" aria-label="Save ${escapeHTML(product.name)}">
          <svg width="20" height="20"><use xlink:href="#heart"></use></svg>
        </button>
        <figure>
          <a href="${detailUrl}" title="${escapeHTML(product.name)}">
            <img src="${product.image}" alt="${escapeHTML(product.name)} - Meat Connoisseur Nigeria" class="tab-image" loading="lazy">
          </a>
        </figure>
        <h3><a href="${detailUrl}">${escapeHTML(product.name)}</a></h3>
        <span class="qty">${escapeHTML(product.packaging)}</span>
        <span class="rating ms-2"><svg width="16" height="16" class="text-primary"><use xlink:href="#star-solid"></use></svg> ${escapeHTML(product.boneSpec)}</span>
      </div>

      <div class="mt-2">
        <span class="price">${escapeHTML(product.priceText)}</span>
        ${actionRow}
        <div class="mc-card-sublinks">
          <a href="${detailUrl}">Full Specs &rarr;</a>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="mc-wa-mini" data-wa-track="product_direct" data-product-name="${escapeHTML(product.name)}">WhatsApp Direct</a>
        </div>
      </div>
    </div>
  `;

  return isSlide ? cardInner : `<div class="col">${cardInner}</div>`;
}

function bindProductCardEvents(scope = document) {
  scope.querySelectorAll('.product-qty').forEach(group => {
    if (group.dataset.qtyBound === '1') return;
    group.dataset.qtyBound = '1';
    const minus = group.querySelector('.quantity-left-minus');
    const plus = group.querySelector('.quantity-right-plus');
    const input = group.querySelector('.mc-card-qty-input');
    const step = group.dataset.unitType === 'unit' ? 1 : 0.5;
    const min = group.dataset.unitType === 'unit' ? 1 : 0.5;

    if (minus && input) {
      minus.addEventListener('click', () => {
        const cur = parseFloat(input.value) || min;
        const next = Math.max(min, Math.round((cur - step) * 10) / 10);
        input.value = next;
      });
    }
    if (plus && input) {
      plus.addEventListener('click', () => {
        const cur = parseFloat(input.value) || min;
        const next = Math.round((cur + step) * 10) / 10;
        input.value = next;
      });
    }
  });

  scope.querySelectorAll('.btn-wishlist').forEach(btn => {
    if (btn.dataset.wishBound === '1') return;
    btn.dataset.wishBound = '1';
    btn.addEventListener('click', () => {
      const active = btn.classList.toggle('is-saved');
      btn.style.background = active ? 'rgb(240, 56, 56)' : '';
      btn.style.color = active ? '#fff' : '';
      showToast(active ? 'Saved cut to your favourites.' : 'Removed from favourites.');
    });
  });

  scope.querySelectorAll('.mc-add-to-order-btn').forEach(btn => {
    if (btn.dataset.addBound === '1') return;
    btn.dataset.addBound = '1';
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-add-product-id');
      const card = btn.closest('.product-item');
      const qtyInput = card ? card.querySelector('.mc-card-qty-input') : null;
      const qty = qtyInput ? (parseFloat(qtyInput.value) || 1) : 1;
      if (window.MeatConnoisseurOrderBuilder) {
        window.MeatConnoisseurOrderBuilder.addItem(id, qty);
        const origHtml = btn.innerHTML;
        btn.innerHTML = 'Added &check;';
        setTimeout(() => { btn.innerHTML = origHtml; }, 950);
      }
    });
  });
}

/* ==================== 3. HOMEPAGE FOODMART SECTIONS ==================== */
function initHomepageFoodMartSections() {
  if (!window.MeatConnoisseurData) return;
  const D = window.MeatConnoisseurData;

  const tabsMap = [
    { id: 'fm-tab-all', items: D.getFeaturedProducts().slice(0, 10) },
    { id: 'fm-tab-beef', items: D.getProductsByCategory('beef').slice(0, 10) },
    { id: 'fm-tab-goat', items: D.getProductsByCategory('goat') },
    { id: 'fm-tab-lamb', items: D.getProductsByCategory('lamb') },
    { id: 'fm-tab-specialty', items: D.getProductsByCategory('specialty') }
  ];

  tabsMap.forEach(({ id, items }) => {
    const container = document.getElementById(id);
    if (!container) return;
    container.innerHTML = items.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(container);
  });

  // Carousel 1: Best Selling / Chef Cuts
  const chefTrack = document.getElementById('fm-chef-carousel-wrapper');
  if (chefTrack) {
    const chefItems = D.getChefProducts();
    chefTrack.innerHTML = chefItems.map(p => createFoodMartProductCard(p, true)).join('');
    bindProductCardEvents(chefTrack);
  }

  // Carousel 2: Most Popular Nigerian Cuts (Beef & Goat Essentials)
  const popularTrack = document.getElementById('fm-popular-carousel-wrapper');
  if (popularTrack) {
    const popIds = [
      'diced-beef-stew', 'minced-beef', 'beef-pepper-soup', 'goat-pepper-soup',
      'asun-goat-cuts', 'boneless-goat', 'beef-fillet', 'lamb-chops'
    ];
    const popItems = popIds.map(id => D.getProductById(id)).filter(Boolean);
    popularTrack.innerHTML = popItems.map(p => createFoodMartProductCard(p, true)).join('');
    bindProductCardEvents(popularTrack);
  }

  // Carousel 3: Specialty & Traditional Cuts
  const specTrack = document.getElementById('fm-specialty-carousel-wrapper');
  if (specTrack) {
    const specItems = D.getProductsByCategory('specialty');
    specTrack.innerHTML = specItems.map(p => createFoodMartProductCard(p, true)).join('');
    bindProductCardEvents(specTrack);
  }
}

/* ==================== 4. SWIPER CAROUSELS (EXACT FOODMART CONFIG) ==================== */
function initFoodMartSwipers() {
  if (typeof window.Swiper !== 'function') return;

  if (document.querySelector('.main-swiper')) {
    new window.Swiper('.main-swiper', {
      speed: 500,
      autoplay: { delay: 6500, disableOnInteraction: true },
      pagination: { el: '.main-swiper .swiper-pagination', clickable: true }
    });
  }

  if (document.querySelector('.category-carousel')) {
    new window.Swiper('.category-carousel', {
      slidesPerView: 6,
      spaceBetween: 30,
      speed: 500,
      navigation: {
        nextEl: '.category-carousel-next',
        prevEl: '.category-carousel-prev'
      },
      breakpoints: {
        0: { slidesPerView: 2, spaceBetween: 16 },
        768: { slidesPerView: 3, spaceBetween: 20 },
        991: { slidesPerView: 4, spaceBetween: 24 },
        1500: { slidesPerView: 6, spaceBetween: 30 }
      }
    });
  }

  if (document.querySelector('.brand-carousel')) {
    new window.Swiper('.brand-carousel', {
      slidesPerView: 4,
      spaceBetween: 30,
      speed: 500,
      navigation: {
        nextEl: '.brand-carousel-next',
        prevEl: '.brand-carousel-prev'
      },
      breakpoints: {
        0: { slidesPerView: 1.2, spaceBetween: 14 },
        768: { slidesPerView: 2, spaceBetween: 20 },
        991: { slidesPerView: 3, spaceBetween: 24 },
        1500: { slidesPerView: 4, spaceBetween: 30 }
      }
    });
  }

  // Initialize each .products-carousel independently with scoped prev/next buttons
  document.querySelectorAll('.products-carousel').forEach((el) => {
    const section = el.closest('section');
    const nextBtn = section ? section.querySelector('.products-carousel-next') : null;
    const prevBtn = section ? section.querySelector('.products-carousel-prev') : null;
    new window.Swiper(el, {
      slidesPerView: 5,
      spaceBetween: 30,
      speed: 500,
      navigation: nextBtn && prevBtn ? { nextEl: nextBtn, prevEl: prevBtn } : undefined,
      breakpoints: {
        0: { slidesPerView: 1, spaceBetween: 16 },
        576: { slidesPerView: 2, spaceBetween: 18 },
        768: { slidesPerView: 3, spaceBetween: 22 },
        991: { slidesPerView: 4, spaceBetween: 24 },
        1500: { slidesPerView: 5, spaceBetween: 30 }
      }
    });
  });
}

/* ==================== 5. FULL PRODUCTS CATALOGUE PAGE ==================== */
function initProductsPage() {
  const grid = document.getElementById('products-grid');
  if (!grid || !window.MeatConnoisseurData) return;

  const countEl = document.getElementById('product-count');
  const searchInput = document.getElementById('catalog-search');
  const filterBtns = document.querySelectorAll('.cat-filter-btn');
  const params = new URLSearchParams(window.location.search);

  let activeCategory = (params.get('category') || 'all').toLowerCase();
  if (activeCategory.includes('goat')) activeCategory = 'goat';
  else if (activeCategory.includes('lamb')) activeCategory = 'lamb';
  else if (activeCategory.includes('beef')) activeCategory = 'beef';
  else if (activeCategory.includes('special') || activeCategory.includes('offal')) activeCategory = 'specialty';
  else if (activeCategory !== 'all') activeCategory = 'all';

  let searchTerm = (params.get('q') || '').trim();
  if (searchInput && searchTerm) searchInput.value = searchTerm;

  const syncButtons = () => {
    filterBtns.forEach(b => {
      const isMatch = b.getAttribute('data-category') === activeCategory;
      b.classList.toggle('btn-primary', isMatch);
      b.classList.toggle('text-dark', isMatch);
      b.classList.toggle('btn-outline-dark', !isMatch);
      b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
  };

  const render = () => {
    let items = window.MeatConnoisseurData.getProductsByCategory(activeCategory);
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      items = items.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.cookingUse && p.cookingUse.toLowerCase().includes(q)) ||
        (p.categoryLabel && p.categoryLabel.toLowerCase().includes(q))
      );
    }

    if (countEl) {
      countEl.textContent = `Showing ${items.length} ${items.length === 1 ? 'cut' : 'cuts'}`;
    }

    if (!items.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="bg-light rounded-4 p-5 text-center">
            <h4>No matching cuts found</h4>
            <p class="mb-3">Try clearing your search or message our WhatsApp desk for custom cutting requests.</p>
            <a href="https://wa.me/2348123811208?text=${encodeURIComponent('Hello Meat Connoisseur Nigeria, I am looking for a specific meat cut not listed in my search. Please assist. [Ref: MC-WEB-SEARCH]')}" target="_blank" rel="noopener noreferrer" class="btn btn-primary text-dark fw-bold">Ask on WhatsApp</a>
          </div>
        </div>
      `;
      return;
    }

    grid.innerHTML = items.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(grid);
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category') || 'all';
      syncButtons();
      render();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchTerm = searchInput.value.trim();
      render();
    });
  }

  syncButtons();
  render();
}

/* ==================== 6. SINGLE PRODUCT DETAIL PAGE ==================== */
function initProductDetailPage() {
  const host = document.getElementById('product-detail-container');
  if (!host || !window.MeatConnoisseurData) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'beef-fillet';
  const product = window.MeatConnoisseurData.getProductById(id) || window.MeatConnoisseurData.PRODUCTS_DATA[0];
  const isApproved = product.isPriceApproved;
  const isUnit = product.pricingUnitType === 'unit';
  const waUrl = window.MeatConnoisseurData.generateWhatsAppUrl(product, !isApproved);

  document.title = `${product.name} | Meat Connoisseur Nigeria`;

  host.innerHTML = `
    <nav aria-label="breadcrumb" class="mb-4">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.html">Home</a></li>
        <li class="breadcrumb-item"><a href="products.html">Shop</a></li>
        <li class="breadcrumb-item"><a href="products.html?category=${encodeURIComponent(product.category)}">${escapeHTML(product.categoryLabel)}</a></li>
        <li class="breadcrumb-item active" aria-current="page">${escapeHTML(product.name)}</li>
      </ol>
    </nav>

    <div class="row g-5 align-items-start">
      <div class="col-lg-6">
        <div class="bg-light rounded-4 p-3 position-relative">
          <span class="badge ${product.availability === 'Available' ? 'bg-success' : 'bg-primary text-dark'} position-absolute m-3">${escapeHTML(product.availability)}</span>
          <a href="${product.image}" class="image-link d-block">
            <img src="${product.image}" alt="${escapeHTML(product.name)} - Meat Connoisseur Nigeria" class="img-fluid rounded-4 w-100" style="aspect-ratio:4/3;object-fit:cover;">
          </a>
        </div>
      </div>

      <div class="col-lg-6">
        <span class="badge bg-warning text-dark mb-2">${escapeHTML(product.categoryLabel)}</span>
        <h1 class="display-6 mb-2">${escapeHTML(product.name)}</h1>
        <div class="fs-2 fw-bold text-dark mb-3">${escapeHTML(product.priceText)}</div>
        <p class="mb-4">${escapeHTML(product.description)}</p>

        <div class="bg-light rounded-4 p-4 mb-4">
          <h6 class="text-uppercase mb-3">Cut Specifications &amp; Handling</h6>
          <div class="row g-3 small">
            <div class="col-sm-6"><strong>Bone / Format:</strong><br>${escapeHTML(product.boneSpec)}</div>
            <div class="col-sm-6"><strong>Skin / Trim:</strong><br>${escapeHTML(product.skinSpec)}</div>
            <div class="col-sm-6"><strong>Preparation Style:</strong><br>${escapeHTML(product.cutForm || product.boneSpec)}</div>
            <div class="col-sm-6"><strong>Packaging:</strong><br>${escapeHTML(product.packaging)}</div>
            <div class="col-sm-6"><strong>Storage Condition:</strong><br>${escapeHTML(product.storageCondition)}</div>
            <div class="col-sm-6"><strong>Recommended Cooking:</strong><br>${escapeHTML(product.cookingUse)}</div>
          </div>
        </div>

        ${isApproved ? `
          <div class="border rounded-4 p-4 mb-4 bg-white shadow-sm">
            <div class="small fw-bold text-dark mb-2">Add to Your WhatsApp Order List (5kg combined minimum; 50kg+ switches to Wholesale Quote)</div>
            <div class="d-flex flex-wrap align-items-center gap-3">
              <div class="input-group product-qty" style="width:120px;" data-unit-type="${isUnit ? 'unit' : 'kg'}">
                <span class="input-group-btn">
                  <button type="button" class="quantity-left-minus btn btn-danger btn-number" data-type="minus" aria-label="Decrease">
                    <svg width="16" height="16"><use xlink:href="#minus"></use></svg>
                  </button>
                </span>
                <input type="number" id="mc-detail-qty" class="form-control mc-card-qty-input" value="${isUnit ? 1 : 2}" min="${isUnit ? 1 : 0.5}" step="${isUnit ? 1 : 0.5}">
                <span class="input-group-btn">
                  <button type="button" class="quantity-right-plus btn btn-success btn-number" data-type="plus" aria-label="Increase">
                    <svg width="16" height="16"><use xlink:href="#plus"></use></svg>
                  </button>
                </span>
              </div>
              <button type="button" id="mc-detail-add-btn" class="btn btn-primary text-dark fw-bold px-4 py-2">+ Add to Order List</button>
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-dark px-4 py-2" data-wa-track="product_detail_wa" data-product-name="${escapeHTML(product.name)}">Order via WhatsApp</a>
            </div>
          </div>
        ` : `
          <div class="bg-warning rounded-4 p-4 mb-4">
            <p class="small mb-3">This product is priced on quotation based on carcass weight, specification, and delivery arrangement.</p>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-dark px-4 py-2" data-wa-track="product_detail_quote" data-product-name="${escapeHTML(product.name)}">Request Quotation on WhatsApp &rarr;</a>
          </div>
        `}

        <div class="bg-info rounded-4 p-3 small text-dark">
          <strong>WhatsApp-First Ordering:</strong> Select products &rarr; Send WhatsApp enquiry &rarr; Confirm availability &amp; delivery &rarr; Arrange payment &rarr; Process &amp; deliver frozen via refrigerated truck.
        </div>
      </div>
    </div>
  `;

  bindProductCardEvents(host);
  const addBtn = document.getElementById('mc-detail-add-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const qty = parseFloat(document.getElementById('mc-detail-qty')?.value) || 1;
      if (window.MeatConnoisseurOrderBuilder) {
        window.MeatConnoisseurOrderBuilder.addItem(product.id, qty);
        window.MeatConnoisseurOrderBuilder.openDrawer();
      }
    });
  }

  const relGrid = document.getElementById('related-products-grid');
  if (relGrid) {
    const related = window.MeatConnoisseurData.getProductsByCategory(product.category)
      .filter(p => p.id !== product.id)
      .slice(0, 5);
    relGrid.innerHTML = related.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(relGrid);
  }
}

/* ==================== 7. CHEF & KITCHEN SUPPLY PAGE ==================== */
function initChefKitchenPage() {
  const chefGrid = document.getElementById('chef-products-grid');
  if (chefGrid && window.MeatConnoisseurData) {
    const items = window.MeatConnoisseurData.getChefProducts();
    chefGrid.innerHTML = items.map(p => createFoodMartProductCard(p, false)).join('');
    bindProductCardEvents(chefGrid);
  }

  const chefForm = document.getElementById('chef-enquiry-form');
  if (chefForm) {
    chefForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const chefName = document.getElementById('chef-name')?.value.trim() || '';
      const kitchen = document.getElementById('chef-kitchen')?.value.trim() || '';
      const location = document.getElementById('chef-location')?.value.trim() || '';
      const frequency = document.getElementById('chef-frequency')?.value || '';
      const specs = document.getElementById('chef-specs')?.value.trim() || '';
      const volume = document.getElementById('chef-volume')?.value || '';

      const lines = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to discuss a Chef / Professional Kitchen supply requirement:',
        specs ? `Cuts & Custom Specifications: ${specs}` : 'Cuts & Custom Specifications: Please advise available chef cuts & portioning.',
        volume ? `Estimated Order Volume: ${volume}` : '',
        frequency ? `Order Frequency: ${frequency}` : '',
        '',
        `Chef / Contact Name: ${chefName}`,
        `Kitchen / Business: ${kitchen}`,
        `Delivery Location: ${location}`,
        '',
        '[Ref: MC-WEB-CHEF]'
      ].filter(Boolean);

      window.open(`https://wa.me/2348123811208?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    });
  }
}

/* ==================== 8. WHATSAPP FORMS ACROSS SITE ==================== */
function initWhatsAppForms() {
  // Homepage Wholesale Split Form
  const homeWhForm = document.getElementById('home-wholesale-form');
  if (homeWhForm) {
    homeWhForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('hw-name')?.value.trim() || '';
      const company = document.getElementById('hw-company')?.value.trim() || '';
      const needs = document.getElementById('hw-needs')?.value.trim() || '';
      const recurring = document.getElementById('hw-recurring')?.checked ? 'Yes — recurring supply schedule' : 'One-off / flexible order';
      const lines = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to request a wholesale / commercial supply quotation (50kg+):',
        `Products & Quantities: ${needs || 'To be discussed'}`,
        `Supply Schedule: ${recurring}`,
        `Contact Person: ${name}`,
        `Company / Location: ${company}`,
        '',
        '[Ref: MC-WEB-WHOLESALE]'
      ];
      window.open(`https://wa.me/2348123811208?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    });
  }

  // Contact page WhatsApp form
  const contactForm = document.getElementById('contact-whatsapp-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name')?.value.trim() || '';
      const audience = document.getElementById('contact-audience')?.value || 'Small Order (5kg - 49.9kg)';
      const location = document.getElementById('contact-location')?.value.trim() || '';
      const msg = document.getElementById('contact-message')?.value.trim() || '';
      const lines = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        `Enquiry Category: ${audience}`,
        `Name: ${name}`,
        `Delivery Location: ${location}`,
        `Message: ${msg}`,
        '',
        '[Ref: MC-WEB-CONTACT]'
      ];
      window.open(`https://wa.me/2348123811208?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    });
  }

  // B2B / Wholesale page quotation form
  const b2bForm = document.getElementById('b2b-whatsapp-form');
  if (b2bForm) {
    b2bForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const company = document.getElementById('b2b-company')?.value.trim() || '';
      const contact = document.getElementById('b2b-contact')?.value.trim() || '';
      const category = document.getElementById('b2b-category')?.value || 'Hotel / Restaurant';
      const volume = document.getElementById('b2b-volume')?.value || '50kg - 100kg';
      const location = document.getElementById('b2b-location')?.value.trim() || '';
      const cuts = document.getElementById('b2b-cuts')?.value.trim() || '';
      const lines = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to request a wholesale quotation for commercial meat supply:',
        `Company / Establishment: ${company}`,
        `Contact Person: ${contact}`,
        `Business Type: ${category}`,
        `Estimated Volume: ${volume}`,
        `Delivery Location: ${location}`,
        `Required Cuts & Specifications: ${cuts}`,
        '',
        'Please provide your wholesale pricing and discuss availability, preparation, and delivery arrangements.',
        '',
        '[Ref: MC-WEB-WHOLESALE]'
      ];
      window.open(`https://wa.me/2348123811208?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    });
  }

  // Footer quick WhatsApp desk input
  document.querySelectorAll('.mc-footer-wa-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const note = input ? input.value.trim() : '';
      const text = note
        ? `Hello Meat Connoisseur Nigeria, I have a quick enquiry: ${note} [Ref: MC-WEB-FOOTER]`
        : 'Hello Meat Connoisseur Nigeria, I would like to enquire about your meat products and pricing. [Ref: MC-WEB-FOOTER]';
      window.open(`https://wa.me/2348123811208?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    });
  });
}

/* ==================== 9. WHOLESALE QUOTE MODAL ==================== */
function initQuoteModal() {
  const form = document.getElementById('mc-quote-modal-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const company = document.getElementById('qm-company')?.value.trim() || '';
    const name = document.getElementById('qm-name')?.value.trim() || '';
    const location = document.getElementById('qm-location')?.value.trim() || '';
    const volume = document.getElementById('qm-volume')?.value || '50kg+';
    const items = document.getElementById('qm-items')?.value.trim() || '';
    const lines = [
      'Hello Meat Connoisseur Nigeria,',
      '',
      'I would like to request a wholesale quotation:',
      `Company: ${company}`,
      `Contact Person: ${name}`,
      `Delivery Location: ${location}`,
      `Estimated Quantity: ${volume}`,
      `Products & Cuts: ${items}`,
      '',
      '[Ref: MC-WEB-WHOLESALE]'
    ];
    window.open(`https://wa.me/2348123811208?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  });
}

/* ==================== 10. RESOURCES FAQ ACCORDION ==================== */
function initResourcesFaq() {
  const faqHost = document.getElementById('mc-faq-accordion');
  if (!faqHost || !window.MeatConnoisseurData) return;

  faqHost.innerHTML = window.MeatConnoisseurData.FAQ_DATA.map((item, idx) => `
    <div class="accordion-item border rounded-3 mb-2 overflow-hidden">
      <h2 class="accordion-header" id="faqHeading${idx}">
        <button class="accordion-button ${idx === 0 ? '' : 'collapsed'} fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#faqCollapse${idx}" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faqCollapse${idx}">
          ${escapeHTML(item.question)}
        </button>
      </h2>
      <div id="faqCollapse${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" aria-labelledby="faqHeading${idx}" data-bs-parent="#mc-faq-accordion">
        <div class="accordion-body">
          <p class="mb-3">${escapeHTML(item.answer)}</p>
          <a href="https://wa.me/2348123811208?text=${encodeURIComponent(item.whatsappPrompt + ' [Ref: MC-WEB-FAQ]')}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary text-dark fw-bold">
            Ask Our Team on WhatsApp &rarr;
          </a>
        </div>
      </div>
    </div>
  `).join('');
}

/* ==================== 11. WHATSAPP ANALYTICS HOOK ==================== */
function initAnalyticsHooks() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-wa-track]');
    if (!el) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'whatsapp_enquiry_click',
      channel: el.getAttribute('data-wa-track'),
      product_name: el.getAttribute('data-product-name') || ''
    });
  });
}
