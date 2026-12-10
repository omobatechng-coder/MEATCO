/**
 * MEAT CONNOISSEUR NIGERIA - WHATSAPP ORDER BUILDER ENGINE
 *
 * Commercial & Compliance Rules:
 * 1. NO online payment, NO card fields, NO checkout gateway.
 * 2. Combined Order < 5kg: Blocked from sending as a standard small order.
 *    Displays: "Our minimum order is 5kg. Please add more products or increase your quantities to continue."
 * 3. Combined Order 5kg to 49.9kg: Official Price List mode (small-order WhatsApp format).
 *    Displays indicative subtotal & states availability/delivery confirmed by sales team.
 * 4. Combined Order >= 50kg: Automatic Wholesale Quotation mode (bulk quotation WhatsApp format).
 *    NO automatic wholesale discount; does NOT present retail subtotal as a confirmed bulk quote.
 * 5. Properly URL-encodes all product names, quantities, punctuation, and customer fields.
 */

(function (global) {
  const STORAGE_KEY = 'mc_whatsapp_order_list_v2';
  const MIN_ORDER_KG = 5;
  const WHOLESALE_MIN_KG = 50;

  function getDataApi() {
    if (typeof window !== 'undefined' && window.MeatConnoisseurData) {
      return window.MeatConnoisseurData;
    }
    if (typeof require === 'function') {
      return require('./products-data.js');
    }
    return null;
  }

  function roundWeight(val) {
    return Math.round((Number(val) + Number.EPSILON) * 10) / 10;
  }

  /**
   * Pure evaluation function (also used by automated Node acceptance tests)
   */
  function evaluateOrder(items, customer = {}) {
    const dataApi = getDataApi();
    const company = dataApi ? dataApi.COMPANY_INFO : { whatsappNumber: '2348123811208', whatsappBaseUrl: 'https://wa.me/2348123811208' };
    const cleanItems = (items || [])
      .map(entry => {
        const product = dataApi ? dataApi.getProductById(entry.id) : null;
        if (!product) return null;
        const qty = roundWeight(Number(entry.qty) || 0);
        if (qty <= 0) return null;
        const isUnit = product.pricingUnitType === 'unit';
        const isQuote = product.pricingUnitType === 'quote' || !product.isPriceApproved;
        const weightKg = isUnit
          ? roundWeight(qty * (product.approxWeightKg || 1.5))
          : qty;
        const lineSubtotal = (!isQuote && typeof product.price === 'number')
          ? Math.round(product.price * qty)
          : null;
        return {
          id: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          priceText: product.priceText,
          pricingUnitType: product.pricingUnitType,
          unit: product.unit,
          qty,
          weightKg,
          isUnit,
          isQuote,
          lineSubtotal,
          packPref: entry.packPref || ''
        };
      })
      .filter(Boolean);

    const totalKg = roundWeight(cleanItems.reduce((sum, item) => sum + item.weightKg, 0));
    const hasQuoteOnlyItems = cleanItems.some(i => i.isQuote);
    const indicativeSubtotal = cleanItems.reduce((sum, item) => sum + (item.lineSubtotal || 0), 0);

    let mode = 'empty'; // 'empty' | 'below_minimum' | 'small_order' | 'wholesale'
    let canSend = false;
    let statusMessage = '';

    if (cleanItems.length === 0 || totalKg <= 0) {
      mode = 'empty';
      canSend = false;
      statusMessage = 'Add cuts from our catalogue to build your WhatsApp order list.';
    } else if (totalKg < MIN_ORDER_KG) {
      mode = 'below_minimum';
      canSend = false;
      statusMessage = 'Our minimum order is 5kg. Please add more products or increase your quantities to continue.';
    } else if (totalKg < WHOLESALE_MIN_KG) {
      mode = 'small_order';
      canSend = true;
      statusMessage = 'Small Order (5kg – 49.9kg): Official product price list applies. Availability, preparation, and delivery arrangements are confirmed by our sales team on WhatsApp.';
    } else {
      mode = 'wholesale';
      canSend = true;
      statusMessage = 'Wholesale Quotation Mode (50kg+): Orders from 50kg upwards require a commercial wholesale quotation discussed directly on WhatsApp. No automatic discount is applied online.';
    }

    const remainingToMinKg = totalKg < MIN_ORDER_KG ? roundWeight(MIN_ORDER_KG - totalKg) : 0;
    const customerName = (customer.name || '').trim();
    const customerCompany = (customer.company || '').trim();
    const deliveryLocation = (customer.location || '').trim();
    const customNotes = (customer.notes || '').trim();

    let message = '';
    if (mode === 'small_order') {
      const lines = cleanItems.map(item => {
        const qtyStr = item.isUnit
          ? `${item.qty} ${item.qty === 1 ? 'unit' : 'units'}`
          : `${item.qty}kg`;
        const priceNote = item.isQuote ? 'Quote on Request' : `${item.priceText}`;
        return `${item.name}: ${qtyStr} (${priceNote})${item.packPref ? ` [${item.packPref}]` : ''}`;
      }).join('\n');

      const subtotalLine = hasQuoteOnlyItems
        ? `Indicative priced items subtotal: ₦${indicativeSubtotal.toLocaleString('en-NG')} (plus Quote-on-Request item(s))`
        : `Indicative product subtotal: ₦${indicativeSubtotal.toLocaleString('en-NG')}`;

      message = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to place an order for the following products:',
        lines,
        '',
        `Total quantity: ${totalKg}kg`,
        'Order type: Small Order (Official Price List, 5kg - 49.9kg)',
        subtotalLine,
        '',
        'Please confirm availability, final total, and delivery arrangements.',
        `Name: ${customerName}`,
        `Delivery location: ${deliveryLocation}`,
        customNotes ? `Notes / Cut preferences: ${customNotes}` : null,
        '[Ref: MC-WEB-RETAIL]'
      ].filter(v => v !== null).join('\n');
    } else if (mode === 'wholesale') {
      const lines = cleanItems.map(item => {
        const qtyStr = item.isUnit
          ? `${item.qty} ${item.qty === 1 ? 'unit' : 'units'}`
          : `${item.qty}kg`;
        return `${item.name}: ${qtyStr}${item.packPref ? ` [${item.packPref}]` : ''}`;
      }).join('\n');

      message = [
        'Hello Meat Connoisseur Nigeria,',
        '',
        'I would like to request a wholesale quotation for the following products:',
        lines,
        '',
        `Total quantity: ${totalKg}kg`,
        'Order type: Wholesale Quotation (50kg+)',
        '',
        'Please provide your wholesale pricing and discuss availability, preparation, and delivery arrangements.',
        `Company: ${customerCompany}`,
        `Contact person: ${customerName}`,
        `Delivery location: ${deliveryLocation}`,
        customNotes ? `Specifications / Schedule: ${customNotes}` : null,
        '[Ref: MC-WEB-WHOLESALE]'
      ].filter(v => v !== null).join('\n');
    }

    const whatsappUrl = canSend
      ? `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(message)}`
      : '';

    return {
      items: cleanItems,
      itemCount: cleanItems.length,
      totalKg,
      remainingToMinKg,
      indicativeSubtotal: mode === 'small_order' ? indicativeSubtotal : null,
      hasQuoteOnlyItems,
      mode,
      canSend,
      statusMessage,
      message,
      whatsappUrl
    };
  }

  // ==================== BROWSER UI CONTROLLER ====================
  const state = {
    items: [],
    customer: { name: '', company: '', location: '', notes: '' }
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items)) state.items = parsed.items;
        if (parsed.customer && typeof parsed.customer === 'object') {
          state.customer = Object.assign(state.customer, parsed.customer);
        }
      }
    } catch (e) {
      // Ignore storage failures in restricted contexts
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage failures
    }
  }

  function addItem(productId, qty = 1, packPref = '') {
    const dataApi = getDataApi();
    const product = dataApi ? dataApi.getProductById(productId) : null;
    if (!product) return false;
    const cleanQty = roundWeight(Number(qty) || 1);
    if (cleanQty <= 0) return false;

    const existing = state.items.find(i => i.id === product.id);
    if (existing) {
      existing.qty = roundWeight(existing.qty + cleanQty);
      if (packPref) existing.packPref = packPref;
    } else {
      state.items.push({ id: product.id, qty: cleanQty, packPref });
    }
    saveState();
    renderAll();

    if (typeof window !== 'undefined' && typeof window.trackEvent === 'function') {
      window.trackEvent('order_builder_add', { productId: product.id, productName: product.name, qty: cleanQty });
    }
    if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
      const unitTxt = product.pricingUnitType === 'unit' ? (cleanQty === 1 ? 'unit' : 'units') : 'kg';
      const evalRes = evaluateOrder(state.items, state.customer);
      const extra = evalRes.mode === 'below_minimum'
        ? ` (Total: ${evalRes.totalKg}kg — add ${evalRes.remainingToMinKg}kg to reach 5kg minimum)`
        : evalRes.mode === 'wholesale'
          ? ` (Total: ${evalRes.totalKg}kg — Wholesale Quotation Mode)`
          : ` (Total: ${evalRes.totalKg}kg — Ready to send on WhatsApp)`;
      window.showToast(`Added ${cleanQty}${unitTxt} ${product.name}${extra}`, 3800);
    }
    return true;
  }

  function setItemQty(productId, newQty) {
    const q = roundWeight(Number(newQty));
    if (isNaN(q) || q <= 0) {
      removeItem(productId);
      return;
    }
    const existing = state.items.find(i => i.id === productId);
    if (existing) {
      existing.qty = q;
      saveState();
      renderAll();
    }
  }

  function removeItem(productId) {
    state.items = state.items.filter(i => i.id !== productId);
    saveState();
    renderAll();
  }

  function clearOrder() {
    state.items = [];
    saveState();
    renderAll();
  }

  function updateCustomerField(field, value) {
    state.customer[field] = value;
    saveState();
    renderActionFooter();
  }

  function escapeStr(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[t] || t));
  }

  function injectDrawerAndFab() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('mc-order-drawer')) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'mc-order-builder-root';
    wrapper.innerHTML = `
      <!-- Floating Mobile & Desktop Action Bar -->
      <div class="mc-floating-bar" id="mc-floating-bar" aria-label="Quick WhatsApp Order Controls">
        <button type="button" class="mc-fab-order" id="mc-fab-open-drawer" aria-label="Open WhatsApp Order Builder">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>
          <span class="mc-fab-label">Order List</span>
          <span class="mc-fab-badge" id="mc-fab-weight-badge">0kg</span>
        </button>
        <a href="https://wa.me/2348123811208?text=${encodeURIComponent('Hello Meat Connoisseur Nigeria, I would like to enquire about ordering meat.\n[Ref: MC-WEB-FAB]')}" target="_blank" rel="noopener noreferrer" class="mc-fab-wa" aria-label="Chat directly on WhatsApp">
          <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
          <span>WhatsApp</span>
        </a>
      </div>

      <!-- Slide-Over WhatsApp Order Builder Drawer -->
      <div class="mc-drawer-backdrop" id="mc-order-backdrop"></div>
      <aside class="mc-order-drawer" id="mc-order-drawer" role="dialog" aria-modal="true" aria-labelledby="mc-order-drawer-title">
        <div class="mc-order-drawer-header">
          <div>
            <span class="mc-drawer-eyebrow">WhatsApp Order Builder</span>
            <h2 id="mc-order-drawer-title" class="mc-drawer-title">Your Selected Cuts</h2>
          </div>
          <button type="button" class="mc-drawer-close" id="mc-order-close" aria-label="Close order builder">&times;</button>
        </div>

        <div class="mc-order-progression" aria-label="Ordering process">
          <span>Select Products</span> &rarr; <span>Send WhatsApp Enquiry</span> &rarr; <span>Confirm &amp; Arrange</span>
        </div>

        <!-- Threshold Status Banner -->
        <div class="mc-threshold-banner" id="mc-threshold-banner" role="status" aria-live="polite"></div>

        <!-- Scrollable Items + Customer Details -->
        <div class="mc-order-drawer-body" id="mc-order-drawer-body">
          <div id="mc-order-items-list"></div>

          <div class="mc-order-customer-fields" id="mc-order-customer-fields" style="display:none;">
            <h3 class="mc-customer-fields-heading">Your Details (Included in WhatsApp Message)</h3>
            <div class="mc-field-group" id="mc-company-field-wrap" style="display:none;">
              <label for="mc-ob-company">Company / Establishment (for 50kg+ Wholesale Quote)</label>
              <input type="text" id="mc-ob-company" placeholder="e.g. Continental Grill / Catering Kitchen">
            </div>
            <div class="mc-field-group">
              <label for="mc-ob-name">Your Name</label>
              <input type="text" id="mc-ob-name" placeholder="e.g. Amina Bello">
            </div>
            <div class="mc-field-group">
              <label for="mc-ob-location">Delivery Location</label>
              <input type="text" id="mc-ob-location" placeholder="e.g. Maitama / Wuse II / Gwarinpa, Abuja">
            </div>
            <div class="mc-field-group">
              <label for="mc-ob-notes">Cut Preferences or Schedule Notes (Optional)</label>
              <textarea id="mc-ob-notes" rows="2" placeholder="e.g. 250g steak portions, skin-on goat, preferred delivery day..."></textarea>
            </div>
          </div>
        </div>

        <!-- Drawer Action Footer -->
        <div class="mc-order-drawer-footer" id="mc-order-drawer-footer"></div>
      </aside>
    `;
    document.body.appendChild(wrapper);

    // Event bindings
    document.getElementById('mc-fab-open-drawer').addEventListener('click', openDrawer);
    document.getElementById('mc-order-close').addEventListener('click', closeDrawer);
    document.getElementById('mc-order-backdrop').addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    const nameInput = document.getElementById('mc-ob-name');
    const compInput = document.getElementById('mc-ob-company');
    const locInput = document.getElementById('mc-ob-location');
    const notesInput = document.getElementById('mc-ob-notes');

    if (nameInput) {
      nameInput.value = state.customer.name || '';
      nameInput.addEventListener('input', e => updateCustomerField('name', e.target.value));
    }
    if (compInput) {
      compInput.value = state.customer.company || '';
      compInput.addEventListener('input', e => updateCustomerField('company', e.target.value));
    }
    if (locInput) {
      locInput.value = state.customer.location || '';
      locInput.addEventListener('input', e => updateCustomerField('location', e.target.value));
    }
    if (notesInput) {
      notesInput.value = state.customer.notes || '';
      notesInput.addEventListener('input', e => updateCustomerField('notes', e.target.value));
    }

    // Bind any header order buttons
    document.querySelectorAll('[data-open-order-builder]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openDrawer();
      });
    });
  }

  function openDrawer() {
    const drawer = document.getElementById('mc-order-drawer');
    const backdrop = document.getElementById('mc-order-backdrop');
    if (!drawer || !backdrop) return;
    renderAll();
    drawer.classList.add('is-open');
    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (typeof window.trackEvent === 'function') {
      window.trackEvent('order_builder_open', { itemCount: state.items.length });
    }
  }

  function closeDrawer() {
    const drawer = document.getElementById('mc-order-drawer');
    const backdrop = document.getElementById('mc-order-backdrop');
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function renderHeaderBadges(evalRes) {
    const label = evalRes.totalKg > 0 ? `${evalRes.totalKg}kg` : '0kg';
    document.querySelectorAll('.mc-order-weight-badge, #mc-fab-weight-badge').forEach(el => {
      el.textContent = label;
      el.classList.toggle('is-wholesale', evalRes.mode === 'wholesale');
      el.classList.toggle('is-ready', evalRes.mode === 'small_order');
      el.classList.toggle('is-warn', evalRes.mode === 'below_minimum');
    });
    const summaryEl = document.getElementById('mc-header-order-summary');
    if (summaryEl) {
      if (evalRes.mode === 'empty') summaryEl.textContent = '0kg (5kg min)';
      else if (evalRes.mode === 'below_minimum') summaryEl.textContent = `${evalRes.totalKg}kg (+${evalRes.remainingToMinKg}kg)`;
      else if (evalRes.mode === 'small_order') summaryEl.textContent = `${evalRes.totalKg}kg • ₦${evalRes.indicativeSubtotal.toLocaleString('en-NG')}`;
      else summaryEl.textContent = `${evalRes.totalKg}kg • Wholesale`;
    }
  }

  function renderInlineSummaryBar(evalRes) {
    const bar = document.getElementById('mc-inline-order-bar');
    if (!bar) return;
    if (evalRes.mode === 'empty') {
      bar.innerHTML = `
        <div class="mc-inline-bar-info">
          <strong>WhatsApp Order Builder:</strong> Minimum combined order is <strong>5kg</strong> (official prices for 5kg–49.9kg; wholesale quotation for 50kg+).
        </div>
        <button type="button" class="btn btn-outline-dark btn-sm rounded-3" id="mc-inline-open-btn">Open Order List (0kg)</button>
      `;
    } else if (evalRes.mode === 'below_minimum') {
      bar.innerHTML = `
        <div class="mc-inline-bar-info is-warn">
          <strong>${evalRes.totalKg}kg selected:</strong> Our minimum order is 5kg. Add <strong>${evalRes.remainingToMinKg}kg</strong> more to send your WhatsApp order.
        </div>
        <button type="button" class="btn btn-primary text-dark fw-bold btn-sm rounded-3" id="mc-inline-open-btn">Review List (${evalRes.totalKg}kg)</button>
      `;
    } else if (evalRes.mode === 'small_order') {
      bar.innerHTML = `
        <div class="mc-inline-bar-info is-ready">
          <strong>Small Order Ready (${evalRes.totalKg}kg):</strong> Indicative subtotal <strong>₦${evalRes.indicativeSubtotal.toLocaleString('en-NG')}</strong> (official price list).
        </div>
        <button type="button" class="btn btn-primary text-dark fw-bold btn-sm rounded-3" id="mc-inline-open-btn">Review &amp; Send on WhatsApp &rarr;</button>
      `;
    } else {
      bar.innerHTML = `
        <div class="mc-inline-bar-info is-wholesale">
          <strong>Wholesale Quotation Mode (${evalRes.totalKg}kg):</strong> 50kg+ orders receive negotiated commercial pricing on WhatsApp.
        </div>
        <button type="button" class="btn btn-dark fw-bold btn-sm rounded-3" id="mc-inline-open-btn">Request Wholesale Quote &rarr;</button>
      `;
    }
    const openBtn = document.getElementById('mc-inline-open-btn');
    if (openBtn) openBtn.addEventListener('click', openDrawer);
  }

  function renderActionFooter() {
    const footerEl = document.getElementById('mc-order-drawer-footer');
    if (!footerEl) return;
    const evalRes = evaluateOrder(state.items, state.customer);

    if (evalRes.mode === 'empty') {
      footerEl.innerHTML = `
        <a href="products.html" class="btn btn-primary text-dark fw-bold w-100 py-2 rounded-3">Browse Meat Cuts &rarr;</a>
      `;
      return;
    }

    if (evalRes.mode === 'below_minimum') {
      footerEl.innerHTML = `
        <div class="mc-summary-row">
          <span>Combined Weight</span>
          <strong>${evalRes.totalKg}kg / 5kg min</strong>
        </div>
        <button type="button" class="btn w-100 py-2 rounded-3 mc-btn-disabled" disabled aria-disabled="true" id="mc-send-wa-btn">
          Minimum Order is 5kg (Add ${evalRes.remainingToMinKg}kg)
        </button>
        <p class="mc-footer-note">No online payment required. Final confirmation happens directly on WhatsApp.</p>
      `;
      return;
    }

    if (evalRes.mode === 'small_order') {
      footerEl.innerHTML = `
        <div class="mc-summary-row">
          <span>Combined Weight</span>
          <strong>${evalRes.totalKg}kg (Small Order)</strong>
        </div>
        <div class="mc-summary-row mc-summary-subtotal">
          <span>Indicative Product Subtotal</span>
          <strong>₦${evalRes.indicativeSubtotal.toLocaleString('en-NG')}${evalRes.hasQuoteOnlyItems ? ' + Quoted Items' : ''}</strong>
        </div>
        <a href="${evalRes.whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary text-dark fw-bold w-100 py-2 rounded-3" id="mc-send-wa-btn" data-order-mode="small_order">
          Send Order via WhatsApp &rarr;
        </a>
        <p class="mc-footer-note">Availability, preparation, delivery fee, and payment instructions are confirmed by our sales team on WhatsApp.</p>
      `;
    } else {
      footerEl.innerHTML = `
        <div class="mc-summary-row">
          <span>Combined Weight</span>
          <strong>${evalRes.totalKg}kg (Wholesale 50kg+)</strong>
        </div>
        <div class="mc-summary-row mc-summary-wholesale">
          <span>Commercial Pricing</span>
          <strong>Quoted on WhatsApp</strong>
        </div>
        <a href="${evalRes.whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-dark fw-bold w-100 py-2 rounded-3" id="mc-send-wa-btn" data-order-mode="wholesale">
          Request Wholesale Quote on WhatsApp &rarr;
        </a>
        <p class="mc-footer-note">Orders from 50kg upwards are quoted based on product mix, cutting specifications, delivery location, and order frequency.</p>
      `;
    }

    const sendBtn = document.getElementById('mc-send-wa-btn');
    if (sendBtn && evalRes.canSend) {
      sendBtn.addEventListener('click', () => {
        if (typeof window.trackEvent === 'function') {
          window.trackEvent(
            evalRes.mode === 'wholesale' ? 'whatsapp_wholesale_order_submit' : 'whatsapp_small_order_submit',
            { totalKg: evalRes.totalKg, itemCount: evalRes.itemCount, mode: evalRes.mode }
          );
        }
      });
    }
  }

  function renderAll() {
    if (typeof document === 'undefined') return;
    const evalRes = evaluateOrder(state.items, state.customer);
    renderHeaderBadges(evalRes);
    renderInlineSummaryBar(evalRes);

    const bannerEl = document.getElementById('mc-threshold-banner');
    const itemsEl = document.getElementById('mc-order-items-list');
    const customerWrap = document.getElementById('mc-order-customer-fields');
    const companyWrap = document.getElementById('mc-company-field-wrap');

    if (!bannerEl || !itemsEl) return;

    // Render threshold banner
    if (evalRes.mode === 'empty') {
      bannerEl.className = 'mc-threshold-banner is-empty';
      bannerEl.innerHTML = `
        <strong>Start Building Your Order</strong>
        <p>Combine any cuts to reach our <strong>5kg minimum order</strong> (official prices for 5kg–49.9kg). Orders from <strong>50kg upwards</strong> switch automatically to Wholesale Quotation Mode.</p>
      `;
    } else if (evalRes.mode === 'below_minimum') {
      const pct = Math.min(100, Math.round((evalRes.totalKg / MIN_ORDER_KG) * 100));
      bannerEl.className = 'mc-threshold-banner is-warn';
      bannerEl.innerHTML = `
        <strong>Minimum Order Not Yet Reached (${evalRes.totalKg}kg / 5kg)</strong>
        <p>${escapeStr(evalRes.statusMessage)}</p>
        <div class="mc-progress-track"><div class="mc-progress-fill" style="width:${pct}%;"></div></div>
      `;
    } else if (evalRes.mode === 'small_order') {
      bannerEl.className = 'mc-threshold-banner is-ready';
      bannerEl.innerHTML = `
        <strong>Small Order Ready &bull; Official Price List (${evalRes.totalKg}kg)</strong>
        <p>${escapeStr(evalRes.statusMessage)}</p>
      `;
    } else {
      bannerEl.className = 'mc-threshold-banner is-wholesale';
      bannerEl.innerHTML = `
        <strong>Wholesale Quotation Mode &bull; 50kg+ (${evalRes.totalKg}kg)</strong>
        <p>${escapeStr(evalRes.statusMessage)}</p>
      `;
    }

    // Render items
    if (evalRes.items.length === 0) {
      itemsEl.innerHTML = `
        <div class="mc-empty-order-state">
          <p>No cuts selected yet.</p>
          <p class="mc-empty-sub">Select cuts from our Beef, Goat, Lamb, or Specialty catalogue and add quantities to send an organised WhatsApp enquiry.</p>
        </div>
      `;
      if (customerWrap) customerWrap.style.display = 'none';
    } else {
      itemsEl.innerHTML = `
        <div class="mc-order-items-toolbar">
          <span>${evalRes.itemCount} ${evalRes.itemCount === 1 ? 'Product' : 'Products'} &bull; <strong>${evalRes.totalKg}kg</strong> total</span>
          <button type="button" class="mc-clear-all-btn" id="mc-clear-order-btn">Clear List</button>
        </div>
        ${evalRes.items.map(item => `
          <div class="mc-order-item-row" data-item-id="${item.id}">
            <div class="mc-order-item-top">
              <div>
                <div class="mc-order-item-name">${escapeStr(item.name)}</div>
                <div class="mc-order-item-price">
                  ${evalRes.mode === 'wholesale'
                    ? 'Included in Wholesale Quotation'
                    : (item.isQuote ? 'Quote on Request' : `${escapeStr(item.priceText)}${item.lineSubtotal ? ` &bull; ₦${item.lineSubtotal.toLocaleString('en-NG')}` : ''}`)}
                </div>
              </div>
              <button type="button" class="mc-item-remove-btn" data-remove-id="${item.id}" aria-label="Remove ${escapeStr(item.name)}">&times;</button>
            </div>
            <div class="mc-order-item-controls">
              <div class="mc-qty-stepper">
                <button type="button" class="mc-step-btn" data-step-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
                <input type="number" class="mc-qty-input" data-qty-id="${item.id}" value="${item.qty}" min="0.5" step="0.1" aria-label="Quantity for ${escapeStr(item.name)}">
                <span class="mc-qty-unit">${item.isUnit ? 'unit' : 'kg'}</span>
                <button type="button" class="mc-step-btn" data-step-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
              </div>
              <div class="mc-quick-add-chips">
                <button type="button" class="mc-chip-btn" data-step-id="${item.id}" data-delta="2">+2</button>
                <button type="button" class="mc-chip-btn" data-step-id="${item.id}" data-delta="5">+5</button>
                <button type="button" class="mc-chip-btn" data-step-id="${item.id}" data-delta="25">+25</button>
              </div>
            </div>
          </div>
        `).join('')}
      `;

      if (customerWrap) customerWrap.style.display = 'block';
      if (companyWrap) companyWrap.style.display = evalRes.mode === 'wholesale' ? 'block' : 'none';

      // Attach listeners
      const clearBtn = document.getElementById('mc-clear-order-btn');
      if (clearBtn) clearBtn.addEventListener('click', clearOrder);

      itemsEl.querySelectorAll('[data-remove-id]').forEach(btn => {
        btn.addEventListener('click', () => removeItem(btn.getAttribute('data-remove-id')));
      });
      itemsEl.querySelectorAll('[data-step-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-step-id');
          const delta = Number(btn.getAttribute('data-delta'));
          const found = state.items.find(i => i.id === id);
          if (found) setItemQty(id, roundWeight(found.qty + delta));
        });
      });
      itemsEl.querySelectorAll('[data-qty-id]').forEach(input => {
        input.addEventListener('change', () => {
          const id = input.getAttribute('data-qty-id');
          setItemQty(id, Number(input.value));
        });
      });
    }

    renderActionFooter();
  }

  function init() {
    if (typeof document === 'undefined') return;
    loadState();
    injectDrawerAndFab();
    renderAll();
  }

  const api = {
    MIN_ORDER_KG,
    WHOLESALE_MIN_KG,
    evaluateOrder,
    init,
    addItem,
    setItemQty,
    removeItem,
    clearOrder,
    openDrawer,
    closeDrawer,
    getState: () => evaluateOrder(state.items, state.customer)
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.MeatConnoisseurOrderBuilder = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
