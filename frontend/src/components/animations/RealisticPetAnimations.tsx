import React from 'react';
import { motion } from 'framer-motion';

export type PetBreed = 'golden-retriever' | 'husky' | 'beagle' | 'orange-tabby' | 'siamese' | 'persian';

interface RealisticPetProps {
  breed: PetBreed;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const sizeMap = {
  small: 150,
  medium: 200,
  large: 250,
};

// Animation variants
const tailWag = {
  animate: {
    rotate: [0, 15, -15, 0],
    transition: {
      duration: 1.2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const tailWagFast = {
  animate: {
    rotate: [0, 20, -20, 0],
    transition: {
      duration: 0.8,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const earFlop = {
  animate: {
    rotate: [0, -8, 0],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const blink = {
  animate: {
    opacity: [1, 0, 1],
    transition: {
      duration: 0.2,
      repeat: Infinity,
      repeatDelay: 4,
    },
  },
};

const breathe = {
  animate: {
    scale: [1, 1.03, 1],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const headTilt = {
  animate: {
    rotate: [0, -3, 0],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const whiskerTwitch = {
  animate: {
    scaleX: [1, 0.95, 1],
    transition: {
      duration: 0.1,
      repeat: Infinity,
      repeatDelay: 3,
    },
  },
};

const tailCurl = {
  animate: {
    rotate: [0, -15, 0],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const pupilMove = {
  animate: {
    x: [0, -1, 1, 0],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export const RealisticPetAnimation: React.FC<RealisticPetProps> = ({
  breed,
  size = 'medium',
  className = '',
}) => {
  const viewBoxSize = sizeMap[size];

  const renderPet = () => {
    switch (breed) {
      case 'golden-retriever':
        return <GoldenRetriever viewBoxSize={viewBoxSize} />;
      case 'husky':
        return <SiberianHusky viewBoxSize={viewBoxSize} />;
      case 'beagle':
        return <Beagle viewBoxSize={viewBoxSize} />;
      case 'orange-tabby':
        return <OrangeTabby viewBoxSize={viewBoxSize} />;
      case 'siamese':
        return <SiameseCat viewBoxSize={viewBoxSize} />;
      case 'persian':
        return <PersianCat viewBoxSize={viewBoxSize} />;
      default:
        return <GoldenRetriever viewBoxSize={viewBoxSize} />;
    }
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {renderPet()}
      </svg>
    </div>
  );
};

// Golden Retriever Component
const GoldenRetriever: React.FC<{ viewBoxSize: number }> = ({ viewBoxSize }) => {
  const scale = viewBoxSize / 200;
  return (
    <>
      {/* Body */}
      <motion.ellipse
        cx={100 * scale}
        cy={130 * scale}
        rx={50 * scale}
        ry={35 * scale}
        fill="#DAA520"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />
      <motion.ellipse
        cx={100 * scale}
        cy={125 * scale}
        rx={45 * scale}
        ry={30 * scale}
        fill="#F0C040"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />

      {/* Legs */}
      <rect x={75 * scale} y={150 * scale} width={12 * scale} height={35 * scale} rx={6 * scale} fill="#C9A42B" />
      <rect x={113 * scale} y={150 * scale} width={12 * scale} height={35 * scale} rx={6 * scale} fill="#C9A42B" />
      <ellipse cx={81 * scale} cy={185 * scale} rx={8 * scale} ry={5 * scale} fill="#8B7355" />
      <ellipse cx={119 * scale} cy={185 * scale} rx={8 * scale} ry={5 * scale} fill="#8B7355" />

      {/* Head */}
      <motion.g
        style={{ transformOrigin: `${100 * scale}px ${90 * scale}px` }}
        animate={headTilt.animate}
        transition={headTilt.animate.transition}
      >
        <ellipse cx={100 * scale} cy={80 * scale} rx={40 * scale} ry={38 * scale} fill="#DAA520" />
        <ellipse cx={100 * scale} cy={85 * scale} rx={35 * scale} ry={33 * scale} fill="#F0C040" />

        {/* Ears */}
        <motion.g
          style={{ transformOrigin: `${70 * scale}px ${70 * scale}px` }}
          animate={earFlop.animate}
          transition={earFlop.animate.transition}
        >
          <ellipse cx={70 * scale} cy={75 * scale} rx={18 * scale} ry={25 * scale} fill="#C9A42B" />
          <ellipse cx={70 * scale} cy={78 * scale} rx={12 * scale} ry={20 * scale} fill="#DAA520" />
        </motion.g>
        <motion.g
          style={{ transformOrigin: `${130 * scale}px ${70 * scale}px` }}
          animate={{
            rotate: [0, -8, 0],
            transition: {
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.2,
            },
          }}
        >
          <ellipse cx={130 * scale} cy={75 * scale} rx={18 * scale} ry={25 * scale} fill="#C9A42B" />
          <ellipse cx={130 * scale} cy={78 * scale} rx={12 * scale} ry={20 * scale} fill="#DAA520" />
        </motion.g>

        {/* Snout */}
        <ellipse cx={100 * scale} cy={95 * scale} rx={22 * scale} ry={18 * scale} fill="#E6B84D" />
        <ellipse cx={100 * scale} cy={100 * scale} rx={18 * scale} ry={12 * scale} fill="#F5DEB3" />

        {/* Nose */}
        <ellipse cx={100 * scale} cy={105 * scale} rx={8 * scale} ry={6 * scale} fill="#2C1810" />

        {/* Eyes */}
        <ellipse cx={85 * scale} cy={80 * scale} rx={6 * scale} ry={8 * scale} fill="#2C1810" />
        <ellipse cx={115 * scale} cy={80 * scale} rx={6 * scale} ry={8 * scale} fill="#2C1810" />
        <motion.ellipse
          cx={87 * scale}
          cy={78 * scale}
          rx={2 * scale}
          ry={3 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
        <motion.ellipse
          cx={117 * scale}
          cy={78 * scale}
          rx={2 * scale}
          ry={3 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
      </motion.g>

      {/* Tail */}
      <motion.g
        style={{ transformOrigin: `${55 * scale}px ${125 * scale}px` }}
        animate={tailWag.animate}
        transition={tailWag.animate.transition}
      >
        <path
          d={`M ${55 * scale} ${125 * scale} Q ${30 * scale} ${115 * scale} ${20 * scale} ${100 * scale}`}
          stroke="#DAA520"
          strokeWidth={12 * scale}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${55 * scale} ${125 * scale} Q ${30 * scale} ${115 * scale} ${20 * scale} ${100 * scale}`}
          stroke="#F0C040"
          strokeWidth={8 * scale}
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
};

// Siberian Husky Component
const SiberianHusky: React.FC<{ viewBoxSize: number }> = ({ viewBoxSize }) => {
  const scale = viewBoxSize / 200;
  return (
    <>
      {/* Body */}
      <motion.ellipse
        cx={100 * scale}
        cy={130 * scale}
        rx={48 * scale}
        ry={35 * scale}
        fill="#6B7280"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />
      <motion.ellipse
        cx={100 * scale}
        cy={125 * scale}
        rx={42 * scale}
        ry={28 * scale}
        fill="#9CA3AF"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />

      {/* Legs */}
      <rect x={77 * scale} y={150 * scale} width={11 * scale} height={35 * scale} rx={5 * scale} fill="#4B5563" />
      <rect x={112 * scale} y={150 * scale} width={11 * scale} height={35 * scale} rx={5 * scale} fill="#4B5563" />
      <ellipse cx={82.5 * scale} cy={185 * scale} rx={7 * scale} ry={5 * scale} fill="#1F2937" />
      <ellipse cx={117.5 * scale} cy={185 * scale} rx={7 * scale} ry={5 * scale} fill="#1F2937" />

      {/* Head */}
      <motion.g
        style={{ transformOrigin: `${100 * scale}px ${85 * scale}px` }}
        animate={headTilt.animate}
        transition={headTilt.animate.transition}
      >
        <ellipse cx={100 * scale} cy={80 * scale} rx={38 * scale} ry={40 * scale} fill="#6B7280" />

        {/* White face markings */}
        <path
          d={`M ${100 * scale} ${60 * scale} Q ${85 * scale} ${75 * scale} ${80 * scale} ${95 * scale} Q ${90 * scale} ${85 * scale} ${100 * scale} ${90 * scale} Q ${110 * scale} ${85 * scale} ${120 * scale} ${95 * scale} Q ${115 * scale} ${75 * scale} ${100 * scale} ${60 * scale} Z`}
          fill="#F3F4F6"
        />

        {/* Ears (pointed) */}
        <path
          d={`M ${70 * scale} ${55 * scale} L ${65 * scale} ${30 * scale} L ${80 * scale} ${50 * scale} Z`}
          fill="#4B5563"
        />
        <path
          d={`M ${70 * scale} ${55 * scale} L ${68 * scale} ${35 * scale} L ${78 * scale} ${52 * scale} Z`}
          fill="#6B7280"
        />
        <path
          d={`M ${130 * scale} ${55 * scale} L ${135 * scale} ${30 * scale} L ${120 * scale} ${50 * scale} Z`}
          fill="#4B5563"
        />
        <path
          d={`M ${130 * scale} ${55 * scale} L ${132 * scale} ${35 * scale} L ${122 * scale} ${52 * scale} Z`}
          fill="#6B7280"
        />

        {/* Snout */}
        <ellipse cx={100 * scale} cy={92 * scale} rx={20 * scale} ry={16 * scale} fill="#E5E7EB" />
        <ellipse cx={100 * scale} cy={97 * scale} rx={16 * scale} ry={10 * scale} fill="#F9FAFB" />

        {/* Nose */}
        <ellipse cx={100 * scale} cy={102 * scale} rx={7 * scale} ry={5 * scale} fill="#1F2937" />

        {/* Eyes (blue) */}
        <ellipse cx={88 * scale} cy={77 * scale} rx={7 * scale} ry={9 * scale} fill="#3B82F6" />
        <ellipse cx={112 * scale} cy={77 * scale} rx={7 * scale} ry={9 * scale} fill="#3B82F6" />
        <ellipse cx={88 * scale} cy={77 * scale} rx={4 * scale} ry={6 * scale} fill="#1E3A8A" />
        <ellipse cx={112 * scale} cy={77 * scale} rx={4 * scale} ry={6 * scale} fill="#1E3A8A" />
        <motion.circle
          cx={90 * scale}
          cy={75 * scale}
          r={2 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
        <motion.circle
          cx={114 * scale}
          cy={75 * scale}
          r={2 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
      </motion.g>

      {/* Tail (curved up) */}
      <motion.g
        style={{ transformOrigin: `${52 * scale}px ${120 * scale}px` }}
        animate={tailWag.animate}
        transition={tailWag.animate.transition}
      >
        <path
          d={`M ${52 * scale} ${120 * scale} Q ${25 * scale} ${110 * scale} ${15 * scale} ${85 * scale}`}
          stroke="#6B7280"
          strokeWidth={14 * scale}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${52 * scale} ${120 * scale} Q ${25 * scale} ${110 * scale} ${15 * scale} ${85 * scale}`}
          stroke="#9CA3AF"
          strokeWidth={9 * scale}
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
};

// Beagle Component
const Beagle: React.FC<{ viewBoxSize: number }> = ({ viewBoxSize }) => {
  const scale = viewBoxSize / 200;
  return (
    <>
      {/* Body */}
      <motion.ellipse
        cx={100 * scale}
        cy={135 * scale}
        rx={45 * scale}
        ry={32 * scale}
        fill="#D2691E"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />
      <motion.ellipse
        cx={100 * scale}
        cy={130 * scale}
        rx={38 * scale}
        ry={26 * scale}
        fill="#FFFFFF"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />

      {/* Legs */}
      <rect x={78 * scale} y={155 * scale} width={10 * scale} height={30 * scale} rx={5 * scale} fill="#8B4513" />
      <rect x={112 * scale} y={155 * scale} width={10 * scale} height={30 * scale} rx={5 * scale} fill="#8B4513" />
      <ellipse cx={83 * scale} cy={185 * scale} rx={7 * scale} ry={4 * scale} fill="#654321" />
      <ellipse cx={117 * scale} cy={185 * scale} rx={7 * scale} ry={4 * scale} fill="#654321" />

      {/* Head */}
      <motion.g
        style={{ transformOrigin: `${100 * scale}px ${90 * scale}px` }}
        animate={headTilt.animate}
        transition={headTilt.animate.transition}
      >
        <ellipse cx={100 * scale} cy={85 * scale} rx={35 * scale} ry={38 * scale} fill="#F5F5DC" />

        {/* Brown patches */}
        <ellipse cx={75 * scale} cy={75 * scale} rx={20 * scale} ry={22 * scale} fill="#8B4513" />
        <ellipse cx={125 * scale} cy={75 * scale} rx={20 * scale} ry={22 * scale} fill="#8B4513" />

        {/* Long ears */}
        <motion.g
          style={{ transformOrigin: `${65 * scale}px ${80 * scale}px` }}
          animate={earFlop.animate}
          transition={earFlop.animate.transition}
        >
          <ellipse cx={65 * scale} cy={85 * scale} rx={15 * scale} ry={35 * scale} fill="#8B4513" />
          <ellipse cx={67 * scale} cy={88 * scale} rx={10 * scale} ry={30 * scale} fill="#D2691E" />
        </motion.g>
        <motion.g
          style={{ transformOrigin: `${135 * scale}px ${80 * scale}px` }}
          animate={{
            rotate: [0, -8, 0],
            transition: {
              duration: 2.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: 0.3,
            },
          }}
        >
          <ellipse cx={135 * scale} cy={85 * scale} rx={15 * scale} ry={35 * scale} fill="#8B4513" />
          <ellipse cx={133 * scale} cy={88 * scale} rx={10 * scale} ry={30 * scale} fill="#D2691E" />
        </motion.g>

        {/* Snout */}
        <ellipse cx={100 * scale} cy={95 * scale} rx={20 * scale} ry={16 * scale} fill="#F5F5DC" />
        <ellipse cx={100 * scale} cy={100 * scale} rx={16 * scale} ry={11 * scale} fill="#FFF8DC" />

        {/* Nose */}
        <ellipse cx={100 * scale} cy={106 * scale} rx={7 * scale} ry={5 * scale} fill="#000000" />

        {/* Eyes */}
        <ellipse cx={88 * scale} cy={82 * scale} rx={5 * scale} ry={7 * scale} fill="#2C1810" />
        <ellipse cx={112 * scale} cy={82 * scale} rx={5 * scale} ry={7 * scale} fill="#2C1810" />
        <motion.circle
          cx={90 * scale}
          cy={80 * scale}
          r={2 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
        <motion.circle
          cx={114 * scale}
          cy={80 * scale}
          r={2 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
      </motion.g>

      {/* Tail */}
      <motion.g
        style={{ transformOrigin: `${58 * scale}px ${128 * scale}px` }}
        animate={tailWagFast.animate}
        transition={tailWagFast.animate.transition}
      >
        <path
          d={`M ${58 * scale} ${128 * scale} Q ${35 * scale} ${120 * scale} ${28 * scale} ${105 * scale}`}
          stroke="#8B4513"
          strokeWidth={10 * scale}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${58 * scale} ${128 * scale} Q ${35 * scale} ${120 * scale} ${28 * scale} ${105 * scale}`}
          stroke="#FFFFFF"
          strokeWidth={6 * scale}
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
};

// Orange Tabby Cat Component
const OrangeTabby: React.FC<{ viewBoxSize: number }> = ({ viewBoxSize }) => {
  const scale = viewBoxSize / 200;
  return (
    <>
      {/* Body */}
      <motion.ellipse
        cx={100 * scale}
        cy={130 * scale}
        rx={45 * scale}
        ry={32 * scale}
        fill="#FF8C42"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />
      <motion.ellipse
        cx={100 * scale}
        cy={127 * scale}
        rx={38 * scale}
        ry={26 * scale}
        fill="#FFA95F"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />

      {/* Stripes on body */}
      <path
        d={`M ${75 * scale} ${115 * scale} Q ${70 * scale} ${125 * scale} ${68 * scale} ${135 * scale}`}
        stroke="#D67229"
        strokeWidth={3 * scale}
        fill="none"
      />
      <path
        d={`M ${85 * scale} ${112 * scale} Q ${82 * scale} ${125 * scale} ${80 * scale} ${138 * scale}`}
        stroke="#D67229"
        strokeWidth={3 * scale}
        fill="none"
      />
      <path
        d={`M ${115 * scale} ${112 * scale} Q ${118 * scale} ${125 * scale} ${120 * scale} ${138 * scale}`}
        stroke="#D67229"
        strokeWidth={3 * scale}
        fill="none"
      />
      <path
        d={`M ${125 * scale} ${115 * scale} Q ${130 * scale} ${125 * scale} ${132 * scale} ${135 * scale}`}
        stroke="#D67229"
        strokeWidth={3 * scale}
        fill="none"
      />

      {/* Legs */}
      <rect x={80 * scale} y={152 * scale} width={9 * scale} height={30 * scale} rx={4 * scale} fill="#FF8C42" />
      <rect x={111 * scale} y={152 * scale} width={9 * scale} height={30 * scale} rx={4 * scale} fill="#FF8C42" />
      <ellipse cx={84.5 * scale} cy={182 * scale} rx={6 * scale} ry={4 * scale} fill="#D67229" />
      <ellipse cx={115.5 * scale} cy={182 * scale} rx={6 * scale} ry={4 * scale} fill="#D67229" />

      {/* Head */}
      <motion.g
        style={{ transformOrigin: `${100 * scale}px ${85 * scale}px` }}
        animate={{
          rotate: [0, -3, 0],
          transition: {
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        <circle cx={100 * scale} cy={85 * scale} r={35 * scale} fill="#FF8C42" />
        <circle cx={100 * scale} cy={88 * scale} r={30 * scale} fill="#FFA95F" />

        {/* Tabby M marking */}
        <path
          d={`M ${85 * scale} ${68 * scale} L ${90 * scale} ${75 * scale} L ${85 * scale} ${75 * scale} M ${100 * scale} ${65 * scale} L ${100 * scale} ${73 * scale} M ${115 * scale} ${68 * scale} L ${110 * scale} ${75 * scale} L ${115 * scale} ${75 * scale}`}
          stroke="#D67229"
          strokeWidth={2.5 * scale}
          fill="none"
          strokeLinecap="round"
        />

        {/* Ears */}
        <path
          d={`M ${70 * scale} ${60 * scale} L ${65 * scale} ${40 * scale} L ${80 * scale} ${55 * scale} Z`}
          fill="#FF8C42"
        />
        <path
          d={`M ${72 * scale} ${58 * scale} L ${70 * scale} ${45 * scale} L ${78 * scale} ${56 * scale} Z`}
          fill="#FFB380"
        />
        <path
          d={`M ${130 * scale} ${60 * scale} L ${135 * scale} ${40 * scale} L ${120 * scale} ${55 * scale} Z`}
          fill="#FF8C42"
        />
        <path
          d={`M ${128 * scale} ${58 * scale} L ${130 * scale} ${45 * scale} L ${122 * scale} ${56 * scale} Z`}
          fill="#FFB380"
        />

        {/* Snout area */}
        <ellipse cx={100 * scale} cy={95 * scale} rx={18 * scale} ry={14 * scale} fill="#FFF8DC" />

        {/* Nose */}
        <path
          d={`M ${100 * scale} ${98 * scale} L ${95 * scale} ${103 * scale} L ${100 * scale} ${105 * scale} L ${105 * scale} ${103 * scale} Z`}
          fill="#FF6B9D"
        />

        {/* Eyes */}
        <ellipse cx={88 * scale} cy={82 * scale} rx={8 * scale} ry={11 * scale} fill="#90EE90" />
        <ellipse cx={112 * scale} cy={82 * scale} rx={8 * scale} ry={11 * scale} fill="#90EE90" />
        <motion.ellipse
          cx={88 * scale}
          cy={82 * scale}
          rx={3 * scale}
          ry={8 * scale}
          fill="#000000"
          animate={pupilMove.animate}
          transition={pupilMove.animate.transition}
        />
        <motion.ellipse
          cx={112 * scale}
          cy={82 * scale}
          rx={3 * scale}
          ry={8 * scale}
          fill="#000000"
          animate={pupilMove.animate}
          transition={pupilMove.animate.transition}
        />
        <motion.ellipse
          cx={89 * scale}
          cy={79 * scale}
          rx={1.5 * scale}
          ry={2 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
        <motion.ellipse
          cx={113 * scale}
          cy={79 * scale}
          rx={1.5 * scale}
          ry={2 * scale}
          fill="#FFFFFF"
          animate={blink.animate}
          transition={blink.animate.transition}
        />

        {/* Whiskers */}
        <motion.g
          animate={whiskerTwitch.animate}
          transition={whiskerTwitch.animate.transition}
        >
          <line x1={70 * scale} y1={90 * scale} x2={45 * scale} y2={88 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
          <line x1={70 * scale} y1={95 * scale} x2={45 * scale} y2={96 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
          <line x1={130 * scale} y1={90 * scale} x2={155 * scale} y2={88 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
          <line x1={130 * scale} y1={95 * scale} x2={155 * scale} y2={96 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
        </motion.g>
      </motion.g>

      {/* Tail */}
      <motion.g
        style={{ transformOrigin: `${55 * scale}px ${125 * scale}px` }}
        animate={tailCurl.animate}
        transition={tailCurl.animate.transition}
      >
        <path
          d={`M ${55 * scale} ${125 * scale} Q ${30 * scale} ${115 * scale} ${20 * scale} ${95 * scale} Q ${18 * scale} ${80 * scale} ${25 * scale} ${70 * scale}`}
          stroke="#FF8C42"
          strokeWidth={11 * scale}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${55 * scale} ${125 * scale} Q ${30 * scale} ${115 * scale} ${20 * scale} ${95 * scale} Q ${18 * scale} ${80 * scale} ${25 * scale} ${70 * scale}`}
          stroke="#FFA95F"
          strokeWidth={7 * scale}
          fill="none"
          strokeLinecap="round"
        />
        {/* Tail stripes */}
        <circle cx={40 * scale} cy={110 * scale} r={3 * scale} fill="#D67229" />
        <circle cx={28 * scale} cy={95 * scale} r={3 * scale} fill="#D67229" />
        <circle cx={22 * scale} cy={80 * scale} r={3 * scale} fill="#D67229" />
      </motion.g>
    </>
  );
};

// Siamese Cat Component
const SiameseCat: React.FC<{ viewBoxSize: number }> = ({ viewBoxSize }) => {
  const scale = viewBoxSize / 200;
  return (
    <>
      {/* Body (cream) */}
      <motion.ellipse
        cx={100 * scale}
        cy={132 * scale}
        rx={42 * scale}
        ry={30 * scale}
        fill="#F5DEB3"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />
      <motion.ellipse
        cx={100 * scale}
        cy={129 * scale}
        rx={36 * scale}
        ry={24 * scale}
        fill="#FFF8DC"
        animate={breathe.animate}
        transition={breathe.animate.transition}
      />

      {/* Legs (dark points) */}
      <rect x={82 * scale} y={152 * scale} width={9 * scale} height={28 * scale} rx={4 * scale} fill="#6B5D52" />
      <rect x={109 * scale} y={152 * scale} width={9 * scale} height={28 * scale} rx={4 * scale} fill="#6B5D52" />
      <ellipse cx={86.5 * scale} cy={180 * scale} rx={6 * scale} ry={4 * scale} fill="#5A4D43" />
      <ellipse cx={113.5 * scale} cy={180 * scale} rx={6 * scale} ry={4 * scale} fill="#5A4D43" />

      {/* Head */}
      <motion.g
        style={{ transformOrigin: `${100 * scale}px ${85 * scale}px` }}
        animate={{
          rotate: [0, -3, 0],
          transition: {
            duration: 5,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        {/* Head (dark point on face) */}
        <ellipse cx={100 * scale} cy={82 * scale} rx={32 * scale} ry={36 * scale} fill="#8B7355" />
        <ellipse cx={100 * scale} cy={88 * scale} rx={26 * scale} ry={28 * scale} fill="#F5DEB3" />

        {/* Large pointed ears */}
        <path
          d={`M ${68 * scale} ${55 * scale} L ${58 * scale} ${25 * scale} L ${78 * scale} ${50 * scale} Z`}
          fill="#8B7355"
        />
        <path
          d={`M ${70 * scale} ${54 * scale} L ${65 * scale} ${32 * scale} L ${76 * scale} ${52 * scale} Z`}
          fill="#D4AF87"
        />
        <path
          d={`M ${132 * scale} ${55 * scale} L ${142 * scale} ${25 * scale} L ${122 * scale} ${50 * scale} Z`}
          fill="#8B7355"
        />
        <path
          d={`M ${130 * scale} ${54 * scale} L ${135 * scale} ${32 * scale} L ${124 * scale} ${52 * scale} Z`}
          fill="#D4AF87"
        />

        {/* Snout area */}
        <ellipse cx={100 * scale} cy={93 * scale} rx={16 * scale} ry={12 * scale} fill="#FFF8DC" />

        {/* Nose (dark) */}
        <path
          d={`M ${100 * scale} ${96 * scale} L ${96 * scale} ${100 * scale} L ${100 * scale} ${102 * scale} L ${104 * scale} ${100 * scale} Z`}
          fill="#5A4D43"
        />

        {/* Striking blue eyes */}
        <ellipse cx={88 * scale} cy={80 * scale} rx={9 * scale} ry={13 * scale} fill="#1E90FF" />
        <ellipse cx={112 * scale} cy={80 * scale} rx={9 * scale} ry={13 * scale} fill="#1E90FF" />
        <ellipse cx={88 * scale} cy={80 * scale} rx={3 * scale} ry={9 * scale} fill="#000080" />
        <ellipse cx={112 * scale} cy={80 * scale} rx={3 * scale} ry={9 * scale} fill="#000080" />
        <motion.ellipse
          cx={89 * scale}
          cy={77 * scale}
          rx={2 * scale}
          ry={3 * scale}
          fill="#87CEEB"
          animate={blink.animate}
          transition={blink.animate.transition}
        />
        <motion.ellipse
          cx={113 * scale}
          cy={77 * scale}
          rx={2 * scale}
          ry={3 * scale}
          fill="#87CEEB"
          animate={blink.animate}
          transition={blink.animate.transition}
        />

        {/* Whiskers */}
        <motion.g
          animate={whiskerTwitch.animate}
          transition={whiskerTwitch.animate.transition}
        >
          <line x1={72 * scale} y1={90 * scale} x2={48 * scale} y2={87 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
          <line x1={72 * scale} y1={94 * scale} x2={48 * scale} y2={95 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
          <line x1={128 * scale} y1={90 * scale} x2={152 * scale} y2={87 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
          <line x1={128 * scale} y1={94 * scale} x2={152 * scale} y2={95 * scale} stroke="#2C1810" strokeWidth={1.5 * scale} />
        </motion.g>
      </motion.g>

      {/* Tail (dark point) */}
      <motion.g
        style={{ transformOrigin: `${58 * scale}px ${127 * scale}px` }}
        animate={{
          rotate: [0, -15, 0],
          transition: {
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        <path
          d={`M ${58 * scale} ${127 * scale} Q ${32 * scale} ${118 * scale} ${22 * scale} ${100 * scale} Q ${17 * scale} ${88 * scale} ${20 * scale} ${75 * scale}`}
          stroke="#6B5D52"
          strokeWidth={10 * scale}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${58 * scale} ${127 * scale} Q ${32 * scale} ${118 * scale} ${22 * scale} ${100 * scale} Q ${17 * scale} ${88 * scale} ${20 * scale} ${75 * scale}`}
          stroke="#8B7355"
          strokeWidth={6 * scale}
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
};

// Persian Cat Component
const PersianCat: React.FC<{ viewBoxSize: number }> = ({ viewBoxSize }) => {
  const scale = viewBoxSize / 200;
  return (
    <>
      {/* Body (fluffy) */}
      <motion.ellipse
        cx={100 * scale}
        cy={135 * scale}
        rx={50 * scale}
        ry={35 * scale}
        fill="#D3D3D3"
        animate={{
          scale: [1, 1.03, 1],
          transition: {
            duration: 3.8,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      />
      <motion.ellipse
        cx={100 * scale}
        cy={132 * scale}
        rx={44 * scale}
        ry={29 * scale}
        fill="#E8E8E8"
        animate={{
          scale: [1, 1.03, 1],
          transition: {
            duration: 3.8,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      />

      {/* Fluffy texture */}
      <circle cx={75 * scale} cy={125 * scale} r={8 * scale} fill="#D3D3D3" opacity="0.5" />
      <circle cx={125 * scale} cy={125 * scale} r={8 * scale} fill="#D3D3D3" opacity="0.5" />
      <circle cx={90 * scale} cy={145 * scale} r={7 * scale} fill="#D3D3D3" opacity="0.5" />
      <circle cx={110 * scale} cy={145 * scale} r={7 * scale} fill="#D3D3D3" opacity="0.5" />

      {/* Legs (hidden in fluff) */}
      <ellipse cx={85 * scale} cy={165 * scale} rx={10 * scale} ry={18 * scale} fill="#C0C0C0" />
      <ellipse cx={115 * scale} cy={165 * scale} rx={10 * scale} ry={18 * scale} fill="#C0C0C0" />
      <ellipse cx={85 * scale} cy={183 * scale} rx={7 * scale} ry={4 * scale} fill="#A9A9A9" />
      <ellipse cx={115 * scale} cy={183 * scale} rx={7 * scale} ry={4 * scale} fill="#A9A9A9" />

      {/* Head (round, flat-faced) */}
      <motion.g
        style={{ transformOrigin: `${100 * scale}px ${82 * scale}px` }}
        animate={{
          rotate: [0, -3, 0],
          transition: {
            duration: 6,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        <circle cx={100 * scale} cy={82 * scale} r={38 * scale} fill="#D3D3D3" />
        <circle cx={100 * scale} cy={85 * scale} r={34 * scale} fill="#E8E8E8" />

        {/* Fluffy cheeks */}
        <circle cx={68 * scale} cy={85 * scale} r={18 * scale} fill="#D3D3D3" opacity="0.6" />
        <circle cx={132 * scale} cy={85 * scale} r={18 * scale} fill="#D3D3D3" opacity="0.6" />

        {/* Small round ears */}
        <ellipse cx={72 * scale} cy={52 * scale} rx={14 * scale} ry={16 * scale} fill="#C0C0C0" />
        <ellipse cx={72 * scale} cy={55 * scale} rx={9 * scale} ry={11 * scale} fill="#E8E8E8" />
        <ellipse cx={128 * scale} cy={52 * scale} rx={14 * scale} ry={16 * scale} fill="#C0C0C0" />
        <ellipse cx={128 * scale} cy={55 * scale} rx={9 * scale} ry={11 * scale} fill="#E8E8E8" />

        {/* Flat face */}
        <ellipse cx={100 * scale} cy={90 * scale} rx={22 * scale} ry={18 * scale} fill="#F5F5F5" />

        {/* Small nose */}
        <ellipse cx={100 * scale} cy={95 * scale} rx={5 * scale} ry={4 * scale} fill="#FFB6C1" />

        {/* Large round eyes */}
        <circle cx={86 * scale} cy={80 * scale} r={10 * scale} fill="#FF8C00" />
        <circle cx={114 * scale} cy={80 * scale} r={10 * scale} fill="#FF8C00" />
        <circle cx={86 * scale} cy={80 * scale} r={5 * scale} fill="#000000" />
        <circle cx={114 * scale} cy={80 * scale} r={5 * scale} fill="#000000" />
        <motion.circle
          cx={88 * scale}
          cy={77 * scale}
          r={3 * scale}
          fill="#FFFFFF"
          animate={{
            opacity: [1, 0, 1],
            transition: {
              duration: 0.2,
              repeat: Infinity,
              repeatDelay: 6,
            },
          }}
        />
        <motion.circle
          cx={116 * scale}
          cy={77 * scale}
          r={3 * scale}
          fill="#FFFFFF"
          animate={{
            opacity: [1, 0, 1],
            transition: {
              duration: 0.2,
              repeat: Infinity,
              repeatDelay: 6,
            },
          }}
        />

        {/* Whiskers */}
        <motion.g
          animate={{
            scaleX: [1, 0.95, 1],
            transition: {
              duration: 0.1,
              repeat: Infinity,
              repeatDelay: 4,
            },
          }}
        >
          <line x1={68 * scale} y1={92 * scale} x2={42 * scale} y2={90 * scale} stroke="#808080" strokeWidth={1.5 * scale} />
          <line x1={68 * scale} y1={96 * scale} x2={42 * scale} y2={97 * scale} stroke="#808080" strokeWidth={1.5 * scale} />
          <line x1={132 * scale} y1={92 * scale} x2={158 * scale} y2={90 * scale} stroke="#808080" strokeWidth={1.5 * scale} />
          <line x1={132 * scale} y1={96 * scale} x2={158 * scale} y2={97 * scale} stroke="#808080" strokeWidth={1.5 * scale} />
        </motion.g>
      </motion.g>

      {/* Fluffy tail */}
      <motion.g
        style={{ transformOrigin: `${52 * scale}px ${130 * scale}px` }}
        animate={{
          rotate: [0, -15, 0],
          transition: {
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }}
      >
        <path
          d={`M ${52 * scale} ${130 * scale} Q ${28 * scale} ${122 * scale} ${18 * scale} ${105 * scale} Q ${12 * scale} ${92 * scale} ${15 * scale} ${78 * scale}`}
          stroke="#C0C0C0"
          strokeWidth={16 * scale}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={`M ${52 * scale} ${130 * scale} Q ${28 * scale} ${122 * scale} ${18 * scale} ${105 * scale} Q ${12 * scale} ${92 * scale} ${15 * scale} ${78 * scale}`}
          stroke="#E8E8E8"
          strokeWidth={11 * scale}
          fill="none"
          strokeLinecap="round"
        />
      </motion.g>
    </>
  );
};

// Helper function to get random breed
export const getRandomPetBreed = (): PetBreed => {
  const breeds: PetBreed[] = ['golden-retriever', 'husky', 'beagle', 'orange-tabby', 'siamese', 'persian'];
  return breeds[Math.floor(Math.random() * breeds.length)];
};

