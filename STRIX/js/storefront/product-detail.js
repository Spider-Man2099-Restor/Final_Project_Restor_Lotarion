(() => {
  const store = window.StrixStore;
  const escape = store.escapeHTML;
  const container = document.getElementById("product-detail");
  if (!container) return;
  const productId = new URLSearchParams(window.location.search).get("id");
  const product = store.getProducts().find((item) => item.id === productId);

  if (!product) {
    container.innerHTML = `<div class="empty-state"><h2>We couldn’t find that paddle.</h2><p>It may have moved or sold out.</p><a class="button" href="shop.html">Back to the shop</a></div>`;
    document.title = "Product not found — STRIX";
    return;
  }

  function productArtwork(item, imageField, alt) {
    const imagePath = item[imageField] || item.image;
    if (!imagePath) {
      return `<div class="product-image-placeholder product-detail-placeholder" role="img" aria-label="Editorial paddle illustration for ${escape(item.name)}"><div class="product-image-placeholder__copy"><strong>STRIX</strong><span>${escape(item.category)} series</span></div></div>`;
    }
    const imageSource = imagePath.startsWith("data:image/") ? escape(imagePath) : `../${escape(imagePath)}`;
    return `<img class="product-artwork product-detail-artwork" src="${imageSource}" alt="${escape(alt)}" width="1024" height="1024" decoding="async">`;
  }

  document.title = `${product.name} — STRIX`;
  container.innerHTML = `<article class="product-layout">
    <figure class="product-detail-image">${productArtwork(product, "detailImage", `${product.name} paddle`)}</figure>
    <div class="product-detail-copy">
      <p class="eyebrow">${escape(product.category)}</p>
      <h1>${escape(product.name)}</h1>
      <p class="product-detail-price">${store.formatMoney(product.price)}</p>
      <p class="product-detail-description">${escape(product.description)}</p>
      <p class="text-muted" style="margin-top:1rem;font-size:.875rem">${product.stock} in stock</p>
      <form class="product-buy-form" id="product-buy-form">
        <div><label class="field-label" for="product-option">Choose an option</label><select class="select-field" id="product-option" required>${product.options.map((option) => `<option value="${escape(option)}">${escape(option)}</option>`).join("")}</select></div>
        <div class="buy-row"><div><label class="field-label" for="product-quantity">Quantity</label><input class="field" id="product-quantity" type="number" min="1" max="${product.stock}" value="1" required></div><button class="button button--full" type="submit" ${product.stock < 1 ? "disabled" : ""}>Add to bag</button></div>
      </form>
      ${window.StrixUser.favoriteButton(product, true)}
      <p class="text-muted" style="margin-top:1.5rem;font-size:.875rem">Demo checkout · No payment collected</p>
    </div>
  </article>`;

  const related = document.getElementById("related-products");
  if (related) {
    const others = store.getProducts().filter((item) => item.id !== product.id && item.stock > 0).slice(0, 4);
    related.innerHTML = others.map((item) => window.StrixCatalog.productCard(item)).join("");
  }

  document.getElementById("product-buy-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const quantity = Number(document.getElementById("product-quantity").value);
    const option = document.getElementById("product-option").value;
    if (!store.addToCart(product.id, option, quantity)) {
      window.StrixToast.show("That quantity isn’t available. Please check the stock and try again.", "error");
      return;
    }
    window.StrixToast.show(`${product.name} added to your bag.`);
  });
  store.initializeSharedUI();
})();