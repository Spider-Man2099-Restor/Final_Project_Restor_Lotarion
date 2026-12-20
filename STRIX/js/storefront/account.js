(() => {
  const tabs = Array.from(document.querySelectorAll("[data-account-tab]"));
  const title = document.getElementById("account-title");
  const intro = document.getElementById("account-intro");
  const message = document.getElementById("account-message");
  const tablist = document.querySelector('[role="tablist"]');
  if (!tabs.length || !title || !intro || !message || !tablist) return;

  if (window.StrixUser.getCurrentUser()) {
    window.location.replace("user.html");
    return;
  }

  function activateTab(name, focus = false) {
    tabs.forEach((tab) => {
      const selected = tab.dataset.accountTab === name;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });

    const isSignIn = name === "signin";
    title.textContent = isSignIn ? "Welcome back." : "Your STRIX account starts here.";
    intro.textContent = isSignIn ? "Sign in to your STRIX account." : "Create a local demo account to save your favorite paddles.";
    message.textContent = "";
    if (focus) tabs.find((tab) => tab.dataset.accountTab === name).focus();
  }

  function finishSignIn() {
    const params = new URLSearchParams(window.location.search);
    const favoriteId = params.get("favorite");
    if (favoriteId && !window.StrixUser.addFavorite(favoriteId)) {
      message.textContent = "You’re signed in, but that paddle could not be added to favorites.";
    }

    let destination = "user.html";
    const next = params.get("next");
    if (next) {
      try {
        const target = new URL(next, window.location.href);
        if (target.origin === window.location.origin && target.pathname !== window.location.pathname) {
          destination = `${target.pathname}${target.search}${target.hash}`;
        }
      } catch {
        message.textContent = "Your account is ready, but the return page could not be opened.";
      }
    }
    window.location.assign(destination);
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => activateTab(tab.dataset.accountTab)));
  tablist.addEventListener("keydown", (event) => {
    const activeIndex = tabs.indexOf(document.activeElement);
    if (activeIndex < 0) return;
    let nextIndex = activeIndex;
    if (event.key === "ArrowRight") nextIndex = (activeIndex + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (activeIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === activeIndex) return;
    event.preventDefault();
    activateTab(tabs[nextIndex].dataset.accountTab, true);
  });

  document.getElementById("signin-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    message.textContent = "";
    try {
      await window.StrixUser.signIn(data.get("email"), data.get("password"));
      finishSignIn();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  document.getElementById("register-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    message.textContent = "";
    try {
      await window.StrixUser.registerAccount({
        firstName: data.get("firstName"),
        lastName: data.get("lastName"),
        email: data.get("email"),
        password: data.get("password"),
        emailUpdates: data.get("emailUpdates") === "on"
      });
      finishSignIn();
    } catch (error) {
      message.textContent = error.message;
    }
  });
})();
