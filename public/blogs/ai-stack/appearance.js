(() => {
  const root = document.documentElement;
  function setOption(name, enabled) {
    root.classList.toggle(name, enabled);
    const button = document.querySelector('[data-option="' + name + '"]');
    if (button) {
      button.setAttribute("aria-pressed", String(enabled));
      if (name === "dark") button.textContent = enabled ? "☀" : "☾";
    }
  }
  for (const name of ["dark", "crt"]) {
    const key = "ai-stack-" + name;
    let enabled = false;
    try {
      enabled = localStorage.getItem(key) === "true";
    } catch {
      // Reading preferences is optional when storage is blocked.
    }
    setOption(name, enabled);
    document.addEventListener("DOMContentLoaded", () => {
      setOption(name, enabled);
      document
        .querySelector('[data-option="' + name + '"]')
        .addEventListener("click", () => {
          enabled = !enabled;
          setOption(name, enabled);
          try {
            localStorage.setItem(key, String(enabled));
          } catch {
            // Keep toggles usable for this page.
          }
        });
    });
  }
})();
