import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_PUPPIES } from '../../graphql/queries';
import { DELETE_PUPPY } from '../../graphql/mutations';
import { PuppyForm } from './PuppyForm';
import { Puppy } from '../../services/puppy.service';
import { getErrorMessage } from '../../utils/errorHandler';
import { PuppyListSkeleton } from '../common/LoadingSkeleton';
import { EmptyState } from '../common/EmptyState';

export const PuppyList: React.FC = () => {
  const [editingPuppy, setEditingPuppy] = useState<Puppy | null>(null);
  const [showForm, setShowForm] = useState(false);
  
  const { data, loading, refetch } = useQuery(GET_PUPPIES);
  const [deletePuppy] = useMutation(DELETE_PUPPY, {
    refetchQueries: [{ query: GET_PUPPIES }],
  });

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this puppy?')) {
      return;
    }
    try {
      await deletePuppy({ variables: { id } });
    } catch (error) {
      alert(getErrorMessage(error));
    }
  };

  const handleEdit = (puppy: Puppy) => {
    setEditingPuppy(puppy);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingPuppy(null);
  };

  const puppies = (data?.puppies || []) as Puppy[];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Puppy Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90"
          aria-label="Add new puppy"
        >
          + Add New Puppy
        </button>
      </div>

      {showForm && (
        <PuppyForm
          puppy={editingPuppy || undefined}
          onClose={handleCloseForm}
          onSuccess={() => {
            refetch();
            handleCloseForm();
          }}
        />
      )}

      {loading ? (
        <PuppyListSkeleton />
      ) : puppies.length === 0 ? (
        <EmptyState
          icon="🐕"
          title="No puppies yet"
          message="Get started by adding your first puppy to the platform!"
          action={{
            label: 'Add First Puppy',
            onClick: () => setShowForm(true)
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {puppies.map((puppy) => (
            <div key={puppy.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {puppy.imageUrl ? (
                <img src={puppy.imageUrl} alt={puppy.name} className="w-full h-48 object-cover" />
              ) : (
                <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                  <span className="text-6xl">🐕</span>
                </div>
              )}
              <div className="p-4">
                <h3 className="text-xl font-bold">{puppy.name}</h3>
                <p className="text-gray-600">{puppy.breed} • {puppy.age} months</p>
                <p className="text-gray-700 mt-2 text-sm">{puppy.description}</p>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-2xl font-bold text-primary">${puppy.price?.toLocaleString() || puppy.price}</span>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    puppy.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {puppy.available ? 'Available' : 'Sold'}
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleEdit(puppy)}
                    className="flex-1 bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(puppy.id)}
                    className="flex-1 bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

