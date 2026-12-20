(() => {
  const store = window.StrixStore;
  const escape = store.escapeHTML;

  function productCard(product) {
    const productPage = window.location.pathname.toLowerCase().includes("/pages/") ? "product.html" : "pages/product.html";
    const assetPrefix = window.location.pathname.toLowerCase().includes("/pages/") ? "../" : "";
    const imageSource = product.image && product.image.startsWith("data:image/")
      ? escape(product.image)
      : `${assetPrefix}${escape(product.image)}`;
    const artwork = product.image
      ? `<img class="product-artwork" src="${imageSource}" alt="" width="1024" height="1024" loading="lazy" decoding="async">`
      : `<div class="product-image-placeholder" role="img" aria-label="Editorial paddle illustration for ${escape(product.name)}"><div class="product-image-placeholder__copy"><strong>STRIX</strong><span>${escape(product.category)} series</span></div></div>`;
    return `<article class="product-card">
      <a class="product-card__image" href="${productPage}?id=${encodeURIComponent(product.id)}" aria-label="View ${escape(product.name)}">
        ${artwork}
        ${product.badge ? `<span class="product-badge">${escape(product.badge)}</span>` : ""}
      </a>
      ${window.StrixUser.favoriteButton(product)}
      <div class="product-card__info"><div><h3><a href="${productPage}?id=${encodeURIComponent(product.id)}">${escape(product.name)}</a></h3><p class="product-card__category">${escape(product.category)}</p></div><span class="product-card__price">${store.formatMoney(product.price)}</span></div>
    </article>`;
  }

  function renderHome() {
    const container = document.getElementById("home-products");
    if (!container) return;
    const available = store.getProducts().filter((product) => product.stock > 0);
    const colorways = ["strix-blue-edge", "strix-gold-edge", "strix-red-edge"]
      .map((id) => available.find((product) => product.id === id))
      .filter(Boolean);
    const featured = new Set(colorways.map((product) => product.id));
    const products = [...colorways, ...available.filter((product) => !featured.has(product.id))];
    container.innerHTML = products.length ? products.map(productCard).join("") : `<p class="empty-state">New gear is coming soon.</p>`;
    initializeHomeCarousel(container);
  }

  function initializeHomeCarousel(track) {
    const viewport = document.getElementById("home-product-viewport");
    const previous = document.querySelector("[data-home-carousel-prev]");
    const next = document.querySelector("[data-home-carousel-next]");
    if (!viewport || !previous || !next) return;

    function updateControls() {
      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      previous.disabled = viewport.scrollLeft <= 1;
      next.disabled = viewport.scrollLeft >= maxScroll - 1;
    }

    function scrollByCard(direction) {
      const firstCard = track.querySelector(".product-card");
      if (!firstCard) return;
      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
      viewport.scrollBy({ left: direction * (firstCard.getBoundingClientRect().width + gap) });
    }

    previous.addEventListener("click", () => scrollByCard(-1));
    next.addEventListener("click", () => scrollByCard(1));
    viewport.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);
    updateControls();
  }

  function renderShop() {
    const container = document.getElementById("shop-products");
    if (!container) return;
    const search = document.getElementById("shop-search");
    const categoryFilter = document.getElementById("shop-category");
    const sort = document.getElementById("shop-sort");
    const count = document.getElementById("shop-result-count");
    if (!search || !categoryFilter || !sort || !count) return;
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get("category");
    const categories = Array.from(categoryFilter.options, (option) => option.value);
    categoryFilter.value = categories.includes(requestedCategory) ? requestedCategory : "All";
    search.value = params.get("q") || "";

    function update() {
      let products = store.getProducts().filter((product) => product.stock > 0);
      const query = search.value.trim().toLowerCase();
      if (categoryFilter.value !== "All") products = products.filter((product) => product.category === categoryFilter.value);
      if (query) products = products.filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query));
      if (sort.value === "price-low") products.sort((a, b) => a.price - b.price);
      if (sort.value === "price-high") products.sort((a, b) => b.price - a.price);
      if (sort.value === "name") products.sort((a, b) => a.name.localeCompare(b.name));
      count.textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;
      container.innerHTML = products.length ? products.map(productCard).join("") : `<div class="empty-state"><h2>No gear found.</h2><p>Try a different search or category.</p></div>`;
    }

    search.addEventListener("input", update);
    categoryFilter.addEventListener("change", update);
    sort.addEventListener("change", update);
    update();
  }

  window.StrixCatalog = { productCard };
  store.initializeSharedUI();
  renderHome();
  renderShop();
})();