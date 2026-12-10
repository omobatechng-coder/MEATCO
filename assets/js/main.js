/**
 * MEAT CONNOISSEUR NIGERIA - UPGRADED CLIENT ENGINE (v5.0)
 * Preserves existing working features while adding:
 * - WhatsApp Order Builder integration (5kg minimum, 5kg-49.9kg official prices, 50kg+ wholesale switch)
 * - URL-parameter category filtering (?category=beef|goat|lamb|specialty)
 * - Chef & Kitchen Supply interactive specification builder
 * - Upgraded Product Detail view with all Section 7 attributes & Add-to-Order controls
 * - Dynamic 14-topic FAQ accordion with contextual WhatsApp buttons
 * - Fixed Contact & B2B inquiry forms
 * - Privacy-conscious traffic & WhatsApp enquiry analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initActiveNavHighlights();
  initHeroSlider();
  initProcessTimeline();
  initB2BPathways();
  if (window.MeatConnoisseurOrderBuilder) {
    window.MeatConnoisseurOrderBuilder.init();
  }
  initCatalogueEngine();
  initChefPageEngine();
  initModalEngine();
  initCommercialInquiryForms();
  initCustomerJourneys();
  initDynamicFAQ();
  initFAQAccordion();
  initProductDetailPage();
  initAnalyticsTracking();
});

/**
 * ==========================================================================
 * 1. MOBILE NAVIGATION DRAWER
 * ==========================================================================
 */
function initMobileNavigation() {
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-backdrop');
  const closeBtn = document.getElementById('mobile-drawer-close');
  const navLinks = document.querySelectorAll('.mobile-nav-link');

  if (!hamburgerBtn || !drawer || !backdrop) return;

  function openDrawer() {
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  hamburgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (drawer.classList.contains('is-open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  navLinks.forEach(link => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

/**
 * Highlights active route in desktop and mobile navigation (supports ?category= links)
 */
function initActiveNavHighlights() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const currentCat = new URLSearchParams(window.location.search).get('category');
  const normalizedCat = currentCat ? currentCat.toLowerCase() : null;
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  allNavLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    let isMatch = false;

    if (currentPath === 'products.html') {
      if (normalizedCat && href.toLowerCase() === `products.html?category=${normalizedCat}`) {
        isMatch = true;
      } else if (!normalizedCat && href === 'products.html') {
        isMatch = true;
      }
    } else {
      if (href === currentPath || (currentPath === '' && href === 'index.html')) {
        isMatch = true;
      }
    }

    link.classList.toggle('active', isMatch);
    link.classList.toggle('is-active', isMatch);
  });
}

/**
 * ==========================================================================
 * 2. CINEMATIC 5-SLIDE HERO SLIDER (Preserved & Refined)
 * ==========================================================================
 */
function initHeroSlider() {
  const sliderSection = document.querySelector('.hero-slideshow, .hero-slider-section, #hero');
  if (!sliderSection) return;

  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot-btn');
  const prevBtn = document.getElementById('hero-prev-btn');
  const nextBtn = document.getElementById('hero-next-btn');
  const counterCurrent = document.getElementById('hero-counter-current');
  const counterTotal = document.getElementById('hero-counter-total');

  if (slides.length === 0) return;

  let currentIndex = 0;
  const totalSlides = slides.length;
  let autoplayTimer = null;
  const slideDuration = 6000;

  if (counterTotal) {
    counterTotal.textContent = String(totalSlides).padStart(2, '0');
  }

  function goToSlide(index) {
    if (index < 0) currentIndex = totalSlides - 1;
    else if (index >= totalSlides) currentIndex = 0;
    else currentIndex = index;

    slides.forEach((slide, idx) => {
      const active = idx === currentIndex;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    dots.forEach((dot, idx) => {
      const active = idx === currentIndex;
      dot.classList.toggle('is-active', active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });

    if (counterCurrent) {
      counterCurrent.textContent = String(currentIndex + 1).padStart(2, '0');
    }
    resetAutoplay();
  }

  function nextSlide() { goToSlide(currentIndex + 1); }
  function prevSlide() { goToSlide(currentIndex - 1); }
  function stopAutoplay() { if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; } }
  function startAutoplay() { stopAutoplay(); autoplayTimer = setInterval(nextSlide, slideDuration); }
  function resetAutoplay() { stopAutoplay(); startAutoplay(); }

  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.preventDefault(); nextSlide(); });
  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.preventDefault(); prevSlide(); });
  dots.forEach((dot, idx) => dot.addEventListener('click', () => goToSlide(idx)));

  sliderSection.addEventListener('mouseenter', stopAutoplay);
  sliderSection.addEventListener('mouseleave', startAutoplay);
  sliderSection.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  });

  let touchStartX = 0;
  sliderSection.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  sliderSection.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      if (diff < 0) nextSlide(); else prevSlide();
    }
  }, { passive: true });

  goToSlide(0);
}

/**
 * ==========================================================================
 * 3. PROCESS TIMELINE
 * ==========================================================================
 */
function initProcessTimeline() {
  const stepCards = document.querySelectorAll('.process-step-card');
  if (stepCards.length === 0) return;
  stepCards.forEach(card => {
    card.addEventListener('click', () => {
      stepCards.forEach(c => c.classList.remove('is-active'));
      card.classList.add('is-active');
    });
  });
}

/**
 * ==========================================================================
 * 4. B2B PATHWAYS & CONTEXTUAL WHATSAPP ROUTING
 * ==========================================================================
 */
function initB2BPathways() {
  const pathwayLinks = document.querySelectorAll('[data-b2b-sector]');
  if (pathwayLinks.length === 0) return;

  const b2bTemplates = {
    hotel: "Hello Meat Connoisseur Nigeria,\n\nI represent a hotel and would like to request a wholesale quotation (50kg+) and discuss regular meat supply.\n[Ref: MC-WEB-WHOLESALE]",
    restaurant: "Hello Meat Connoisseur Nigeria,\n\nI represent a restaurant and would like to discuss regular meat supply and cut specifications.\n[Ref: MC-WEB-WHOLESALE]",
    chef: "Hello Meat Connoisseur Nigeria,\n\nI am a professional/private chef and would like to discuss custom cuts, portion weights, and kitchen supply.\n[Ref: MC-WEB-CHEF]",
    caterer: "Hello Meat Connoisseur Nigeria,\n\nI operate a catering business and would like a wholesale quotation for event and recurring meat supply.\n[Ref: MC-WEB-WHOLESALE]",
    retailer: "Hello Meat Connoisseur Nigeria,\n\nI represent a supermarket/retail outlet and would like to discuss packaged meat supply and wholesale quotations.\n[Ref: MC-WEB-WHOLESALE]",
    wholesaler: "Hello Meat Connoisseur Nigeria,\n\nI am a wholesale distributor and would like to request commercial bulk pricing (50kg+) and delivery scheduling.\n[Ref: MC-WEB-WHOLESALE]",
    corporate: "Hello Meat Connoisseur Nigeria,\n\nI would like to discuss institutional / corporate kitchen meat supply and wholesale quotations.\n[Ref: MC-WEB-WHOLESALE]"
  };

  const whatsappNumber = (window.MeatConnoisseurData && window.MeatConnoisseurData.COMPANY_INFO)
    ? window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber
    : "2348123811208";

  pathwayLinks.forEach(link => {
    const sector = link.getAttribute('data-b2b-sector');
    const customText = b2bTemplates[sector] || "Hello Meat Connoisseur Nigeria, I would like to discuss commercial wholesale meat supply (50kg+).\n[Ref: MC-WEB-WHOLESALE]";
    link.setAttribute('href', `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(customText)}`);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
}

/**
 * ==========================================================================
 * 5. PRODUCT CATALOGUE, URL FILTERING & HOMEPAGE FEATURED GRID
 * ==========================================================================
 */
function initCatalogueEngine() {
  const catalogueGrid = document.getElementById('catalogue-grid');
  const searchInput = document.getElementById('product-search');
  const categoryFilterBtns = document.querySelectorAll('.cat-tab-btn, .cat-filter-btn');
  const featuredGrid = document.getElementById('featured-products-grid');
  const resultsCountEl = document.getElementById('catalogue-results-count');
  const catHeadingEl = document.getElementById('catalogue-dynamic-title');

  const urlParams = new URLSearchParams(window.location.search);
  const initialCatParam = urlParams.get('category');
  let currentCategory = window.MeatConnoisseurData
    ? window.MeatConnoisseurData.normalizeCategory(initialCatParam || 'all')
    : 'all';
  let currentSearchQuery = urlParams.get('q') || '';

  const categoryTitles = {
    all: 'Official Meat <span>Product Catalogue</span>',
    beef: 'Premium Nigerian <span>Beef Cuts</span>',
    goat: 'Premium Nigerian <span>Goat Meat</span>',
    lamb: 'Fine Dining <span>Lamb Cuts</span>',
    specialty: 'Specialty Offal &amp; <span>Whole Animals</span>'
  };

  // Full Catalogue Page (products.html)
  if (catalogueGrid && window.MeatConnoisseurData) {
    if (searchInput && currentSearchQuery) {
      searchInput.value = currentSearchQuery;
    }

    function syncTabStates() {
      categoryFilterBtns.forEach(btn => {
        const btnCat = window.MeatConnoisseurData.normalizeCategory(btn.dataset.category || 'all');
        const active = btnCat === currentCategory;
        btn.classList.toggle('active', active);
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (catHeadingEl && categoryTitles[currentCategory]) {
        catHeadingEl.innerHTML = categoryTitles[currentCategory];
      }
    }

    function renderFilteredProducts() {
      const filtered = window.MeatConnoisseurData.searchProducts(currentSearchQuery, currentCategory);
      if (resultsCountEl) {
        resultsCountEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`;
      }

      if (filtered.length === 0) {
        catalogueGrid.innerHTML = `
          <div class="empty-results" style="grid-column: 1 / -1; text-align: center; padding: 3.5rem 1.5rem; background: #ffffff; border: 1.5px dashed var(--border-medium); border-radius: var(--radius-md);">
            <h3 style="font-family: var(--font-heading); font-size: 1.35rem; color: var(--text-main); margin-bottom: 0.5rem;">No cuts found</h3>
            <p style="color: var(--text-body); margin-bottom: 1.5rem;">We could not find products matching "${escapeHTML(currentSearchQuery)}" in this category.</p>
            <button type="button" class="btn btn-outline-dark btn-sm" id="reset-filters-btn">Show All Products</button>
          </div>
        `;
        const resetBtn = document.getElementById('reset-filters-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            currentCategory = 'all';
            currentSearchQuery = '';
            if (searchInput) searchInput.value = '';
            syncTabStates();
            renderFilteredProducts();
          });
        }
        return;
      }

      catalogueGrid.innerHTML = filtered.map(item => createProductCardHTML(item)).join('');
      attachProductCardListeners(catalogueGrid);
    }

    categoryFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        currentCategory = window.MeatConnoisseurData.normalizeCategory(btn.dataset.category || 'all');
        syncTabStates();
        renderFilteredProducts();
        trackEvent('category_filter', { category: currentCategory });
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value;
        renderFilteredProducts();
      });
    }

    syncTabStates();
    renderFilteredProducts();
  }

  // Homepage Featured Products Grid
  if (featuredGrid && window.MeatConnoisseurData) {
    function renderHomepageProducts(cat = 'all') {
      let items = [];
      if (cat === 'all') {
        items = window.MeatConnoisseurData.getFeaturedProducts().slice(0, 8);
      } else {
        items = window.MeatConnoisseurData.getProductsByCategory(cat).slice(0, 8);
      }
      featuredGrid.innerHTML = items.map(item => createProductCardHTML(item)).join('');
      attachProductCardListeners(featuredGrid);
    }

    const homeCatBtns = document.querySelectorAll('.home-cat-tab');
    homeCatBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        homeCatBtns.forEach(b => b.classList.remove('is-active', 'active'));
        btn.classList.add('is-active', 'active');
        const cat = btn.getAttribute('data-cat') || 'all';
        renderHomepageProducts(cat);
      });
    });

    renderHomepageProducts('all');
  }
}

/**
 * ==========================================================================
 * 5B. CHEF & PROFESSIONAL KITCHEN PAGE ENGINE
 * ==========================================================================
 */
function initChefPageEngine() {
  const chefGrid = document.getElementById('chef-products-grid');
  if (chefGrid && window.MeatConnoisseurData) {
    const chefCuts = window.MeatConnoisseurData.getChefProducts();
    chefGrid.innerHTML = chefCuts.map(item => createProductCardHTML(item)).join('');
    attachProductCardListeners(chefGrid);
  }

  const chefForm = document.getElementById('chef-inquiry-form');
  if (chefForm) {
    chefForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const chefName = (document.getElementById('chef-name')?.value || '').trim();
      const kitchenName = (document.getElementById('chef-kitchen')?.value || '').trim();
      const kitchenType = (document.getElementById('chef-type')?.value || 'Professional Kitchen').trim();
      const location = (document.getElementById('chef-location')?.value || '').trim();
      const volume = (document.getElementById('chef-volume')?.value || '').trim();
      const specs = (document.getElementById('chef-specs')?.value || '').trim();

      const msg = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I am enquiring through the Chef & Kitchen Supply channel:',
        `- Name: ${chefName}`,
        kitchenName ? `- Kitchen / Business: ${kitchenName}` : null,
        `- Kitchen Profile: ${kitchenType}`,
        `- Delivery Location: ${location}`,
        `- Estimated Order Volume / Frequency: ${volume}`,
        `- Required Cuts & Specifications: ${specs}`,
        '',
        'Please confirm availability, custom cutting/portioning options, and applicable pricing (5kg–49.9kg official price list or 50kg+ wholesale quote).',
        '[Ref: MC-WEB-CHEF]'
      ].filter(Boolean).join('\n');

      const waNum = (window.MeatConnoisseurData && window.MeatConnoisseurData.COMPANY_INFO)
        ? window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber : '2348123811208';
      trackEvent('whatsapp_chef_enquiry', { kitchenType, volume });
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your Chef & Kitchen specification enquiry...');
    });
  }
}

/**
 * Creates HTML for an upgraded product card with official price, specs,
 * quick quantity add-to-order-list, and direct WhatsApp enquiry button.
 */
function createProductCardHTML(product) {
  const isApproved = product.isPriceApproved;
  const isUnit = product.pricingUnitType === 'unit';
  const priceDisplay = isApproved
    ? `<span class="pricing-amount">${escapeHTML(product.priceText)}</span>`
    : `<span class="pricing-amount custom-spec">${escapeHTML(product.priceText)}</span>`;

  const whatsappUrl = window.MeatConnoisseurData.generateWhatsAppUrl(product, !isApproved);
  const detailUrl = `product-detail.html?id=${encodeURIComponent(product.id)}`;
  const availClass = product.availability === 'Available' ? 'avail-in' : 'avail-order';

  const quickQtyOptions = isUnit
    ? `<option value="1">1 unit</option><option value="2">2 units</option><option value="4">4 units</option><option value="5">5 units</option>`
    : `<option value="1">1kg</option><option value="2">2kg</option><option value="5">5kg</option><option value="10">10kg</option><option value="25">25kg</option><option value="50">50kg (Wholesale)</option>`;

  const addActionHtml = isApproved
    ? `
      <div class="mc-card-order-row">
        <select class="mc-card-qty-select" aria-label="Select quantity for ${escapeHTML(product.name)}">
          ${quickQtyOptions}
        </select>
        <button type="button" class="btn btn-primary btn-sm mc-add-to-order-btn" data-add-product-id="${product.id}">
          + Add to List
        </button>
      </div>
    `
    : `
      <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm btn-block" data-wa-track="quote_product" data-product-name="${escapeHTML(product.name)}">
        Request Quotation on WhatsApp &rarr;
      </a>
    `;

  return `
    <article class="product-item-card" data-id="${product.id}">
      <a href="${detailUrl}" class="product-thumb-frame" aria-label="View specifications for ${escapeHTML(product.name)}">
        <img src="${product.image}" alt="${escapeHTML(product.name)} - Meat Connoisseur Nigeria" loading="lazy" width="440" height="330">
        <span class="product-category-tag">${escapeHTML(product.categoryLabel || product.category)}</span>
        <span class="mc-avail-badge ${availClass}">${escapeHTML(product.availability)}</span>
      </a>
      <div class="product-info-body">
        <h3 class="product-name-heading">
          <a href="${detailUrl}" style="color:inherit; text-decoration:none;">${escapeHTML(product.name)}</a>
        </h3>
        <div class="mc-spec-chips">
          <span class="mc-spec-chip">${escapeHTML(product.boneSpec)}</span>
          <span class="mc-spec-chip">${escapeHTML(product.packaging)}</span>
        </div>
        <p class="product-desc-text">${escapeHTML(product.description)}</p>
        <p class="mc-cooking-hint"><strong>Ideal for:</strong> ${escapeHTML(product.cookingUse)}</p>

        <div class="product-pricing-bar">
          <span class="pricing-unit-label">${isApproved ? 'Official Price (5kg+ min)' : 'Custom Sourcing'}</span>
          ${priceDisplay}
        </div>

        <div class="mc-card-actions-stack">
          ${addActionHtml}
          <div class="mc-card-secondary-row">
            <a href="${detailUrl}" class="btn btn-outline-dark btn-sm">
              Full Specs
            </a>
            <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm" data-wa-track="product_direct" data-product-name="${escapeHTML(product.name)}">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
}

/**
 * Attach event listeners to rendered product cards
 */
function attachProductCardListeners(scope = document) {
  scope.querySelectorAll('.mc-add-to-order-btn').forEach(btn => {
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const productId = btn.getAttribute('data-add-product-id');
      const card = btn.closest('.product-item-card, .product-detail-meta');
      const qtySelect = card ? card.querySelector('.mc-card-qty-select') : null;
      const qtyInput = card ? card.querySelector('.mc-detail-qty-input') : null;
      const qty = qtyInput ? Number(qtyInput.value) : (qtySelect ? Number(qtySelect.value) : 1);
      if (window.MeatConnoisseurOrderBuilder) {
        window.MeatConnoisseurOrderBuilder.addItem(productId, qty || 1);
      }
    });
  });

  scope.querySelectorAll('.b2b-quote-btn').forEach(btn => {
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const productId = btn.getAttribute('data-product-id');
      const product = window.MeatConnoisseurData.getProductById(productId);
      if (product) openCommercialQuoteModal(product);
    });
  });

  scope.querySelectorAll('[data-wa-track]').forEach(link => {
    if (link.dataset.bound === '1') return;
    link.dataset.bound = '1';
    link.addEventListener('click', () => {
      trackEvent('whatsapp_product_click', {
        type: link.getAttribute('data-wa-track'),
        product: link.getAttribute('data-product-name') || ''
      });
    });
  });
}

/**
 * ==========================================================================
 * 6. WHOLESALE QUOTE MODAL ENGINE (50kg+)
 * ==========================================================================
 */
function initModalEngine() {
  const modal = document.getElementById('quote-modal');
  const closeBtn = document.getElementById('quote-modal-close');
  if (!modal) return;

  function closeModal() {
    modal.classList.remove('is-active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-active')) closeModal();
  });

  const quoteForm = document.getElementById('modal-quote-form');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const productName = document.getElementById('modal-product-name')?.value || 'Meat Supply';
      const businessName = document.getElementById('modal-business-name')?.value || '';
      const businessType = document.getElementById('modal-business-type')?.value || '';
      const targetVolume = document.getElementById('modal-target-volume')?.value || '';
      const deliveryHub = document.getElementById('modal-delivery-hub')?.value || '';
      const notes = document.getElementById('modal-notes')?.value || '';

      const message = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to request a Wholesale Commercial Quotation:',
        `- Company / Establishment: ${businessName} (${businessType})`,
        `- Product / Cut: ${productName}`,
        `- Estimated Volume & Frequency: ${targetVolume}`,
        `- Delivery Location: ${deliveryHub}`,
        notes ? `- Specifications: ${notes}` : null,
        '',
        'Please provide wholesale pricing and discuss availability, preparation, and delivery arrangements.',
        '[Ref: MC-WEB-WHOLESALE]'
      ].filter(Boolean).join('\n');

      const waNum = window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber;
      trackEvent('whatsapp_wholesale_modal_submit', { product: productName, businessType });
      closeModal();
      window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your wholesale quotation request...');
    });
  }
}

function openCommercialQuoteModal(product) {
  const modal = document.getElementById('quote-modal');
  if (!modal) return;
  const productNameField = document.getElementById('modal-product-name');
  const modalHeaderTitle = document.getElementById('modal-header-product');
  if (productNameField) productNameField.value = product.name;
  if (modalHeaderTitle) modalHeaderTitle.textContent = product.name;
  modal.classList.add('is-active');
  document.body.style.overflow = 'hidden';
}

/**
 * ==========================================================================
 * 7. GENERAL COMMERCIAL & CONTACT INQUIRY FORM (Fixed for contact.html & b2b.html)
 * ==========================================================================
 */
function initCommercialInquiryForms() {
  const contactForm = document.getElementById('commercial-inquiry-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = (document.getElementById('contact-name')?.value || '').trim();
    const businessName = (document.getElementById('contact-company')?.value || '').trim();
    const phone = (document.getElementById('contact-phone')?.value || '').trim();
    const email = (document.getElementById('contact-email')?.value || '').trim();
    const inquiryType = (
      document.getElementById('contact-type')?.value ||
      document.getElementById('contact-audience')?.value ||
      'General Enquiry'
    ).trim();
    const location = (document.getElementById('contact-location')?.value || '').trim();
    const quantity = (document.getElementById('contact-quantity')?.value || '').trim();
    const prefDate = (document.getElementById('contact-date')?.value || '').trim();
    const messageDetails = (document.getElementById('contact-message')?.value || '').trim();

    const isChef = /chef/i.test(inquiryType);
    const isWholesale = /wholesale|hotel|caterer|retailer|corporate|restaurant|bulk/i.test(inquiryType);
    const refTag = isChef ? 'MC-WEB-CHEF' : (isWholesale ? 'MC-WEB-WHOLESALE' : 'MC-WEB-CONTACT');

    const message = [
      'Hello Meat Connoisseur Nigeria,',
      '',
      'I would like to make an enquiry:',
      `- Contact Name: ${fullName}`,
      businessName ? `- Business / Establishment: ${businessName}` : null,
      phone ? `- Phone / WhatsApp: ${phone}` : null,
      email ? `- Email: ${email}` : null,
      `- Customer / Channel Type: ${inquiryType}`,
      location ? `- Delivery Location: ${location}` : null,
      quantity ? `- Approximate Quantity / Frequency: ${quantity}` : null,
      prefDate ? `- Preferred Timing: ${prefDate}` : null,
      `- Products & Specifications: ${messageDetails}`,
      '',
      'Please confirm availability, pricing, and delivery arrangements.',
      `[Ref: ${refTag}]`
    ].filter(Boolean).join('\n');

    const whatsappNumber = (window.MeatConnoisseurData && window.MeatConnoisseurData.COMPANY_INFO)
      ? window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber : '2348123811208';

    trackEvent('whatsapp_contact_form_submit', { inquiryType, refTag });
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp with your structured enquiry...');
  });
}

/**
 * Toast Notification Helper
 */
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

/**
 * HTML Escaping Utility
 */
function escapeHTML(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag] || tag));
}

/**
 * ==========================================================================
 * 8. INTERACTIVE CUSTOMER JOURNEYS
 * ==========================================================================
 */
function initCustomerJourneys() {
  const tabBtns = document.querySelectorAll('.journey-tab-btn');
  const panels = document.querySelectorAll('.journey-content-panel');
  if (!tabBtns.length || !panels.length) return;

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-journey');
      tabBtns.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
      panels.forEach(p => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      const activePanel = document.getElementById(`journey-${targetId}`);
      if (activePanel) activePanel.classList.add('is-active');
      trackEvent('customer_journey_view', { journey: targetId });
    });
  });
}

/**
 * ==========================================================================
 * 9. DYNAMIC FAQ RENDERER & ACCORDION
 * ==========================================================================
 */
function initDynamicFAQ() {
  const container = document.getElementById('dynamic-faq-list');
  if (!container || !window.MeatConnoisseurData || !window.MeatConnoisseurData.FAQ_DATA) return;

  const waNum = window.MeatConnoisseurData.COMPANY_INFO.whatsappNumber;
  const limit = Number(container.getAttribute('data-faq-limit')) || window.MeatConnoisseurData.FAQ_DATA.length;
  const items = window.MeatConnoisseurData.FAQ_DATA.slice(0, limit);

  container.innerHTML = items.map((faq, idx) => {
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(faq.whatsappPrompt + '\n[Ref: MC-WEB-FAQ]')}`;
    return `
      <div class="faq-item${idx === 0 ? ' is-open' : ''}" id="${faq.id}">
        <button type="button" class="faq-question-btn" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${escapeHTML(faq.question)}</span>
          <span class="faq-toggle-icon" aria-hidden="true">+</span>
        </button>
        <div class="faq-answer-panel">
          <p>${escapeHTML(faq.answer)}</p>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="faq-wa-inline-link">Ask our team on WhatsApp &rarr;</a>
        </div>
      </div>
    `;
  }).join('');
}

function initFAQAccordion() {
  const faqBtns = document.querySelectorAll('.faq-question-btn');
  if (!faqBtns.length) return;

  faqBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');

      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('is-open');
        const qBtn = i.querySelector('.faq-question-btn');
        if (qBtn) qBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        trackEvent('faq_opened', { question: btn.textContent.trim() });
      }
    });
  });
}

/**
 * ==========================================================================
 * 10. DEDICATED PRODUCT DETAIL VIEW ENGINE (All Section 7 Requirements)
 * ==========================================================================
 */
function initProductDetailPage() {
  const detailContainer = document.getElementById('product-detail-view');
  if (!detailContainer || !window.MeatConnoisseurData) return;

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  let product = window.MeatConnoisseurData.getProductById(productId);
  if (!product) product = window.MeatConnoisseurData.PRODUCTS_DATA[0];

  document.title = `${product.name} | Meat Connoisseur Nigeria`;
  const crumbTitle = document.getElementById('breadcrumb-product-name');
  if (crumbTitle) crumbTitle.textContent = product.name;

  const isApproved = product.isPriceApproved;
  const isUnit = product.pricingUnitType === 'unit';
  const whatsappUrl = window.MeatConnoisseurData.generateWhatsAppUrl(product, !isApproved);

  const packButtonsHtml = (product.packOptions || []).map((p, idx) =>
    `<button type="button" class="mc-pack-pill${idx === 0 ? ' is-selected' : ''}" data-pack-val="${escapeHTML(p)}">${escapeHTML(p)}</button>`
  ).join('');

  const orderControlHtml = isApproved
    ? `
      <div class="mc-detail-order-box">
        <div class="mc-detail-order-row">
          <div class="mc-detail-qty-wrap">
            <label for="mc-detail-qty-input">Quantity (${isUnit ? 'units' : 'kg'})</label>
            <input type="number" id="mc-detail-qty-input" class="mc-detail-qty-input" value="${isUnit ? '1' : '2'}" min="${isUnit ? '1' : '0.5'}" step="${isUnit ? '1' : '0.5'}">
          </div>
          <button type="button" class="btn btn-primary btn-lg mc-add-to-order-btn" data-add-product-id="${product.id}" style="flex:1;">
            + Add to WhatsApp Order List
          </button>
        </div>
        <p class="mc-detail-order-note">
          <strong>5kg Combined Minimum:</strong> Combine different cuts to reach 5kg (official price list for 5kg–49.9kg). Orders of 50kg+ automatically switch to Wholesale Quotation Mode.
        </p>
      </div>
    `
    : `
      <div class="mc-detail-order-box">
        <p class="mc-detail-order-note" style="margin-top:0;">
          This product is supplied on a <strong>Quote on Request</strong> basis. Click below to confirm live availability and pricing directly on WhatsApp.
        </p>
      </div>
    `;

  detailContainer.innerHTML = `
    <div class="product-detail-grid">
      <div class="product-gallery-card">
        <img src="${product.image}" alt="${escapeHTML(product.name)} - Meat Connoisseur Nigeria" class="product-main-photo" width="800" height="600">
      </div>

      <div class="product-detail-meta">
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center; margin-bottom:0.75rem;">
          <span class="product-detail-category-badge">${escapeHTML(product.categoryLabel || product.category)}</span>
          <span class="mc-avail-pill ${product.availability === 'Available' ? 'avail-in' : 'avail-order'}">${escapeHTML(product.availability)}</span>
        </div>

        <h1 class="product-detail-title">${escapeHTML(product.name)}</h1>
        <p class="product-detail-tagline">${escapeHTML(product.cutForm)}</p>

        <div class="product-detail-price-box">
          <div>
            <span class="price-box-title">Official Small-Order Rate (5kg – 49.9kg)</span>
            <div class="price-box-amount">${escapeHTML(product.priceText)}</div>
          </div>
          <div>
            <span class="price-box-title">50kg+ Wholesale</span>
            <div style="font-size:0.9rem; font-weight:700; color:var(--color-gold); margin-top:0.25rem;">Quoted on WhatsApp</div>
          </div>
        </div>

        <p class="section-lead-text" style="font-size:1rem; margin-bottom:1.25rem;">
          ${escapeHTML(product.description)}
        </p>

        ${packButtonsHtml ? `
          <div style="margin-bottom:1.25rem;">
            <span class="price-box-title" style="display:block; margin-bottom:0.45rem;">Available Pack Options</span>
            <div class="mc-pack-pills-row">${packButtonsHtml}</div>
          </div>
        ` : ''}

        ${orderControlHtml}

        <div class="product-specs-table-wrapper">
          <table class="product-specs-table" aria-label="Product Cut Specifications">
            <tbody>
              <tr><th scope="row">Category</th><td>${escapeHTML(product.categoryLabel || product.category)}</td></tr>
              <tr><th scope="row">Bone Specification</th><td>${escapeHTML(product.boneSpec)}</td></tr>
              <tr><th scope="row">Skin / Trim Style</th><td>${escapeHTML(product.skinSpec)}</td></tr>
              <tr><th scope="row">Preparation Spec</th><td>${escapeHTML(product.cutForm)}</td></tr>
              <tr><th scope="row">Packaging</th><td>${escapeHTML(product.packaging)}</td></tr>
              <tr><th scope="row">Storage Condition</th><td>${escapeHTML(product.storageCondition)}</td></tr>
              <tr><th scope="row">Intended Cooking Use</th><td>${escapeHTML(product.cookingUse)}</td></tr>
              <tr><th scope="row">Availability</th><td>${escapeHTML(product.availability)}</td></tr>
              <tr><th scope="row">Delivery &amp; Cold Chain</th><td>Frozen refrigerated dispatch from Abuja &amp; Jos hubs; delivery zones confirmed on WhatsApp</td></tr>
            </tbody>
          </table>
        </div>

        <div class="product-detail-actions">
          <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg btn-block" data-wa-track="detail_whatsapp" data-product-name="${escapeHTML(product.name)}">
            Enquire / Order on WhatsApp &rarr;
          </a>
          <button type="button" class="btn btn-outline-dark btn-block b2b-quote-btn" data-product-id="${product.id}">
            Request Wholesale Quotation (50kg+)
          </button>
        </div>
      </div>
    </div>
  `;

  // Pack pill selector syncs quantity input when numeric kg pack selected
  detailContainer.querySelectorAll('.mc-pack-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      detailContainer.querySelectorAll('.mc-pack-pill').forEach(p => p.classList.remove('is-selected'));
      pill.classList.add('is-selected');
      const val = pill.getAttribute('data-pack-val') || '';
      const numMatch = val.match(/^(\d+(?:\.\d+)?)\s*(kg|unit)/i);
      const qtyInput = document.getElementById('mc-detail-qty-input');
      if (numMatch && qtyInput) {
        qtyInput.value = numMatch[1];
      }
    });
  });

  attachProductCardListeners(detailContainer);

  // Related cuts
  const relatedContainer = document.getElementById('related-cuts-grid');
  if (relatedContainer) {
    const related = window.MeatConnoisseurData.getProductsByCategory(product.category)
      .filter(p => p.id !== product.id)
      .slice(0, 3);
    relatedContainer.innerHTML = related.map(item => createProductCardHTML(item)).join('');
    attachProductCardListeners(relatedContainer);
  }

  // Inject Product JSON-LD
  const schemaScript = document.createElement('script');
  schemaScript.type = 'application/ld+json';
  const offerObj = {
    "@type": "Offer",
    "priceCurrency": "NGN",
    "availability": "https://schema.org/InStock",
    "seller": { "@type": "Organization", "name": "Meat Connoisseur Nigeria" }
  };
  if (product.isPriceApproved && typeof product.price === 'number') {
    offerObj.price = product.price;
  }
  schemaScript.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": `https://www.meatconnoisseur.com.ng/${product.image}`,
    "description": product.description,
    "category": product.categoryLabel || product.category,
    "brand": { "@type": "Brand", "name": "Meat Connoisseur Nigeria" },
    "offers": offerObj
  });
  document.head.appendChild(schemaScript);

  trackEvent('product_view', { productId: product.id, productName: product.name, category: product.category });
}

/**
 * ==========================================================================
 * 11. PRIVACY-CONSCIOUS ANALYTICS & ENQUIRY TRACKING (Section 20)
 * Note: Tracks enquiry clicks & navigation interest only; does NOT record
 * WhatsApp clicks as completed sales.
 * ==========================================================================
 */
function getDeviceType() {
  const w = window.innerWidth || 1024;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function getTrafficSource() {
  const params = new URLSearchParams(window.location.search);
  const utm = params.get('utm_source');
  if (utm) return utm;
  if (!document.referrer) return 'direct';
  try {
    return new URL(document.referrer).hostname || 'referral';
  } catch (e) {
    return 'referral';
  }
}

function initAnalyticsTracking() {
  trackEvent('page_view', {
    page: window.location.pathname.split('/').pop() || 'index.html',
    device: getDeviceType(),
    source: getTrafficSource()
  });

  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => trackEvent('phone_call_click', { phone: link.getAttribute('href') }));
  });

  document.querySelectorAll('a[href*="wa.me"]').forEach(link => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      let channel = 'general';
      if (href.includes('MC-WEB-RETAIL')) channel = 'retail';
      else if (href.includes('MC-WEB-CHEF')) channel = 'chef';
      else if (href.includes('MC-WEB-WHOLESALE')) channel = 'wholesale';
      else if (href.includes('MC-WEB-PRODUCT')) channel = 'product';
      trackEvent('whatsapp_enquiry_click', { channel, device: getDeviceType() });
    });
  });
}

function trackEvent(eventName, payload = {}) {
  const enriched = Object.assign({
    event: eventName,
    timestamp: new Date().toISOString(),
    device: getDeviceType()
  }, payload);

  if (window.dataLayer && Array.isArray(window.dataLayer)) {
    window.dataLayer.push(enriched);
  }

  try {
    const key = 'mc_site_telemetry_v1';
    const existing = JSON.parse(localStorage.getItem(key) || '{"counts":{},"products":{}}');
    existing.counts[eventName] = (existing.counts[eventName] || 0) + 1;
    if (payload.productName) {
      existing.products[payload.productName] = (existing.products[payload.productName] || 0) + 1;
    }
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (e) {
    // Ignore storage issues
  }
}
window.trackEvent = trackEvent;
