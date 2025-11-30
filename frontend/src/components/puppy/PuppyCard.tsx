import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaShare, FaEye, FaCommentDots, FaPlay } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Puppy } from '../../services/puppy.service';
import { normalizeImageUrl } from '../../utils/imageUrl';
import { formatCurrency } from '../../utils/currency';
import { ComparisonButton } from './ComparisonFeature';
import { useAuthStore } from '../../store/authStore';
import { LoginModal } from '../auth/LoginModal';

interface PuppyCardProps {
  puppy: Puppy;
}

export const PuppyCard: React.FC<PuppyCardProps> = ({ puppy }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [isLiked, setIsLiked] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const cardVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
        type: 'spring',
        stiffness: 100,
        damping: 15
      },
    },
    hover: {
      y: -12,
      scale: 1.03,
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
      transition: {
        duration: 0.3,
        ease: 'easeOut'
      },
    },
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    if (!isLiked) {
      toast.success('Added to wishlist! ❤️', {
        icon: '❤️',
        style: {
          borderRadius: '10px',
          background: '#333',
          color: '#fff',
        },
      });
    } else {
      toast('Removed from wishlist', {
        icon: '💔',
        style: {
          borderRadius: '10px',
          background: '#333',
          color: '#fff',
        },
      });
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: `Check out ${puppy.name}!`,
        text: `Beautiful ${puppy.breed} - ${formatCurrency(puppy.price)}`,
        url: window.location.href + `/puppy/${puppy.id}`,
      }).catch(() => {
        toast.error('Sharing failed');
      });
    } else {
      navigator.clipboard.writeText(window.location.href + `/puppy/${puppy.id}`);
      toast.success('Link copied to clipboard!');
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      className="bg-white dark:bg-warm-800 border-2 border-warm-200 dark:border-warm-700 rounded-xl shadow-sm hover:shadow-xl overflow-hidden cursor-pointer relative group"
      onClick={() => navigate(`/puppy/${puppy.id}`)}
      whileTap={{ scale: 0.98 }}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden">
        {puppy.imageUrl ? (
          <>
            <motion.img
              src={normalizeImageUrl(puppy.imageUrl)}
              alt={`${puppy.name}, a ${puppy.age}-month-old ${puppy.breed} puppy`}
              loading="lazy"
              decoding="async"
              className="w-full h-64 object-cover"
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: imageLoaded ? 1 : 0, scale: imageLoaded ? 1 : 1.1 }}
              transition={{ duration: 0.5 }}
              whileHover={{ scale: 1.05 }}
            />
            {!imageLoaded && (
              <motion.div
                className="absolute inset-0 bg-gray-200"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </>
        ) : (
          <motion.div
            className="w-full h-64 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center"
            animate={{
              background: [
                'linear-gradient(to bottom right, #e5e7eb, #d1d5db)',
                'linear-gradient(to bottom right, #d1d5db, #e5e7eb)',
                'linear-gradient(to bottom right, #e5e7eb, #d1d5db)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <motion.span
              className="text-6xl"
              animate={{
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🐕
            </motion.span>
          </motion.div>
        )}

        {/* Action Buttons Overlay */}
        <motion.div
          className="absolute top-4 right-4 flex gap-2"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
        >
          <motion.button
            onClick={handleLike}
            aria-label={isLiked ? `Remove ${puppy.name} from wishlist` : `Add ${puppy.name} to wishlist`}
            aria-pressed={isLiked}
            className={`p-2.5 rounded-full backdrop-blur-md border-2 ${isLiked ? 'bg-red-500 border-red-500 text-white' : 'bg-white/90 dark:bg-warm-700/90 border-warm-200 dark:border-warm-600 text-warm-700 dark:text-warm-200'
              }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FaHeart className={isLiked ? 'fill-current' : ''} />
          </motion.button>
          <ComparisonButton puppy={puppy} />
          <motion.button
            onClick={handleShare}
            aria-label={`Share ${puppy.name}`}
            className="p-2.5 rounded-full bg-white/90 dark:bg-warm-700/90 backdrop-blur-md border-2 border-warm-200 dark:border-warm-600 text-warm-700 dark:text-warm-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FaShare />
          </motion.button>
        </motion.div>

        {/* Availability Badge */}
        <motion.div
          className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold ${puppy.available
            ? 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
            }`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          {puppy.available ? '✓ Available' : '✗ Sold'}
        </motion.div>

        {/* Video Available Badge */}
        {(puppy.videoAvailable || (puppy.videoUrl && puppy.videoUrl.trim() !== '')) && (
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              if (isAuthenticated) {
                // User is logged in, navigate to video
                navigate(`/puppy/${puppy.id}#video`);
              } else {
                // User is not logged in, show login modal
                setShowLoginModal(true);
              }
            }}
            className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-500 text-white hover:bg-blue-600 transition-colors flex items-center gap-1.5 border-2 border-blue-400 shadow-lg z-20"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.05, opacity: 1 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Watch video"
            style={{ zIndex: 20 }}
          >
            <FaPlay className="w-3 h-3" />
            Video Available
          </motion.button>
        )}

        {/* View Count Overlay (on hover) */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-4 right-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-white text-sm z-10"
            >
              <FaEye className="w-3 h-3" />
              <span>{Math.floor(Math.random() * 100) + 50} views</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="p-5 border-t-2 border-warm-100 dark:border-warm-700">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-bold text-warm-800 dark:text-warm-100 mb-1">{puppy.name}</h3>
            <p className="text-sm text-warm-600 dark:text-warm-300">{puppy.breed} • {puppy.age} months</p>
          </div>
          <motion.div
            className="text-xl md:text-2xl font-bold text-warm-800 dark:text-warm-100 whitespace-nowrap"
            whileHover={{ scale: 1.1 }}
          >
            {formatCurrency(puppy.price)}
          </motion.div>
        </div>

        <p className="text-warm-700 dark:text-warm-200 text-sm mb-4 line-clamp-2">{puppy.description}</p>

        {/* Quick Stats */}
        <div className="flex gap-4 mb-4 text-xs text-warm-500 dark:text-warm-400">
          <div className="flex items-center gap-1">
            <FaCommentDots />
            <span>{Math.floor(Math.random() * 10) + 5} inquiries</span>
          </div>
          <div className="flex items-center gap-1">
            <FaHeart />
            <span>{Math.floor(Math.random() * 20) + 10} likes</span>
          </div>
        </div>

        {/* CTA Button */}
        {puppy.available && (
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/puppy/${puppy.id}`);
            }}
            className="w-full bg-warm-800 dark:bg-warm-700 text-white py-3 rounded-lg font-semibold border-2 border-warm-800 dark:border-warm-700 hover:bg-warm-700 dark:hover:bg-warm-600 transition-all"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onMouseEnter={() => setShowDetails(true)}
            onMouseLeave={() => setShowDetails(false)}
          >
            Express Interest →
          </motion.button>
        )}
      </div>

      {/* Shimmer Effect on Hover */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </motion.div>

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={() => {
          // After successful login, navigate to video
          navigate(`/puppy/${puppy.id}#video`);
        }}
        returnUrl={`/puppy/${puppy.id}#video`}
        message="Please login to watch this puppy's video"
      />
    </motion.div>
  );
};
