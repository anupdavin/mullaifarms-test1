import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { RESET_PASSWORD } from '../../graphql/mutations';
import { getErrorMessage } from '../../utils/errorHandler';
import { TurnstileWidget } from '../../components/auth/TurnstileWidget';
import toast from 'react-hot-toast';

export const ResetPasswordPage: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [resetPasswordMutation, { loading }] = useMutation(RESET_PASSWORD);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

  useEffect(() => {
    if (!token) {
      setError('Invalid reset link. Please request a new password reset.');
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid reset link. Please request a new password reset.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    // Check if Turnstile is required and token is present
    if (turnstileSiteKey && turnstileSiteKey !== 'YOUR_TURNSTILE_SITE_KEY' && !turnstileToken) {
      setError('Please complete the security verification');
      return;
    }

    try {
      const response = await resetPasswordMutation({
        variables: {
          input: {
            token,
            newPassword,
            turnstileToken: turnstileToken || undefined
          }
        },
      });

      if (response.data.resetPassword.success) {
        toast.success(response.data.resetPassword.message);
        // Navigate to login after successful reset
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

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-warm-900 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white dark:bg-warm-800 rounded-lg shadow-md p-8">
          <h2 className="text-3xl font-bold text-center mb-6 text-primary dark:text-warm-100">Invalid Reset Link</h2>
          <p className="text-gray-600 dark:text-warm-300 text-center mb-6">
            The password reset link is invalid or has expired. Please request a new one.
          </p>
          <div className="text-center">
            <Link to="/forgot-password" className="text-primary dark:text-warm-300 hover:underline">
              Request New Reset Link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-warm-900 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-warm-800 rounded-lg shadow-md p-8">
        <h2 className="text-3xl font-bold text-center mb-6 text-primary dark:text-warm-100">Reset Password</h2>
        <p className="text-gray-600 dark:text-warm-300 text-center mb-6">
          Enter your new password below.
        </p>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 dark:text-warm-200 mb-2">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              className="w-full border dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-warm-500"
              placeholder="Enter new password (min. 8 characters)"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 dark:text-warm-200 mb-2">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className="w-full border dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-warm-500"
              placeholder="Confirm new password"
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
            {loading ? 'Resetting...' : 'Reset Password'}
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

