(() => {
  const STORAGE = {
    products: "strix.products.v1",
    cart: "strix.cart.v1",
    orders: "strix.orders.v1"
  };

  const seedProducts = [
    { id: "strix-carbon-control", name: "STRIX Carbon Control", category: "Control", price: 149, stock: 13, badge: "Bestseller", description: "A composed, confidence-first paddle for players who build points with placement. Balanced feel for resets, dinks, and steady hands at the kitchen line.", options: ["Standard grip", "Thin grip"] },
    { id: "strix-power-16", name: "STRIX Power 16", category: "Power", price: 159, stock: 8, badge: "Power", description: "A firm-feeling paddle made for players who like to finish points on their terms. Bring intent to drives, counters, and overheads.", options: ["Standard grip", "Thin grip"] },
    { id: "strix-all-court-14", name: "STRIX All-Court 14", category: "All-Court", price: 129, stock: 16, badge: "New", description: "One paddle for the whole session. A versatile feel for players moving between soft hands, quick exchanges, and baseline pace.", options: ["Standard grip", "Thin grip"] },
    { id: "strix-elite-carbon", name: "STRIX Elite Carbon", category: "Control", price: 179, stock: 6, badge: "Pro pick", description: "A refined control paddle for experienced players who want touch and confidence through every rally. Made for deliberate, composed play.", options: ["Standard grip", "Thin grip"] },
    { id: "strix-rally", name: "STRIX Rally", category: "All-Court", price: 99, stock: 20, badge: "", description: "An easy-to-pick-up all-court paddle for learning the game and finding your rhythm. A dependable first paddle for regular play.", options: ["Standard grip", "Thin grip"] },
    { id: "strix-strike", name: "STRIX Strike", category: "Power", price: 139, stock: 10, badge: "", description: "A lively paddle for players who like to attack openings and play forward. Take confident swings from the baseline to the kitchen.", options: ["Standard grip", "Thin grip"] },
    { id: "strix-overgrip", name: "STRIX Overgrip Set", category: "Accessories", price: 16, stock: 40, badge: "", description: "A three-pack of replacement grips to refresh the feel of your favorite paddle. Choose a clean finish for your setup.", options: ["Black", "White", "Gray"] },
    { id: "strix-paddle-cover", name: "STRIX Paddle Cover", category: "Accessories", price: 24, stock: 15, badge: "", description: "A simple protective cover to keep your paddle ready between games and on the way to the court.", options: ["One size"] }
  ];

  function read(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.error("Could not read STRIX saved data.", error);
      return fallback;
    }
  }

  function write(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("Could not save STRIX data in this browser.", error);
      if (window.StrixToast) window.StrixToast.show("Your changes could not be saved in this browser.", "error");
      return false;
    }
  }

  function getProducts() {
    const saved = read(STORAGE.products, null);
    return Array.isArray(saved) ? saved : seedProducts.map((product) => ({ ...product, options: [...product.options] }));
  }

  function saveProducts(products) {
    return write(STORAGE.products, products);
  }

  function getCart() {
    const cart = read(STORAGE.cart, []);
    return Array.isArray(cart) ? cart.filter((line) => line && typeof line.productId === "string" && Number.isInteger(line.quantity) && line.quantity > 0) : [];
  }

  function saveCart(cart) {
    write(STORAGE.cart, cart);
    updateCartCount();
  }

  function addToCart(productId, option, quantity) {
    const product = getProducts().find((item) => item.id === productId);
    const amount = Number(quantity);
    if (!product || !Number.isInteger(amount) || amount < 1) return false;
    if (product.stock < amount) return false;
    const cart = getCart();
    const existing = cart.find((line) => line.productId === productId && line.option === option);
    if (existing) {
      if (existing.quantity + amount > product.stock) return false;
      existing.quantity += amount;
    } else {
      cart.push({ productId, option, quantity: amount });
    }
    saveCart(cart);
    return true;
  }

  function setCartQuantity(productId, option, quantity) {
    if (!Number.isInteger(quantity)) return false;
    const product = getProducts().find((item) => item.id === productId);
    const cart = getCart();
    const line = cart.find((item) => item.productId === productId && item.option === option);
    if (!line || !product) return false;
    if (quantity <= 0) {
      saveCart(cart.filter((item) => item !== line));
      return true;
    }
    if (quantity > product.stock) return false;
    line.quantity = quantity;
    saveCart(cart);
    return true;
  }

  function removeFromCart(productId, option) {
    saveCart(getCart().filter((line) => line.productId !== productId || line.option !== option));
  }

  function getOrders() {
    const orders = read(STORAGE.orders, []);
    return Array.isArray(orders) ? orders : [];
  }

  function saveOrders(orders) {
    return write(STORAGE.orders, orders);
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value) || 0);
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function updateCartCount() {
    const count = getCart().reduce((total, line) => total + line.quantity, 0);
    document.querySelectorAll("[data-cart-count]").forEach((element) => { element.textContent = String(count); });
  }

  function initializeSharedUI() {
    document.querySelectorAll("[data-year]").forEach((element) => { element.textContent = String(new Date().getFullYear()); });
    updateCartCount();
  }

  window.StrixStore = {
    getProducts,
    saveProducts,
    getCart,
    addToCart,
    setCartQuantity,
    removeFromCart,
    getOrders,
    saveOrders,
    formatMoney,
    escapeHTML,
    updateCartCount,
    initializeSharedUI
  };
})();