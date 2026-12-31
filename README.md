# 🎯 Test Automation Practice Hub

A free practice website for UI test automation with **Selenium, Playwright, Cypress** and other tools.
Every section has real elements to automate, plus **guided challenges with hints and working solutions**
in Playwright (TypeScript), Selenium (Python) and Cypress.

**Live site: [gauravkhurana.com/test-automation-play](https://gauravkhurana.com/test-automation-play/)**

## 🧭 Practice sections

| Section | What you practise | Level |
|---|---|---|
| [Basic Elements](https://gauravkhurana.com/test-automation-play/basic-elements/) | Text inputs, custom dropdowns, radio buttons, checkboxes, buttons that change state | Beginner |
| [Intermediate UI](https://gauravkhurana.com/test-automation-play/intermediate-ui/) | HTML5 drag and drop, hidden file inputs, autocomplete, sliders, date pickers | Intermediate |
| [Advanced Features](https://gauravkhurana.com/test-automation-play/advanced-features/) | Nested iframes, Shadow DOM, alert / confirm / prompt, new tabs, dynamic IDs, canvas | Advanced |
| [Business Flows](https://gauravkhurana.com/test-automation-play/business-flows/) | Login (`admin` / `password`), registration, search, cart, multi-step checkout | Intermediate |
| [System Features](https://gauravkhurana.com/test-automation-play/system-features/) | Geolocation, permissions, notifications, localStorage, sessionStorage, cookies | Advanced |
| [Complex Scenarios](https://gauravkhurana.com/test-automation-play/complex-scenarios/) | API-loaded content, random failures and retries, polling, editable tables | Expert |
| [Buggy Page](https://gauravkhurana.com/test-automation-play/buggy-page/) | Stale elements, race conditions, overlays, delayed elements, changing IDs | Advanced |

Each section opens with a **Practice this** panel: pick a challenge, automate it, then compare with the
solution. Progress is saved in your browser. Most elements have a stable `data-testid`.

## ✅ Example tests

[`tests/challenges.spec.ts`](tests/challenges.spec.ts) has a Playwright test for every challenge. It is
the same code as the Playwright solutions on the site, and runs on every push and pull request, so the
published solutions are known to work.

```bash
npm install
npx playwright install chromium
npm run build
npm run test:e2e          # serves the built dist/ folder on localhost:4173 and runs the tests
```

Run the same tests against the live site:

```bash
BASE_URL=https://gauravkhurana.com/test-automation-play/ npx playwright test   # bash
$env:BASE_URL="https://gauravkhurana.com/test-automation-play/"; npx playwright test   # PowerShell
```

## ➕ Adding a challenge

1. Add an entry to [`src/practice/challenges.ts`](src/practice/challenges.ts) with the task, why it is
   tricky, hints and solutions for all three tools.
2. Add the matching Playwright test to [`tests/challenges.spec.ts`](tests/challenges.spec.ts).
3. Run `npm run build && npm run test:e2e`.

Ideas for new scenarios are welcome as [issues](https://github.com/gauravkhuraana/test-automation-play/issues).

## 🛠️ Development

Requires Node.js 20+.

```bash
npm install
npm run dev       # development server
npm run build     # production build in dist/
npm run preview   # serve the production build
```

### How SEO and deep links work

The app is a single-page React app hosted on GitHub Pages. At build time
[`scripts/static-pages.ts`](scripts/static-pages.ts) writes a real HTML file for every route
(`dist/<section>/index.html`) with its own title, description, canonical URL, Open Graph tags,
structured data and readable text, plus `404.html` (loads the app for unknown URLs) and `sitemap.xml`.
Page titles and descriptions live in [`src/seo/routes.json`](src/seo/routes.json).

### WebMCP tools (experimental)

[WebMCP](https://github.com/webmachinelearning/webmcp) lets a page offer named tools to AI agents, so
they don't have to read the page and click. Browsers without it ignore this. The
[WebMCP page](https://gauravkhurana.com/test-automation-play/webmcp/) explains how to turn it on and what to try.

| Tool | Page | Changes the page? |
|---|---|---|
| `list_challenges` | Home, WebMCP page and all practice sections | No |
| `search_products` | Business Flows | No |
| `get_cart` | Business Flows | No |
| `login_demo_user` | Business Flows | Yes |
| `add_to_cart` | Business Flows | Yes |

Every tool returns `{ ok: true, ... }` or `{ ok: false, error }`. To call them from Playwright 1.64+,
launch Chromium with `--enable-features=WebMCP`:

```ts
await page.goto('https://gauravkhurana.com/test-automation-play/business-flows/');
await expect.poll(async () => (await page.webmcp.tools()).map(t => t.name)).toContain('add_to_cart');
await page.webmcp.callTool('login_demo_user');
await page.webmcp.callTool('add_to_cart', { productId: '2' });
await expect(page.getByTestId('cart-item-2')).toBeVisible();
```

The API is still changing. All browser differences live in [`src/webmcp/adapter.ts`](src/webmcp/adapter.ts),
and the tests are in [`tests/webmcp.spec.ts`](tests/webmcp.spec.ts).

## 🚀 Deployment

Pushing to `main` builds the site and deploys `dist/` to GitHub Pages
([`deploy.yml`](.github/workflows/deploy.yml)). Tests run in [`e2e.yml`](.github/workflows/e2e.yml).

## 📄 License

MIT. The Spark Template files and resources from GitHub are licensed under the terms of the MIT license,
Copyright GitHub, Inc.
