(() => {
  const store = window.StrixStore;
  const root = document.getElementById("orders-content");
  if (!root) return;
  const escape = store.escapeHTML;

  function render() {
    const orders = store.getOrders();
    root.innerHTML = `<section class="admin-panel">
      <div class="admin-panel__heading"><h2>Customer orders</h2><span class="text-muted">${orders.length} total</span></div>
      <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
      <tbody>${orders.length ? orders.map((order) => `<tr>
        <td><strong>${escape(order.id)}</strong></td>
        <td>${escape(order.name)}<br><span class="text-muted">${escape(order.email)}</span></td>
        <td>${new Date(order.createdAt).toLocaleDateString()}</td>
        <td>${order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
        <td>${store.formatMoney(order.total)}</td>
        <td><label class="visually-hidden" for="status-${escape(order.id)}">Status for ${escape(order.id)}</label><select id="status-${escape(order.id)}" data-order-id="${escape(order.id)}"><option${order.status === "New" ? " selected" : ""}>New</option><option${order.status === "Processing" ? " selected" : ""}>Processing</option><option${order.status === "Fulfilled" ? " selected" : ""}>Fulfilled</option></select></td>
      </tr>`).join("") : `<tr><td colspan="6" class="admin-empty">No orders yet. Orders placed through the demo checkout will appear here.</td></tr>`}</tbody></table></div>
    </section>`;
    root.querySelectorAll("[data-order-id]").forEach((select) => select.addEventListener("change", () => {
      const orders = store.getOrders().map((order) => order.id === select.dataset.orderId ? { ...order, status: select.value } : order);
      if (store.saveOrders(orders)) window.StrixToast.show("Order status updated.");
    }));
  }

  store.initializeSharedUI();
  render();
  window.addEventListener("storage", (event) => {
    if (event.key === "strix.orders.v1") render();
  });
})();