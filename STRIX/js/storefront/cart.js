(() => {
  const store = window.StrixStore;
  const escape = store.escapeHTML;
  const container = document.getElementById("cart-content");
  if (!container) return;
  const favourites = `<section class="favourites-panel" aria-labelledby="favourites-heading">
    <h2 id="favourites-heading">Favourites</h2>
    <p>Find a paddle for your next session.</p>
    <a href="shop.html">Explore the STRIX lineup</a>
  </section>`;

  function render() {
    const products = store.getProducts();
    const lines = store.getCart().map((line) => ({ ...line, product: products.find((item) => item.id === line.productId) })).filter((line) => line.product);
    store.updateCartCount();
    if (!lines.length) {
      container.innerHTML = `<div class="cart-layout">
        <div class="cart-main">
          <section class="empty-state"><h2>Your bag is ready for a paddle.</h2><p>There’s nothing in it yet. Find your STRIX on the court.</p><a class="button" href="shop.html">Browse paddles</a></section>
          ${favourites}
        </div>
        <aside class="cart-sidebar">
          <section class="summary-card"><h2>Summary</h2><div class="summary-row"><span>Subtotal</span><span>${store.formatMoney(0)}</span></div><div class="summary-row"><span>Estimated delivery &amp; handling</span><span>—</span></div><div class="summary-row summary-total"><span>Total</span><span>${store.formatMoney(0)}</span></div><button class="button button--full" type="button" disabled>Continue to checkout</button><a class="button button--outline button--full" href="shop.html">Continue shopping</a></section>
        </aside>
      </div>`;
      return;
    }
    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
    const shipping = subtotal >= 75 ? 0 : 5.95;
    container.innerHTML = `<div class="cart-layout">
      <div class="cart-main">
        <section class="cart-list" aria-label="Items in your bag">${lines.map((line) => `<article class="cart-item">
          <div class="cart-product-placeholder" role="img" aria-label="Editorial paddle illustration for ${escape(line.product.name)}"><span>STRIX</span></div>
          <div><h3>${escape(line.product.name)}</h3><p>${escape(line.option)} · ${store.formatMoney(line.product.price)}</p>
            <div class="cart-controls"><button class="quantity-button" type="button" data-action="decrease" data-id="${escape(line.productId)}" data-option="${escape(line.option)}" aria-label="Decrease quantity of ${escape(line.product.name)}">−</button><span aria-label="Quantity">${line.quantity}</span><button class="quantity-button" type="button" data-action="increase" data-id="${escape(line.productId)}" data-option="${escape(line.option)}" aria-label="Increase quantity of ${escape(line.product.name)}">+</button><button class="text-button" type="button" data-action="remove" data-id="${escape(line.productId)}" data-option="${escape(line.option)}">Remove</button></div>
          </div><strong class="cart-item-total">${store.formatMoney(line.product.price * line.quantity)}</strong>
        </article>`).join("")}</section>
        ${favourites}
      </div>
      <aside class="cart-sidebar">
        <section class="summary-card"><h2>Summary</h2><div class="summary-row"><span>Subtotal</span><span>${store.formatMoney(subtotal)}</span></div><div class="summary-row"><span>Estimated delivery &amp; handling</span><span>${shipping ? store.formatMoney(shipping) : "Free"}</span></div><div class="summary-row summary-total"><span>Total</span><span>${store.formatMoney(subtotal + shipping)}</span></div><p class="text-muted" style="margin-top:.8rem;font-size:.75rem">${subtotal >= 75 ? "You’ve unlocked free delivery." : `Add ${store.formatMoney(75 - subtotal)} for free delivery.`}</p><a class="button button--full" href="#delivery-details">Continue to checkout</a><a class="button button--outline button--full" href="shop.html">Continue shopping</a></section>
        <section class="checkout-card" id="delivery-details"><h2>Delivery details</h2>
          <form class="checkout-form" id="checkout-form">
            <label for="customer-name">Full name<input class="field" id="customer-name" name="name" autocomplete="name" required maxlength="80"></label>
            <label for="customer-email">Email address<input class="field" id="customer-email" name="email" type="email" autocomplete="email" required maxlength="120"></label>
            <label for="customer-address">Delivery address<input class="field" id="customer-address" name="address" autocomplete="street-address" required maxlength="180"></label>
            <button class="button button--full" type="submit">Place demo order · ${store.formatMoney(subtotal + shipping)}</button>
            <p class="text-muted" style="font-size:.75rem">Demo checkout: no payment is collected.</p>
          </form>
        </section>
      </aside>
    </div>`;
    container.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", () => {
      const id = button.dataset.id;
      const option = button.dataset.option;
      const action = button.dataset.action;
      if (action === "remove") {
        store.removeFromCart(id, option);
      } else {
        const line = store.getCart().find((item) => item.productId === id && item.option === option);
        const nextQuantity = line.quantity + (action === "increase" ? 1 : -1);
        if (!store.setCartQuantity(id, option, nextQuantity)) {
          window.StrixToast.show("No more stock is available for that item.", "error");
        }
      }
      render();
    }));
    document.getElementById("checkout-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const order = {
        id: `SX-${Date.now().toString(36).toUpperCase()}`,
        name: String(data.get("name")).trim(),
        email: String(data.get("email")).trim(),
        address: String(data.get("address")).trim(),
        items: lines.map((line) => ({ productId: line.productId, name: line.product.name, option: line.option, quantity: line.quantity, price: line.product.price })),
        subtotal,
        shipping,
        total: subtotal + shipping,
        status: "New",
        createdAt: new Date().toISOString()
      };
      const orders = store.getOrders();
      orders.unshift(order);
      if (!store.saveOrders(orders)) return;
      store.getCart().forEach((line) => {
        const item = products.find((product) => product.id === line.productId);
        if (item) item.stock = Math.max(0, item.stock - line.quantity);
      });
      if (!store.saveProducts(products)) {
        window.StrixToast.show("Your order was saved, but inventory could not be updated.", "error");
      }
      localStorage.removeItem("strix.cart.v1");
      store.updateCartCount();
      container.innerHTML = `<section class="confirmation-panel"><p class="eyebrow">You’re all set</p><h1>Order placed.</h1><p>Thanks, ${escape(order.name)}. Your demo order <strong>${escape(order.id)}</strong> has been saved. A real store would send a confirmation to ${escape(order.email)}.</p><a class="button" href="shop.html">Back to the shop</a></section>`;
    });
  }

  store.initializeSharedUI();
  render();
})();