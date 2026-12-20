(() => {
  const ADMIN_EMAIL = "admin@strix.local";
  const ADMIN_PASSWORD = "strix23";
  const login = document.getElementById("admin-login");
  const app = document.getElementById("admin-app");
  if (!login || !app) return;

  const authenticated = window.sessionStorage.getItem("strix.admin.v1") === "true";
  document.body.classList.toggle("admin-login-page", !authenticated);
  login.hidden = authenticated;
  app.hidden = !authenticated;

  if (!authenticated) {
    const form = document.getElementById("admin-login-form");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = document.getElementById("admin-email").value.trim();
      const password = document.getElementById("admin-password").value;
      const error = document.getElementById("admin-error");
      if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
        error.textContent = "That email and password don’t match the demo account.";
        return;
      }
      window.sessionStorage.setItem("strix.admin.v1", "true");
      document.body.classList.remove("admin-login-page");
      login.hidden = true;
      app.hidden = false;
      document.dispatchEvent(new CustomEvent("strix:admin-ready"));
    });
  }

  const signoutDialog = document.createElement("dialog");
  signoutDialog.className = "admin-confirm-dialog";
  signoutDialog.setAttribute("aria-labelledby", "admin-signout-title");
  signoutDialog.setAttribute("aria-describedby", "admin-signout-description");
  signoutDialog.innerHTML = `<h2 id="admin-signout-title">Sign out?</h2>
    <p id="admin-signout-description">You’ll need to sign in again to manage the store.</p>
    <div class="admin-confirm-dialog__actions">
      <button class="button button--outline" type="button" data-cancel-admin-signout autofocus>Stay signed in</button>
      <button class="button" type="button" data-confirm-admin-signout>Sign out</button>
    </div>`;
  document.body.append(signoutDialog);

  function signOut() {
    window.sessionStorage.removeItem("strix.admin.v1");
    window.location.reload();
  }

  signoutDialog.querySelector("[data-cancel-admin-signout]").addEventListener("click", () => signoutDialog.close());
  signoutDialog.querySelector("[data-confirm-admin-signout]").addEventListener("click", signOut);
  document.querySelectorAll("[data-admin-logout]").forEach((button) => button.addEventListener("click", () => {
    if (typeof signoutDialog.showModal === "function") {
      signoutDialog.showModal();
    } else if (window.confirm("Sign out of store admin?")) {
      signOut();
    }
  }));
  if (authenticated) document.dispatchEvent(new CustomEvent("strix:admin-ready"));
})();