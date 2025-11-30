/**
 * Normalizes image/video URLs for production/development
 * Converts localhost URLs to relative paths so Vite proxy can handle them
 * Properly encodes URL components to handle special characters
 */
export const normalizeImageUrl = (url?: string | null): string | undefined => {
  if (!url) return undefined;

  // If already a relative path or full URL with same origin, ensure it's properly encoded
  if (url.startsWith('/')) {
    // Split path and encode each segment to handle spaces and special chars
    const parts = url.split('/');
    const encodedParts = parts.map((part, index) =>
      index === 0 ? part : encodeURIComponent(decodeURIComponent(part))
    );
    return encodedParts.join('/');
  }

  if (url.startsWith('http://localhost:3000') || url.startsWith('https://mullaifarms.com')) {
    return url;
  }

  // Convert localhost:8080 URLs to relative paths for Vite proxy
  if (url.includes('localhost:8080') || url.startsWith('http://localhost:8080')) {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const parts = pathname.split('/');
      const encodedParts = parts.map((part, index) =>
        index === 0 ? part : encodeURIComponent(decodeURIComponent(part))
      );
      return encodedParts.join('/') + urlObj.search;
    } catch {
      return url;
    }
  }

  // Convert full URLs to relative if on production domain
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname.toLowerCase();
    if (hostname === 'mullaifarms.com' || hostname === 'www.mullaifarms.com') {
      // Preserve R2 URLs and other external CDN URLs (don't convert to relative)
      if (url.includes('.r2.dev') || url.includes('cloudflare') || url.startsWith('https://pub-')) {
        return url;
      }

      // If it's a full URL, extract the path and encode it
      try {
        const urlObj = new URL(url);
        const parts = urlObj.pathname.split('/');
        const encodedParts = parts.map((part, index) =>
          index === 0 ? part : encodeURIComponent(decodeURIComponent(part))
        );
        return encodedParts.join('/') + urlObj.search;
      } catch {
        // If URL parsing fails, return as is
        return url;
      }
    }
  }

  return url;
};

