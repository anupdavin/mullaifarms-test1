import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaChevronLeft, FaChevronRight, FaHeart, FaShare } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Puppy } from '../../services/puppy.service';
import { RealisticPetAnimation, getRandomPetBreed } from '../animations/RealisticPetAnimations';
import { normalizeImageUrl } from '../../utils/imageUrl';

interface PuppyCarouselProps {
  puppies: Puppy[];
}

export const PuppyCarousel: React.FC<PuppyCarouselProps> = ({ puppies }) => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLiked, setIsLiked] = useState<{ [key: string]: boolean }>({});

  // Remove duplicate puppies by ID and sort by video availability
  const uniquePuppies = React.useMemo(() => {
    const seen = new Map<string, Puppy>();
    puppies.forEach(puppy => {
      if (!seen.has(puppy.id)) {
        seen.set(puppy.id, puppy);
      }
    });
    const unique = Array.from(seen.values());
    
    // Sort: puppies with videos first, then without videos
    return unique.sort((a, b) => {
      const aHasVideo = a.videoUrl && a.videoUrl.trim() !== '';
      const bHasVideo = b.videoUrl && b.videoUrl.trim() !== '';
      
      if (aHasVideo && !bHasVideo) return -1; // a comes first
      if (!aHasVideo && bHasVideo) return 1;  // b comes first
      return 0; // maintain original order for same category
    });
  }, [puppies]);

  // Check if mobile (for Instagram-style vertical feed)
  const [isMobile, setIsMobile] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768; // Mobile breakpoint
  });

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive items per view (for desktop/tablet carousel)
  const getItemsPerView = () => {
    if (typeof window === 'undefined') return 3;
    const width = window.innerWidth;
    if (width < 1024) return 2; // Tablet
    return 3; // Desktop
  };
  
  const [itemsPerView, setItemsPerView] = React.useState(getItemsPerView());
  
  React.useEffect(() => {
    if (!isMobile) {
      const handleResize = () => setItemsPerView(getItemsPerView());
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [isMobile]);
  const maxIndex = Math.max(0, uniquePuppies.length - itemsPerView);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleLike = (puppyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked((prev) => {
      const newState = { ...prev, [puppyId]: !prev[puppyId] };
      if (!prev[puppyId]) {
        toast.success('Added to wishlist! ❤️');
      }
      return newState;
    });
  };

  if (uniquePuppies.length === 0) {
    return null;
  }

  // Instagram-style vertical feed for mobile
  if (isMobile) {
    return (
      <div className="w-full">
        <div className="space-y-4">
          {uniquePuppies.map((puppy, index) => (
            <motion.div
              key={puppy.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="bg-white border border-warm-200 rounded-lg overflow-hidden shadow-sm"
              onClick={() => navigate(`/puppy/${puppy.id}`)}
            >
              {/* Header */}
              <div className="p-3 flex items-center justify-between border-b border-warm-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-warm-300 to-warm-400 flex items-center justify-center text-white font-bold">
                    {puppy.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-warm-800">{puppy.name}</div>
                    <div className="text-xs text-warm-600">{puppy.breed} • {puppy.age} months</div>
                  </div>
                </div>
                <motion.button
                  onClick={(e) => handleLike(puppy.id, e)}
                  className={`p-2 ${isLiked[puppy.id] ? 'text-red-500' : 'text-warm-400'}`}
                  whileTap={{ scale: 0.9 }}
                >
                  <FaHeart className={isLiked[puppy.id] ? 'fill-current' : ''} />
                </motion.button>
              </div>

              {/* Image */}
              <div className="relative w-full aspect-square bg-warm-100">
                {normalizeImageUrl(puppy.imageUrl) ? (
                  <img
                    src={normalizeImageUrl(puppy.imageUrl)}
                    alt={puppy.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    🐕
                  </div>
                )}
                {puppy.available && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                    Available
                  </div>
                )}
                {puppy.videoUrl && puppy.videoUrl.trim() !== '' && (
                  <motion.div 
                    className="absolute bottom-2 left-2 z-20 bg-warm-800/90 text-white px-2.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border-2 border-white/30 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/puppy/${puppy.id}#video`);
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>▶</span> Video
                  </motion.div>
                )}
              </div>

              {/* Actions */}
              <div className="p-3 space-y-2">
                <div className="flex items-center gap-4">
                  <motion.button
                    onClick={(e) => handleLike(puppy.id, e)}
                    className={`${isLiked[puppy.id] ? 'text-red-500' : 'text-warm-700'}`}
                    whileTap={{ scale: 0.9 }}
                  >
                    <FaHeart className={`w-6 h-6 ${isLiked[puppy.id] ? 'fill-current' : ''}`} />
                  </motion.button>
                  <button
                    onClick={() => navigate(`/puppy/${puppy.id}`)}
                    className="text-warm-700"
                  >
                    <FaShare className="w-6 h-6" />
                  </button>
                </div>

                {/* Price */}
                <div className="text-xl font-bold text-warm-800">
                  ${puppy.price?.toLocaleString() || puppy.price}
                </div>

                {/* Description */}
                <p className="text-warm-700 text-sm line-clamp-2">{puppy.description}</p>

                {/* CTA Button */}
                {puppy.available && (
                  <motion.button
                    onClick={() => navigate(`/puppy/${puppy.id}`)}
                    className="w-full bg-warm-800 text-white py-2.5 rounded-lg font-semibold mt-2"
                    whileTap={{ scale: 0.98 }}
                  >
                    Express Interest →
                  </motion.button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Desktop/Tablet: Horizontal Carousel
  return (
    <div className="relative w-full">
      {/* Carousel */}
      <div className="relative overflow-hidden">
        <motion.div
          className="flex"
          animate={{ x: `-${currentIndex * (100 / itemsPerView)}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          {uniquePuppies.map((puppy) => (
            <div
              key={puppy.id}
              className="flex-shrink-0 px-4"
              style={{ width: `${100 / itemsPerView}%` }}
            >
              <motion.div
                className="bg-white border-2 border-warm-200 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer group relative"
                whileHover={{ y: -8, scale: 1.01 }}
                onClick={() => navigate(`/puppy/${puppy.id}`)}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                {/* Image Container */}
                <div className="relative overflow-hidden">
                  {puppy.backgroundImageUrl ? (
                    <div className="absolute inset-0 opacity-20">
                      <img
                        src={normalizeImageUrl(puppy.backgroundImageUrl)}
                        alt="Background"
                        className="w-full h-full object-cover blur-sm"
                      />
                    </div>
                  ) : null}
                  {puppy.imageUrl ? (
                    <img
                      src={normalizeImageUrl(puppy.imageUrl)}
                      alt={puppy.name}
                      className="w-full h-64 object-cover relative z-10 transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <motion.div 
                      className="w-full h-64 bg-gradient-to-br from-warm-100 to-warm-200 flex items-center justify-center relative z-10"
                      animate={{
                        background: [
                          'linear-gradient(to bottom right, #f5f3f0, #e8e6e3)',
                          'linear-gradient(to bottom right, #e8e6e3, #f5f3f0)',
                          'linear-gradient(to bottom right, #f5f3f0, #e8e6e3)',
                        ],
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      <motion.span 
                        className="text-6xl"
                        animate={{
                          rotate: [0, 10, -10, 0],
                          scale: [1, 1.1, 1],
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        🐕
                      </motion.span>
                    </motion.div>
                  )}
                  {puppy.videoUrl && puppy.videoUrl.trim() !== '' && (
                    <motion.div 
                      className="absolute bottom-4 left-4 z-20 bg-warm-800/80 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 border-2 border-white/30 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/puppy/${puppy.id}#video`);
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <span>▶</span> Video Available
                    </motion.div>
                  )}

                  {/* Action Buttons */}
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <motion.button
                      onClick={(e) => handleLike(puppy.id, e)}
                      className={`p-2.5 rounded-full backdrop-blur-md ${
                        isLiked[puppy.id] ? 'bg-red-500 text-white' : 'bg-white/90 text-warm-700'
                      }`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <FaHeart className={isLiked[puppy.id] ? 'fill-current' : ''} />
                    </motion.button>
                  </div>

                  {/* Availability Badge */}
                  <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-semibold ${
                    puppy.available
                      ? 'bg-green-500 text-white'
                      : 'bg-red-500 text-white'
                  }`}>
                    {puppy.available ? '✓ Available' : '✗ Sold'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 border-t-2 border-warm-100">
                  <div className="mb-2">
                    <h3 className="text-lg md:text-xl font-bold text-warm-800 mb-1 truncate">{puppy.name}</h3>
                    <p className="text-xs md:text-sm text-warm-600 mb-2">{puppy.breed} • {puppy.age} months</p>
                    <div className="text-xl md:text-2xl font-bold text-warm-800">
                      ${puppy.price?.toLocaleString() || puppy.price}
                    </div>
                  </div>

                  <p className="text-warm-700 text-sm mb-4 line-clamp-2">{puppy.description}</p>

                  {puppy.available && (
                    <motion.button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/puppy/${puppy.id}`);
                      }}
                      className="w-full bg-warm-800 text-white py-3 rounded-lg font-semibold hover:bg-warm-700 transition-all border-2 border-warm-800"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Express Interest →
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Navigation Arrows */}
      {uniquePuppies.length > itemsPerView && (
        <>
          <motion.button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-white border-2 border-warm-300 rounded-full p-3 shadow-lg hover:shadow-xl hover:border-warm-400 transition-all z-10"
            aria-label="Previous"
            whileHover={{ scale: 1.2, x: -5 }}
            whileTap={{ scale: 0.9 }}
            animate={{
              boxShadow: [
                '0 10px 25px rgba(0,0,0,0.1)',
                '0 15px 35px rgba(0,0,0,0.15)',
                '0 10px 25px rgba(0,0,0,0.1)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <FaChevronLeft className="w-5 h-5 text-warm-700" />
          </motion.button>
          <motion.button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-white border-2 border-warm-300 rounded-full p-3 shadow-lg hover:shadow-xl hover:border-warm-400 transition-all z-10"
            aria-label="Next"
            whileHover={{ scale: 1.2, x: 5 }}
            whileTap={{ scale: 0.9 }}
            animate={{
              boxShadow: [
                '0 10px 25px rgba(0,0,0,0.1)',
                '0 15px 35px rgba(0,0,0,0.15)',
                '0 10px 25px rgba(0,0,0,0.1)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
          >
            <FaChevronRight className="w-5 h-5 text-warm-700" />
          </motion.button>
        </>
      )}

      {/* Dots Indicator */}
      {uniquePuppies.length > itemsPerView && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: maxIndex + 1 }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? 'bg-warm-800 w-8' : 'bg-warm-300'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

