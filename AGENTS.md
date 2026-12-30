# Mindmaper marketing site: build rules

Build mindmaper.com as a static site in Astro. The files in `reference/` are the approved design.

## Never
- Redesign, restyle or "improve" anything. Copy markup, SVG and CSS from `reference/` exactly.
- Add Tailwind, a UI library, React, or any JavaScript the page does not need.
- Invent copy, ratings, testimonials, user counts, features or legal text. Keep placeholders as they are.
- Render page text with client-side JavaScript. All text must be in the built HTML.
- Say a task is done without running `npm run build` and showing the result.

## Structure
- `src/layouts/Base.astro`: head, header (with the phone menu), footer.
- `src/components/`: Hero, TopicForm, ScreenshotFrame, FeatureRow, Faq, FinalCta, TemplateGrid, PriceCards, and one component per hero artwork (mind map lines, brainstorm, decision, action plan).
- `src/styles/global.css`: `reference/styles.css`, unchanged in values.
- Page copy lives in content files (Markdown or JSON), not inside components.
- Screenshots go in `src/assets/screens/`, served with Astro `<Image>` (WebP/AVIF, width and height set). Until they exist, keep the labelled placeholder boxes.
- Self-host Figtree (weights 400 to 800).

## Routes (trailing slash everywhere)
| Route | Reference file | Index at launch |
|---|---|---|
| / | index.html | yes |
| /brainstorming-tool/ | brainstorming-tool.html (hero) + homepage section layout | when copy is in |
| /decision-matrix-maker/ | decision-matrix-maker.html (hero) + homepage section layout | when copy is in |
| /action-plan-maker/ | action-plan-maker.html (hero) + homepage section layout | when copy is in |
| /ai-mind-map-generator/ | ai-mind-map-generator.html | only after the owner confirms the app does this |
| /mind-map-templates/ | templates-hero.html, then templates-body.html below it (one header, one footer) | when copy is in |
| /mind-map-templates/swot-analysis/ | template-swot.html | when the template works in the app |
| /pricing/ | pricing.html | yes |
| /guides/[slug]/ | article.html (content collection) | per article |
| /about/ /contact/ /privacy/ /terms/ | about, contact, privacy | noindex until real text is in |
| 404 | 404.html | no |

`signin-app-only.html` is for the app, not this site. Do not build authentication here.

## Config (environment variables)
- `PUBLIC_APP_URL`: replaces every `APP_URL` in the reference files. The topic form sends `?topic=...` to it.
- `PUBLIC_FORM_ENDPOINT`: contact form and Pro waitlist. Show the success and error states. If unset, do not pretend a message was sent.

## SEO
- One H1 per page. Unique title and meta description, self-referencing canonical on https://mindmaper.com, Open Graph image 1200x630.
- sitemap.xml (indexable pages only), robots.txt.
- JSON-LD: Organization and WebSite on /, SoftwareApplication without ratings, BreadcrumbList on inner pages, Article on guides.
- A noindex page stays out of the sitemap.

## Quality bar
- No horizontal scroll at 360, 390, 768, 1024, 1440.
- Lighthouse mobile: Performance 90+, SEO 100, Accessibility 95+.
- Keyboard focus visible. Reduced motion stops the floating artwork.

## Link notes
- On the homepage, template card links that point to `#templates` should point to /mind-map-templates/ (or the SWOT page for SWOT).
- public/og.png is the default Open Graph image.
