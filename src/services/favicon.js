import { normalizeUrl } from '../utils/url';

export const getFaviconUrl = async (siteName) => {
  try {
    if (!siteName) return '';

    const baseUrl = normalizeUrl(siteName);
    let faviconUrl = '';

    try {
      const urlObj = new URL(baseUrl);
      const directFavicon = `${urlObj.origin}/favicon.ico`;

      // HEAD request untuk cek favicon
      const res = await fetch(directFavicon, { method: 'HEAD' });
      if (res.ok) {
        faviconUrl = directFavicon;
      }
    } catch (err) {
      console.warn('Direct favicon fetch failed:', err);
    }

    // Kalau direct favicon gagal, fallback ke Google
    if (!faviconUrl) {
      const urlObj = new URL(baseUrl);
      faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${urlObj.hostname}`;
    }

    console.log('Resolved Favicon URL:', faviconUrl);
    return faviconUrl;
  } catch (err) {
    console.error('Error in getFaviconUrl:', err);
    return '';
  }
};
