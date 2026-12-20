(() => {
  const ACCOUNTS_KEY = "strix.users.v1";
  const SESSION_KEY = "strix.user.session.v1";
  const FAVORITES_PREFIX = "strix.favorites.v1.";
  const PBKDF2_ITERATIONS = 120000;
  const store = window.StrixStore;

  function normalizeEmail(value) {
    return String(value || "").trim().toLowerCase();
  }

  function readAccounts() {
    const saved = window.localStorage.getItem(ACCOUNTS_KEY);
    if (saved === null) return [];
    try {
      const accounts = JSON.parse(saved);
      if (!Array.isArray(accounts)) throw new Error("Saved accounts have an invalid format.");
      return accounts;
    } catch (error) {
      console.error("Could not read local STRIX accounts.", error);
      throw new Error("Saved account data could not be read in this browser.");
    }
  }

  function saveAccounts(accounts) {
    try {
      window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch (error) {
      console.error("Could not save local STRIX accounts.", error);
      throw new Error("Your account could not be saved in this browser. Check available storage and try again.");
    }
  }

  function toHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  function fromHex(value) {
    if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) {
      throw new Error("Saved account credentials are invalid.");
    }
    return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
  }

  async function derivePasswordHash(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Secure local sign-in is unavailable. Open this site through localhost or HTTPS.");
    }
    const passwordKey = await window.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await window.crypto.subtle.deriveBits({
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256"
    }, passwordKey, 256);
    return toHex(new Uint8Array(bits));
  }

  function publicAccount(account) {
    return {
      email: account.email,
      firstName: account.firstName,
      lastName: account.lastName,
      name: account.name
    };
  }

  function getCurrentUser() {
    const email = normalizeEmail(window.sessionStorage.getItem(SESSION_KEY));
    if (!email) return null;
    const account = readAccounts().find((entry) => entry.email === email);
    if (!account) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return publicAccount(account);
  }

  async function registerAccount(details) {
    const firstName = String(details.firstName || "").trim();
    const lastName = String(details.lastName || "").trim();
    const email = normalizeEmail(details.email);
    const password = String(details.password || "");
    if (!firstName || !lastName || firstName.length > 60 || lastName.length > 60
      || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120 || password.length < 8) {
      throw new Error("Enter your name, a valid email address, and a password with at least 8 characters.");
    }
    const accounts = readAccounts();
    if (accounts.some((account) => account.email === email)) {
      throw new Error("An account already exists for this email. Sign in instead.");
    }

    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Secure local sign-in is unavailable. Open this site through localhost or HTTPS.");
    }
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const account = {
      email,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      passwordSalt: toHex(salt),
      passwordHash: await derivePasswordHash(password, salt),
      emailUpdates: Boolean(details.emailUpdates),
      createdAt: new Date().toISOString()
    };
    saveAccounts([...accounts, account]);
    window.sessionStorage.setItem(SESSION_KEY, email);
    updateUtilityNavigation();
    return publicAccount(account);
  }

  async function signIn(emailValue, password) {
    const email = normalizeEmail(emailValue);
    const account = readAccounts().find((entry) => entry.email === email);
    if (!account) throw new Error("That email and password don’t match a saved demo account.");

    const passwordHash = await derivePasswordHash(password, fromHex(account.passwordSalt));
    if (passwordHash !== account.passwordHash) {
      throw new Error("That email and password don’t match a saved demo account.");
    }

    window.sessionStorage.setItem(SESSION_KEY, email);
    updateUtilityNavigation();
    return publicAccount(account);
  }

  function signOut() {
    window.sessionStorage.removeItem(SESSION_KEY);
    updateUtilityNavigation();
  }

  function favoritesKey(email) {
    return `${FAVORITES_PREFIX}${encodeURIComponent(email)}`;
  }

  function getFavorites() {
    const user = getCurrentUser();
    if (!user) return [];
    const key = favoritesKey(user.email);
    const saved = window.localStorage.getItem(key);
    if (saved === null) return [];
    try {
      const favorites = JSON.parse(saved);
      if (!Array.isArray(favorites) || favorites.some((id) => typeof id !== "string")) {
        throw new Error("Saved favorites have an invalid format.");
      }
      return favorites;
    } catch (error) {
      console.error("Could not read STRIX favorites.", error);
      throw new Error("Your saved favorites could not be read in this browser.");
    }
  }

  function saveFavorites(email, favorites) {
    try {
      window.localStorage.setItem(favoritesKey(email), JSON.stringify(favorites));
      return true;
    } catch (error) {
      console.error("Could not save STRIX favorites.", error);
      if (window.StrixToast) window.StrixToast.show("Your favorites could not be saved in this browser.", "error");
      return false;
    }
  }

  function addFavorite(productId) {
    const user = getCurrentUser();
    if (!user || !store.getProducts().some((product) => product.id === productId)) return false;
    const favorites = getFavorites();
    if (favorites.includes(productId)) return true;
    return saveFavorites(user.email, [...favorites, productId]);
  }

  function removeFavorite(productId) {
    const user = getCurrentUser();
    if (!user) return false;
    return saveFavorites(user.email, getFavorites().filter((id) => id !== productId));
  }

  function isFavorite(productId) {
    return getFavorites().includes(productId);
  }

  function favoriteButton(product, showLabel = false) {
    const escape = store.escapeHTML;
    const name = escape(product.name);
    const selected = isFavorite(product.id);
    const label = selected ? `Remove ${name} from favorites` : `Add ${name} to favorites`;
    return `<button class="favorite-toggle${showLabel ? " favorite-toggle--detail" : ""}${selected ? " is-favorite" : ""}" type="button" data-favorite-toggle data-product-id="${escape(product.id)}" data-product-name="${name}" aria-label="${label}" aria-pressed="${selected}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 8.7c0 4.1-8.2 10.1-8.2 10.1S3.8 12.8 3.8 8.7a4.2 4.2 0 0 1 7.5-2.6l.7.9.7-.9a4.2 4.2 0 0 1 7.5 2.6Z"></path></svg>
      ${showLabel ? `<span>${selected ? "Saved to favorites" : "Save to favorites"}</span>` : `<span class="visually-hidden">${label}</span>`}
    </button>`;
  }

  function accountHref(next, productId) {
    const inPagesDirectory = window.location.pathname.toLowerCase().includes("/pages/");
    const params = new URLSearchParams();
    if (next) params.set("next", next);
    if (productId) params.set("favorite", productId);
    const query = params.toString();
    return `${inPagesDirectory ? "account.html" : "pages/account.html"}${query ? `?${query}` : ""}`;
  }

  function userHref() {
    return window.location.pathname.toLowerCase().includes("/pages/") ? "user.html" : "pages/user.html";
  }

  function updateUtilityNavigation() {
    const user = getCurrentUser();
    document.querySelectorAll("[data-account-link]").forEach((link) => {
      const adminLink = link.parentElement.querySelector("[data-store-admin-link]");
      if (adminLink) adminLink.hidden = Boolean(user);
      link.textContent = user ? `Hello, ${user.name}` : "Sign in";
      link.href = user ? userHref() : link.dataset.signedOutHref;
      link.setAttribute("aria-label", user ? `Your account, ${user.name}` : "Sign in to your STRIX account");
    });
  }

  function createSignInDialog() {
    const dialog = document.createElement("dialog");
    dialog.className = "favorite-signin-dialog";
    dialog.innerHTML = `<div class="favorite-signin-dialog__content">
      <p class="eyebrow">Keep your favorites</p>
      <h2>Sign in first.</h2>
      <p>Sign in or create an account to save paddles to your favorites.</p>
      <div class="favorite-signin-dialog__actions">
        <a class="button" data-favorite-signin-link href="account.html">Sign in</a>
        <button class="button button--outline" type="button" data-favorite-signin-close>Not now</button>
      </div>
    </div>`;
    document.body.append(dialog);
    dialog.querySelector("[data-favorite-signin-close]").addEventListener("click", () => dialog.close());
    return dialog;
  }

  let signInDialog;

  function requestSignIn(next, productId) {
    if (!signInDialog) signInDialog = createSignInDialog();
    signInDialog.querySelector("[data-favorite-signin-link]").href = accountHref(next, productId);
    if (typeof signInDialog.showModal === "function") {
      signInDialog.showModal();
    } else {
      window.location.href = accountHref(next, productId);
    }
  }

  function updateFavoriteButton(button, selected) {
    const name = button.dataset.productName;
    button.classList.toggle("is-favorite", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", selected ? `Remove ${name} from favorites` : `Add ${name} to favorites`);
    const label = button.querySelector("span");
    if (label && !label.classList.contains("visually-hidden")) {
      label.textContent = selected ? "Saved to favorites" : "Save to favorites";
    }
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const favoriteButtonElement = event.target.closest("[data-favorite-toggle]");
    if (favoriteButtonElement) {
      const productId = favoriteButtonElement.dataset.productId;
      if (!getCurrentUser()) {
        requestSignIn(`${window.location.pathname}${window.location.search}${window.location.hash}`, productId);
        return;
      }
      const saved = favoriteButtonElement.getAttribute("aria-pressed") !== "true"
        ? addFavorite(productId)
        : removeFavorite(productId);
      if (!saved) return;
      updateFavoriteButton(favoriteButtonElement, isFavorite(productId));
      document.dispatchEvent(new CustomEvent("strix:favorites-changed"));
      if (window.StrixToast) {
        window.StrixToast.show(isFavorite(productId) ? "Added to your favorites." : "Removed from your favorites.");
      }
      return;
    }

    const favoritesLink = event.target.closest("[data-favorites-link]");
    if (favoritesLink && !getCurrentUser()) {
      event.preventDefault();
      const target = new URL(userHref(), window.location.href);
      requestSignIn(`${target.pathname}#favorites`);
    }
  });

  window.addEventListener("storage", (event) => {
    const user = getCurrentUser();
    if (!user) return;
    if (event.key === favoritesKey(user.email)) {
      document.querySelectorAll("[data-favorite-toggle]").forEach((button) => {
        updateFavoriteButton(button, isFavorite(button.dataset.productId));
      });
      document.dispatchEvent(new CustomEvent("strix:favorites-changed"));
    }
  });

  window.StrixUser = {
    addFavorite,
    accountHref,
    favoriteButton,
    getCurrentUser,
    getFavorites,
    isFavorite,
    registerAccount,
    removeFavorite,
    signIn,
    signOut
  };
  updateUtilityNavigation();
})();
