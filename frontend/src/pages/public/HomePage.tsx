import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@apollo/client';
import { useInView } from 'react-intersection-observer';
import { GET_PUPPIES } from '../../graphql/queries';
import { PuppyCarousel } from '../../components/puppy/PuppyCarousel';
import { HeroSection } from '../../components/HeroSection';
import { TestimonialsSection } from '../../components/reviews/TestimonialsSection';

export const HomePage: React.FC = () => {
  const { data, loading, error } = useQuery(GET_PUPPIES, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all'
  });

  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: false,
  });

  // Debug logging
  console.log('HomePage - Loading:', loading);
  console.log('HomePage - Error:', error);
  console.log('HomePage - Data:', data);
  console.log('HomePage - Puppies:', data?.puppies);

  if (error) {
    console.error('GraphQL Error:', error);
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <motion.div 
      className="min-h-screen bg-warm-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Elegant Hero Section */}
      <HeroSection />

      {/* Puppies Section */}
      <section id="puppies-section" className="container mx-auto px-4 py-20 border-t-2 border-warm-200" ref={ref}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-warm-800 mb-4">
            Available Puppies
          </h2>
          <p className="text-lg text-warm-600 max-w-2xl mx-auto font-light">
            Each of our puppies is handpicked from reputable breeders, ensuring top-notch health, temperament, and breed standards
          </p>
        </motion.div>

        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mb-4"></div>
            <p className="text-gray-600">Loading puppies...</p>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-red-600 mb-2">Error loading puppies: {error.message}</p>
            <p className="text-gray-600 text-sm">Check browser console for details</p>
            <p className="text-gray-600 text-sm mt-2">
              Backend URL: {typeof window !== 'undefined' && (window.location.hostname === 'mullaifarms.com' || window.location.hostname.includes('mullaifarms.com')) 
                ? 'https://api.mullaifarms.com/graphql' 
                : 'http://localhost:8080/graphql'}
            </p>
            <pre className="text-xs mt-4 text-left bg-gray-100 p-4 rounded overflow-auto">
              {JSON.stringify(error, null, 2)}
            </pre>
          </motion.div>
        ) : data?.puppies && Array.isArray(data.puppies) && data.puppies.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <PuppyCarousel puppies={data.puppies} />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-warm-600 mb-4">No puppies available at the moment. Check back soon!</p>
            <div className="text-xs text-gray-500 mt-4">
              <p>Debug Info:</p>
              <p>Loading: {loading ? 'true' : 'false'}</p>
              <p>Has Data: {data ? 'true' : 'false'}</p>
              <p>Has Puppies: {data?.puppies ? 'true' : 'false'}</p>
              <p>Puppies Count: {data?.puppies?.length || 0}</p>
              {data && (
                <pre className="text-xs mt-2 text-left bg-gray-100 p-2 rounded overflow-auto max-h-40">
                  {JSON.stringify(data, null, 2)}
                </pre>
              )}
            </div>
          </motion.div>
        )}
      </section>

      {/* Testimonials Section */}
      <TestimonialsSection />
      
      {/* Mobile CTA - Sticky Bottom */}
      <motion.div
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t-2 border-warm-200 p-4 z-40 shadow-lg"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <motion.button
          onClick={() => {
            const puppiesSection = document.getElementById('puppies-section');
            puppiesSection?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="w-full bg-warm-800 text-white py-3 rounded-lg font-bold text-lg border-2 border-warm-800 hover:bg-warm-700 transition-all"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Browse Puppies →
        </motion.button>
      </motion.div>
    </motion.div>
  );
};
