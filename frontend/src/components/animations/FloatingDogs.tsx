import React from 'react';
import { motion } from 'framer-motion';
import { RealisticPetAnimation, getRandomPetBreed, PetBreed } from './RealisticPetAnimations';

interface FloatingDogsProps {
  count?: number;
}

export const FloatingDogs: React.FC<FloatingDogsProps> = ({ count = 8 }) => {
  const pets = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    delay: Math.random() * 2,
    size: ['small', 'medium', 'large'][Math.floor(Math.random() * 3)] as 'small' | 'medium' | 'large',
    breed: getRandomPetBreed(),
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {pets.map((pet) => (
        <motion.div
          key={pet.id}
          className="absolute"
          style={{
            left: `${pet.x}%`,
            top: `${pet.y}%`,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0.3, 0.6, 0.3],
            scale: [0.8, 1, 0.8],
            x: [0, Math.random() * 50 - 25],
            y: [0, Math.random() * 50 - 25],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: pet.delay,
            ease: 'easeInOut',
          }}
        >
          <RealisticPetAnimation
            breed={pet.breed}
            size={pet.size}
            className="w-24 h-24"
          />
        </motion.div>
      ))}
    </div>
  );
};

