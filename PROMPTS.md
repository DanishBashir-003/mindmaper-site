# Antigravity prompts, in order

Put this whole folder in an empty project and open it in Antigravity. Paste one prompt at a time.
After each one, push to GitHub (or take screenshots) and send it to the reviewer before the next.

## 1. Plan only
Read AGENTS.md and every file in reference/. Do not write code yet. Give me: the file tree you will create, the components and which reference markup each one comes from, and anything that is unclear or contradictory.

## 2. Homepage
Set up Astro (static output) following AGENTS.md. Build only the homepage, Base layout and shared components. Compare your page with reference/index.html at 390 and 1440 and fix every difference. Show screenshots of both and the output of npm run build. Commit.

## 3. Feature pages
Build /brainstorming-tool/, /decision-matrix-maker/ and /action-plan-maker/. Heroes and artwork exactly as in reference. Below each hero use the homepage section components, fed by one content file per page. Put clearly marked placeholder copy, and set these pages to noindex until I replace it. Commit.

## 4. Templates, pricing, AI generator
Build the routes for templates, the SWOT template, pricing and the AI generator as listed in AGENTS.md. AI generator stays noindex and out of the navigation. Commit.

## 5. Guides and company pages
Guides as a content collection using the article layout. About, contact, privacy, terms and 404. Placeholder pages are noindex. No sample article is published. Commit.

## 6. SEO and quality
Do the SEO and Quality bar sections of AGENTS.md. Run Lighthouse on the built site for /, one feature page and /pricing/. Report real scores and what you changed. Commit.

## 7. Deploy
Prepare deployment to Cloudflare Pages: build command, output folder, environment variables, 301 from www to the apex domain, and a preview URL. Do not connect the live domain until I say so.
