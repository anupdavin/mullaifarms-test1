import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';
import { formatCurrencySimple } from '../../utils/currency';

export interface PuppyFiltersState {
  breed: string;
  minPrice: number;
  maxPrice: number;
  minAge: number;
  maxAge: number;
  available: boolean | null;
  searchQuery: string;
}

interface PuppyFiltersProps {
  onFilter: (filters: PuppyFiltersState) => void;
  availableBreeds: string[];
}

export const PuppyFilters: React.FC<PuppyFiltersProps> = ({ onFilter, availableBreeds }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localFilters, setLocalFilters] = useState<PuppyFiltersState>({
    breed: 'all',
    minPrice: 0,
    maxPrice: 5000,
    minAge: 0,
    maxAge: 24,
    available: null,
    searchQuery: ''
  });

  const handleFilterChange = (key: keyof PuppyFiltersState, value: string | number | boolean | null) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilter(newFilters);
  };

  const resetFilters = () => {
    const defaultFilters: PuppyFiltersState = {
      breed: 'all',
      minPrice: 0,
      maxPrice: 5000,
      minAge: 0,
      maxAge: 24,
      available: null,
      searchQuery: ''
    };
    setLocalFilters(defaultFilters);
    onFilter(defaultFilters);
  };

  const hasActiveFilters = localFilters.breed !== 'all' || 
    localFilters.minPrice !== 0 || 
    localFilters.maxPrice !== 5000 ||
    localFilters.minAge !== 0 ||
    localFilters.maxAge !== 24 ||
    localFilters.available !== null ||
    localFilters.searchQuery !== '';

  return (
    <div className="w-full max-w-5xl">
      {/* Search Bar */}
      <div className="flex gap-4 items-center mb-4">
        <div className="flex-1 relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-500" />
          <input
            type="text"
            placeholder="Search by name or breed..."
            value={localFilters.searchQuery}
            onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-warm-200 rounded-lg focus:outline-none focus:border-warm-500 transition-colors"
          />
        </div>
        <motion.button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
            showAdvanced ? 'bg-warm-800 text-white border-warm-800' : 'bg-white text-warm-800 border-warm-200 hover:border-warm-500'
          }`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <FaFilter />
          <span className="hidden sm:inline">Filters</span>
        </motion.button>
        {hasActiveFilters && (
          <motion.button
            onClick={resetFilters}
            className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <FaTimes />
            <span className="hidden sm:inline">Reset</span>
          </motion.button>
        )}
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white border-2 border-warm-200 rounded-lg p-6 space-y-6"
        >
          {/* Breed Filter */}
          <div>
            <label className="block text-sm font-semibold text-warm-800 mb-2">Breed</label>
            <select
              value={localFilters.breed}
              onChange={(e) => handleFilterChange('breed', e.target.value)}
              className="w-full px-4 py-2 border-2 border-warm-200 rounded-lg focus:outline-none focus:border-warm-500"
            >
              <option value="all">All Breeds</option>
              {availableBreeds.map((breed) => (
                <option key={breed} value={breed}>{breed}</option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-semibold text-warm-800 mb-2">
              Price Range: {formatCurrencySimple(localFilters.minPrice)} - {formatCurrencySimple(localFilters.maxPrice)}
            </label>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="0"
                max="5000"
                step="100"
                value={localFilters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', Number(e.target.value))}
                className="flex-1"
              />
              <input
                type="range"
                min="0"
                max="5000"
                step="100"
                value={localFilters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', Number(e.target.value))}
                className="flex-1"
              />
            </div>
            <div className="flex justify-between text-sm text-warm-600 mt-1">
              <span>Min: $0</span>
              <span>Max: $5000</span>
            </div>
          </div>

          {/* Age Range */}
          <div>
            <label className="block text-sm font-semibold text-warm-800 mb-2">
              Age Range: {localFilters.minAge} - {localFilters.maxAge} months
            </label>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="0"
                max="24"
                step="1"
                value={localFilters.minAge}
                onChange={(e) => handleFilterChange('minAge', Number(e.target.value))}
                className="flex-1"
              />
              <input
                type="range"
                min="0"
                max="24"
                step="1"
                value={localFilters.maxAge}
                onChange={(e) => handleFilterChange('maxAge', Number(e.target.value))}
                className="flex-1"
              />
            </div>
            <div className="flex justify-between text-sm text-warm-600 mt-1">
              <span>Min: 0 mo</span>
              <span>Max: 24 mo</span>
            </div>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="block text-sm font-semibold text-warm-800 mb-2">Availability</label>
            <div className="flex gap-4">
              <button
                onClick={() => handleFilterChange('available', null)}
                className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                  localFilters.available === null
                    ? 'bg-warm-800 text-white border-warm-800'
                    : 'bg-white text-warm-800 border-warm-200 hover:border-warm-500'
                }`}
              >
                All
              </button>
              <button
                onClick={() => handleFilterChange('available', true)}
                className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                  localFilters.available === true
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-white text-warm-800 border-warm-200 hover:border-warm-500'
                }`}
              >
                Available
              </button>
              <button
                onClick={() => handleFilterChange('available', false)}
                className={`flex-1 px-4 py-2 rounded-lg border-2 transition-colors ${
                  localFilters.available === false
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-warm-800 border-warm-200 hover:border-warm-500'
                }`}
              >
                Reserved
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

