import React from 'react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
  icon?: string;
  title?: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '🐕',
  title = 'Nothing here yet',
  message,
  action
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-12 px-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring' }}
        className="text-6xl mb-4"
      >
        {icon}
      </motion.div>
      <h3 className="text-2xl font-bold text-warm-800 mb-2">{title}</h3>
      <p className="text-warm-600 text-lg mb-6 max-w-md mx-auto">{message}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="bg-warm-800 text-white px-6 py-3 rounded-lg hover:bg-warm-700 transition-colors font-semibold"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
};

