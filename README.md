# Fama's Bakery

React, Vite, Tailwind CSS, Three.js and Motion. No backend, no paid services.

## Editing the site

Everything you will want to change is in **`src/config/bakery.config.ts`**:

| What | Where |
| --- | --- |
| WhatsApp number, social links, opening hours, delivery note | `business` |
| Prices, pack sizes, names, descriptions | `products` |
| Which three products are featured | `bestSellers` |
| Your story | `story` |
| Customer reviews | `testimonials` |

WhatsApp messages are built from the same file, so a price changed here also changes in the message customers send.

To swap a product photo, export it as a square WebP at 480, 800, 1200 and 1600 px and replace the four files in `public/images/products/` that start with that product's `id`.

## Before you launch

1. Replace the WhatsApp number (`923001234567` is a placeholder).
2. Set your real prices.
3. Put in your real Instagram, Facebook and TikTok links, or set any of them to `""` to hide it.
4. Replace the sample reviews and story with your own words.
5. Once you have a domain, set `siteUrl` in the config and the full `og:image` address in `index.html`.

## Commands

```bash
npm install
npm run dev      # work on it locally
npm run build    # creates dist/, upload the whole folder to any static host
```

## The 3D hero

`src/three/` holds the scene. Capable devices get the live WebGL cake. Slow phones, data saver, reduced motion and browsers without WebGL get pre-rendered layers of the same scene, positioned from the same file (`heroLayout.json`).

To test a version, add `?hero=3d`, `?hero=3d-settled` or `?hero=still` to the address.
