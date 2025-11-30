import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Puppy } from '../../services/puppy.service';
import { normalizeImageUrl } from '../../utils/imageUrl';
import { formatCurrency } from '../../utils/currency';

interface PuppyCarouselProps {
  puppies: Puppy[];
}

export const PuppyCarousel: React.FC<PuppyCarouselProps> = ({ puppies }) => {
  const navigate = useNavigate();

  // Remove duplicate puppies by ID AND name (double protection)
  const uniquePuppies = React.useMemo(() => {
    const seenById = new Map<string, Puppy>();
    const seenByName = new Map<string, Puppy>();
    
    puppies.forEach(puppy => {
      const normalizedName = puppy.name?.toLowerCase().trim() || '';
      
      // Check by ID first
      if (!seenById.has(puppy.id)) {
        // Also check by name to catch duplicates with different IDs
        if (!seenByName.has(normalizedName)) {
          seenById.set(puppy.id, puppy);
          seenByName.set(normalizedName, puppy);
        } else {
          // Duplicate name found - keep the one with video or newer
          const existing = seenByName.get(normalizedName);
          if (existing) {
            const existingHasVideo = existing.videoUrl && existing.videoUrl.trim() !== '';
            const currentHasVideo = puppy.videoUrl && puppy.videoUrl.trim() !== '';
            
            // Prefer the one with video, or the one with higher ID (newer)
            if (currentHasVideo && !existingHasVideo) {
              seenById.delete(existing.id);
              seenById.set(puppy.id, puppy);
              seenByName.set(normalizedName, puppy);
            } else if (!currentHasVideo && existingHasVideo) {
              // Keep existing
            } else if (puppy.id > existing.id) {
              // Same video status, keep newer
              seenById.delete(existing.id);
              seenById.set(puppy.id, puppy);
              seenByName.set(normalizedName, puppy);
            }
          }
        }
      }
    });
    
    const unique = Array.from(seenById.values());
    
    // Sort: puppies with videos first, then by age (youngest first), then by name
    return unique.sort((a, b) => {
      const aHasVideo = a.videoUrl && a.videoUrl.trim() !== '';
      const bHasVideo = b.videoUrl && b.videoUrl.trim() !== '';
      
      if (aHasVideo && !bHasVideo) return -1; // a comes first
      if (!aHasVideo && bHasVideo) return 1;  // b comes first
      
      // Same video status, sort by age (youngest first)
      if (a.age !== b.age) {
        return (a.age || 0) - (b.age || 0);
      }
      
      // Same age, sort by name
      return (a.name || '').localeCompare(b.name || '');
    });
  }, [puppies]);

  if (uniquePuppies.length === 0) {
    return null;
  }

  // Grid Layout (Following Admin Dashboard Style) - Responsive for all screen sizes
  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {uniquePuppies.map((puppy, index) => (
          <motion.div
            key={puppy.id}
            className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-all"
            whileHover={{ y: -4 }}
            onClick={() => navigate(`/puppy/${puppy.id}`)}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
          >
            {/* Image */}
            {puppy.imageUrl ? (
              <img 
                src={normalizeImageUrl(puppy.imageUrl)} 
                alt={puppy.name} 
                className="w-full h-48 object-cover" 
                loading="lazy"
              />
            ) : (
              <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-6xl">🐕</span>
              </div>
            )}
            
            {/* Content */}
            <div className="p-4">
              <h3 className="text-xl font-bold text-warm-800">{puppy.name}</h3>
              <p className="text-gray-600">{puppy.breed} • {puppy.age} months</p>
              <p className="text-gray-700 mt-2 text-sm line-clamp-2">{puppy.description}</p>
              
              <div className="mt-4 flex justify-between items-center">
                <span className="text-2xl font-bold text-warm-800">
                  {formatCurrency(puppy.price)}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  puppy.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {puppy.available ? 'Available' : 'Sold'}
                </span>
              </div>
              
              {puppy.available && (
                <motion.button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/puppy/${puppy.id}`);
                  }}
                  className="w-full mt-4 bg-warm-800 text-white px-4 py-2 rounded hover:bg-warm-700 transition-colors font-semibold"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  View Details
                </motion.button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

