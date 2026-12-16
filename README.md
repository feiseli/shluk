# Shluk · שלוק

[Visit Shluk](https://shluk.app) · [Download the offline demo](https://github.com/feiseli/shluk/archive/refs/heads/main.zip) · [Read the comparison code](compare.js)

Shluk helps shoppers in Israel compare spirits prices across retailers in Hebrew and English. Pick a bottle and size, compare up to three offers, then follow the link to the retailer.

**Which shop is cheapest?** In this example, Pier wins for 500 ml. For 700 ml, the same shop costs ₪19.10 more than Cove. Sorting by price before checking the bottle size would send a shopper to the wrong store.

![Fictional comparison showing how the cheapest shop changes with bottle size](comparison.svg)

## Try it offline

Download and unzip the project, then open **index.html** in a browser. Switch from 700 ml to 500 ml and select **עברית** to see the same ranking in a right-to-left layout. All data stays local. The demo uses fictional listings and runs without dependencies or credentials.

To run the tests with Node.js 22, use `node --test` from the project directory.

## From eight listings to three offers

The [sample feed](sample.js) contains one snapshot. Each shop has a stable name and every price is for a single bottle before shipping.

| Step | Decision | Rows left |
| --- | --- | ---: |
| Identify the product | Map known Hebrew and English aliases to one ID. Leave the unrecognized Reserve edition out. | 7 |
| Select 700 ml | Treat 70 cl, 0.7 L and 700 מ״ל as equivalent. Exclude the three smaller bottles. | 4 |
| Rank distinct shops | Compare integer agorot, break ties by shop name and keep the lowest three prices. | 3 |

[Tests](compare.test.js) also cover duplicate offers, malformed prices and missing sizes. Try changing Dune’s 700 ml price to ₪110 in the sample feed and refreshing the page. Dune should move to first place for 700 ml while the 500 ml results stay unchanged.

## How the live site works

```mermaid
flowchart TD
  A[Reviewed retailer listings] --> B[Supabase PostgreSQL]
  B --> C[Public catalog snapshot]
  C --> D[Cloudflare Pages Worker]
  D --> E[Hebrew HTML and catalog JSON]
  E --> F[Bilingual storefront]
  B --> G[Signed-in requests]
  G --> F
```

**Product identity and search.** A bottle has a permanent page. A shared link can select a size while the canonical URL groups sizes under one product. Server-rendered Hebrew pages let visitors and crawlers read the catalog before the interactive storefront loads.

**Freshness and privacy.** Guest HTML and JSON use a common public snapshot. Concurrent requests can share a pending read, reducing repeated database work. A cached snapshot can lag a price change, so the retailer remains the place to confirm the final price. Signed-in requests bypass the shared catalog caches.

**Language and layout.** The storefront remembers language choices. Switching to Hebrew changes the reading direction while product identifiers and numeric amounts remain stable.

## Scope

This repository contains an independent implementation of the comparison example. The live application, retailer integrations, operational data and deployment history remain private.
