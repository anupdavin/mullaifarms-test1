import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaShare, FaEye, FaCommentDots } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Puppy } from '../../services/puppy.service';
import { RealisticPetAnimation, getRandomPetBreed } from '../animations/RealisticPetAnimations';
import { normalizeImageUrl } from '../../utils/imageUrl';

interface PuppyCardProps {
  puppy: Puppy;
}

export const PuppyCard: React.FC<PuppyCardProps> = ({ puppy }) => {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
    hover: {
      y: -4,
      scale: 1.01,
      transition: { duration: 0.2 },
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
        text: `Beautiful ${puppy.breed} - $${puppy.price}`,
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
      className="bg-white border-2 border-warm-200 rounded-xl shadow-sm hover:shadow-xl overflow-hidden cursor-pointer relative group"
      onClick={() => navigate(`/puppy/${puppy.id}`)}
      whileTap={{ scale: 0.98 }}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden">
        {puppy.imageUrl ? (
          <>
            <img
              src={normalizeImageUrl(puppy.imageUrl)}
              alt={puppy.name}
              className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gray-200 animate-pulse" />
            )}
          </>
        ) : (
          <div className="w-full h-64 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
            <span className="text-6xl">🐕</span>
          </div>
        )}

        {/* Action Buttons Overlay */}
        <motion.div
          className="absolute top-4 right-4 flex gap-2"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
        >
          <motion.button
            onClick={handleLike}
            className={`p-2.5 rounded-full backdrop-blur-md border-2 ${
              isLiked ? 'bg-red-500 border-red-500 text-white' : 'bg-white/90 border-warm-200 text-warm-700'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FaHeart className={isLiked ? 'fill-current' : ''} />
          </motion.button>
          <motion.button
            onClick={handleShare}
            className="p-2.5 rounded-full bg-white/90 backdrop-blur-md border-2 border-warm-200 text-warm-700"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <FaShare />
          </motion.button>
        </motion.div>

        {/* Availability Badge */}
        <motion.div
          className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold ${
            puppy.available
              ? 'bg-green-500 text-white'
              : 'bg-red-500 text-white'
          }`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          {puppy.available ? '✓ Available' : '✗ Sold'}
        </motion.div>

        {/* View Count Overlay (on hover) */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-white text-sm"
            >
              <FaEye className="w-3 h-3" />
              <span>{Math.floor(Math.random() * 100) + 50} views</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

        {/* Content */}
        <div className="p-5 border-t-2 border-warm-100">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-xl font-bold text-warm-800 mb-1">{puppy.name}</h3>
              <p className="text-sm text-warm-600">{puppy.breed} • {puppy.age} months</p>
            </div>
            <motion.div
              className="text-xl md:text-2xl font-bold text-warm-800 whitespace-nowrap"
              whileHover={{ scale: 1.1 }}
            >
              ${puppy.price?.toLocaleString() || puppy.price}
            </motion.div>
          </div>

          <p className="text-warm-700 text-sm mb-4 line-clamp-2">{puppy.description}</p>

          {/* Quick Stats */}
          <div className="flex gap-4 mb-4 text-xs text-warm-500">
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
              className="w-full bg-warm-800 text-white py-3 rounded-lg font-semibold border-2 border-warm-800 hover:bg-warm-700 transition-all"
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
    </motion.div>
  );
};
