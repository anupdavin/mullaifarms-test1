import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import { CREATE_PUPPY, UPDATE_PUPPY } from '../../graphql/mutations';
import { GET_PUPPIES } from '../../graphql/queries';
import { Puppy } from '../../services/puppy.service';
import { ImageUpload } from './ImageUpload';
import { VideoUpload } from './VideoUpload';
import { aiService } from '../../services/ai.service';
import { DOG_BREEDS } from '../../utils/dogBreeds';
import { FaMagic, FaTimes, FaCheckCircle, FaExclamationTriangle, FaDog, FaImage, FaVideo, FaInfoCircle } from 'react-icons/fa';

interface PuppyFormProps {
  puppy?: Puppy;
  onClose: () => void;
  onSuccess: () => void;
}

export const PuppyForm: React.FC<PuppyFormProps> = ({ puppy, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: puppy?.name || '',
    breed: puppy?.breed || '',
    age: puppy?.age || 0,
    price: puppy?.price || 0,
    description: puppy?.description || '',
    imageUrl: puppy?.imageUrl || '',
    videoUrl: puppy?.videoUrl || '',
    available: puppy?.available !== undefined ? puppy.available : true,
  });

  const [aiGenerating, setAiGenerating] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [createPuppy, { loading: creating }] = useMutation(CREATE_PUPPY, {
    refetchQueries: [{ query: GET_PUPPIES }],
  });

  const [updatePuppy, { loading: updating }] = useMutation(UPDATE_PUPPY, {
    refetchQueries: [{ query: GET_PUPPIES }],
  });

  const showMessage = (message: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccessMessage(message);
      setTimeout(() => setSuccessMessage(''), 3000);
    } else {
      setErrorMessage(message);
      setTimeout(() => setErrorMessage(''), 5000);
    }
  };

  const handleAIGenerate = async () => {
    if (!formData.breed) {
      showMessage('Please enter a breed first', 'error');
      return;
    }

    setAiGenerating(true);
    try {
      const result = await aiService.generateNameAndDescription({
        breed: formData.breed,
        age: formData.age || undefined,
        imageUrl: formData.imageUrl || undefined,
      });

      setFormData(prev => ({
        ...prev,
        name: result.name,
        description: result.description,
      }));

      showMessage('✨ AI generated name and description successfully!', 'success');
    } catch (error) {
      showMessage('Failed to generate with AI. Please try again.', 'error');
      if (import.meta.env.DEV) {
        console.error('AI generation error:', error);
      }
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (formData.age < 0 || formData.age > 24) {
      showMessage('Age must be between 0 and 24 months', 'error');
      return;
    }

    if (formData.price <= 0) {
      showMessage('Price must be greater than 0', 'error');
      return;
    }

    try {
      if (puppy) {
        await updatePuppy({
          variables: {
            id: puppy.id,
            input: formData,
          },
        });
        showMessage('Puppy updated successfully!', 'success');
      } else {
        await createPuppy({
          variables: {
            input: formData,
          },
        });
        showMessage('Puppy created successfully!', 'success');
      }
      
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1000);
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to save puppy. Please try again.';
      showMessage(errorMessage, 'error');
      if (import.meta.env.DEV) {
        console.error('Puppy save error:', error);
      }
      showMessage(error.message || 'Failed to save puppy', 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-warm-600 to-warm-800 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FaDog className="text-3xl" />
            <div>
              <h2 className="text-2xl font-bold">
                {puppy ? 'Edit Puppy' : 'Add New Puppy'}
              </h2>
              <p className="text-warm-100 text-sm">
                {puppy ? 'Update puppy information and replace media' : 'Add a new puppy to your farm'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition-colors"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {/* Messages */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mx-6 mt-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2"
            >
              <FaCheckCircle className="text-green-500" />
              {successMessage}
            </motion.div>
          )}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg flex items-center gap-2"
            >
              <FaExclamationTriangle className="text-red-500" />
              {errorMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* AI Generation Section */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <FaMagic className="text-purple-600 text-xl" />
                <div>
                  <h3 className="font-semibold text-gray-800">AI Assistant</h3>
                  <p className="text-xs text-gray-600">Let AI generate a creative name and description</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAIGenerate}
                disabled={aiGenerating || !formData.breed}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all hover:scale-105"
              >
                {aiGenerating ? (
                  <>
                    <FaMagic className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <FaMagic />
                    Generate with AI
                  </>
                )}
              </button>
            </div>
            {!formData.breed && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <FaInfoCircle />
                Enter a breed first to use AI generation
              </p>
            )}
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Puppy Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g., Max, Bella, Charlie"
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-warm-500 focus:ring-2 focus:ring-warm-200 transition-colors"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Breed *
              </label>
              <select
                value={formData.breed}
                onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                required
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-warm-500 focus:ring-2 focus:ring-warm-200 transition-colors bg-white"
              >
                <option value="">Select a breed...</option>
                {DOG_BREEDS.map((breed) => (
                  <option key={breed} value={breed}>
                    {breed}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Age and Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Age (months) *
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                required
                min="0"
                max="24"
                placeholder="0-24 months"
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-warm-500 focus:ring-2 focus:ring-warm-200 transition-colors"
              />
              <p className="text-xs text-gray-500 mt-1">Puppies are typically 0-12 months old</p>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Price ($) *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                required
                min="0"
                placeholder="e.g., 1500"
                className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-warm-500 focus:ring-2 focus:ring-warm-200 transition-colors"
              />
            </div>
          </div>

          {/* Media Upload Section - Split Image & Video */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 pb-2 border-b-2 border-warm-200">
              <FaImage className="text-warm-600" />
              Media Gallery {puppy && <span className="text-sm text-gray-600 font-normal">(Replace existing media)</span>}
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Image Upload - Left Side */}
              <div className="border-2 border-dashed border-blue-300 rounded-xl p-4 bg-blue-50/30">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FaImage className="text-blue-600 text-xl" />
                    <div>
                      <h4 className="font-semibold text-gray-800">Puppy Image</h4>
                      <p className="text-xs text-gray-600">
                        {puppy ? 'Replace existing photo' : 'Required - Main photo'}
                      </p>
                    </div>
                  </div>
                  <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded-full">
                    Required *
                  </span>
                </div>
                <ImageUpload
                  currentUrl={formData.imageUrl}
                  onUploadComplete={(url) => setFormData({ ...formData, imageUrl: url })}
                />
              </div>

              {/* Video Upload - Right Side */}
              <div className="border-2 border-dashed border-purple-300 rounded-xl p-4 bg-purple-50/30">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FaVideo className="text-purple-600 text-xl" />
                    <div>
                      <h4 className="font-semibold text-gray-800">Puppy Video</h4>
                      <p className="text-xs text-gray-600">
                        {puppy ? 'Replace existing video or add new' : 'Optional - Showcase personality'}
                      </p>
                    </div>
                  </div>
                  <span className="bg-green-100 text-green-600 text-xs font-bold px-2 py-1 rounded-full">
                    Optional
                  </span>
                </div>
                <VideoUpload
                  currentUrl={formData.videoUrl}
                  onUploadComplete={(url) => setFormData({ ...formData, videoUrl: url })}
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={6}
              placeholder="Describe the puppy's personality, health, training status, etc..."
              className="w-full border-2 border-gray-300 rounded-lg px-4 py-2 focus:border-warm-500 focus:ring-2 focus:ring-warm-200 transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.description.length} characters. Aim for 100-500 characters for best results.
            </p>
          </div>

          {/* Availability */}
          <div className="bg-gray-50 rounded-lg p-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.available}
                onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500"
              />
              <span className="ml-3 text-gray-700 font-medium">
                {formData.available ? '✅ Available for adoption' : '❌ Not available'}
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4 border-t">
            <button
              type="submit"
              disabled={creating || updating}
              className="flex-1 bg-gradient-to-r from-warm-600 to-warm-800 text-white py-3 rounded-lg hover:from-warm-700 hover:to-warm-900 disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              {creating || updating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  <FaCheckCircle />
                  {puppy ? 'Update Puppy' : 'Create Puppy'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 font-semibold transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
