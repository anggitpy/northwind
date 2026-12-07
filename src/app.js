import "./main.css";
import { initIcons } from "./icons.js";

const THEME_KEY = "northwind-theme";
const LIGHT_THEME = "corporate";
const DARK_THEME = "corporate-dark";
const root = document.documentElement;

/* ------------------------------------------------------------------
   Theme handling — persisted in localStorage, follows the OS the
   first time a visitor arrives.
   ------------------------------------------------------------------ */
const storedTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};

const activeTheme = () =>
  root.getAttribute("data-theme") === DARK_THEME ? DARK_THEME : LIGHT_THEME;

function syncThemeUI() {
  const isDark = activeTheme() === DARK_THEME;

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(isDark));
    const label = isDark ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  });

  document.querySelectorAll("[data-theme-value]").forEach((button) => {
    const isActive = button.dataset.themeValue === activeTheme();
    button.classList.toggle("btn-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setTheme(theme, { persist = true } = {}) {
  root.setAttribute("data-theme", theme);
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* private mode — ignore */
    }
  }
  syncThemeUI();
}

document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    setTheme(activeTheme() === DARK_THEME ? LIGHT_THEME : DARK_THEME);
  });
});

document.querySelectorAll("[data-theme-value]").forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.themeValue));
});

window
  .matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", (event) => {
    if (!storedTheme()) {
      setTheme(event.matches ? DARK_THEME : LIGHT_THEME, { persist: false });
    }
  });

/* ------------------------------------------------------------------
   Toast helper (used by the demo forms and actions)
   ------------------------------------------------------------------ */
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

export function showToast(message, variant = "success") {
  let container = document.getElementById("toast-root");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-root";
    container.className = "toast toast-end toast-bottom z-[100]";
    document.body.append(container);
  }

  const icon = variant === "error" ? "triangle-alert" : "circle-check";
  const alert = document.createElement("div");
  alert.className = `alert alert-${variant} alert-soft shadow-lg`;
  alert.setAttribute("role", "status");
  alert.innerHTML = `
    <i data-lucide="${icon}" class="size-5"></i>
    <span class="text-sm font-medium">${escapeHtml(message)}</span>
  `;
  container.append(alert);
  initIcons();

  window.setTimeout(() => {
    alert.style.transition = "opacity 200ms ease, transform 200ms ease";
    alert.style.opacity = "0";
    alert.style.transform = "translateY(6px)";
    window.setTimeout(() => alert.remove(), 220);
  }, 3400);
}

/* ------------------------------------------------------------------
   Demo forms + placeholder links
   ------------------------------------------------------------------ */
document.querySelectorAll("form[data-demo-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast(form.dataset.successMessage || "Your changes have been saved.");
  });
});

document.querySelectorAll("[data-demo-action]").forEach((control) => {
  control.addEventListener("click", () => {
    showToast(control.dataset.demoAction || "This action is part of the demo.");
  });
});

document.querySelectorAll('a[href="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    document.activeElement?.blur();
    showToast("This screen is not part of the demo.", "info");
  });
});

/* ------------------------------------------------------------------
   Mobile drawer: close after tapping a navigation link
   ------------------------------------------------------------------ */
const drawerToggle = document.getElementById("app-drawer");
document.querySelectorAll(".drawer-side a").forEach((link) => {
  link.addEventListener("click", () => {
    if (drawerToggle && drawerToggle.checked) drawerToggle.checked = false;
  });
});

/* ------------------------------------------------------------------
   Search shortcut (Ctrl/⌘ + K)
   ------------------------------------------------------------------ */
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    const input = document.querySelector("[data-search-input]");
    if (input) {
      event.preventDefault();
      input.focus();
      input.select();
    }
  }
});

/* ------------------------------------------------------------------
   Password visibility toggles
   ------------------------------------------------------------------ */
document.querySelectorAll("[data-password-field]").forEach((field) => {
  const input = field.querySelector("input");
  const button = field.querySelector("[data-password-toggle]");
  if (!input || !button) return;

  button.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.setAttribute("aria-pressed", String(show));
    button.setAttribute("aria-label", show ? "Hide password" : "Show password");
    button.querySelector('[data-icon="show"]')?.toggleAttribute("hidden", show);
    button.querySelector('[data-icon="hide"]')?.toggleAttribute("hidden", !show);
  });
});

/* ------------------------------------------------------------------
   Profile picture upload with instant preview
   ------------------------------------------------------------------ */
let previousPreviewUrl = null;

document.querySelectorAll("[data-avatar-input]").forEach((input) => {
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please choose a PNG, JPG or WebP image.", "error");
      input.value = "";
      return;
    }

    if (previousPreviewUrl) URL.revokeObjectURL(previousPreviewUrl);
    previousPreviewUrl = URL.createObjectURL(file);

    document.querySelectorAll("[data-avatar-preview]").forEach((image) => {
      image.src = previousPreviewUrl;
      image.classList.remove("hidden");
    });

    document.querySelectorAll("[data-avatar-initials]").forEach((initials) => {
      initials.classList.add("hidden");
    });

    showToast("Profile photo updated.");
    input.value = "";
  });
});

/* ------------------------------------------------------------------
   Users table: live search + role/status filters
   ------------------------------------------------------------------ */
const userTable = document.querySelector("[data-user-table]");
if (userTable) {
  const search = document.querySelector("[data-table-search]");
  const role = document.querySelector("[data-filter-role]");
  const status = document.querySelector("[data-filter-status]");
  const rows = Array.from(userTable.querySelectorAll("[data-user-row]"));
  const counter = document.querySelector("[data-visible-count]");
  const emptyRow = document.querySelector("[data-empty-row]");

  const applyFilters = () => {
    const query = (search?.value ?? "").trim().toLowerCase();
    const roleValue = role?.value ?? "all";
    const statusValue = status?.value ?? "all";
    let visible = 0;

    rows.forEach((row) => {
      const matchesQuery =
        !query || (row.dataset.name ?? "").toLowerCase().includes(query);
      const matchesRole = roleValue === "all" || row.dataset.role === roleValue;
      const matchesStatus =
        statusValue === "all" || row.dataset.status === statusValue;
      const matches = matchesQuery && matchesRole && matchesStatus;

      row.classList.toggle("hidden", !matches);
      if (matches) visible += 1;
    });

    if (counter) counter.textContent = String(visible);
    emptyRow?.classList.toggle("hidden", visible !== 0);
  };

  [search, role, status].forEach((control) => {
    control?.addEventListener("input", applyFilters);
    control?.addEventListener("change", applyFilters);
  });
}

const selectAll = document.querySelector("[data-select-all]");
if (selectAll) {
  const checkboxes = Array.from(
    document.querySelectorAll("[data-row-checkbox]"),
  );

  selectAll.addEventListener("change", () => {
    selectAll.indeterminate = false;
    checkboxes.forEach((checkbox) => {
      checkbox.checked = selectAll.checked;
    });
  });

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      selectAll.checked = checkboxes.every((box) => box.checked);
      selectAll.indeterminate =
        !selectAll.checked && checkboxes.some((box) => box.checked);
    });
  });
}

/* ------------------------------------------------------------------
   Init
   ------------------------------------------------------------------ */
initIcons();
syncThemeUI();
