# Deploy mindmaper.com to Cloudflare Pages

Do not attach the live domain until the owner says so. Use the `*.pages.dev` preview first.

1. Cloudflare dashboard -> Workers & Pages -> Create -> Pages -> connect this GitHub repo.
2. Settings: Root directory `/` (repo root / leave blank), Build command `npm run build`, Output directory `dist`, Node 22.
3. Environment variables: `PUBLIC_APP_URL` (the app URL), `PUBLIC_FORM_ENDPOINT` (form service URL).
4. `public/_redirects` already 301s `www.mindmaper.com` to the apex; also add a Bulk Redirect or DNS proxied `www` record.
5. Before go-live: `npm run build && npm run seo:audit` must pass; open the preview URL and check 5 breakpoints (360, 390, 768, 1024, 1440).
6. Go-live: add custom domain `mindmaper.com`, submit `https://mindmaper.com/sitemap.xml` in Google Search Console and Bing Webmaster.
