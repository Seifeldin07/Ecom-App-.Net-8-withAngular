# E-Commerce Client (Angular 17)

See the [main README](../README.md) for screenshots and backend setup.

An electronics store front end built with Angular 17. It talks to an ASP.NET Core 8 API for products, categories, the basket and user accounts.

## About this project

I built the original version of this app while following course videos. Afterwards I used AI (Claude Code) to help **fix bugs and redesign the app**: it reviewed the code, fixed the basket, shop, login and other flows, and created the new look (colors, layout, dark mode, loading/empty/error states). I reviewed the changes and I can explain them.

## Features

- **Home**: hero section, category cards, product grid, footer.
- **Shop**: search, filter by category, sort (price or name), paging (6 per page), result count, "Clear filters", filters drawer on mobile, loading skeletons, empty and error states. Search and category live in the URL, so links and the Back button work.
- **Product details**: image gallery with hover zoom (mouse) and full screen pinch / double-tap zoom (touch), breadcrumbs, discount from the real old and new price, quantity selector, similar products from the same category.
- **Basket**: add, change quantity, remove. The basket is saved on the server and its id is kept in `localStorage`, so it **survives a page refresh**. Basket badge in the navbar.
- **Checkout**: shows the basket summary. Placing an order is **not available yet** because the API has no orders endpoint (the page says "Ordering is coming soon").
- **Accounts**: register, activate (link from the email), login, logout, forgot / reset password. The login cookie is HttpOnly, so JavaScript never sees the token.
- **Design**: one design system (colors, font, spacing, radius, shadows) as CSS variables at the top of `src/styles.scss`. Dark mode toggle that remembers your choice. Responsive for mobile, tablet and desktop. Keyboard and screen-reader friendly (labels, focus styles, skip link).
- **404 page**, and Server-Side Rendering (SSR) with prerendering.

## Tech

Angular 17 (NgModules, lazy-loaded modules, SSR), Bootstrap 5, ngx-bootstrap (pagination), ngx-toastr (messages), Material Icons, RxJS.

## How to run

You need Node.js and npm.

```bash
npm install
npm start          # dev server: http://localhost:4200
```

The API must be running too. By default the app calls `https://localhost:44350/api/`.

### Change the API address

Edit `src/environments/environment.ts` (production build) and `src/environments/environment.development.ts` (`ng serve`):

```ts
export const environment = {
  apiUrl: 'https://localhost:44350/api/',   // the API
  imageUrl: 'https://localhost:44350/'      // where product images are served from
};
```

**Change both values before you deploy.** The API must also allow this site's address in its CORS settings **with credentials**, because login uses a cookie.

### Build and run with SSR

```bash
npm run build              # output in dist/client
npm run serve:ssr:client   # runs the SSR server (node dist/client/server/server.mjs)
```

## Project structure

```
src/app
├── core/        navbar, footer, 404 page, small services (theme, browser/localStorage)
├── shared/      product card, skeleton, pager, order summary, models, helpers
├── home/        home page
├── shop/        shop list, product details, image zoom
├── basket/      basket page + basket service
├── checkout/    checkout summary page
└── identity/    login, register, activate, reset password + identity service
```

Rules used in the code: data loading and `localStorage` run only in the browser (SSR safe), the `async` pipe is used for streams (no subscription leaks), and every place where logic was fixed or added has a short comment starting with `AI:`.

## Known limits / what is still missing

- No order creation (needs an orders API).
- The login state in the UI is a simple flag in `localStorage`, because the API has no "who am I" endpoint. If the cookie expires the menu can still show "Logout" until the next request fails. A `GET Account/me` endpoint would fix this.
- No price filter and no "newest first" sort (the API does not support them).
- The Archivo font is loaded from Google Fonts.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm start` | dev server on port 4200 |
| `npm run build` | production build (with prerendering) |
