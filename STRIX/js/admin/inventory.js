(() => {
  const store = window.StrixStore;
  const root = document.getElementById("inventory-content");
  if (!root) return;
  const escape = store.escapeHTML;

  function render() {
    const products = store.getProducts();
    root.innerHTML = `<section class="admin-panel">
      <div class="admin-panel__heading"><h2>Product inventory</h2><span class="text-muted">${products.length} products</span></div>
      <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Action</th></tr></thead>
      <tbody>${products.length ? products.map((product) => `<tr>
        <td><strong>${escape(product.name)}</strong><br><span class="text-muted">${escape(product.id)}</span></td>
        <td>${escape(product.category)}</td><td>${store.formatMoney(product.price)}</td>
        <td><label class="visually-hidden" for="stock-${escape(product.id)}">Stock for ${escape(product.name)}</label><input id="stock-${escape(product.id)}" type="number" min="0" max="9999" value="${product.stock}" data-stock-id="${escape(product.id)}"></td>
        <td><button class="text-button" type="button" data-delete-id="${escape(product.id)}">Remove</button></td>
      </tr>`).join("") : `<tr><td colspan="5" class="admin-empty">No products yet. Add one above.</td></tr>`}</tbody></table></div>
    </section>`;
    root.querySelectorAll("[data-stock-id]").forEach((input) => input.addEventListener("change", () => {
      const value = Number(input.value);
      if (!Number.isInteger(value) || value < 0 || value > 9999) {
        window.StrixToast.show("Enter a stock quantity from 0 to 9999.", "error");
        input.value = String(products.find((item) => item.id === input.dataset.stockId).stock);
        return;
      }
      const updated = store.getProducts().map((item) => item.id === input.dataset.stockId ? { ...item, stock: value } : item);
      if (store.saveProducts(updated)) window.StrixToast.show("Stock updated.");
    }));
    root.querySelectorAll("[data-delete-id]").forEach((button) => button.addEventListener("click", () => {
      const updated = store.getProducts().filter((item) => item.id !== button.dataset.deleteId);
      if (store.saveProducts(updated)) {
        store.getCart().filter((line) => line.productId === button.dataset.deleteId).forEach((line) => store.removeFromCart(line.productId, line.option));
        window.StrixToast.show("Product removed.");
        render();
      }
    }));
  }

  document.getElementById("add-product-form").addEventListener("submit", (event) => {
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
    products.push({
      id,
      name,
      category,
      price: Number(formData.get("price")),
      stock: Number(formData.get("stock")),
      badge: "New",
      description: `${name} — a STRIX addition for your next time on the court.`,
      options
    });
    if (store.saveProducts(products)) {
      form.reset();
      window.StrixToast.show("Product added to the shop.");
      render();
    }
  });

  store.initializeSharedUI();
  render();
})();