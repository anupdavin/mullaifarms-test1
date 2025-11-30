import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@apollo/client';
import { GET_REVIEWS } from '../../graphql/queries';
import { FaStar, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

interface Review {
  id: string;
  customerName: string;
  customerEmail?: string;
  rating: number;
  comment: string;
  imageUrl?: string;
  verified: boolean;
  createdAt: string;
}

export const TestimonialsSection: React.FC = () => {
  const { data, loading, error } = useQuery(GET_REVIEWS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  if (loading) {
    return (
      <section className="testimonials-section py-20 bg-white border-t-2 border-warm-200">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-warm-500 mb-4"></div>
            <p className="text-warm-600">Loading testimonials...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    console.error('Error loading reviews:', error);
    return null;
  }

  const reviews: Review[] = data?.reviews || [];

  if (reviews.length === 0) {
    return null;
  }

  // Carousel logic for mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const itemsPerSlide = isMobile ? 1 : 3;
  const totalSlides = Math.ceil(reviews.length / itemsPerSlide);

  const nextSlide = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const getCurrentReviews = () => {
    const start = currentIndex * itemsPerSlide;
    return reviews.slice(start, start + itemsPerSlide);
  };

  return (
    <section className="testimonials-section py-20 bg-gradient-to-b from-warm-50 to-white border-t-2 border-warm-200">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-warm-800 mb-4">
            What Our Customers Say
          </h2>
          <p className="text-lg text-warm-600 max-w-2xl mx-auto font-light">
            Real experiences from families across India who found their perfect companion with us
          </p>
        </motion.div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Navigation Buttons - Desktop */}
          {reviews.length > 3 && (
            <>
              <motion.button
                onClick={prevSlide}
                className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 bg-warm-800 text-white p-4 rounded-full shadow-xl z-10 border-2 border-warm-700 hover:bg-warm-700"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaChevronLeft className="w-5 h-5" />
              </motion.button>
              <motion.button
                onClick={nextSlide}
                className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 bg-warm-800 text-white p-4 rounded-full shadow-xl z-10 border-2 border-warm-700 hover:bg-warm-700"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <FaChevronRight className="w-5 h-5" />
              </motion.button>
            </>
          )}

          {/* Reviews Grid with AnimatePresence for mobile carousel */}
          <div className="overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={currentIndex}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {getCurrentReviews().map((review, index) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, y: 30, scale: 0.9 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    whileHover={{ y: -8, scale: 1.02, rotate: [0, 1, -1, 0] }}
                    className="bg-white border-2 border-warm-200 rounded-xl p-6 bg-white shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
                  >
                    {/* Animated background gradient */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-br from-warm-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                      animate={{
                        background: [
                          'linear-gradient(135deg, rgba(250,249,247,0.5) 0%, transparent 100%)',
                          'linear-gradient(135deg, rgba(250,249,247,0.3) 0%, transparent 100%)',
                          'linear-gradient(135deg, rgba(250,249,247,0.5) 0%, transparent 100%)',
                        ],
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                    {/* Rating Stars */}
                    <div className="flex gap-1 mb-4 relative z-10">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: index * 0.1 + i * 0.05, type: 'spring' }}
                          whileHover={{ scale: 1.2, rotate: 15 }}
                        >
                          <FaStar
                            className={`w-5 h-5 ${
                              i < review.rating ? 'text-gold fill-current' : 'text-warm-300'
                            }`}
                          />
                        </motion.div>
                      ))}
                    </div>

                    {/* Review Comment */}
                    <motion.p 
                      className="text-warm-700 mb-6 leading-relaxed italic relative z-10"
                      animate={{
                        opacity: [0.9, 1, 0.9],
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      "{review.comment}"
                    </motion.p>

                    {/* Customer Info */}
                    <div className="flex items-center gap-4 border-t-2 border-warm-100 pt-4">
                      {review.imageUrl ? (
                        <img
                          src={review.imageUrl}
                          alt={review.customerName}
                          className="w-12 h-12 rounded-full object-cover border-2 border-warm-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-warm-200 flex items-center justify-center border-2 border-warm-300">
                          <span className="text-warm-600 font-semibold text-lg">
                            {review.customerName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-warm-800">{review.customerName}</h4>
                          {review.verified && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm text-warm-600">
                            {new Date(review.createdAt).toLocaleDateString('en-IN', {
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                          <span className="text-xs text-warm-500">•</span>
                          <p className="text-xs text-warm-600">🇮🇳 India</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

        {/* Pagination Dots - Mobile */}
        {totalSlides > 1 && (
          <div className="flex justify-center gap-2 mt-8 md:hidden">
            {Array.from({ length: totalSlides }).map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setDirection(i > currentIndex ? 1 : -1);
                  setCurrentIndex(i);
                }}
                className={`w-3 h-3 rounded-full transition-all ${
                  i === currentIndex
                    ? 'bg-warm-800 w-8'
                    : 'bg-warm-300 hover:bg-warm-400'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        )}

        {/* Navigation Buttons - Mobile */}
        {totalSlides > 1 && (
          <div className="flex justify-center gap-4 mt-6 md:hidden">
            <motion.button
              onClick={prevSlide}
              className="bg-warm-800 text-white px-6 py-3 rounded-lg font-semibold border-2 border-warm-700 hover:bg-warm-700"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaChevronLeft className="inline mr-2" />
              Previous
            </motion.button>
            <motion.button
              onClick={nextSlide}
              className="bg-warm-800 text-white px-6 py-3 rounded-lg font-semibold border-2 border-warm-700 hover:bg-warm-700"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Next
              <FaChevronRight className="inline ml-2" />
            </motion.button>
          </div>
        )}
        </div>
      </div>
    </section>
  );
};

