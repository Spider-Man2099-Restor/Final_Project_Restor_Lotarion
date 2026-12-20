(() => {
  const store = window.StrixStore;
  const escape = store.escapeHTML;

  function productCard(product) {
    const productPage = window.location.pathname.toLowerCase().includes("/pages/") ? "product.html" : "pages/product.html";
    return `<article class="product-card">
      <a class="product-card__image" href="${productPage}?id=${encodeURIComponent(product.id)}" aria-label="View ${escape(product.name)}">
        <div class="product-image-placeholder" role="img" aria-label="Editorial paddle illustration for ${escape(product.name)}">
          <div class="product-image-placeholder__copy"><strong>STRIX</strong><span>${escape(product.category)} series</span></div>
        </div>
        ${product.badge ? `<span class="product-badge">${escape(product.badge)}</span>` : ""}
      </a>
      <div class="product-card__info"><div><h3><a href="${productPage}?id=${encodeURIComponent(product.id)}">${escape(product.name)}</a></h3><p class="product-card__category">${escape(product.category)}</p></div><span class="product-card__price">${store.formatMoney(product.price)}</span></div>
    </article>`;
  }

  function renderHome() {
    const container = document.getElementById("home-products");
    if (!container) return;
    const products = store.getProducts().filter((product) => product.stock > 0).slice(0, 4);
    container.innerHTML = products.length ? products.map(productCard).join("") : `<p class="empty-state">New gear is coming soon.</p>`;
  }

  function renderShop() {
    const container = document.getElementById("shop-products");
    if (!container) return;
    const search = document.getElementById("shop-search");
    const sort = document.getElementById("shop-sort");
    const count = document.getElementById("shop-result-count");
    const filters = Array.from(document.querySelectorAll("[data-category]"));
    const categories = filters.map((button) => button.dataset.category);
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get("category");
    let activeCategory = categories.includes(requestedCategory) ? requestedCategory : "All";
    search.value = params.get("q") || "";
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory)));

    function update() {
      let products = store.getProducts().filter((product) => product.stock > 0);
      const query = search.value.trim().toLowerCase();
      if (activeCategory !== "All") products = products.filter((product) => product.category === activeCategory);
      if (query) products = products.filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query));
      if (sort.value === "price-low") products.sort((a, b) => a.price - b.price);
      if (sort.value === "price-high") products.sort((a, b) => b.price - a.price);
      if (sort.value === "name") products.sort((a, b) => a.name.localeCompare(b.name));
      count.textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;
      container.innerHTML = products.length ? products.map(productCard).join("") : `<div class="empty-state"><h2>No gear found.</h2><p>Try a different search or category.</p></div>`;
    }

    filters.forEach((button) => button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      update();
    }));
    search.addEventListener("input", update);
    sort.addEventListener("change", update);
    update();
  }

  store.initializeSharedUI();
  renderHome();
  renderShop();
})();