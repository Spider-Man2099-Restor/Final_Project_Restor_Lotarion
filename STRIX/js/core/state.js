(() => {
  const STORAGE = {
    products: "strix.products.v1",
    cart: "strix.cart.v1",
    orders: "strix.orders.v1",
    catalogVersion: "strix.catalog.v2"
  };
  const USD_TO_PHP = 64;

  const seedProducts = [
    { id: "strix-carbon-control", name: "STRIX Carbon Control", category: "Control", price: 9536, stock: 13, badge: "Bestseller", description: "A composed, confidence-first paddle for players who build points with placement. Balanced feel for resets, dinks, and steady hands at the kitchen line.", image: "assets/images/products/strix_gold_paddle_white_bg.svg", detailImage: "assets/images/products/strix_gold_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-power-16", name: "STRIX Power 16", category: "Power", price: 10176, stock: 8, badge: "Power", description: "A firm-feeling paddle made for players who like to finish points on their terms. Bring intent to drives, counters, and overheads.", image: "assets/images/products/strix_red_paddle_white_bg.svg", detailImage: "assets/images/products/strix_red_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-all-court-14", name: "STRIX All-Court 14", category: "All-Court", price: 8256, stock: 16, badge: "New", description: "One paddle for the whole session. A versatile feel for players moving between soft hands, quick exchanges, and baseline pace.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-blue-edge", name: "STRIX Blue Edge", category: "All-Court", price: 8896, stock: 8, badge: "New", description: "A composed all-court paddle for quick exchanges, confident placement, and steady play from the baseline to the kitchen.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-gold-edge", name: "STRIX Gold Edge", category: "All-Court", price: 8896, stock: 8, badge: "Colorway", description: "A composed all-court paddle for quick exchanges, confident placement, and steady play from the baseline to the kitchen.", image: "assets/images/products/strix_gold_paddle_white_bg.svg", detailImage: "assets/images/products/strix_gold_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-red-edge", name: "STRIX Red Edge", category: "All-Court", price: 8896, stock: 8, badge: "Colorway", description: "A composed all-court paddle for quick exchanges, confident placement, and steady play from the baseline to the kitchen.", image: "assets/images/products/strix_red_paddle_white_bg.svg", detailImage: "assets/images/products/strix_red_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-elite-carbon", name: "STRIX Elite Carbon", category: "Control", price: 11456, stock: 6, badge: "Pro pick", description: "A refined control paddle for experienced players who want touch and confidence through every rally. Made for deliberate, composed play.", image: "assets/images/products/strix_gold_paddle_white_bg.svg", detailImage: "assets/images/products/strix_gold_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-rally", name: "STRIX Rally", category: "All-Court", price: 6336, stock: 20, badge: "", description: "An easy-to-pick-up all-court paddle for learning the game and finding your rhythm. A dependable first paddle for regular play.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-strike", name: "STRIX Strike", category: "Power", price: 8896, stock: 10, badge: "", description: "A lively paddle for players who like to attack openings and play forward. Take confident swings from the baseline to the kitchen.", image: "assets/images/products/strix_red_paddle_white_bg.svg", detailImage: "assets/images/products/strix_red_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-tempo", name: "STRIX Tempo", category: "All-Court", price: 8256, stock: 12, badge: "New", description: "A versatile feel for players who move between patient rallies and quick exchanges.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-control-lite", name: "STRIX Control Lite", category: "Control", price: 7616, stock: 14, badge: "New", description: "A composed option for players who value touch, placement, and a steady rhythm.", image: "assets/images/products/strix_gold_paddle_white_bg.svg", detailImage: "assets/images/products/strix_gold_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-courtline", name: "STRIX Courtline", category: "All-Court", price: 8896, stock: 9, badge: "", description: "A balanced all-court choice for switching comfortably between the baseline and the kitchen.", image: "assets/images/products/strix_gold_paddle_white_bg.svg", detailImage: "assets/images/products/strix_gold_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-velocity", name: "STRIX Velocity", category: "Power", price: 10176, stock: 7, badge: "Power", description: "For players who like to take the opening and bring pace into the point.", image: "assets/images/products/strix_red_paddle_white_bg.svg", detailImage: "assets/images/products/strix_red_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-precision", name: "STRIX Precision", category: "Control", price: 9536, stock: 11, badge: "", description: "A control-focused option for measured placement and confident soft play.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-match-point", name: "STRIX Match Point", category: "All-Court", price: 8896, stock: 10, badge: "New", description: "A dependable all-court feel for players finding their way through every phase of a game.", image: "assets/images/products/strix_red_paddle_white_bg.svg", detailImage: "assets/images/products/strix_red_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-ember", name: "STRIX Ember", category: "Power", price: 9728, stock: 8, badge: "", description: "A lively choice for assertive play, quick counters, and forward movement.", image: "assets/images/products/strix_red_paddle_white_bg.svg", detailImage: "assets/images/products/strix_red_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-rally-pro", name: "STRIX Rally Pro", category: "All-Court", price: 10176, stock: 6, badge: "Pro pick", description: "A versatile paddle for experienced players moving between touch and attacking play.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-playmaker", name: "STRIX Playmaker", category: "Control", price: 9216, stock: 13, badge: "", description: "A measured, steady option for players who like to shape the point with placement.", image: "assets/images/products/strix_gold_paddle_white_bg.svg", detailImage: "assets/images/products/strix_gold_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-court-ready", name: "STRIX Court Ready", category: "All-Court", price: 8256, stock: 16, badge: "", description: "An easygoing all-court paddle for regular sessions, quick rallies, and steady progress.", image: "assets/images/products/strix_blue_paddle_white_bg.svg", detailImage: "assets/images/products/strix_blue_paddle_closeup.svg", options: ["Standard grip", "Thin grip"] },
    { id: "strix-overgrip", name: "STRIX Overgrip Set", category: "Accessories", price: 1024, stock: 40, badge: "", description: "A three-pack of replacement grips to refresh the feel of your favorite paddle. Choose a clean finish for your setup.", options: ["Black", "White", "Gray"] },
    { id: "strix-paddle-cover", name: "STRIX Paddle Cover", category: "Accessories", price: 1536, stock: 15, badge: "", description: "A simple protective cover to keep your paddle ready between games and on the way to the court.", options: ["One size"] }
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

  function convertUsdToPhp(value) {
    const amount = Number(value);
    return Number.isFinite(amount) ? Math.round(amount * USD_TO_PHP * 100) / 100 : 0;
  }

  function copySeedProduct(product) {
    return { ...product, priceCurrency: "PHP", options: [...product.options] };
  }

  function getProducts() {
    let products = read(STORAGE.products, null);
    if (!Array.isArray(products)) {
      write(STORAGE.catalogVersion, 4);
      return seedProducts.map(copySeedProduct);
    }

    const catalogVersion = read(STORAGE.catalogVersion, 0);
    if (catalogVersion < 3) {
      products = products.map((product) => {
        const seededProduct = seedProducts.find((seed) => seed.id === product.id);
        if (!seededProduct) return product;
        return {
          ...product,
          image: product.image || seededProduct.image,
          detailImage: product.detailImage || seededProduct.detailImage
        };
      });
      const additions = catalogVersion < 2
        ? ["strix-blue-edge", "strix-gold-edge", "strix-red-edge"]
        : ["strix-gold-edge", "strix-red-edge"];
      const newProducts = additions
        .map((id) => seedProducts.find((product) => product.id === id))
        .filter((product) => product && !products.some((savedProduct) => savedProduct.id === product.id));
      if (newProducts.length) {
        const blueEdgeIndex = products.findIndex((product) => product.id === "strix-blue-edge");
        const insertionIndex = blueEdgeIndex >= 0 ? blueEdgeIndex + 1 : Math.min(3, products.length);
        products.splice(insertionIndex, 0, ...newProducts.map(copySeedProduct));
      }
    }

    if (catalogVersion < 4) {
      const additions = [
        "strix-tempo",
        "strix-control-lite",
        "strix-courtline",
        "strix-velocity",
        "strix-precision",
        "strix-match-point",
        "strix-ember",
        "strix-rally-pro",
        "strix-playmaker",
        "strix-court-ready"
      ];
      const newProducts = additions
        .map((id) => seedProducts.find((product) => product.id === id))
        .filter((product) => product && !products.some((savedProduct) => savedProduct.id === product.id));
      products.push(...newProducts.map(copySeedProduct));
      if (saveProducts(products)) write(STORAGE.catalogVersion, 4);
    }

    let needsSave = false;
    products = products.map((product) => {
      if (product.priceCurrency === "PHP") return product;
      needsSave = true;
      return { ...product, price: convertUsdToPhp(product.price), priceCurrency: "PHP" };
    });
    if (needsSave) saveProducts(products);
    return products;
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
    if (!Array.isArray(orders)) return [];
    let needsSave = false;
    const convertedOrders = orders.map((order) => {
      if (order.currency === "PHP") return order;
      needsSave = true;
      const converted = { ...order, currency: "PHP" };
      ["subtotal", "shipping", "total"].forEach((key) => {
        if (typeof order[key] === "number") converted[key] = convertUsdToPhp(order[key]);
      });
      if (Array.isArray(order.items)) {
        converted.items = order.items.map((item) => typeof item.price === "number"
          ? { ...item, price: convertUsdToPhp(item.price) }
          : item);
      }
      return converted;
    });
    if (needsSave) saveOrders(convertedOrders);
    return convertedOrders;
  }

  function saveOrders(orders) {
    return write(STORAGE.orders, orders);
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value) || 0);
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
    deliveryFee: 380.8,
    freeShippingThreshold: 4800,
    escapeHTML,
    updateCartCount,
    initializeSharedUI
  };
})();