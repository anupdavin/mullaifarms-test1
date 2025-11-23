import React from 'react';
import { motion } from 'framer-motion';

interface DogHumanInteractionProps {
  className?: string;
}

export const DogHumanInteraction: React.FC<DogHumanInteractionProps> = ({
  className = '',
}) => {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Human Figure */}
        <motion.g
          animate={{
            y: [0, -5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Human Body */}
          <rect x="90" y="80" width="20" height="50" fill="#4A5568" rx="5" />
          
          {/* Human Head */}
          <circle cx="100" cy="60" r="15" fill="#E2E8F0" />
          
          {/* Human Arms */}
          <motion.rect
            x="75"
            y="85"
            width="8"
            height="30"
            fill="#4A5568"
            rx="4"
            animate={{
              rotate: [0, 15, 0],
              transformOrigin: '75px 85px',
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <motion.rect
            x="117"
            y="85"
            width="8"
            height="30"
            fill="#4A5568"
            rx="4"
            animate={{
              rotate: [0, -15, 0],
              transformOrigin: '125px 85px',
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          
          {/* Hand petting */}
          <motion.circle
            cx="70"
            cy="100"
            r="6"
            fill="#E2E8F0"
            animate={{
              x: [0, 10, 0],
              y: [0, -5, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.g>

        {/* Dog Figure */}
        <motion.g
          animate={{
            x: [0, 5, 0],
            y: [0, 2, 0],
          }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Dog Body */}
          <ellipse cx="130" cy="120" rx="20" ry="15" fill="#8B4513" />
          
          {/* Dog Head */}
          <motion.circle
            cx="130"
            cy="100"
            r="15"
            fill="#8B4513"
            animate={{
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          
          {/* Dog Ears */}
          <ellipse cx="120" cy="92" rx="5" ry="8" fill="#654321" />
          <ellipse cx="140" cy="92" rx="5" ry="8" fill="#654321" />
          
          {/* Dog Eyes */}
          <circle cx="125" cy="98" r="2" fill="#000" />
          <circle cx="135" cy="98" r="2" fill="#000" />
          
          {/* Dog Nose */}
          <ellipse cx="130" cy="102" rx="2" ry="1.5" fill="#000" />
          
          {/* Dog Tail - Wagging */}
          <motion.path
            d="M 150 120 Q 160 110 165 115"
            stroke="#654321"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            animate={{
              pathLength: [1, 0.9, 1],
              rotate: [0, 30, -30, 0],
              transformOrigin: '150px 120px',
            }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          
          {/* Dog Legs */}
          <rect x="115" y="130" width="5" height="12" fill="#654321" />
          <rect x="125" y="130" width="5" height="12" fill="#654321" />
          <rect x="135" y="130" width="5" height="12" fill="#654321" />
          <rect x="145" y="130" width="5" height="12" fill="#654321" />
        </motion.g>

        {/* Heart Icons - Love */}
        <motion.g
          animate={{
            opacity: [0.5, 1, 0.5],
            scale: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <motion.path
            d="M 100 50 Q 100 40 90 40 Q 80 40 80 50 Q 80 60 100 70 Q 120 60 120 50 Q 120 40 110 40 Q 100 40 100 50"
            fill="#FF6B6B"
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.g>

        {/* Sparkles */}
        {[...Array(5)].map((_, i) => (
          <motion.circle
            key={i}
            cx={80 + i * 20}
            cy={40 + (i % 2) * 10}
            r="2"
            fill="#FFD700"
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </motion.div>
  );
};

