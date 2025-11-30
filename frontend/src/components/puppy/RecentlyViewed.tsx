import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHistory, FaTimes } from 'react-icons/fa';
import { Puppy } from '../../services/puppy.service';
import { normalizeImageUrl } from '../../utils/imageUrl';
import { formatCurrency } from '../../utils/currency';
import { useNavigate } from 'react-router-dom';

interface RecentlyViewedContextType {
  recentlyViewed: Puppy[];
  addToRecentlyViewed: (puppy: Puppy) => void;
  clearRecentlyViewed: () => void;
}

const RecentlyViewedContext = createContext<RecentlyViewedContextType | undefined>(undefined);

export const useRecentlyViewed = () => {
  const context = useContext(RecentlyViewedContext);
  if (!context) {
    throw new Error('useRecentlyViewed must be used within RecentlyViewedProvider');
  }
  return context;
};

interface RecentlyViewedProviderProps {
  children: ReactNode;
}

const MAX_RECENTLY_VIEWED = 6;
const STORAGE_KEY = 'mullai_recently_viewed';

export const RecentlyViewedProvider: React.FC<RecentlyViewedProviderProps> = ({ children }) => {
  const [recentlyViewed, setRecentlyViewed] = useState<Puppy[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setRecentlyViewed(parsed);
      } catch (error) {
        console.error('Failed to parse recently viewed:', error);
      }
    }
  }, []);

  // Save to localStorage whenever it changes
  useEffect(() => {
    if (recentlyViewed.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recentlyViewed));
    }
  }, [recentlyViewed]);

  const addToRecentlyViewed = useCallback((puppy: Puppy) => {
    setRecentlyViewed((prev) => {
      // Remove if already exists
      const filtered = prev.filter((p) => p.id !== puppy.id);
      // Add to front
      const updated = [puppy, ...filtered];
      // Limit to MAX_RECENTLY_VIEWED
      return updated.slice(0, MAX_RECENTLY_VIEWED);
    });
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    setRecentlyViewed([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <RecentlyViewedContext.Provider
      value={{
        recentlyViewed,
        addToRecentlyViewed,
        clearRecentlyViewed,
      }}
    >
      {children}
    </RecentlyViewedContext.Provider>
  );
};

interface RecentlyViewedSectionProps {
  currentPuppyId?: string;
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({ currentPuppyId }) => {
  const { recentlyViewed, clearRecentlyViewed } = useRecentlyViewed();
  const navigate = useNavigate();

  // Filter out the current puppy if on detail page
  const filteredViewed = currentPuppyId
    ? recentlyViewed.filter((p) => p.id !== currentPuppyId)
    : recentlyViewed;

  if (filteredViewed.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-warm-50 border-t-2 border-warm-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <motion.h2
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-2xl md:text-3xl font-bold text-warm-800 flex items-center gap-3"
          >
            <FaHistory className="w-6 h-6 text-warm-600" />
            Recently Viewed Puppies
          </motion.h2>
          <button
            onClick={clearRecentlyViewed}
            className="text-sm text-warm-600 hover:text-red-600 underline transition-colors"
          >
            Clear History
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <AnimatePresence>
            {filteredViewed.map((puppy, index) => (
              <motion.div
                key={puppy.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -5, scale: 1.02 }}
                onClick={() => navigate(`/puppy/${puppy.id}`)}
                className="bg-white border-2 border-warm-200 rounded-lg overflow-hidden cursor-pointer hover:shadow-xl transition-all group"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={normalizeImageUrl(puppy.imageUrl)}
                    alt={puppy.name}
                    className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  {puppy.available ? (
                    <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      Available
                    </div>
                  ) : (
                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      Sold
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-warm-800 text-sm truncate">{puppy.name}</h3>
                  <p className="text-xs text-warm-600 truncate">{puppy.breed}</p>
                  <p className="text-sm font-bold text-warm-800 mt-1">
                    {formatCurrency(puppy.price)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

// Floating Recently Viewed Button (for mobile)
export const RecentlyViewedFloatingButton: React.FC = () => {
  const { recentlyViewed } = useRecentlyViewed();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  if (recentlyViewed.length === 0) {
    return null;
  }

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-4 md:bottom-20 md:right-20 bg-warm-700 text-white p-4 rounded-full shadow-2xl z-40 border-2 border-warm-600"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <FaHistory className="w-5 h-5" />
        {recentlyViewed.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {recentlyViewed.length}
          </span>
        )}
      </motion.button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/30 z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed bottom-40 right-4 md:bottom-36 md:right-20 bg-white border-2 border-warm-300 rounded-xl shadow-2xl z-50 w-80 max-h-96 overflow-y-auto"
            >
              <div className="sticky top-0 bg-white border-b-2 border-warm-200 p-4 flex justify-between items-center">
                <h3 className="font-bold text-warm-800 flex items-center gap-2">
                  <FaHistory /> Recently Viewed
                </h3>
                <button onClick={() => setIsOpen(false)} className="text-warm-600 hover:text-warm-800">
                  <FaTimes />
                </button>
              </div>
              <div className="p-2">
                {recentlyViewed.map((puppy) => (
                  <motion.div
                    key={puppy.id}
                    onClick={() => {
                      navigate(`/puppy/${puppy.id}`);
                      setIsOpen(false);
                    }}
                    className="flex gap-3 p-2 hover:bg-warm-50 rounded-lg cursor-pointer transition-colors border-b border-warm-100 last:border-b-0"
                    whileHover={{ x: 5 }}
                  >
                    <img
                      src={normalizeImageUrl(puppy.imageUrl)}
                      alt={puppy.name}
                      className="w-16 h-16 object-cover rounded-lg border-2 border-warm-200"
                    />
                    <div className="flex-1">
                      <h4 className="font-semibold text-warm-800 text-sm">{puppy.name}</h4>
                      <p className="text-xs text-warm-600">{puppy.breed}</p>
                      <p className="text-sm font-bold text-warm-800">${puppy.price?.toLocaleString()}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

