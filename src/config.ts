export const SITE_URL = 'https://mindmaper.com';
export const APP_URL = (import.meta.env.PUBLIC_APP_URL || 'https://ai-mind-mapper-3622780050.asia-southeast1.run.app').replace(/\/+$/, '');
export const FORM_ENDPOINT = (import.meta.env.PUBLIC_FORM_ENDPOINT || '').trim();
/** Single source of truth for sitemap.xml. Add a path here only when the page has real copy and is not noindex. */
export const INDEXABLE_STATIC_PATHS = ['/', '/pricing/'];
