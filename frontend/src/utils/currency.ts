/**
 * Currency formatting utilities
 * Supports INR (₹) and locale-based formatting
 */

export type CurrencyCode = 'INR' | 'USD' | 'auto';

/**
 * Format a number as currency
 * @param amount - The amount to format
 * @param currency - Currency code (default: 'auto' for locale-based)
 * @returns Formatted currency string
 */
export function formatCurrency(
  amount: number | undefined | null,
  currency: CurrencyCode = 'auto'
): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }

  // Auto-detect locale or use specified currency
  if (currency === 'auto') {
    // Try to detect locale from browser
    const locale = navigator.language || 'en-IN';
    
    // If locale is Indian (en-IN, hi-IN, etc.), use INR
    if (locale.includes('IN')) {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(amount);
    }
    
    // Default to INR for Indian market
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  }

  // Use specified currency
  const currencyMap: Record<string, string> = {
    INR: 'en-IN',
    USD: 'en-US',
  };

  const locale = currencyMap[currency] || 'en-IN';
  const currencyCode = currency || 'INR';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format currency with symbol only (no locale formatting)
 * @param amount - The amount to format
 * @param currency - Currency code (default: 'INR')
 * @returns Formatted string with currency symbol
 */
export function formatCurrencySimple(
  amount: number | undefined | null,
  currency: CurrencyCode = 'INR'
): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }

  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '₹';
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

/**
 * Get currency symbol
 * @param currency - Currency code (default: 'INR')
 * @returns Currency symbol
 */
export function getCurrencySymbol(currency: CurrencyCode = 'INR'): string {
  switch (currency) {
    case 'INR':
      return '₹';
    case 'USD':
      return '$';
    default:
      return '₹';
  }
}

