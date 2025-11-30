import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: {
        sitekey: string;
        callback?: (token: string) => void;
        'error-callback'?: () => void;
        'expired-callback'?: () => void;
        theme?: 'light' | 'dark' | 'auto';
        size?: 'normal' | 'compact';
      }) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  siteKey: string;
  onSuccess: (token: string) => void;
  onError?: (error?: string) => void;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact';
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  siteKey,
  onSuccess,
  onError,
  theme = 'auto',
  size = 'normal',
}) => {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const isRenderingRef = useRef(false);

  useEffect(() => {
    if (!siteKey || siteKey === 'YOUR_TURNSTILE_SITE_KEY') {
      console.warn('Turnstile site key not configured');
      return;
    }

    // Prevent double rendering
    if (isRenderingRef.current || widgetIdRef.current) {
      return;
    }

    const renderWidget = () => {
      if (window.turnstile && widgetRef.current && !widgetIdRef.current) {
        isRenderingRef.current = true;
        const id = window.turnstile.render(widgetRef.current, {
          sitekey: siteKey,
          callback: onSuccess,
          'error-callback': (error?: string) => {
            console.error('Turnstile error:', error);
            // Error 110200 = domain mismatch (site key registered for different domain)
            if (error === '110200') {
              onError?.('Turnstile domain mismatch. For localhost, use test keys or add localhost to your Turnstile site configuration.');
            } else {
              onError?.(error);
            }
          },
          'expired-callback': () => {
            // Token expired, reset widget
            if (widgetIdRef.current && window.turnstile) {
              window.turnstile.reset(widgetIdRef.current);
            }
          },
          theme,
          size,
        });
        widgetIdRef.current = id;
        isRenderingRef.current = false;
      }
    };

    // Check if script is already loaded
    if (document.querySelector('script[src="https://challenges.cloudflare.com/turnstile/v0/api.js"]')) {
      renderWidget();
      return;
    }

    // Load Turnstile script
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    script.onload = renderWidget;
    document.body.appendChild(script);

    return () => {
      // Cleanup: only remove the widget, not the script (it might be used by other instances)
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      isRenderingRef.current = false;
    };
  }, [siteKey, onSuccess, onError, theme, size]);

  if (!siteKey || siteKey === 'YOUR_TURNSTILE_SITE_KEY') {
    return null;
  }

  return (
    <div className="flex justify-center">
      <div ref={widgetRef} className="turnstile-widget"></div>
    </div>
  );
};

