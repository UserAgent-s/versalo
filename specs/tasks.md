# Tasks

Order of work. Each task names the requirement IDs from `spec.md` it closes and
how it is verified.

| # | Task | Closes | Verified by |
|---|------|--------|-------------|
| T1 | Scaffold Astro, static output, `site`/`base` | N4 | `npm run build` |
| T2 | Page shell: head metadata, canonical, Open Graph | R9 | test `metadata` |
| T3 | Generate the 1200x630 Open Graph image (`scripts/og.mjs`) | R9 | test `og image resolves` |
| T4 | Hero with the exact headline, benefits, pricing card | R1 R2 R3 | tests `headline`, `benefits`, `pricing` |
| T5 | Signup form markup with labels and error slots | R4 N3 | test `form fields` |
| T6 | Validation, success state, `dataLayer` push | R5 R6 R7 R8 | tests `empty name`, `invalid email`, `valid signup` |
| T7 | Mobile layout at 390 px | N1 | test `no sideways scroll at 390px` + screenshot review |
| T8 | Playwright suite that maps 1:1 to the spec | all R, N1, N3 | `npm test` |
| T9 | GitHub Actions tests; `npm run deploy` to the server (nginx + TLS) | N4 | green run on `main`, `npm run test:live` |
| T11 | GA4 with consent mode, loaded when idle | N5 | browser check of `dataLayer`, PageSpeed still >= 90 |
| T12 | Redesign: editorial layout, hero with price by the CTA | R10 | tests `R10`, screenshots at 390 px and 1280 px |
| T13 | Demo storefront with EN / ES / FR switch | R11 R12 N7 | tests `R11`, `R12`, `N7` |
| T14 | Keyboard flow, reduced motion, duplicate submit, email edge cases | N3 N6 R6 R8 | tests `N3`, `N6`, `R6`, `R8` |
| T15 | Review build on a separate host, not indexed | N2 | PageSpeed on the review URL |
| T10 | Lighthouse mobile run locally, then PageSpeed Insights on the live URL | N2 | score >= 90 recorded in README |

## Manual checks before sending

- [ ] Open the live URL in a private window on a real phone, submit an empty
      form, a bad email, then a valid one.
- [ ] In the console after a valid signup: `dataLayer.at(-1)` is
      `{event: "generate_lead", plan: "starter"}` and it appears once.
- [ ] PageSpeed Insights, mobile tab, on the live URL: performance >= 90.
- [ ] Paste the live URL into an Open Graph preview tool: title, description
      and image show.
- [ ] `view-source:` of the live page: canonical equals the address bar.
