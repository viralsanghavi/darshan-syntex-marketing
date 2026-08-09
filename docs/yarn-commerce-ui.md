# Yarn Commerce UI — Component Inventory & Page Specification

**Status:** design document for review. No application code written yet.
**Target repo:** this one (Next.js 16 App Router, React 19, Tailwind v4, shadcn/ui).
**Data layer decision:** route handlers over a mock DB (see §6).

---

## 0. How to read this document, and the one fork it can't resolve

The source spec describes a **D2C craft-yarn shop** — skeins, dye lots, needle sizes, gauge swatches, guest checkout, Apple Pay. This repo is a **B2B manufacturer marketing site** for Darshan Group: twisted and fancy polyester/nylon/viscose sold to mills, with an "Enquire" CTA and no commerce anywhere.

Every UX *tactic* in the spec transfers. The *commerce model* does not. Rather than pick for you, this document uses the D2C structure as its spine and marks each place where the B2B reading diverges:

> **B2B variant** — what this element becomes if Darshan sells to mills rather than to knitters.

The divergences are concentrated in about six places (CTA, cart, stock language, spec fields, price display, checkout). Everything else — the layout system, the filtering architecture, the component inventory, the data contract — is identical either way. **You can commit to building §1–§5 before deciding the fork.**

---

## 1. What already exists (build on this, don't reinvent)

### 1.1 Design tokens — `app/globals.css`

Light and dark are both fully defined. Consume tokens through Tailwind utilities (`bg-background`, `text-muted-foreground`, `border-border`); never hardcode a hex or an `oklch()` in a component.

| Token | Value (light) | Role in commerce UI |
| --- | --- | --- |
| `--background` | `oklch(0.978 0.0015 210)` | Grey page ground |
| `--foreground` | `oklch(0.196 0.012 200)` | Ink body text |
| `--accent` / `--brand-sea` | `oklch(0.478 0.093 168)` | Primary CTA, active filter chips, focus ring, price emphasis |
| `--brand-sea-light` | `oklch(0.76 0.095 168)` | Accent text **on ink** — the base sea is only 2.9:1 there |
| `--brand-ink` (`bg-ink`) | `oklch(0.196 0.012 200)` | Inverted sections (footer, group-companies band) |
| `--secondary` | `oklch(0.945 0.003 210)` | Card fill, filter-panel ground, input backgrounds |
| `--muted-foreground` | `oklch(0.482 0.008 210)` | Eyebrows, spec labels, metadata |
| `--border` | `oklch(0.896 0.004 210)` | Hairline rules — the site's dominant structural device |
| `--destructive` | `oklch(0.577 0.245 27.325)` | Low-stock and error states **only** — stays red |
| `--radius` | `0.25rem` | Effectively square. See §7.2. |

Extra theme colors already mapped: `sea`, `sea-deep`, `sea-light`, `ink`.

**Palette is sea green + grey.** Neutrals sit at near-zero chroma on hue 210 so they read as true grey; the sea green is the only saturated colour in the chrome. Verified contrast: sea on white label 6.01:1, sea on grey ground 5.89:1, sea-light on ink 8.84:1. In dark theme `--accent-foreground` is **ink, not white** — the lighter dark-theme sea only reaches 3.05:1 against white.

### 1.2 Typography

- `font-serif` → **Fraunces**, loaded in `app/layout.tsx`. Used for all display headings, product names, and stat numerals.
- `font-sans` → **Inter**. Body, UI chrome, form labels.
- `font-mono` → declared in `@theme` as `'Geist Mono'` but **never loaded via `next/font`**. Existing usage (`page.tsx:145` product numerals, `:267` phone numbers) silently falls back to a system mono. Technical spec tables want a real mono for figure alignment — **see §7.4.**

Established heading rhythm: eyebrow (`text-xs uppercase tracking-[0.25em] text-muted-foreground`, prefixed `—`) → serif display heading → body in `text-muted-foreground`.

### 1.3 Layout idioms to inherit

```
Page container      mx-auto max-w-7xl px-6 lg:px-10
Full-bleed media    mx-auto max-w-[100rem] px-6 lg:px-10
Section rhythm      border-t border-border · py-24 lg:py-32
Card grid           grid gap-px bg-border  → children bg-background   (hairline dividers, no shadows)
Hover on surfaces   transition-colors hover:bg-secondary/60
Stagger             <Reveal delay={i * 100}>
```

The site has **no shadows and no rounded cards.** Surfaces are separated by 1px borders and background shifts. Any commerce component that arrives with a default card shadow must be de-styled to match.

### 1.4 Existing components

| Component | File | Reuse in commerce UI |
| --- | --- | --- |
| `SiteHeader` | `components/site-header.tsx` | **Extend** — see §3.1 |
| `BrandMark` / `BrandLockup` | `components/brand-mark.tsx` | Header, footer, empty states |
| `DuotoneImage` | `components/duotone-image.tsx` | Editorial imagery only — **conflicts with product photography, see §7.1** |
| `Reveal` | `components/reveal.tsx` | Scroll-in for home sections. **Do not** use on PLP results — see §4.3 |
| `YarnFilm` | `components/yarn-film.tsx` | Home only; scroll-driven brand film |
| `IndiaNetwork`, `Leadership` | | Home/about only |
| `useIsMobile` | `hooks/use-mobile.ts` | Drives drawer-vs-sidebar filter switch |
| `useScrollProgress` | `hooks/use-scroll-progress.ts` | Existing film; also usable for a checkout progress bar |
| `ThemeProvider` | `components/theme-provider.tsx` | Exists but **is not mounted** in `app/layout.tsx` — see §7.3 |

### 1.5 shadcn/ui primitives already installed

All present under `components/ui/`, so **no new dependencies are needed** for anything in this document:

`accordion` `badge` `button` `carousel` `checkbox` `collapsible` `command` `dialog` `drawer` `dropdown-menu` `form` `input` `label` `navigation-menu` `popover` `radio-group` `scroll-area` `select` `separator` `sheet` `skeleton` `slider` `sonner` `table` `tabs` `toggle-group` `tooltip` `breadcrumb` `pagination` `aspect-ratio` `progress`

Supporting libs in `package.json`: `react-hook-form` + `zod` + `@hookform/resolvers` (forms), `vaul` (drawer), `cmdk` (search), `embla-carousel-react` (gallery), `next-themes`, `lucide-react`.

---

## 2. Component inventory

New components, grouped by layer. Paths follow the existing flat convention (`components/*.tsx`, kebab-case, named exports).

### 2.1 Primitives — pure presentation, no data fetching

| Component | File | Props (sketch) | Built from | Notes |
| --- | --- | --- | --- | --- |
| `PriceTag` | `price-tag.tsx` | `{ amount, currency, compareAt?, unit? }` | — | Single formatting authority. `Intl.NumberFormat`. `unit` renders "/ skein" or "/ kg". |
| `WeightBadge` | `weight-badge.tsx` | `{ weight: 0..7 }` | `badge` + `tooltip` | Standard Yarn Weight numeral in a square; tooltip gives the name ("4 — Medium / Worsted"). Numeral in serif. |
| `ColorSwatch` | `color-swatch.tsx` | `{ hex, name, selected, disabled, size }` | `button` | Square, 1px border, crimson ring when selected. **`aria-label` carries the color name — never color alone.** |
| `StockPill` | `stock-pill.tsx` | `{ qty, dyeLot?, threshold }` | `badge` | Three states: in stock (muted), low (`text-destructive`, "Only 3 left in dye lot #4471"), out (struck, muted). |
| `SpecGrid` | `spec-grid.tsx` | `{ specs: {label, value, hint?}[] }` | `tooltip` + `separator` | Two-column definition grid, hairline rules. Labels `text-muted-foreground text-xs uppercase tracking-widest`, values mono. |
| `FiberBar` | `fiber-bar.tsx` | `{ composition: {fiber, pct}[] }` | — | Horizontal 100% stacked bar for "70% Merino / 30% Silk". Text always accompanies it. |
| `QuantityStepper` | `quantity-stepper.tsx` | `{ value, onChange, min, max, step }` | `button` + `input` | `type="number"` + `inputMode="numeric"`. B2B: `step` = carton/MOQ multiple. |
| `EmptyState` | `empty-state.tsx` | `{ icon, title, body, action }` | `empty` | Zero filter results, empty cart. Uses `BrandMark` at low opacity. |

### 2.2 Product components

| Component | File | Props (sketch) | Built from | Notes |
| --- | --- | --- | --- | --- |
| `ProductCard` | `product-card.tsx` | `{ product, priority? }` | `aspect-ratio` | Hover swaps hero → texture macro (§4.3). Composes `PriceTag`, `WeightBadge`, `ColorSwatch` row. |
| `ProductCardSkeleton` | `product-card.tsx` | `{ count? }` | `skeleton` | Exact same box model as the card — no layout shift on filter change. |
| `ProductGrid` | `product-grid.tsx` | `{ products, loading }` | — | `gap-px bg-border` hairline grid, 2/3/4 cols. Owns the loading→loaded swap. |
| `ProductGallery` | `product-gallery.tsx` | `{ media, activeColorway }` | `carousel` + `dialog` | Thumbnail rail (vertical ≥lg, horizontal below). Click → lightbox zoom. Re-syncs when colorway changes. |
| `ColorwayPicker` | `colorway-picker.tsx` | `{ colorways, value, onChange }` | `ColorSwatch` + `radio-group` | Radio semantics, roving tabindex. Selection drives gallery, price, stock, and the `?color=` URL param. |
| `TechnicalSpecs` | `technical-specs.tsx` | `{ product }` | `SpecGrid` + `accordion` | Open by default ≥md; accordion below. Yardage, grams, needle, hook, gauge, care, origin. |
| `CareIcons` | `care-icons.tsx` | `{ codes }` | `tooltip` | Standard textile care glyphs; every glyph has a text label beside or beneath it. |
| `RelatedProducts` | `related-products.tsx` | `{ productIds, title }` | `ProductCard` | Cross-sell rail. Also serves "patterns that use this yarn". |

### 2.3 Catalog / filtering

| Component | File | Props (sketch) | Built from | Notes |
| --- | --- | --- | --- | --- |
| `FilterPanel` | `filter-panel.tsx` | `{ facets, value, onChange }` | `accordion` + `checkbox` + `slider` | Sidebar ≥lg, inside `FilterDrawer` below. Facet groups per §4.2. |
| `FilterDrawer` | `filter-drawer.tsx` | `{ children, activeCount }` | `drawer` (vaul) | Mobile. Sticky "Show 42 results" footer button. |
| `ActiveFilterChips` | `active-filter-chips.tsx` | `{ value, onRemove, onClear }` | `badge` + `button` | Above the grid. Each chip removable; "Clear all" at the end. |
| `SortSelect` | `sort-select.tsx` | `{ value, onChange }` | `select` | Featured / price ↑↓ / newest / weight. |
| `ColorFamilyFilter` | `color-family-filter.tsx` | `{ families, value, onChange }` | `toggle-group` | Swatch grid, multi-select. **Name + checkmark, not color alone.** |
| `useProductFilters` | `hooks/use-product-filters.ts` | — | `nuqs`-free, `useSearchParams` | Single source of truth: URL ⟷ filter state. Shareable, back-button correct. Debounces 250ms. |

### 2.4 Cart & commerce *(D2C fork only)*

| Component | File | Built from | Notes |
| --- | --- | --- | --- |
| `MiniCartSheet` | `mini-cart-sheet.tsx` | `sheet` | Slide-out; never navigates away. Opens on add, focus moves to the panel heading. |
| `CartLineItem` | `cart-line-item.tsx` | `QuantityStepper` | Shows colorway **and dye lot** — two lots of one colorway are distinct lines. |
| `CartSummary` | `cart-summary.tsx` | `separator` | Subtotal, shipping estimate, free-shipping progress via `progress`. |
| `CheckoutStepper` | `checkout-stepper.tsx` | `progress` + `breadcrumb` | Cart → Shipping → Payment. `aria-current="step"`. |
| `AddToCartButton` | `add-to-cart-button.tsx` | `button` + `sonner` | Idle / pending / added states. Disabled when out of stock, with the reason in text. |

> **B2B variant** — this whole group collapses to two components: `RequestQuoteDialog` (`dialog` + `form` + `zod`: product, colorway/shade, quantity in kg, delivery city, contact) and `SampleCardRequest`. No cart, no checkout, no payment. `AddToCartButton` → `RequestQuoteButton`. The PLP/PDP above are unchanged apart from the CTA.

### 2.5 Global chrome

| Component | File | Built from | Notes |
| --- | --- | --- | --- |
| `ShopNav` | `shop-nav.tsx` | `navigation-menu` | Mega-menu: Shop by Fiber / by Weight / Patterns & Kits / Accessories. |
| `SearchCommand` | `search-command.tsx` | `command` (cmdk) + `dialog` | ⌘K. Grouped suggestions: products, colors, fibers. Debounced against `/api/search`. |
| `SiteFooter` | `site-footer.tsx` | — | Extracted from the inline footer in `app/page.tsx:299`. Adds trust signals + newsletter. |
| `NewsletterForm` | `newsletter-form.tsx` | `form` + `input` + `sonner` | `react-hook-form` + `zod`. Inline success, no page nav. |
| `TrustBar` | `trust-bar.tsx` | — | Shipping / returns / secure payment. B2B: certifications, MOQ, lead time. |

**Total: 30 new components, 1 new hook, 0 new dependencies.**

---

## 3. Global elements

### 3.1 Header — extend, don't replace

`SiteHeader` today is a sticky marketing nav with anchor links and a hardcoded `NAV` array (`site-header.tsx:10`). It already handles scroll-shadow state, a mobile sheet, and body-scroll locking — keep all of it.

Changes:
1. `NAV` becomes route links (`/shop/fiber/...`) alongside the existing anchors. Anchor links only work on `/`; **the current implementation would break on a `/shop` route** — resolve hrefs against the pathname.
2. Add `ShopNav` mega-menu at `lg:`; fold its groups into the existing mobile sheet as `collapsible` sections.
3. Utility cluster right of the nav: search (⌘K trigger), account, cart count badge.
4. The existing "Enquire" button stays — it's the B2B path, and it survives the fork as the secondary CTA.

Sticky offset: header is `py-4` + content ≈ **65px**. Any sticky PDP rail or filter sidebar must use `top-[65px]`; define it once as a CSS var rather than repeating the magic number.

### 3.2 Footer

Extract `app/page.tsx:299–308` into `SiteFooter` unchanged, then add above the existing row: four link columns, `TrustBar`, `NewsletterForm` ("10% off your first skein" — B2B: "Request our shade card"), and social links (Instagram/Pinterest). The giant `BrandMark` block (`page.tsx:311`) stays last on every page.

---

## 4. Page specifications

### 4.1 Home — `app/page.tsx`

The existing page is a strong marketing narrative. Commerce needs three inserts, not a rewrite:

| Position | Section | Implementation |
| --- | --- | --- |
| After hero | **Curated collections** | 3–4 `Reveal`-staggered cards in the `gap-px bg-border` grid. "Beginner Friendly" / "Hand-Dyed Indies" / "Sweater Quantities". B2B: "Apparel" / "Home Textiles" / "Technical". |
| Replacing `PRODUCTS` block (`page.tsx:127`) | **Shop entry** | Keep the editorial three-fiber layout, but each card links into a pre-filtered PLP: `/shop?fiber=polyester`. |
| Before contact | **Community proof** | Instagram/maker grid. Static-render the images; do **not** ship a third-party embed script — it would break the palette and add render-blocking JS. B2B: client logos + `IndiaNetwork` (already built). |

Hero CTA changes from anchor-scroll to a single routed CTA ("Shop the Fall Alpaca Collection" / B2B: "Browse the catalogue"). Everything else — `YarnFilm`, `IndiaNetwork`, `Leadership` — stays.

### 4.2 Product listing — `app/shop/page.tsx` (+ `app/shop/[...facets]/page.tsx`)

**Layout**

```
┌────────────────────────────────────────────────────────┐
│ Breadcrumb · H1 (serif) · result count                  │
│ ActiveFilterChips                          SortSelect   │
├──────────────┬─────────────────────────────────────────┤
│ FilterPanel  │ ProductGrid                             │
│ (sticky,     │  2 col (sm) / 3 (md) / 4 (xl)           │
│  lg and up)  │  gap-px bg-border                       │
│  w-64        │                                          │
└──────────────┴─────────────────────────────────────────┘
        below lg: FilterDrawer, triggered by a sticky bar
```

**Facet groups** (accordion; first three open by default)

| Facet | Control | Behavior |
| --- | --- | --- |
| Color family | `ColorFamilyFilter` swatch grid | Multi-select |
| Yarn weight | Checkbox list, 0–7 with names | Multi-select; `WeightBadge` inline |
| Fiber content | Checkbox list, grouped natural/synthetic/blend | Multi-select |
| Price | `slider` range | Debounced 250ms |
| Brand | Checkbox + inline search when >10 | Multi-select |
| Availability | Checkbox | "In stock only" |

> **B2B variant** — facets become: application (apparel/home/technical), fiber, denier range, ply, twist type (S/Z), luster (bright/semi-dull/dull), finish. Price becomes a per-kg indicative band or is dropped entirely in favor of "Request pricing".

**Filtering contract (the critical UX behavior)**

- Multi-select **within** a group is `OR`; **across** groups is `AND`.
- Filter state lives in the URL (`?fiber=merino,silk&weight=4&price=10-40`), owned by `useProductFilters`.
- **No full page reload and no full-page spinner.** On change: fade the grid to `opacity-60 pointer-events-none`, fetch, swap. Facet counts update from the response; a facet that would yield zero results renders disabled with a `(0)`, never disappears — vanishing controls destroy the user's mental model.
- Each facet group is a `<fieldset>` with a `<legend>`; result count announced via `aria-live="polite"`.
- Zero results → `EmptyState` naming the narrowest active filter and offering to drop it.

**Pagination:** "Load more" (`button` + `pagination` fallback links for crawlers). Infinite scroll is rejected — it breaks footer access and back-button position restoration.

### 4.3 Product card interaction

The spec's hover image-swap, made concrete:

- Two `<Image>` layers in an `aspect-ratio` box. Second (texture macro) is `opacity-0`, transitions to `opacity-100` on `group-hover` **and `group-focus-within`** — keyboard users get it too.
- **Touch has no hover**: below `md`, render the texture shot as a second `carousel` slide instead. `useIsMobile` gates this.
- `prefers-reduced-motion` → no cross-fade, second image on focus/tap only.
- First 4 cards get `priority`; the rest lazy-load.
- **Do not wrap cards in `Reveal`.** Scroll-triggered fade-in on a filtered result grid means results appear blank after a filter change until scrolled — the reveal already fired. Reserve `Reveal` for the marketing pages.

### 4.4 Product detail — `app/shop/[slug]/page.tsx`

**Layout** — `grid md:grid-cols-12`, gallery `md:col-span-7`, info rail `md:col-span-5` sticky at `top-[65px]`.

**Info rail order** (this order is the conversion path — don't shuffle it):

1. Breadcrumb → brand eyebrow (`text-xs uppercase tracking-[0.25em]`)
2. `h1` product name, `font-serif text-4xl md:text-5xl`
3. `PriceTag` + `FiberBar` + `WeightBadge`
4. `ColorwayPicker` — selected color name rendered **as text** beside the label
5. `StockPill` — dye-lot warning lives here
6. `QuantityStepper` + `AddToCartButton` *(B2B: `RequestQuoteButton`)*
7. Delivery estimate + returns line
8. `TechnicalSpecs`
9. `CareIcons`
10. `RelatedProducts` — "Patterns that use this yarn", "Complete the project"

**Colorway selection** updates gallery, price, stock, and `?color=` — via `router.replace` with `scroll: false`, so the back button returns to the previous *product*, not through every swatch the user tried.

**Dye lots — the trust mechanism.** A knitter buying 8 skeins needs them from one lot or the sweater will band. So: per-lot stock, not per-colorway. When the requested quantity exceeds the largest single lot, surface it *before* add-to-cart: *"We have 6 in dye lot #4471 and 4 in #4802. Colors may vary slightly between lots."* This is the single highest-trust element on the page and it must be driven by real inventory state (§6), never hardcoded.

> **B2B variant** — dye lot → **batch/shade lot** with the same logic and higher stakes (a mill matching a production run). Specs become denier, ply, TPM, shade card reference, MOQ, lead time. Price → "Indicative — request quote".

**Structured data:** emit `Product` + `Offer` JSON-LD from the server component.

### 4.5 Cart & checkout *(D2C fork only)*

- `MiniCartSheet` on add — never a page redirect.
- `/cart` full page: line items grouped by dye lot, `CartSummary`, guest-checkout-first.
- `/checkout`: `CheckoutStepper`, guest by default with account creation *offered after* purchase, wallet buttons above the fold, address form via `react-hook-form` + `zod`.
- **This document does not specify a payment integration.** Wallet buttons are UI placeholders until a provider is chosen; that's a separate decision with security implications.

> **B2B variant** — replaced entirely by `RequestQuoteDialog` writing to an enquiries endpoint, plus an email notification. No payment surface at all.

---

## 5. Accessibility requirements

Non-negotiable, because the product is *color* and a meaningful share of users can't rely on it:

1. **Every color is named in text.** Swatches carry `aria-label`, selected state renders the name, alt text describes the color ("Skein of worsted merino in deep forest green"). Never color-as-only-signal.
2. Filters: `fieldset`/`legend`, native `checkbox`/`radio` semantics from the shadcn primitives, result count in `aria-live="polite"`.
3. Focus is always visible — `--ring` is crimson at `oklch(0.472 0.176 27.5)`; verify 3:1 against both `--background` and `--secondary`.
4. Contrast: `--muted-foreground` on `--background` measures ≈ 4.6:1 — passes AA for body but **fails AAA and is marginal at `text-xs`**. Spec labels at `text-xs` should use `--foreground`, not muted.
5. Sheet/drawer/dialog: focus trap, `Esc` to close, focus returns to the trigger (shadcn handles this — don't bypass it with custom state).
6. All motion respects `prefers-reduced-motion`; the pattern is already established in `globals.css:165`.
7. Semantic landmarks: one `h1` per page, `nav`/`main`/`aside` used honestly.

---

## 6. Data layer — route handlers + mock DB

Per the decision: filters and stock cross a real API boundary, so swapping in a live backend later is a change of one module.

```
lib/db/
  products.ts     PRODUCTS: Product[]  — 24–36 realistic records
  colorways.ts    per-product colorways with hex + per-dye-lot stock
  facets.ts       facet definitions + derived counts
  query.ts        filterProducts(query): pure, unit-testable
app/api/
  products/route.ts          GET  ?fiber=&weight=&color=&price=&sort=&page=
  products/[slug]/route.ts   GET  single product + colorways + lots
  facets/route.ts            GET  facet list with live counts for a given filter set
  search/route.ts            GET  ?q=  typeahead
  cart/route.ts              GET|POST|PATCH|DELETE   (D2C fork)
  enquiries/route.ts         POST  quote request      (B2B fork)
```

**Types** (`lib/types.ts`, shared by server and client — one definition, no duplication):

```ts
type YarnWeight = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

type Product = {
  id: string
  slug: string
  name: string
  brand: string
  composition: { fiber: string; pct: number }[]
  weight: YarnWeight
  yardage: number        // yards per skein
  grams: number
  needleSizeMm: [number, number]
  hookSizeMm: [number, number]
  gauge: { stitches: number; rows: number; overCm: number }
  care: CareCode[]
  priceCents: number
  currency: string
  colorways: Colorway[]
  media: Media[]
  relatedPatternIds: string[]
}

type Colorway = {
  id: string
  name: string           // always rendered as text
  hex: string            // display only, never the sole signal
  family: ColorFamily
  lots: { dyeLot: string; qty: number }[]
}
```

> **B2B variant** — `Product` gains `denier`, `ply`, `tpm`, `twist: 'S' | 'Z'`, `luster`, `moqKg`, `leadTimeDays`; `priceCents` becomes optional and `gauge`/`needleSizeMm`/`hookSizeMm` drop out.

**Contract rules**

- `filterProducts` is pure and lives apart from the route handler, so the same function can run server-side for SSR'd first paint and be unit-tested directly.
- Every response returns `{ products, total, facets }` — facet counts always reflect the *current* filter set, which is what keeps disabled-with-count facets honest.
- Stock is computed from lots, never stored as a scalar.
- Route handlers validate query params with `zod` and return 400 on malformed input rather than silently returning everything.

---

## 7. Design-system collisions — decisions needed before implementation

These are real conflicts between the spec and the current system. Each needs a call from you.

### 7.1 ~~`DuotoneImage` vs. product photography~~ — RESOLVED

**Decided and implemented.** `DuotoneImage` stripped photos to grayscale and re-tinted them with the brand accent, so no photograph on the site was ever in its own colours. That is incompatible with selling yarn — the product *is* colour.

The tint is gone entirely, not split. `components/duotone-image.tsx` was replaced by `components/site-image.tsx` (`SiteImage`), which renders true colour on a `bg-secondary` ground; the `intensity` prop is removed. The `grayscale-[0.15]` on leadership portraits went too. Palette discipline is now held by the *surroundings* — grey ground, sea green reserved for chrome and CTAs — which leaves photography the only saturated thing on the page, exactly what the spec asks for.

Verified by sampling rendered pixels of the hero: average RGB `[130, 89, 82]`, green dominance `−41` (natural warm tones, no tint).

### 7.2 `--radius: 0.25rem`

Near-square is right for an editorial marketing site. It reads austere on commerce controls (swatches, chips, wallet buttons). Recommendation: keep it globally — the austerity *is* the brand — but let `ColorSwatch` be fully square (`rounded-none`) so swatches read as material samples rather than as buttons.

### 7.3 `ThemeProvider` is not mounted

`components/theme-provider.tsx` exists and `next-themes` is installed, but `app/layout.tsx` never renders the provider, so the fully-specified `.dark` palette is unreachable. Either mount it and add a toggle, or delete the dead component — but decide, because product photography needs a known ground color for its `bg-secondary` treatment.

### 7.4 `font-mono` is declared but never loaded

`--font-mono: 'Geist Mono'` is mapped in `@theme` (`globals.css:92`) with no corresponding `next/font` load, so `font-mono` currently falls back to a system mono. Spec tables and price/yardage figures want tabular alignment. Fix: load Geist Mono via `next/font` alongside Inter and Fraunces, or repoint `--font-mono` at a font actually present.

### 7.5 Anchor navigation breaks off-homepage

`SiteHeader`'s `NAV` is bare anchors (`#about`, `#products`). On `/shop` or `/shop/[slug]` these resolve against the wrong document and do nothing. Must become `/#about` or route links before any second page ships.

---

## 8. Suggested build order

| Phase | Contents | Unblocks |
| --- | --- | --- |
| 0 | Resolve §7 (esp. 7.1 and the D2C/B2B fork) | Everything |
| 1 | `lib/types.ts`, `lib/db/*`, `app/api/products` + `facets` | All UI work, testable alone |
| 2 | Primitives (§2.1) + `ProductCard`/`ProductGrid` | Renders against real data |
| 3 | PLP: `FilterPanel`, `useProductFilters`, drawer, chips, sort | The spec's highest-value surface |
| 4 | PDP: gallery, colorway picker, specs, dye-lot logic | Conversion surface |
| 5 | Fork-specific: cart + checkout **or** quote request | |
| 6 | Header/footer extension, search, home inserts | Ties it together |
| 7 | a11y audit (§5), Lighthouse, keyboard pass | |

Phases 1–4 are identical under either fork.

---

## 9. Open questions

1. **The fork itself** — D2C shop, B2B catalogue, or both (shop at `/shop`, marketing at `/`)? Everything in §4.5 and parts of §2.4 depend on it.
2. Real product data, or invented-but-plausible records for the mock DB? If Darshan has an actual product list, phase 1 should model it directly.
3. Currency and locale — site is `locale: 'en_IN'`; is pricing INR, USD, or both?
4. Are patterns/kits real inventory or a future section? It's in the spec's nav but has no data model here yet.
5. Payment provider, if D2C — needed before checkout is more than a mockup.
