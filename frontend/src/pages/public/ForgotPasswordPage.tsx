import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { FORGOT_PASSWORD } from '../../graphql/mutations';
import { getErrorMessage } from '../../utils/errorHandler';
import { TurnstileWidget } from '../../components/auth/TurnstileWidget';
import toast from 'react-hot-toast';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [forgotPasswordMutation, { loading }] = useMutation(FORGOT_PASSWORD);
  const navigate = useNavigate();
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check if Turnstile is required and token is present
    if (turnstileSiteKey && turnstileSiteKey !== 'YOUR_TURNSTILE_SITE_KEY' && !turnstileToken) {
      setError('Please complete the security verification');
      return;
    }

    try {
      const response = await forgotPasswordMutation({
        variables: {
          input: {
            email,
            turnstileToken: turnstileToken || undefined
          }
        },
      });

      if (response.data.forgotPassword.success) {
        toast.success(response.data.forgotPassword.message);
        // Optionally navigate back to login after a delay
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
      // Reset Turnstile on error
      setTurnstileToken('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-warm-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-warm-800 rounded-lg shadow-md p-8">
        <h2 className="text-3xl font-bold text-center mb-6 text-primary dark:text-warm-100">Forgot Password</h2>
        <p className="text-gray-600 dark:text-warm-300 text-center mb-6">
          Enter your email address and we'll send you a link to reset your password.
        </p>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 dark:text-warm-200 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-warm-500"
              placeholder="Enter your email address"
            />
          </div>
          
          {turnstileSiteKey && turnstileSiteKey !== 'YOUR_TURNSTILE_SITE_KEY' && (
            <div className="py-2">
              <TurnstileWidget
                siteKey={turnstileSiteKey}
                onSuccess={(token) => {
                  setTurnstileToken(token);
                  setError('');
                }}
                onError={(error) => {
                  setTurnstileToken('');
                  const errorMessage = error || 'Security verification failed. Please try again.';
                  setError(errorMessage);
                  console.error('Turnstile error:', error);
                }}
                theme="auto"
                size="normal"
              />
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading || (turnstileSiteKey && turnstileSiteKey !== 'YOUR_TURNSTILE_SITE_KEY' && !turnstileToken)}
            className="w-full bg-primary text-white py-2 rounded-lg hover:bg-opacity-90 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <Link to="/login" className="text-primary dark:text-warm-300 hover:underline">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

