(() => {
  const store = window.StrixStore;
  const root = document.getElementById("inventory-content");
  const searchInput = document.getElementById("inventory-search");
  const categoryFilter = document.getElementById("inventory-category");
  const priceFilter = document.getElementById("inventory-price");
  const resultCount = document.getElementById("inventory-result-count");
  if (!root || !searchInput || !categoryFilter || !priceFilter || !resultCount) return;
  const escape = store.escapeHTML;
  const removeDialog = document.getElementById("inventory-remove-dialog");
  const removeDescription = document.getElementById("inventory-remove-description");
  const confirmRemoveButton = document.querySelector("[data-confirm-remove]");
  let pendingRemovalId = null;

  async function optimizeProductImage(file) {
    const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!supportedTypes.includes(file.type.toLowerCase())) {
      throw new Error("Choose a JPEG, PNG, or WebP image.");
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Choose an image smaller than 10 MB.");
    }

    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch (error) {
      throw new Error("This image could not be opened. Try another JPEG, PNG, or WebP file.");
    }

    try {
      if (!bitmap.width || !bitmap.height) throw new Error("This image has invalid dimensions.");
      const scale = Math.min(1, 960 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser could not prepare this image.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const image = canvas.toDataURL("image/jpeg", 0.78);
      if (image.length > 700000) throw new Error("This image is still too large after optimization. Try a smaller picture.");
      return image;
    } finally {
      bitmap.close();
    }
  }

  function render() {
    const allProducts = store.getProducts();
    const query = searchInput.value.trim().toLowerCase();
    let products = allProducts.filter((product) => {
      const matchesCategory = categoryFilter.value === "all" || product.category === categoryFilter.value;
      const searchText = `${product.name} ${product.id} ${product.category} ${product.description}`.toLowerCase();
      return matchesCategory && (!query || searchText.includes(query));
    });
    if (priceFilter.value === "price-low") products.sort((a, b) => a.price - b.price);
    if (priceFilter.value === "price-high") products.sort((a, b) => b.price - a.price);

    const filtering = Boolean(query) || categoryFilter.value !== "all";
    resultCount.textContent = filtering ? `${products.length} of ${allProducts.length} products` : `${allProducts.length} products`;
    root.innerHTML = products.length ? products.map((product, index) => {
        const editId = `inventory-edit-${index}`;
        const categories = ["Control", "Power", "All-Court", "Accessories"];
        return `<article class="admin-inventory-item">
          <div class="admin-inventory-item__summary">
            <div class="admin-product-thumb">${product.image
              ? `<img src="${product.image.startsWith("data:image/") ? escape(product.image) : `../../${escape(product.image)}`}" alt="" width="96" height="96" loading="lazy" decoding="async">`
              : `<span aria-hidden="true">STRIX</span>`}
              <button class="admin-product-thumb__change" type="button" data-change-image aria-label="Change image for ${escape(product.name)}" aria-controls="inventory-image-${index}">Change image</button>
              <input class="admin-product-image-input" id="inventory-image-${index}" type="file" accept="image/jpeg,image/png,image/webp" data-image-input data-product-id="${escape(product.id)}" tabindex="-1" aria-label="Select a replacement image for ${escape(product.name)}">
            </div>
            <div class="admin-product-copy">
              <h3>${escape(product.name)}</h3>
              <p class="text-muted">${escape(product.id)}</p>
              <div class="admin-product-meta"><span>${escape(product.category)}</span><span>${store.formatMoney(product.price)}</span><span>${product.stock} in stock</span></div>
            </div>
            <div class="admin-inventory-item__actions">
              <button class="button button--outline inventory-action-button" type="button" data-edit-toggle aria-label="Update ${escape(product.name)}" aria-controls="${editId}" aria-expanded="false" title="Update"><img src="../../assets/icons/update.png" alt="" width="18" height="18"></button>
              <button class="text-button inventory-action-button inventory-action-button--remove" type="button" data-delete-id="${escape(product.id)}" aria-label="Remove ${escape(product.name)}" title="Remove"><img src="../../assets/icons/delete.svg" alt="" width="18" height="18"></button>
            </div>
          </div>
          <form class="inventory-edit-form" id="${editId}" data-edit-form data-product-id="${escape(product.id)}" aria-label="Update ${escape(product.name)}" hidden>
            <div class="inventory-edit-grid">
              <label>Product name<input class="field" name="name" value="${escape(product.name)}" required maxlength="60"></label>
              <label>Category<select class="select-field" name="category" required>${categories.map((category) => `<option value="${category}"${product.category === category ? " selected" : ""}>${category}</option>`).join("")}</select></label>
              <label>Price (PHP ₱)<input class="field" name="price" type="number" min="1" max="9999999" step="1" value="${product.price}" required></label>
              <label>Stock<input class="field" name="stock" type="number" min="0" max="9999" step="1" value="${product.stock}" required></label>
            </div>
            <div class="inventory-edit-actions">
              <button class="button" type="submit">Save changes</button>
              <button class="text-button" type="button" data-edit-cancel>Cancel</button>
            </div>
          </form>
        </article>`;
      }).join("") : allProducts.length
        ? `<div class="inventory-empty-state"><p>No products match those filters.</p><button class="text-button" type="button" data-clear-inventory-filters>Clear filters</button></div>`
        : `<p class="admin-empty">No products yet. Add one above.</p>`;
  }

  [searchInput, categoryFilter, priceFilter].forEach((control) => {
    control.addEventListener(control === searchInput ? "input" : "change", render);
  });

  root.addEventListener("change", async (event) => {
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches("[data-image-input]")) return;
    const input = event.target;
    const file = input.files && input.files[0];
    if (!file) return;

    try {
      const image = await optimizeProductImage(file);
      const productId = input.dataset.productId;
      const products = store.getProducts();
      if (!products.some((product) => product.id === productId)) {
        window.StrixToast.show("This product is no longer available.", "error");
        return;
      }
      const updated = products.map((product) => product.id === productId
        ? { ...product, image, detailImage: image }
        : product);
      if (store.saveProducts(updated)) {
        window.StrixToast.show("Product image updated.");
        render();
      }
    } catch (error) {
      window.StrixToast.show(error instanceof Error ? error.message : "The product image could not be updated.", "error");
    } finally {
      input.value = "";
    }
  });

  root.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const clearFilters = event.target.closest("[data-clear-inventory-filters]");
    if (clearFilters) {
      searchInput.value = "";
      categoryFilter.value = "all";
      priceFilter.value = "featured";
      render();
      searchInput.focus();
      return;
    }

    const changeImage = event.target.closest("[data-change-image]");
    if (changeImage) {
      const input = document.getElementById(changeImage.getAttribute("aria-controls"));
      if (input) input.click();
      return;
    }

    const toggle = event.target.closest("[data-edit-toggle]");
    if (toggle) {
      const form = document.getElementById(toggle.getAttribute("aria-controls"));
      if (!form) return;
      form.hidden = !form.hidden;
      toggle.setAttribute("aria-expanded", String(!form.hidden));
      return;
    }

    const cancel = event.target.closest("[data-edit-cancel]");
    if (cancel) {
      const form = cancel.closest("[data-edit-form]");
      if (!form) return;
      form.hidden = true;
      root.querySelectorAll("[data-edit-toggle]").forEach((button) => {
        if (button.getAttribute("aria-controls") === form.id) button.setAttribute("aria-expanded", "false");
      });
      return;
    }

    const remove = event.target.closest("[data-delete-id]");
    if (!remove) return;
    const productId = remove.dataset.deleteId;
    const product = store.getProducts().find((item) => item.id === productId);
    if (!product || !removeDialog || !removeDescription || !confirmRemoveButton) return;
    pendingRemovalId = productId;
    removeDescription.textContent = `Remove "${product.name}" from inventory? This also removes it from any carts.`;
    if (!removeDialog.open) removeDialog.showModal();
  });

  function closeRemoveDialog() {
    pendingRemovalId = null;
    if (removeDialog && removeDialog.open) removeDialog.close();
  }

  const cancelRemoveButton = document.querySelector("[data-cancel-remove]");
  if (cancelRemoveButton) cancelRemoveButton.addEventListener("click", closeRemoveDialog);
  if (removeDialog) {
    removeDialog.addEventListener("cancel", () => { pendingRemovalId = null; });
    removeDialog.addEventListener("click", (event) => {
      if (event.target === removeDialog) closeRemoveDialog();
    });
  }
  if (confirmRemoveButton) confirmRemoveButton.addEventListener("click", () => {
    if (!pendingRemovalId) return;
    const productId = pendingRemovalId;
    const updated = store.getProducts().filter((product) => product.id !== productId);
    if (updated.length === store.getProducts().length) {
      closeRemoveDialog();
      return;
    }
    if (store.saveProducts(updated)) {
      closeRemoveDialog();
      store.getCart().filter((line) => line.productId === productId).forEach((line) => store.removeFromCart(line.productId, line.option));
      window.StrixToast.show("Product removed.");
      render();
    }
  });

  root.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement) || !event.target.matches("[data-edit-form]")) return;
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const productId = form.dataset.productId;
    const name = String(formData.get("name")).trim();
    const idFromName = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const products = store.getProducts();
    if (!idFromName || products.some((product) => product.id !== productId && product.id === idFromName)) {
      window.StrixToast.show("Choose a product name that does not conflict with another item.", "error");
      return;
    }

    const updated = products.map((product) => product.id === productId
      ? {
          ...product,
          name,
          category: String(formData.get("category")),
          price: Number(formData.get("price")),
          stock: Number(formData.get("stock"))
        }
      : product);
    if (store.saveProducts(updated)) {
      window.StrixToast.show("Product updated.");
      render();
    }
  });

  document.getElementById("add-product-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const name = String(formData.get("name")).trim();
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const products = store.getProducts();
    if (!id || products.some((product) => product.id === id)) {
      window.StrixToast.show("That product name already exists. Choose a unique name.", "error");
      return;
    }
    const category = String(formData.get("category"));
    const options = category === "Accessories" ? ["One size"] : ["Standard grip", "Thin grip"];
    let image;
    const imageFile = formData.get("image");
    if (imageFile && imageFile.size > 0) {
      try {
        image = await optimizeProductImage(imageFile);
      } catch (error) {
        window.StrixToast.show(error instanceof Error ? error.message : "The product image could not be processed.", "error");
        return;
      }
    }
    const product = {
      id,
      name,
      category,
      price: Number(formData.get("price")),
      stock: Number(formData.get("stock")),
      badge: "New",
      description: `${name} — a STRIX addition for your next time on the court.`,
      priceCurrency: "PHP",
      options
    };
    if (image) {
      product.image = image;
      product.detailImage = image;
    }
    products.push(product);
    if (store.saveProducts(products)) {
      form.reset();
      window.StrixToast.show("Product added to the shop.");
      render();
    }
  });

  store.initializeSharedUI();
  render();
})();