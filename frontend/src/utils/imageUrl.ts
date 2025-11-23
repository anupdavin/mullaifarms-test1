/**
 * Normalizes image URLs for production/development
 * Converts localhost URLs to relative paths so Vite proxy can handle them
 */
export const normalizeImageUrl = (url?: string | null): string | undefined => {
  if (!url) return undefined;
  
  // If already a relative path or full URL with same origin, return as is
  if (url.startsWith('/') || url.startsWith('http://localhost:3000') || url.startsWith('https://mullaifarms.com')) {
    return url;
  }
  
  // Convert localhost:8080 URLs to relative paths for Vite proxy
  if (url.includes('localhost:8080') || url.startsWith('http://localhost:8080')) {
    const urlObj = new URL(url);
    return urlObj.pathname + urlObj.search;
  }
  
  // Convert full URLs to relative if on production domain
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname.toLowerCase();
    if (hostname === 'mullaifarms.com' || hostname === 'www.mullaifarms.com') {
      // If it's a full URL, extract the path
      try {
        const urlObj = new URL(url);
        return urlObj.pathname + urlObj.search;
      } catch {
        // If URL parsing fails, return as is
        return url;
      }
    }
  }
  
  return url;
};

