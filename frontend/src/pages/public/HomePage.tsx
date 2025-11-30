import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@apollo/client';
import { useInView } from 'react-intersection-observer';
import { GET_PUPPIES } from '../../graphql/queries';
import { PuppyCarousel } from '../../components/puppy/PuppyCarousel';
import { HeroSection } from '../../components/HeroSection';
import { TestimonialsSection } from '../../components/reviews/TestimonialsSection';
import { NewsletterSignup } from '../../components/layout/NewsletterSignup';
import { PuppyFilters, PuppyFiltersState } from '../../components/puppy/PuppyFilters';
import { LearnMoreSection } from '../../components/info/LearnMoreSection';
import { RecentlyViewedSection } from '../../components/puppy/RecentlyViewed';
import { PuppyListSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { getErrorMessage } from '../../utils/errorHandler';
import { Puppy } from '../../services/puppy.service';

export const HomePage: React.FC = () => {
  const { data, loading, error } = useQuery(GET_PUPPIES, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all'
  });

  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: false,
  });

  // Smart sticky button logic
  const [showStickyButton, setShowStickyButton] = useState(false);

  // Filter state
  const [activeFilters, setActiveFilters] = useState<PuppyFiltersState>({
    breed: 'all',
    minPrice: 0,
    maxPrice: 200000, // Updated for Indian market
    minAge: 0,
    maxAge: 24,
    available: null,
    searchQuery: ''
  });

  useEffect(() => {
    const handleScroll = () => {
      const heroPassed = window.scrollY > 600;
      const puppiesSection = document.getElementById('puppies-section');
      const testimonialsSection = document.querySelector('.testimonials-section');
      const footer = document.querySelector('footer');

      let inPuppyOrTestimonialSection = false;

      if (puppiesSection) {
        const puppiesRect = puppiesSection.getBoundingClientRect();
        const inPuppies = puppiesRect.top < window.innerHeight && puppiesRect.bottom > 0;
        inPuppyOrTestimonialSection = inPuppies;
      }

      if (testimonialsSection) {
        const testimonialRect = testimonialsSection.getBoundingClientRect();
        const inTestimonials = testimonialRect.top < window.innerHeight && testimonialRect.bottom > 0;
        inPuppyOrTestimonialSection = inPuppyOrTestimonialSection || inTestimonials;
      }

      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        const inFooter = footerRect.top < window.innerHeight;
        inPuppyOrTestimonialSection = inPuppyOrTestimonialSection || inFooter;
      }

      setShowStickyButton(heroPassed && !inPuppyOrTestimonialSection);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter puppies
  const filteredPuppies = useMemo(() => {
    if (!data?.puppies) return [];

    return (data.puppies as Puppy[]).filter((puppy) => {
      // Breed filter
      if (activeFilters.breed !== 'all' && puppy.breed !== activeFilters.breed) {
        return false;
      }

      // Price filter
      if (puppy.price < activeFilters.minPrice || puppy.price > activeFilters.maxPrice) {
        return false;
      }

      // Age filter
      if (puppy.age < activeFilters.minAge || puppy.age > activeFilters.maxAge) {
        return false;
      }

      // Availability filter
      if (activeFilters.available !== null && puppy.available !== activeFilters.available) {
        return false;
      }

      // Search query
      if (activeFilters.searchQuery) {
        const query = activeFilters.searchQuery.toLowerCase();
        const matchesName = puppy.name.toLowerCase().includes(query);
        const matchesBreed = puppy.breed.toLowerCase().includes(query);
        if (!matchesName && !matchesBreed) {
          return false;
        }
      }

      return true;
    });
  }, [data?.puppies, activeFilters]);

  // Get available breeds for filter
  const availableBreeds = useMemo(() => {
    if (!data?.puppies) return [];
    const breeds = new Set((data.puppies as Puppy[]).map((p) => p.breed));
    return Array.from(breeds).sort();
  }, [data?.puppies]);

  // Error logging (always log for debugging)
  useEffect(() => {
    if (error) {
      console.error('❌ HomePage GraphQL Error:', error);
      console.error('Error details:', {
        message: error.message,
        networkError: error.networkError,
        graphQLErrors: error.graphQLErrors
      });
    }
    if (data) {
      console.log('📦 HomePage Data received:', {
        hasPuppies: !!data.puppies,
        puppiesCount: data.puppies?.length || 0,
        puppies: data.puppies?.slice(0, 3) || []
      });
    }
    if (loading) {
      console.log('⏳ HomePage Loading puppies...');
    }
  }, [error, data, loading]);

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
      className="min-h-screen bg-warm-50 dark:bg-warm-900 relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Background Logo Watermark - REDUCED TRANSPARENCY */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none opacity-5 z-0">
        <img
          src="/logo.png"
          alt="MullaiFarm Logo"
          className="w-[350px] h-[350px] sm:w-[450px] sm:h-[450px] md:w-[550px] md:h-[550px] lg:w-[650px] lg:h-[650px] xl:w-[750px] xl:h-[750px] object-contain"
        />
      </div>

      {/* Page Content */}
      <div className="relative z-10">
        {/* Elegant Hero Section */}
        <HeroSection />

        {/* Puppies Section */}
        <section id="puppies-section" className="container mx-auto px-4 py-20 border-t-2 border-warm-200 dark:border-warm-700" ref={ref}>
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-8"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-warm-800 dark:text-warm-100 mb-4">
              Available Puppies
            </h2>
            <p className="text-lg text-warm-600 dark:text-warm-300 max-w-2xl mx-auto font-light mb-8">
              Each of our puppies is handpicked from reputable breeders, ensuring top-notch health, temperament, and breed standards
            </p>

            {/* Filter Component */}
            <div className="flex justify-center mb-8">
              <PuppyFilters
                onFilter={setActiveFilters}
                availableBreeds={availableBreeds}
              />
            </div>

            {/* Results Count */}
            {data?.puppies && filteredPuppies.length !== data.puppies.length && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-warm-600 dark:text-warm-300 mb-4"
              >
                Showing {filteredPuppies.length} of {data.puppies.length} puppies
              </motion.p>
            )}
          </motion.div>

          {loading ? (
            <PuppyListSkeleton />
          ) : error ? (
            <EmptyState
              icon="😕"
              title="Unable to load puppies"
              message={getErrorMessage(error)}
              action={{
                label: 'Retry',
                onClick: () => window.location.reload()
              }}
            />
          ) : filteredPuppies.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <PuppyCarousel puppies={filteredPuppies} />
            </motion.div>
          ) : data?.puppies && data.puppies.length > 0 ? (
            <EmptyState
              icon="🔍"
              title="No matches found"
              message="No puppies match your current filters. Try adjusting your search criteria."
              action={{
                label: 'Clear All Filters',
                onClick: () => setActiveFilters({
                  breed: 'all',
                  minPrice: 0,
                  maxPrice: 200000,
                  minAge: 0,
                  maxAge: 24,
                  available: null,
                  searchQuery: ''
                })
              }}
            />
          ) : (
            <EmptyState
              icon="🐕"
              title="No puppies available"
              message="We don't have any puppies available at the moment. Please check back soon!"
            />
          )}
        </section>

        {/* Recently Viewed Section */}
        <RecentlyViewedSection />

        {/* Testimonials Section */}
        <TestimonialsSection />

        {/* Learn More Section */}
        <LearnMoreSection />

        {/* Newsletter Signup */}
        <NewsletterSignup />

        {/* Smart Sticky CTA - Only shows when appropriate */}
        <AnimatePresence>
          {showStickyButton && (
            <motion.div
              className="fixed bottom-4 left-4 right-4 z-40"
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <motion.button
                onClick={() => {
                  const puppiesSection = document.getElementById('puppies-section');
                  puppiesSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full bg-warm-800 dark:bg-warm-700 text-white py-3 rounded-lg font-bold text-lg border-2 border-warm-800 dark:border-warm-700 hover:bg-warm-700 dark:hover:bg-warm-600 transition-all shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Browse Puppies →
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
