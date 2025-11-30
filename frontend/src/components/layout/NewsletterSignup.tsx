import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEnvelope, FaCheckCircle, FaPaw } from 'react-icons/fa';
import toast from 'react-hot-toast';

export const NewsletterSignup: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    // Simulate API call (replace with actual API endpoint)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Store in localStorage for persistence
      localStorage.setItem('newsletter_subscribed', 'true');
      localStorage.setItem('newsletter_email', email);
      
      setIsSubscribed(true);
      toast.success('Successfully subscribed to newsletter! 🎉', {
        duration: 4000,
        icon: '🐕',
      });
    } catch (error) {
      toast.error('Subscription failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  React.useEffect(() => {
    const subscribed = localStorage.getItem('newsletter_subscribed');
    if (subscribed === 'true') {
      setIsSubscribed(true);
    }
  }, []);

  return (
    <section className="py-16 bg-gradient-to-br from-warm-800 to-warm-900 border-t-2 border-warm-700">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-block text-6xl mb-4"
            >
              <FaPaw className="text-warm-200 w-16 h-16 mx-auto" />
            </motion.div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              Stay Connected With MullaiFarm
            </h2>
            <p className="text-warm-200 text-lg max-w-2xl mx-auto">
              Get notified about new puppies, special offers, and pet care tips delivered straight to your inbox
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {!isSubscribed ? (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col md:flex-row gap-4 items-center justify-center"
              >
                <div className="relative flex-1 max-w-md w-full">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-500 w-5 h-5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full pl-12 pr-4 py-4 rounded-lg border-2 border-warm-300 focus:outline-none focus:border-white transition-all text-warm-900 font-medium"
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-4 bg-white text-warm-800 font-bold rounded-lg border-2 border-white hover:bg-warm-100 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  whileHover={{ scale: isSubmitting ? 1 : 1.05 }}
                  whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-warm-800"></div>
                      Subscribing...
                    </span>
                  ) : (
                    'Subscribe Now'
                  )}
                </motion.button>
              </motion.form>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                  className="inline-block mb-4"
                >
                  <FaCheckCircle className="w-16 h-16 text-green-400" />
                </motion.div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  You're All Set! 🎉
                </h3>
                <p className="text-warm-200 text-lg mb-6">
                  Thank you for subscribing! Check your inbox for our welcome email.
                </p>
                <motion.button
                  onClick={() => {
                    localStorage.removeItem('newsletter_subscribed');
                    localStorage.removeItem('newsletter_email');
                    setIsSubscribed(false);
                    setEmail('');
                  }}
                  className="text-warm-300 hover:text-white underline text-sm transition-colors"
                  whileHover={{ scale: 1.05 }}
                >
                  Want to use a different email?
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {!isSubscribed && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center text-warm-300 text-xs mt-4"
            >
              We respect your privacy. Unsubscribe at any time. No spam, we promise! 🐶
            </motion.p>
          )}
        </div>
      </div>
    </section>
  );
};

