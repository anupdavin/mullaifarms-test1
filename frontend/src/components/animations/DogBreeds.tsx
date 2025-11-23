import React from 'react';
import { motion } from 'framer-motion';

export type DogBreed = 'golden-retriever' | 'labrador' | 'german-shepherd' | 'beagle' | 'dachshund' | 'poodle' | 'bulldog' | 'husky';

interface DogBreedProps {
  breed: DogBreed;
  variant?: 'running' | 'sitting' | 'playing' | 'jumping';
  size?: 'small' | 'medium' | 'large';
  speed?: number;
  className?: string;
}

const breedColors: Record<DogBreed, { body: string; ears: string; nose: string }> = {
  'golden-retriever': { body: '#D4A574', ears: '#B8860B', nose: '#000' },
  'labrador': { body: '#2C2416', ears: '#1a1309', nose: '#000' },
  'german-shepherd': { body: '#8B7355', ears: '#654321', nose: '#000' },
  'beagle': { body: '#F5DEB3', ears: '#DEB887', nose: '#000' },
  'dachshund': { body: '#8B4513', ears: '#654321', nose: '#000' },
  'poodle': { body: '#F5F5DC', ears: '#D3D3D3', nose: '#000' },
  'bulldog': { body: '#CD853F', ears: '#8B7355', nose: '#000' },
  'husky': { body: '#E6E6FA', ears: '#9370DB', nose: '#000' },
};

export const AnimatedDogBreed: React.FC<DogBreedProps> = ({
  breed,
  variant = 'running',
  size = 'medium',
  speed = 1,
  className = '',
}) => {
  const colors = breedColors[breed];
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

  // Breed-specific body shapes
  const getBodyShape = () => {
    switch (breed) {
      case 'dachshund':
        return { rx: 30, ry: 12 }; // Long body
      case 'bulldog':
        return { rx: 22, ry: 22 }; // Stocky
      case 'poodle':
        return { rx: 20, ry: 18 }; // Curly
      default:
        return { rx: 25, ry: 20 }; // Standard
    }
  };

  const bodyShape = getBodyShape();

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
          rx={bodyShape.rx}
          ry={bodyShape.ry}
          fill={colors.body}
          animate={
            variant === 'running'
              ? {
                  rx: [bodyShape.rx, bodyShape.rx * 0.9, bodyShape.rx],
                  ry: [bodyShape.ry, bodyShape.ry * 0.9, bodyShape.ry],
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
          fill={colors.body}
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
        
        {/* Ears - Breed Specific */}
        {breed === 'german-shepherd' ? (
          // Pointed ears
          <>
            <motion.polygon
              points="40,25 35,15 45,20"
              fill={colors.ears}
              animate={
                variant === 'running'
                  ? {
                      rotate: [0, -5, 5, 0],
                      transformOrigin: '40px 20px',
                    }
                  : {}
              }
              transition={{
                duration: 0.3 / speed,
                repeat: variant === 'running' ? Infinity : 0,
              }}
            />
            <motion.polygon
              points="60,25 55,15 65,20"
              fill={colors.ears}
              animate={
                variant === 'running'
                  ? {
                      rotate: [0, 5, -5, 0],
                      transformOrigin: '60px 20px',
                    }
                  : {}
              }
              transition={{
                duration: 0.3 / speed,
                repeat: variant === 'running' ? Infinity : 0,
              }}
            />
          </>
        ) : breed === 'bulldog' ? (
          // Small folded ears
          <>
            <motion.ellipse
              cx="42"
              cy="28"
              rx="4"
              ry="6"
              fill={colors.ears}
            />
            <motion.ellipse
              cx="58"
              cy="28"
              rx="4"
              ry="6"
              fill={colors.ears}
            />
          </>
        ) : (
          // Standard floppy ears
          <>
            <motion.ellipse
              cx="40"
              cy="25"
              rx="6"
              ry="10"
              fill={colors.ears}
              animate={
                variant === 'running'
                  ? {
                      rotate: [0, -10, 10, 0],
                      transformOrigin: '40px 25px',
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
              fill={colors.ears}
              animate={
                variant === 'running'
                  ? {
                      rotate: [0, 10, -10, 0],
                      transformOrigin: '60px 25px',
                    }
                  : {}
              }
              transition={{
                duration: 0.3 / speed,
                repeat: variant === 'running' ? Infinity : 0,
              }}
            />
          </>
        )}
        
        {/* Eyes */}
        <circle cx="45" cy="32" r="2" fill="#000" />
        <circle cx="55" cy="32" r="2" fill="#000" />
        
        {/* Nose */}
        <ellipse cx="50" cy="38" rx="3" ry="2" fill={colors.nose} />
        
        {/* Mouth */}
        <motion.path
          d="M 50 40 Q 45 45 40 42"
          stroke={colors.nose}
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
          animate={
            variant === 'playing'
              ? {
                  d: [
                    'M 50 40 Q 45 45 40 42',
                    'M 50 40 Q 45 43 40 40',
                    'M 50 40 Q 45 45 40 42',
                  ],
                }
              : {}
          }
          transition={{
            duration: 0.5 / speed,
            repeat: variant === 'playing' ? Infinity : 0,
          }}
        />
        
        {/* Legs - Running Animation */}
        {variant === 'running' && (
          <>
            <motion.rect
              x="35"
              y="70"
              width="6"
              height="15"
              fill={colors.ears}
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
              fill={colors.ears}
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
              fill={colors.ears}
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
              fill={colors.ears}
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
        
        {/* Tail - Wagging */}
        <motion.g
          style={{ transformOrigin: '75px 60px' }}
          animate={
            variant === 'running'
              ? {
                  rotate: [0, 25, -25, 0],
                }
              : variant === 'playing'
              ? {
                  rotate: [0, 35, -35, 0],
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
            stroke={colors.ears}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Breed-specific markings */}
        {breed === 'beagle' && (
          <>
            <ellipse cx="50" cy="40" rx="8" ry="6" fill="#8B4513" opacity="0.3" />
            <path d="M 42 35 L 58 35" stroke="#8B4513" strokeWidth="1" />
          </>
        )}
        {breed === 'husky' && (
          <>
            <circle cx="48" cy="30" r="3" fill="#4169E1" />
            <circle cx="52" cy="30" r="3" fill="#4169E1" />
          </>
        )}
        {breed === 'poodle' && (
          <>
            <circle cx="45" cy="50" r="3" fill={colors.body} opacity="0.5" />
            <circle cx="55" cy="50" r="3" fill={colors.body} opacity="0.5" />
          </>
        )}
      </svg>
    </motion.div>
  );
};

// Random breed selector
export const getRandomBreed = (): DogBreed => {
  const breeds: DogBreed[] = ['golden-retriever', 'labrador', 'german-shepherd', 'beagle', 'dachshund', 'poodle', 'bulldog', 'husky'];
  return breeds[Math.floor(Math.random() * breeds.length)];
};

