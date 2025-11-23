import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaChevronDown, FaHeart, FaShieldAlt, FaCheckCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { RealisticPetAnimation, getRandomPetBreed } from './animations/RealisticPetAnimations';
import { FloatingDogs } from './animations/FloatingDogs';

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const [liveViews, setLiveViews] = useState(73);

  // Simulate live activity
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveViews(prev => prev + Math.floor(Math.random() * 3) - 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-warm-50 via-white to-warm-50 min-h-[85vh] flex items-center justify-center border-b-2 border-warm-200">
      {/* Animated Floating Dogs */}
      <FloatingDogs count={8} />
      
      {/* Background Dog Images with Animation */}
      <div className="absolute inset-0 opacity-10">
        <motion.div 
          className="absolute top-10 left-10 w-64 h-64 rounded-full overflow-hidden border-4 border-warm-200"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <img 
            src="https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop" 
            alt="Dog background" 
            className="w-full h-full object-cover"
          />
        </motion.div>
        <motion.div 
          className="absolute bottom-20 right-20 w-80 h-80 rounded-full overflow-hidden border-4 border-warm-200"
          animate={{
            y: [0, 15, 0],
            rotate: [0, -5, 5, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.5,
          }}
        >
          <img 
            src="https://images.unsplash.com/photo-1633722715465-d50c5c25159b?w=400&h=400&fit=crop" 
            alt="Dog background" 
            className="w-full h-full object-cover"
          />
        </motion.div>
        <motion.div 
          className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full overflow-hidden border-4 border-warm-200 transform -translate-y-1/2"
          animate={{
            y: [0, -10, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1,
          }}
        >
          <img 
            src="https://images.unsplash.com/photo-1551717743-49959800b1f6?w=400&h=400&fit=crop" 
            alt="Dog background" 
            className="w-full h-full object-cover"
          />
        </motion.div>
      </div>

      {/* Animated Running Pets - Multiple Breeds */}
      <div className="absolute bottom-0 left-0 w-full h-32 overflow-hidden opacity-20">
        {[
          { breed: 'golden-retriever' as const, bottom: 10, duration: 15, delay: 0, size: 'medium' as const },
          { breed: 'husky' as const, bottom: 20, duration: 18, delay: 2, size: 'small' as const },
          { breed: 'beagle' as const, bottom: 5, duration: 20, delay: 4, size: 'large' as const },
          { breed: 'orange-tabby' as const, bottom: 15, duration: 16, delay: 1, size: 'medium' as const },
          { breed: 'siamese' as const, bottom: 8, duration: 17, delay: 3, size: 'small' as const },
        ].map((pet, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ bottom: `${pet.bottom}px` }}
            animate={{
              x: i % 2 === 0 ? ['-100%', '100%'] : ['100%', '-100%'],
            }}
            transition={{
              duration: pet.duration,
              repeat: Infinity,
              ease: 'linear',
              delay: pet.delay,
            }}
          >
            <RealisticPetAnimation
              breed={pet.breed}
              size={pet.size}
            />
          </motion.div>
        ))}
      </div>

      {/* Pet Animation */}
      <div className="absolute top-20 right-10 w-48 h-48 opacity-30 hidden md:block">
        <RealisticPetAnimation
          breed={getRandomPetBreed()}
          size="large"
        />
      </div>

      {/* Elegant Background Pattern Overlay */}
      <div className="absolute inset-0 opacity-5 z-0">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, #2d3748 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Content Container */}
      <motion.div
        className="relative z-10 max-w-6xl mx-auto px-6 py-20 text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Live Activity Badge */}
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-2 bg-white border-2 border-warm-200 px-5 py-2.5 rounded-full mb-8 shadow-sm"
        >
          <span className="inline-block w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-warm-700 text-sm font-medium">
            {liveViews} people browsing now
          </span>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          variants={itemVariants}
          className="text-5xl md:text-7xl font-bold text-warm-800 mb-6 leading-tight"
        >
          <span className="block mb-2">Creating Bonds</span>
          <span className="relative inline-block">
            One Paw At A Time
            <motion.span
              className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold to-transparent"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            />
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="text-xl md:text-2xl text-warm-600 mb-12 max-w-3xl mx-auto font-light"
        >
          Ethically Bred & Raised With Love
        </motion.p>

        {/* Trust Badges */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 max-w-4xl mx-auto"
        >
          {[
            { icon: <FaShieldAlt className="w-6 h-6" />, label: 'Health Checks', value: 'Certified' },
            { icon: <FaCheckCircle className="w-6 h-6" />, label: 'Ethically Bred', value: 'Verified' },
            { icon: '⭐', label: '4.8 Rating', value: '2.3K reviews' },
            { icon: '💚', label: '500+ Happy', value: 'Families' },
          ].map((badge, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.1, y: -8, rotate: [0, -2, 2, 0] }}
              whileTap={{ scale: 0.95 }}
              animate={{
                y: [0, -3, 0],
              }}
              transition={{
                y: {
                  duration: 2 + i * 0.3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              className="bg-white border-2 border-warm-200 rounded-lg p-4 shadow-sm hover:shadow-xl transition-all cursor-pointer relative overflow-hidden group"
            >
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full"
                transition={{ duration: 0.6 }}
              />
              <div className="text-warm-700 mb-2 flex justify-center relative z-10">
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                >
                  {badge.icon}
                </motion.div>
              </div>
              <div className="text-sm font-semibold text-warm-800 relative z-10">{badge.label}</div>
              <div className="text-xs text-warm-600 mt-1 relative z-10">{badge.value}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col md:flex-row gap-4 justify-center items-center mb-12"
        >
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              document.getElementById('puppies-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-8 py-4 bg-warm-800 text-white font-semibold rounded-lg border-2 border-warm-800 hover:bg-warm-700 transition-all shadow-lg hover:shadow-xl"
          >
            Browse Available Puppies
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-white text-warm-800 font-semibold rounded-lg border-2 border-warm-300 hover:border-warm-400 transition-all shadow-sm hover:shadow-md"
          >
            View Our Breeds
          </motion.button>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-warm-600 text-center"
        >
          <FaChevronDown className="w-6 h-6 mx-auto opacity-70" />
        </motion.div>
      </motion.div>
    </div>
  );
};
