import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { getErrorMessage } from '../../utils/errorHandler';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential: string }) => void }) => void;
          renderButton: (element: HTMLElement, options: { theme?: string; size?: string; width?: number }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export const LoginPage: React.FC = () => {
  const [error, setError] = useState('');
  const { googleLogin } = useAuthStore();
  const navigate = useNavigate();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const [googleClientId, setGoogleClientId] = useState<string>('');
  const [originError, setOriginError] = useState<string>('');

  // Get current origin for error messages
  const getCurrentOrigin = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return '';
  };

  const handleGoogleSignIn = useCallback(async (response: { credential: string }) => {
    setError('');
    setOriginError('');
    try {
      await googleLogin(response.credential);
      // Navigate based on role (get from store after login)
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.role === 'ADMIN' || user.role === 'SUPERADMIN') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      
      // Check if it's an origin-related error
      if (errorMessage.toLowerCase().includes('origin') || 
          errorMessage.toLowerCase().includes('register') ||
          errorMessage.toLowerCase().includes('javascript')) {
        const currentOrigin = getCurrentOrigin();
        setOriginError(`Current origin: ${currentOrigin}. Please add this origin to "Authorized JavaScript origins" in Google Cloud Console.`);
      }
    }
  }, [googleLogin, navigate]);

  // Load Google Identity Services script
  useEffect(() => {
    // Get Google Client ID from environment variable or use a default
    const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '';
    setGoogleClientId(clientId);

    if (!clientId) {
      console.warn('Google Client ID not configured. Google login will be disabled.');
      return;
    }

    // Helper function to initialize Google button
    const initializeGoogleButton = () => {
      if (window.google && googleButtonRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: handleGoogleSignIn,
          });
          window.google.accounts.id.renderButton(googleButtonRef.current, {
            theme: 'outline',
            size: 'large',
            width: 300, // Fixed width for better mobile display
          });
        } catch (err) {
          console.error('Error initializing Google Sign-In:', err);
          const errorMsg = err instanceof Error ? err.message : String(err);
          if (errorMsg.includes('origin') || errorMsg.includes('register')) {
            const currentOrigin = getCurrentOrigin();
            setOriginError(`Origin not registered: ${currentOrigin}. Please add this to Google Cloud Console.`);
          }
        }
      }
    };

    // Check if script is already loaded
    if (document.querySelector('script[src="https://accounts.google.com/gsi/client"]')) {
      // Script already loaded, just initialize
      initializeGoogleButton();
      return;
    }

    // Load Google Identity Services script
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      // Wait a bit for Google's script to fully initialize
      setTimeout(initializeGoogleButton, 100);
    };
    script.onerror = () => {
      console.error('Failed to load Google Identity Services script');
      setError('Failed to load Google Sign-In. Please check your internet connection and try again.');
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup: remove script if component unmounts (only if we added it)
      const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
      if (existingScript && existingScript.parentNode) {
        existingScript.parentNode.removeChild(existingScript);
      }
    };
  }, [handleGoogleSignIn]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-warm-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-warm-800 rounded-lg shadow-md p-8">
        <h2 className="text-3xl font-bold text-center mb-6 text-primary dark:text-warm-100">Login to MullaiFarm</h2>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <p className="font-semibold">{error}</p>
            {originError && (
              <div className="mt-2 pt-2 border-t border-red-300">
                <p className="text-sm">{originError}</p>
                <p className="text-xs mt-1">
                  Go to{' '}
                  <a 
                    href="https://console.cloud.google.com/apis/credentials" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline font-semibold"
                  >
                    Google Cloud Console
                  </a>
                  {' '}and add this origin to "Authorized JavaScript origins".
                </p>
              </div>
            )}
          </div>
        )}
        
        {googleClientId ? (
          <div className="mt-4 flex justify-center" ref={googleButtonRef}></div>
        ) : (
          <div className="text-center text-gray-500 dark:text-warm-300 py-8">
            <p>Google login is not configured.</p>
            <p className="text-sm mt-2">Please contact the administrator.</p>
          </div>
        )}
      </div>
    </div>
  );
};
