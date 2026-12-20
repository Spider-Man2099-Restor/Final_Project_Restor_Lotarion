(() => {
  const ADMIN_EMAIL = "admin@strix.local";
  const ADMIN_PASSWORD = "strix23";
  const login = document.getElementById("admin-login");
  const app = document.getElementById("admin-app");
  if (!login || !app) return;

  const authenticated = window.sessionStorage.getItem("strix.admin.v1") === "true";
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
      login.hidden = true;
      app.hidden = false;
      document.dispatchEvent(new CustomEvent("strix:admin-ready"));
    });
  }

  document.querySelectorAll("[data-admin-logout]").forEach((button) => button.addEventListener("click", () => {
    window.sessionStorage.removeItem("strix.admin.v1");
    window.location.reload();
  }));
  if (authenticated) document.dispatchEvent(new CustomEvent("strix:admin-ready"));
})();