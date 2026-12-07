# Northwind Admin

A clean, corporate admin panel template built with **daisyUI 5**, **Tailwind CSS 4** and **Vite 8**. It ships as a multi-page static app (no framework) with a persistent light/dark theme, icon sidebar, working demo interactions and WCAG AA contrast.

## Pages

| Page | File | What's inside |
| --- | --- | --- |
| Dashboard | `index.html` | KPI cards with sparklines, revenue area chart, channel donut, recent orders, activity feed |
| Users | `users.html` | Summary strip, live search + role/status filters, selectable rows, empty state, pagination |
| Profile | `profile.html` | Cover + avatar upload preview, General / Security / Notifications tabs, password change, 2FA card, active sessions |
| Settings | `settings.html` | Workspace details, regional preferences, plan card, appearance switch, usage meters, danger zone |
| Sign in | `login.html` | Split-screen auth layout with brand panel, SSO button, password reveal, theme toggle |

## Requirements

- Node.js 20+
- npm (on Windows PowerShell use `npm.cmd` / `npx.cmd`, since `npm.ps1` is blocked by the default execution policy)

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build and local preview:

```bash
npm run build      # outputs to dist/
npm run preview
```

The build emits all five HTML entries plus one hashed CSS and JS bundle.

## Theming

Two custom daisyUI themes are defined in `src/main.css` via `@plugin "daisyui/theme"`:

- `corporate` — light, the default
- `corporate-dark` — dark

daisyUI's built-in themes are disabled (`themes: false`), so only these two exist.

The theme is stored in `localStorage` under `northwind-theme` and applied by a small inline script in each page's `<head>` before first paint (no flash). If nothing is stored, the page follows `prefers-color-scheme`.

Three ways to change it:

- Top-nav sun/moon toggle
- **Settings → Appearance** segmented control
- Anywhere in DevTools: `localStorage.setItem('northwind-theme', 'corporate-dark')`

`src/app.js` keeps all toggles in sync, updates `aria-pressed`, and re-applies the OS preference if the user has never chosen a theme.

To rebrand, edit the color tokens in the two `@plugin "daisyui/theme"` blocks. Muted text uses `text-base-content/65` so secondary copy stays above 4.5:1 in both themes — keep that floor if you change `--color-base-content`.

## Demo behaviour

Everything is front-end only; nothing is sent anywhere.

- Forms (`data-demo-form`) intercept submit and show a success toast.
- Placeholder actions (`data-demo-action`) show an info toast with the message in the attribute.
- Avatar upload reads the chosen file with `URL.createObjectURL` and previews it in both avatar slots.
- Users search, role/status filters, empty state and select-all run client-side.
- Password fields have working show/hide toggles with `aria-pressed` state.

Sample sign-in: `alex.kim@northwind.io` / `northwind-demo` (any credentials work).

## Project structure

```
.
├─ index.html            # dashboard
├─ users.html
├─ profile.html
├─ settings.html
├─ login.html
├─ public/
│  ├─ favicon.svg
│  └─ robots.txt
├─ src/
│  ├─ main.css           # Tailwind, daisyUI config, themes, shared components
│  ├─ app.js             # theme, toasts, filters, uploads, demo forms
│  └─ icons.js           # lucide icon registry
├─ vite.config.js        # multi-page inputs
└─ package.json
```

## Icons

Icons come from the `lucide` package. Add new ones to `src/icons.js` — import them in the lucide import block and add them to the `icons` map:

```js
import { BarChart3 } from "lucide";

const icons = {
  // …
  BarChart3,
};
```

then use the kebab-case name in markup: `<i data-lucide="bar-chart-3" class="size-4"></i>` (`initIcons()` handles rendering and `aria-hidden`).

## Accessibility

- Lighthouse: **100** for Accessibility, Best Practices and SEO on all five pages.
- All body text meets WCAG AA contrast in both themes (verified with a pixel-level scan, including alpha and color-mix values).
- Keyboard: `Ctrl`/`⌘` + `K` focuses search, visible focus rings, `aria-current` on the active nav item, labelled form controls, `prefers-reduced-motion` respected.
- The mobile sidebar drawer is labelled and closes on overlay click or navigation.

## Notes

- `dist/` is generated output — don't edit it by hand.
- The chart is hand-built SVG and the donut is a CSS `conic-gradient`; there is no charting dependency.
- Fonts: Inter is loaded from Google Fonts with `preconnect`; swap it in `src/main.css` (`@theme`) if you need self-hosted assets.
