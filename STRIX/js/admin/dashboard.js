(() => {
  const store = window.StrixStore;
  const app = document.getElementById("admin-app");
  if (!app) return;

  function render() {
    const products = store.getProducts();
    const orders = store.getOrders();
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);
    const openOrders = orders.filter((order) => order.status !== "Fulfilled").length;
    document.getElementById("dashboard-metrics").innerHTML = [
      ["Products", products.length],
      ["Open orders", openOrders],
      ["Demo sales", store.formatMoney(revenue)]
    ].map(([label, value]) => `<article class="admin-card"><p>${label}</p><strong>${value}</strong></article>`).join("");
    const recent = orders.slice(0, 5);
    document.getElementById("dashboard-orders").innerHTML = recent.length
      ? `<table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>${recent.map((order) => `<tr><td><strong>${store.escapeHTML(order.id)}</strong></td><td>${store.escapeHTML(order.name)}</td><td>${new Date(order.createdAt).toLocaleDateString()}</td><td>${store.formatMoney(order.total)}</td><td><span class="status-pill${order.status === "Fulfilled" ? " status-pill--fulfilled" : ""}">${store.escapeHTML(order.status)}</span></td></tr>`).join("")}</tbody></table>`
      : `<p class="admin-empty">No orders yet. Try placing a demo order from the storefront.</p>`;
  }

  store.initializeSharedUI();
  if (!app.hidden) render();
  document.addEventListener("strix:admin-ready", render);
  window.addEventListener("storage", (event) => {
    if (event.key === "strix.orders.v1") render();
  });
})();
