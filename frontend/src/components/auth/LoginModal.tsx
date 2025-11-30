import React, { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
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

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    returnUrl?: string;
    message?: string;
}

export const LoginModal: React.FC<LoginModalProps> = ({
    isOpen,
    onClose,
    onSuccess,
    returnUrl,
    message = 'Please login to continue'
}) => {
    const [error, setError] = useState('');
    const { googleLogin } = useAuthStore();
    const googleButtonRef = useRef<HTMLDivElement>(null);
    const [googleClientId, setGoogleClientId] = useState<string>('');

    const handleGoogleSignIn = useCallback(async (response: { credential: string }) => {
        setError('');
        try {
            await googleLogin(response.credential);

            // Store return URL if provided
            if (returnUrl) {
                localStorage.setItem('returnUrl', returnUrl);
            }

            // Call success callback if provided
            if (onSuccess) {
                onSuccess();
            }

            // Close modal
            onClose();
        } catch (err) {
            const errorMessage = getErrorMessage(err);
            setError(errorMessage);
        }
    }, [googleLogin, onSuccess, onClose, returnUrl]);

    // Load Google Identity Services script
    useEffect(() => {
        if (!isOpen) return;

        const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '';
        setGoogleClientId(clientId);

        if (!clientId) {
            console.warn('Google Client ID not configured. Google login will be disabled.');
            return;
        }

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
                        width: 300,
                    });
                } catch (err) {
                    console.error('Error initializing Google Sign-In:', err);
                    setError('Failed to initialize Google Sign-In. Please try again later.');
                }
            }
        };

        // Check if script is already loaded
        if (document.querySelector('script[src="https://accounts.google.com/gsi/client"]')) {
            initializeGoogleButton();
            return;
        }

        // Load Google Identity Services script
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
            setTimeout(initializeGoogleButton, 100);
        };
        script.onerror = () => {
            console.error('Failed to load Google Identity Services script');
            setError('Failed to load Google Sign-In. Please check your internet connection.');
        };
        document.body.appendChild(script);
    }, [isOpen, handleGoogleSignIn]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-xl shadow-2xl z-50 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-warm-800 text-white p-6 relative">
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 hover:bg-warm-700 rounded-full transition-colors"
                                aria-label="Close"
                            >
                                <FaTimes className="w-5 h-5" />
                            </button>
                            <h2 className="text-2xl font-bold">Login Required</h2>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            <p className="text-warm-700 mb-6 text-center">{message}</p>

                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                                    <p className="text-sm">{error}</p>
                                </div>
                            )}

                            {googleClientId ? (
                                <div className="flex justify-center" ref={googleButtonRef}></div>
                            ) : (
                                <div className="text-center text-gray-500 py-8">
                                    <p>Google login is not configured.</p>
                                    <p className="text-sm mt-2">Please contact the administrator.</p>
                                </div>
                            )}

                            <div className="mt-6 text-center">
                                <button
                                    onClick={onClose}
                                    className="text-warm-600 hover:text-warm-800 text-sm font-medium transition-colors"
                                >
                                    Maybe later
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
