(() => {
  const user = window.StrixUser.getCurrentUser();
  const favorites = document.getElementById("user-favorites-list");
  if (!favorites) return;
  if (!user) {
    const next = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.replace(window.StrixUser.accountHref(next));
    return;
  }

  document.querySelector("[data-user-name]").textContent = `Hello, ${user.firstName || user.name}`;
  document.querySelector("[data-user-email]").textContent = user.email;

  function renderFavorites() {
    try {
      const catalog = window.StrixStore.getProducts();
      const products = window.StrixUser.getFavorites()
        .map((id) => catalog.find((product) => product.id === id))
        .filter(Boolean);
      favorites.innerHTML = products.length
        ? products.map((product) => window.StrixCatalog.productCard(product)).join("")
        : `<div class="empty-state"><h2>No favorites saved yet.</h2><p>Save a paddle from the shop and it will be waiting here.</p><a class="button" href="shop.html">Explore paddles</a></div>`;
    } catch (error) {
      favorites.innerHTML = `<p class="account-message" role="alert">${window.StrixStore.escapeHTML(error.message)}</p>`;
    }
  }

  renderFavorites();
  document.addEventListener("strix:favorites-changed", renderFavorites);

  const signoutDialog = document.querySelector(".user-signout-dialog");
  function signOut() {
    try {
      window.StrixUser.signOut();
      window.location.replace("../index.html");
    } catch (error) {
      window.StrixToast.show(error.message, "error");
    }
  }

  document.querySelector("[data-user-signout]").addEventListener("click", () => {
    if (typeof signoutDialog.showModal === "function") {
      signoutDialog.showModal();
    } else if (window.confirm("Sign out of your STRIX account?")) {
      signOut();
    }
  });
  document.querySelector("[data-cancel-user-signout]").addEventListener("click", () => signoutDialog.close());
  document.querySelector("[data-confirm-user-signout]").addEventListener("click", signOut);
})();
