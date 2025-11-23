import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_PUPPY, UPDATE_PUPPY } from '../../graphql/mutations';
import { GET_PUPPIES } from '../../graphql/queries';
import { Puppy } from '../../services/puppy.service';
import { ImageUpload } from './ImageUpload';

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
    available: puppy?.available !== undefined ? puppy.available : true,
  });

  const [createPuppy, { loading: creating }] = useMutation(CREATE_PUPPY, {
    refetchQueries: [{ query: GET_PUPPIES }],
  });

  const [updatePuppy, { loading: updating }] = useMutation(UPDATE_PUPPY, {
    refetchQueries: [{ query: GET_PUPPIES }],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (puppy) {
        await updatePuppy({
          variables: {
            id: puppy.id,
            input: formData,
          },
        });
      } else {
        await createPuppy({
          variables: {
            input: formData,
          },
        });
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message || 'Failed to save puppy');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">
          {puppy ? 'Edit Puppy' : 'Add New Puppy'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Breed *</label>
            <input
              type="text"
              value={formData.breed}
              onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
              required
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-2">Age (months) *</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                required
                min="0"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2">Price ($) *</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                required
                min="0"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>
          <div>
            <ImageUpload
              currentUrl={formData.imageUrl}
              onUploadComplete={(url) => setFormData({ ...formData, imageUrl: url })}
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.available}
                onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                className="mr-2"
              />
              Available
            </label>
          </div>
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={creating || updating}
              className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-opacity-90 disabled:opacity-50"
            >
              {creating || updating ? 'Saving...' : puppy ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

