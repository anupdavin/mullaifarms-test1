import React, { createContext, useContext, useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaBalanceScale, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { Puppy } from '../../services/puppy.service';
import { normalizeImageUrl } from '../../utils/imageUrl';
import { formatCurrency } from '../../utils/currency';
import toast from 'react-hot-toast';

interface ComparisonContextType {
  comparisonList: Puppy[];
  addToComparison: (puppy: Puppy) => void;
  removeFromComparison: (puppyId: string) => void;
  clearComparison: () => void;
  isInComparison: (puppyId: string) => boolean;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

export const useComparison = () => {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within ComparisonProvider');
  }
  return context;
};

interface ComparisonProviderProps {
  children: ReactNode;
}

export const ComparisonProvider: React.FC<ComparisonProviderProps> = ({ children }) => {
  const [comparisonList, setComparisonList] = useState<Puppy[]>([]);

  const addToComparison = (puppy: Puppy) => {
    if (comparisonList.length >= 3) {
      toast.error('Maximum 3 puppies can be compared at once');
      return;
    }
    if (comparisonList.find(p => p.id === puppy.id)) {
      toast('Already in comparison list');
      return;
    }
    setComparisonList([...comparisonList, puppy]);
    toast.success(`${puppy.name} added to comparison!`, {
      icon: '⚖️',
    });
  };

  const removeFromComparison = (puppyId: string) => {
    setComparisonList(comparisonList.filter(p => p.id !== puppyId));
  };

  const clearComparison = () => {
    setComparisonList([]);
  };

  const isInComparison = (puppyId: string) => {
    return comparisonList.some(p => p.id === puppyId);
  };

  return (
    <ComparisonContext.Provider
      value={{
        comparisonList,
        addToComparison,
        removeFromComparison,
        clearComparison,
        isInComparison,
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
};

export const ComparisonBar: React.FC = () => {
  const { comparisonList, removeFromComparison, clearComparison } = useComparison();
  const [showModal, setShowModal] = useState(false);

  if (comparisonList.length === 0) {
    return null;
  }

  return (
    <>
      {/* Floating Comparison Bar */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-white border-2 border-warm-300 rounded-xl shadow-2xl p-4 max-w-3xl w-[95vw]"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FaBalanceScale className="text-warm-700 w-5 h-5" />
            <h3 className="font-bold text-warm-800">Compare Puppies ({comparisonList.length}/3)</h3>
          </div>
          <button
            onClick={clearComparison}
            className="text-warm-600 hover:text-red-600 text-sm underline transition-colors"
          >
            Clear All
          </button>
        </div>

        <div className="flex gap-3 mb-3">
          {comparisonList.map((puppy) => (
            <motion.div
              key={puppy.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="relative flex-1 bg-warm-50 rounded-lg p-2 border-2 border-warm-200"
            >
              <button
                onClick={() => removeFromComparison(puppy.id)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors z-10"
              >
                <FaTimes className="w-3 h-3" />
              </button>
              <img
                src={normalizeImageUrl(puppy.imageUrl)}
                alt={puppy.name}
                className="w-full h-16 object-cover rounded mb-2"
              />
              <p className="text-xs font-semibold text-warm-800 truncate">{puppy.name}</p>
              <p className="text-xs text-warm-600 truncate">{puppy.breed}</p>
            </motion.div>
          ))}
          {/* Empty slots */}
          {Array.from({ length: 3 - comparisonList.length }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="flex-1 bg-warm-100 rounded-lg p-2 border-2 border-dashed border-warm-300 flex items-center justify-center opacity-50"
            >
              <p className="text-xs text-warm-500">Empty Slot</p>
            </div>
          ))}
        </div>

        <motion.button
          onClick={() => setShowModal(true)}
          disabled={comparisonList.length < 2}
          className="w-full bg-warm-800 text-white py-3 rounded-lg font-semibold border-2 border-warm-800 hover:bg-warm-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: comparisonList.length >= 2 ? 1.02 : 1 }}
          whileTap={{ scale: comparisonList.length >= 2 ? 0.98 : 1 }}
        >
          {comparisonList.length < 2 ? 'Add at least 2 puppies to compare' : 'View Comparison'}
        </motion.button>
      </motion.div>

      {/* Comparison Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-auto"
            >
              {/* Header */}
              <div className="sticky top-0 bg-white border-b-2 border-warm-200 p-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-warm-800 flex items-center gap-2">
                  <FaBalanceScale className="w-6 h-6" />
                  Puppy Comparison
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-warm-100 rounded-full transition-colors"
                >
                  <FaTimes className="w-6 h-6 text-warm-600" />
                </button>
              </div>

              {/* Comparison Table */}
              <div className="p-6 overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left p-4 bg-warm-50 border-2 border-warm-200 font-bold text-warm-800">
                        Feature
                      </th>
                      {comparisonList.map((puppy) => (
                        <th key={puppy.id} className="p-4 bg-warm-50 border-2 border-warm-200">
                          <img
                            src={normalizeImageUrl(puppy.imageUrl)}
                            alt={puppy.name}
                            className="w-32 h-32 object-cover rounded-lg mx-auto mb-2 border-2 border-warm-300"
                          />
                          <p className="font-bold text-warm-800">{puppy.name}</p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-4 border-2 border-warm-200 font-semibold text-warm-700">Breed</td>
                      {comparisonList.map((puppy) => (
                        <td key={puppy.id} className="p-4 border-2 border-warm-200 text-center text-warm-800">
                          {puppy.breed}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 border-2 border-warm-200 font-semibold text-warm-700">Age</td>
                      {comparisonList.map((puppy) => (
                        <td key={puppy.id} className="p-4 border-2 border-warm-200 text-center text-warm-800">
                          {puppy.age} months
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 border-2 border-warm-200 font-semibold text-warm-700">Price</td>
                      {comparisonList.map((puppy) => (
                        <td key={puppy.id} className="p-4 border-2 border-warm-200 text-center text-warm-800 font-bold">
                          {formatCurrency(puppy.price)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 border-2 border-warm-200 font-semibold text-warm-700">Availability</td>
                      {comparisonList.map((puppy) => (
                        <td key={puppy.id} className="p-4 border-2 border-warm-200 text-center">
                          {puppy.available ? (
                            <span className="inline-flex items-center gap-1 text-green-600 font-semibold">
                              <FaCheckCircle /> Available
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                              <FaTimesCircle /> Sold
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 border-2 border-warm-200 font-semibold text-warm-700">Description</td>
                      {comparisonList.map((puppy) => (
                        <td key={puppy.id} className="p-4 border-2 border-warm-200 text-sm text-warm-700">
                          {puppy.description}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="sticky bottom-0 bg-white border-t-2 border-warm-200 p-6 flex gap-4">
                {comparisonList.map((puppy) => (
                  <motion.button
                    key={puppy.id}
                    onClick={() => window.location.href = `/puppy/${puppy.id}`}
                    className="flex-1 bg-warm-800 text-white py-3 rounded-lg font-semibold border-2 border-warm-800 hover:bg-warm-700 transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    View {puppy.name}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Comparison Button Component for PuppyCard
export const ComparisonButton: React.FC<{ puppy: Puppy }> = ({ puppy }) => {
  const { addToComparison, removeFromComparison, isInComparison } = useComparison();
  const isComparing = isInComparison(puppy.id);

  return (
    <motion.button
      onClick={(e) => {
        e.stopPropagation();
        if (isComparing) {
          removeFromComparison(puppy.id);
        } else {
          addToComparison(puppy);
        }
      }}
      className={`p-2.5 rounded-full backdrop-blur-md border-2 ${
        isComparing
          ? 'bg-warm-800 border-warm-800 text-white'
          : 'bg-white/90 border-warm-200 text-warm-700'
      }`}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      title={isComparing ? 'Remove from comparison' : 'Add to comparison'}
    >
      <FaBalanceScale />
    </motion.button>
  );
};

