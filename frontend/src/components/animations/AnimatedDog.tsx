import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedDogProps {
  variant?: 'running' | 'sitting' | 'playing' | 'jumping';
  size?: 'small' | 'medium' | 'large';
  speed?: number;
  className?: string;
}

export const AnimatedDog: React.FC<AnimatedDogProps> = ({
  variant = 'running',
  size = 'medium',
  speed = 1,
  className = '',
}) => {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
  };

  const runningAnimation = {
    x: [0, 100, 0],
    transition: {
      duration: 2 / speed,
      repeat: Infinity,
      ease: 'linear',
    },
  };

  const jumpingAnimation = {
    y: [0, -20, 0],
    transition: {
      duration: 0.6 / speed,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  };

  const playingAnimation = {
    rotate: [0, 10, -10, 0],
    scale: [1, 1.1, 1],
    transition: {
      duration: 0.8 / speed,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  };

  const getAnimation = () => {
    switch (variant) {
      case 'running':
        return runningAnimation;
      case 'jumping':
        return jumpingAnimation;
      case 'playing':
        return playingAnimation;
      default:
        return {};
    }
  };

  return (
    <motion.div
      className={`${sizeClasses[size]} ${className} relative`}
      animate={getAnimation()}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Dog Body */}
        <motion.ellipse
          cx="50"
          cy="60"
          rx="25"
          ry="20"
          fill="#8B4513"
          animate={
            variant === 'running'
              ? {
                  rx: [25, 22, 25],
                  ry: [20, 18, 20],
                }
              : {}
          }
          transition={{
            duration: 0.3 / speed,
            repeat: variant === 'running' ? Infinity : 0,
          }}
        />
        
        {/* Dog Head */}
        <motion.circle
          cx="50"
          cy="35"
          r="18"
          fill="#8B4513"
          animate={
            variant === 'running'
              ? {
                  x: [0, 2, 0],
                }
              : {}
          }
          transition={{
            duration: 0.3 / speed,
            repeat: variant === 'running' ? Infinity : 0,
          }}
        />
        
        {/* Ears */}
        <motion.ellipse
          cx="40"
          cy="25"
          rx="6"
          ry="10"
          fill="#654321"
          animate={
            variant === 'running'
              ? {
                  rotate: [0, -10, 10, 0],
                }
              : {}
          }
          transition={{
            duration: 0.3 / speed,
            repeat: variant === 'running' ? Infinity : 0,
          }}
        />
        <motion.ellipse
          cx="60"
          cy="25"
          rx="6"
          ry="10"
          fill="#654321"
          animate={
            variant === 'running'
              ? {
                  rotate: [0, 10, -10, 0],
                }
              : {}
          }
          transition={{
            duration: 0.3 / speed,
            repeat: variant === 'running' ? Infinity : 0,
          }}
        />
        
        {/* Eyes */}
        <circle cx="45" cy="32" r="2" fill="#000" />
        <circle cx="55" cy="32" r="2" fill="#000" />
        
        {/* Nose */}
        <ellipse cx="50" cy="38" rx="3" ry="2" fill="#000" />
        
        {/* Legs - Running Animation */}
        {variant === 'running' && (
          <>
            <motion.rect
              x="35"
              y="70"
              width="6"
              height="15"
              fill="#654321"
              animate={{
                y: [70, 75, 70],
              }}
              transition={{
                duration: 0.3 / speed,
                repeat: Infinity,
                delay: 0,
              }}
            />
            <motion.rect
              x="45"
              y="70"
              width="6"
              height="15"
              fill="#654321"
              animate={{
                y: [75, 70, 75],
              }}
              transition={{
                duration: 0.3 / speed,
                repeat: Infinity,
                delay: 0.15,
              }}
            />
            <motion.rect
              x="55"
              y="70"
              width="6"
              height="15"
              fill="#654321"
              animate={{
                y: [70, 75, 70],
              }}
              transition={{
                duration: 0.3 / speed,
                repeat: Infinity,
                delay: 0.3,
              }}
            />
            <motion.rect
              x="65"
              y="70"
              width="6"
              height="15"
              fill="#654321"
              animate={{
                y: [75, 70, 75],
              }}
              transition={{
                duration: 0.3 / speed,
                repeat: Infinity,
                delay: 0.45,
              }}
            />
          </>
        )}
        
        {/* Tail */}
        <motion.g
          style={{ transformOrigin: '75px 60px' }}
          animate={
            variant === 'running'
              ? {
                  rotate: [0, 20, -20, 0],
                }
              : variant === 'playing'
              ? {
                  rotate: [0, 30, -30, 0],
                }
              : {}
          }
          transition={{
            duration: 0.3 / speed,
            repeat: variant === 'running' || variant === 'playing' ? Infinity : 0,
          }}
        >
          <path
            d="M 75 60 Q 85 50 90 55"
            stroke="#654321"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>
    </motion.div>
  );
};

