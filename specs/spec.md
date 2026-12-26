# Spec: Versalo landing page

Status: implemented (redesign, version 3: long-form sales page). Source of truth for what the page must do. Every
requirement has an ID, and every ID is covered by an automated test in
`tests/landing.spec.ts` or by a manual check listed in `specs/tasks.md`.

## Context

Versalo is a fictional product that translates a Shopify store into 30
languages in one click. This is a single landing page whose one job is to get a
Shopify store owner to leave a name and an email.

- Audience: Shopify store owners, mostly on a phone.
- Primary action: submit the signup form.
- Out of scope: a backend, storing leads, a real tag manager container, more pages.

## Functional requirements

| ID | Requirement | Acceptance criterion |
|----|-------------|----------------------|
| R1 | Headline | The only `<h1>` reads exactly `Sell in 30 languages by Friday`. |
| R2 | Benefits | Three benefit blocks, each with its own heading and copy. |
| R3 | Pricing | One pricing card that shows the plan name `Starter` and the price `$19/month`. |
| R4 | Form fields | A signup form with a `name` field and an `email` field, both labelled. |
| R5 | Name error | Submitting with an empty or whitespace-only name shows an error next to the name field. No success, no event. |
| R6 | Email error | Submitting with an invalid email shows an error next to the email field. No success, no event. |
| R7 | Success | A valid form shows a success message and the page does not reload or navigate. |
| R8 | Tracking | A successful signup runs exactly `window.dataLayer.push({event: "generate_lead", plan: "starter"})`, once per signup, never on a failed one, and once only if the form is submitted twice. |
| R9 | Metadata | `<title>`, meta description, `og:title`, `og:description`, `og:image` (absolute URL, 1200x630, resolves with 200) and `<link rel="canonical">` that equals the live URL. |
| R10 | Price by the CTA | The hero shows `Starter, $19/month` next to the primary call to action, which links to the signup form. |
| R11 | Language demo | EN / ES / FR controls change the demo product title, description and button label. The block is labelled "Demo". |
| R12 | Demo is inert | Nothing in the demo pushes to `dataLayer`, fires `generate_lead` or submits anything. It contains no form controls and no links. |

| R13 | One action | Every call to action (header, hero, skip link) leads to the single signup form. All links stay on the page. One form, one pricing card. |
| R14 | How it works | Three steps (Today, Tomorrow, Friday) that explain the headline's promise. |
| R15 | Languages | The 30 languages are listed by name in their own script, each with a `lang` attribute, right-to-left ones with `dir="rtl"`. |
| R16 | Sourced proof | The only figures on the page (76% and 40%) name their source next to them. No testimonials, ratings, customer counts or guarantees. |
| R17 | Questions | Five questions as native `<details>`, usable with the keyboard. |

## Non-functional requirements

| ID | Requirement | Acceptance criterion |
|----|-------------|----------------------|
| N1 | Mobile | At 390 px and 320 px `scrollWidth <= clientWidth` and no element extends past the viewport. On a phone the heading, price and CTA come before the demo. Switching the demo language does not move the rest of the page. |
| N2 | Speed | PageSpeed Insights mobile performance score >= 90 on the live URL. |
| N3 | Accessibility | Everything works with the keyboard alone in a logical tab order, focus is visible. Errors are tied to their field with `aria-describedby` and `aria-invalid`, the first invalid field gets focus, the success message is announced (`role="status"`), text contrast meets WCAG AA. |
| N4 | Delivery | Hosted on our own server at `versalo.useragent057.com` over HTTPS, code in a public repository, tests run in CI and before every deploy. |
| N5 | Analytics | Optional GA4 (`PUBLIC_GA_ID`). It must not cost N2: loaded after `load`, when idle. Consent mode v2, analytics cookies denied by default in the EEA/UK/CH until allowed. No overlay banner that could cover the form. |
| N6 | Reduced motion | With `prefers-reduced-motion: reduce` there is no smooth scrolling and no transition. |
| N7 | Assets | Local files only: one WebP product image under 20 KB with reserved width and height, SVG favicon, no web fonts, no libraries. |
| N8 | Sticky header | The header stays on screen with the call to action. Anchor targets and focused fields are never hidden under it (`scroll-padding-top`). |

## Design decisions

- **Astro, static output.** The page ships as one HTML file. No framework
  runtime reaches the browser.
- **Nothing third-party before first paint.** System font stack, inline CSS,
  one small inline script, SVG favicon. This is what keeps N2 safe: there is
  nothing to block rendering and no layout shift from late fonts. Google
  Analytics is the single third party and arrives after `load`.
- **Consent control lives in the footer, not in a fixed banner.** A fixed bar
  at the bottom of a 390 px screen would sit on top of the submit button.
- **Progressive enhancement for the form.** The HTML has `required` and
  `type="email"`, so the browser still validates if the script fails. The
  script turns native bubbles off (`noValidate`) and renders its own messages
  next to the fields.
- **The script is `is:inline`.** Astro would otherwise bundle and minify it;
  inline keeps the `dataLayer.push` call readable in the page source exactly as
  the brief words it.
- **`window.dataLayer` is created if missing** (`window.dataLayer ||= []`) so
  the push works with or without a GTM container on the page.
- **No lead is sent anywhere.** The brief asks for a success message and an
  event, not storage. The success copy does not promise an email.
- **Email rule:** `something@domain.tld` with no spaces and a TLD of 2+
  characters. Deliberately simple: the real proof of an address is a
  confirmation email, not a regex.

## Redesign (version 2)

Audience sharpened to Shopify merchants weighing international expansion.
Viewed from four sides:

- **Marketing.** The promise (headline), the proof (a product page changing
  language) and the cost (`Starter, $19/month`) are all visible before any
  scrolling on desktop. Three benefits map to translation, discoverability and
  brand control. No testimonials, numbers or guarantees: the product is
  fictional and there is nothing true to cite.
- **UI.** Serif headlines from the system stack (Iowan Old Style, Palatino,
  Georgia), white canvas, forest-green text `#0f2e22`, emerald action
  `#047857`, mint surfaces `#eef8f2`. One filled button style on the page.
- **UX.** One conversion action. The header link and the hero button both lead
  to the same form. The demo's "Add to cart" is a styled label, not a button,
  so it cannot be mistaken for the page's action and adds no tab stop.
- **Engineering.** The demo copy lives in `data-*` attributes rendered by
  Astro, so the script is 20 lines and needs no JSON. Invisible copies of
  every translation share the grid cell with the visible text, so the block is
  as tall as the longest one in any font (a fixed min-height broke on Linux
  fonts in CI).

Not done, on purpose: no web fonts (the serif differs per platform), no real
photograph (the product image is a drawn SVG exported to WebP, 3.5 KB).

## Long-form sales page (version 3)

The page grew from three screens to a full sales argument. The brief's
requirements are unchanged and still tested one by one; everything added sits
around them.

Order of the argument: promise and price (hero) → range (30 languages by
name) → why it matters (sourced figures) → what you get (the three benefits) →
how fast (three steps to Friday) → why this and not manual work (comparison) →
objections (questions) → price and form.

- **Still exactly three benefit blocks.** Steps, comparison and questions use
  their own markup (`ol.steps`, `.compare`, `details`), so nothing else can be
  read as a fourth benefit.
- **Still one pricing card and one form**, now at the end of the argument. The
  sticky header keeps the call to action one tap away on a long page.
- **Proof is borrowed, not invented.** Versalo has no customers, so the page
  cites a published consumer survey and names it. Product statements describe
  what the product does, never results it achieved.
- **No scroll animation.** Sections hidden until scrolled into view would cost
  contrast checks, full-page screenshots and readers without JavaScript.
- **Questions sit before the form**, so a keyboard user tabs through five
  summaries first; the skip link and the header link both jump straight to it.
