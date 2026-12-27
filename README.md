# CÉNTE — Premium Clothing E-commerce Demo

## Project overview
Interactive storefront demo for CÉNTE, a new clothing brand. The problem: a pre-launch brand needs a store that looks premium and actually works — browse, filter, search, bag — before committing to a full Shopify build.

## Features
- Campaign hero, collections, matching sets and product pages
- Filters, search, size selection and cart drawer with suggestions
- Wishlist and guest checkout flow (demo — no payments processed)
- Mobile and desktop responsive, no sideways scroll, no iOS input zoom

## Tech stack
HTML, CSS, JavaScript (self-contained `index.html` for GitHub Pages). Source edition: Next.js / TypeScript — see "Edit and rebuild" below.

## Installation / setup
Open `index.html` in a browser, or serve the folder: `python3 -m http.server 8000`.

## Live demo
[https://mousammohan.github.io/cente-demo/](https://mousammohan.github.io/cente-demo/)

---

# CÉNTE • Beyond the Ordinary

## Publish from an iPhone

1. In Files, tap the ZIP to extract it. Inside the extracted folder, find **index.html**. It contains the complete interactive demo including the images and film.
2. Open GitHub in Safari. Create a public repository, for example **cente**, with a README so the main branch exists. You can also use an empty site repository you already own. Check for an existing homepage before replacing it.
3. Choose **Add file → Upload files → choose your files**. Pick **index.html** in Files, keeping the name exactly as shown. Commit to the root of **main**. If controls are hidden, request the desktop website in Safari.
4. Under **Settings → Pages → Build and deployment**, select **Deploy from a branch**, **main** and **/(root)**. Save.
5. Once deployment finishes, use **Visit site** on that page. Try both opening buttons, a size selection and the bag. Use the hosted URL to test interactions. The iOS Files preview may suppress JavaScript.

Only the HTML file is required on GitHub Pages. Keep the ZIP as your editable backup. Uploading the ZIP itself will not publish the site. No GitHub deployment or account credentials are included.

## Edit and rebuild

Use Node.js 22.13+ with npm. From this directory run these commands.

- `npm install` to install project dependencies.
- `npm run dev` for local Next.js development, including the demo API.
- `npm run typecheck` to check the TypeScript source.
- `npm run pages` to rebuild the self-contained HTML in this directory. Replace the previous file in your Pages repository and commit.
- `npm run build` followed by `npm start` for a server deployment of the Next.js project.

The HTML file is generated. Make edits in the source before rebuilding.

| File | Purpose |
| --- | --- |
| app/Store.tsx | Header, campaign slides, products, filters, stories, cart and drawers |
| app/catalog.ts | Products, colourways, demo prices, outfits and markets |
| app/Logo.tsx and public/*.svg | CÉNTE vector marks and favicon |
| app/globals.css | Typography, layout, interaction and motion |
| public/a | Optimised media, including the atelier-mobile and atelier-wide covers |
| pages.tsx and export-pages.mjs | Portable GitHub Pages entry and bundler |
| app/api/store/route.ts | Server handler for the optional commerce service |

## Demo boundaries

The site opens without a login. Wishlists, bag contents, recent activity and preferences are local to the browser. Product photography, size charts, pricing, regional conversion and bestseller ordering are illustrative. The model's styling is campaign imagery. Individual garments shown in the photograph may be outside the catalogue. No inventory is reserved, no accounts or shipments are created, and no payments or newsletter registrations are processed.

The Pages build never sends checkout or newsletter data. It runs client-side selection and email checks only. For a live store, run the server edition and connect a trusted HTTPS service with server-only CENTE_COMMERCE_URL and CENTE_COMMERCE_TOKEN environment variables. Never include credentials in client code or the repository. The adapter posts a newsletter request with email and consent or a checkout request with variant lines and a market index. Each line contains product id, colour index c, size and quantity q. The service must map these to real SKUs, recalculate prices, check real stock and handle taxes and shipping. It must return a verified HTTPS checkout URL in the url field or a confirmed subscribed boolean. Configure real account, tracking and customer support services, update all illustrative information and policies, review accessibility and test on real devices before accepting orders.

[GitHub upload instructions](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [GitHub Pages publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
