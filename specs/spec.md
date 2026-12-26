# Spec: Versalo landing page

Status: implemented. Source of truth for what the page must do. Every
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
| R8 | Tracking | A successful signup runs exactly `window.dataLayer.push({event: "generate_lead", plan: "starter"})`, once per signup, and never on a failed one. |
| R9 | Metadata | `<title>`, meta description, `og:title`, `og:description`, `og:image` (absolute URL, 1200x630, resolves with 200) and `<link rel="canonical">` that equals the live URL. |

## Non-functional requirements

| ID | Requirement | Acceptance criterion |
|----|-------------|----------------------|
| N1 | Mobile | At a 390 px wide viewport `scrollWidth <= clientWidth` (no sideways scroll) and no element extends past the viewport. |
| N2 | Speed | PageSpeed Insights mobile performance score >= 90 on the live URL. |
| N3 | Accessibility | Errors are tied to their field with `aria-describedby` and `aria-invalid`, the first invalid field gets focus, the success message is announced (`role="status"`), text contrast meets WCAG AA. |
| N4 | Delivery | Hosted on our own server at `versalo.useragent057.com` over HTTPS, code in a public repository, tests run in CI and before every deploy. |
| N5 | Analytics | Optional GA4 (`PUBLIC_GA_ID`). It must not cost N2: loaded after `load`, when idle. Consent mode v2, analytics cookies denied by default in the EEA/UK/CH until allowed. No overlay banner that could cover the form. |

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
