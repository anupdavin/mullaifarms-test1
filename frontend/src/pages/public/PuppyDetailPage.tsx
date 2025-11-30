import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { GET_PUPPY, GET_REVIEWS_BY_PUPPY } from '../../graphql/queries';
import { CREATE_INQUIRY } from '../../graphql/mutations';
import { Puppy } from '../../services/puppy.service';
import { FaStar, FaPlay } from 'react-icons/fa';
import { normalizeImageUrl } from '../../utils/imageUrl';
import { useRecentlyViewed } from '../../components/puppy/RecentlyViewed';
import { RecentlyViewedSection } from '../../components/puppy/RecentlyViewed';
import { useAuthStore } from '../../store/authStore';
import { LoginModal } from '../../components/auth/LoginModal';

export const PuppyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const { isAuthenticated } = useAuthStore();
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [inquiryData, setInquiryData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });

  const { data, loading, error } = useQuery(GET_PUPPY, {
    variables: { id },
  });

  const { data: reviewsData } = useQuery(GET_REVIEWS_BY_PUPPY, {
    variables: { puppyId: id },
    skip: !id,
  });

  const [createInquiry, { loading: submitting }] = useMutation(CREATE_INQUIRY);

  const puppy: Puppy = data?.puppy;

  // Add to recently viewed when puppy data loads
  useEffect(() => {
    if (puppy) {
      addToRecentlyViewed(puppy);
    }
  }, [puppy, addToRecentlyViewed]);

  // Scroll to top when page loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  // Auto-show video if coming from video badge click (check URL hash)
  useEffect(() => {
    if (location.hash === '#video' && puppy?.videoAvailable) {
      if (isAuthenticated) {
        setShowVideo(true);
        // Remove hash from URL
        window.history.replaceState(null, '', window.location.pathname);
        // Scroll to top to show video
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 100);
      } else {
        // User is not authenticated, show login modal
        setShowLoginModal(true);
        // Remove hash from URL
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, [location.hash, puppy?.videoAvailable, isAuthenticated]);
  interface Review {
    id: string;
    rating: number;
    comment: string;
    customerName: string;
    verified?: boolean;
  }

  const reviews = (reviewsData?.reviewsByPuppy || []) as Review[];
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Save inquiry to database first
      const response = await createInquiry({
        variables: {
          input: {
            puppyId: id,
            ...inquiryData,
          },
        },
      });

      // Verify inquiry was saved
      const inquiryId = response.data?.createInquiry?.id;
      if (!inquiryId) {
        throw new Error('Failed to save inquiry to database');
      }

      // Show success message
      alert(`Thank you for your interest! Your inquiry has been saved (ID: ${inquiryId}). Opening WhatsApp to send details to admin...`);

      // Then redirect to WhatsApp
      const whatsappUrl = response.data?.createInquiry?.whatsappUrl;
      if (whatsappUrl) {
        window.open(whatsappUrl, '_blank');
      }

      setShowInquiryForm(false);
      setInquiryData({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      if ((import.meta as any).env?.DEV) {
        console.error('Inquiry submission error:', error);
      }
      alert(error instanceof Error ? error.message : 'Failed to submit inquiry. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-warm-50 dark:bg-warm-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-warm-800 dark:border-warm-200 mb-4"></div>
          <p className="text-warm-600 dark:text-warm-300">Loading puppy details...</p>
        </div>
      </div>
    );
  }

  if (error || !puppy) {
    return (
      <div className="min-h-screen bg-warm-50 dark:bg-warm-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold mb-4 text-red-600 dark:text-red-400">Puppy not found</div>
          <p className="text-warm-600 dark:text-warm-300 mb-4">
            {error ? (error instanceof Error ? error.message : 'An error occurred') : 'The puppy you\'re looking for doesn\'t exist or has been removed.'}
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-warm-800 dark:bg-warm-700 text-white px-6 py-2 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 border-2 border-warm-800 dark:border-warm-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-warm-50 dark:bg-warm-900 py-12 relative">
      {/* Background Image */}
      {puppy.backgroundImageUrl && (
        <div className="fixed inset-0 z-0 opacity-5">
          <img
            src={normalizeImageUrl(puppy.backgroundImageUrl)}
            alt="Background"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="container mx-auto px-4 relative z-10">
        <button
          onClick={() => navigate('/')}
          className="mb-6 text-warm-700 dark:text-warm-200 hover:text-warm-800 dark:hover:text-warm-100 font-medium transition-colors"
        >
          ← Back to Puppies
        </button>

        <div className="bg-white dark:bg-warm-800 border-2 border-warm-200 dark:border-warm-700 rounded-xl shadow-xl overflow-hidden max-w-6xl mx-auto">
          <div className="md:flex">
            {/* Image/Video Section */}
            <div className="md:w-1/2 relative">
              {puppy.videoAvailable && puppy.videoUrl && !showVideo ? (
                <div className="relative w-full h-96 md:h-full">
                  {puppy.imageUrl ? (
                    <img
                      src={normalizeImageUrl(puppy.imageUrl)}
                      alt={puppy.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-warm-100 dark:from-warm-800 to-warm-200 dark:to-warm-700 flex items-center justify-center">
                      <span className="text-9xl">🐕</span>
                    </div>
                  )}
                  <button
                    onClick={() => {
                      if (isAuthenticated) {
                        setShowVideo(true);
                      } else {
                        setShowLoginModal(true);
                      }
                    }}
                    className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-all group"
                    aria-label="Play video"
                  >
                    <div className="bg-white/90 rounded-full p-6 group-hover:scale-110 transition-transform border-2 border-warm-200">
                      <FaPlay className="w-12 h-12 text-warm-800 ml-1" />
                    </div>
                  </button>
                </div>
              ) : puppy.videoAvailable && puppy.videoUrl && showVideo ? (
                <div className="relative w-full h-96 md:h-full bg-black rounded-lg overflow-hidden">
                  <video
                    src={normalizeImageUrl(puppy.videoUrl)}
                    controls
                    autoPlay
                    preload="metadata"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      const videoElement = e.currentTarget;
                      const errorCode = videoElement.error?.code;
                      const errorMessage = videoElement.error?.message;
                      console.error('Video load error:', {
                        url: puppy.videoUrl,
                        normalizedUrl: normalizeImageUrl(puppy.videoUrl),
                        errorCode,
                        errorMessage
                      });
                      alert(`Unable to play video. Error: ${errorMessage || 'Unknown error'}. Please try uploading the video again.`);
                      setShowVideo(false);
                    }}
                    onLoadedMetadata={() => {
                      console.log('Video metadata loaded successfully');
                    }}
                  >
                    <source src={normalizeImageUrl(puppy.videoUrl)} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <button
                    onClick={() => setShowVideo(false)}
                    className="absolute top-4 right-4 bg-white/90 text-warm-800 px-4 py-2 rounded-lg hover:bg-white transition-all border-2 border-warm-200 font-semibold z-10"
                    aria-label="Close video"
                  >
                    Close Video
                  </button>
                </div>
              ) : puppy.imageUrl ? (
                <img
                  src={normalizeImageUrl(puppy.imageUrl)}
                  alt={puppy.name}
                  className="w-full h-96 md:h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-96 md:h-full bg-gradient-to-br from-warm-100 to-warm-200 flex items-center justify-center">
                  <span className="text-9xl">🐕</span>
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="md:w-1/2 p-8 border-l-2 border-warm-100 dark:border-warm-700">
              <div className="mb-6">
                <h1 className="text-4xl font-bold mb-2 text-warm-800 dark:text-warm-100">{puppy.name}</h1>
                <p className="text-xl text-warm-600 dark:text-warm-300 mb-4">{puppy.breed}</p>

                {/* Rating */}
                {reviews.length > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <FaStar
                          key={i}
                          className={`w-5 h-5 ${i < Math.round(averageRating) ? 'text-gold fill-current' : 'text-warm-300'
                            }`}
                        />
                      ))}
                    </div>
                    <span className="text-warm-600 dark:text-warm-300 text-sm">
                      {averageRating.toFixed(1)} ({reviews.length} reviews)
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-4 mb-4">
                  <span className="text-3xl font-bold text-warm-800 dark:text-warm-100">${puppy.price?.toLocaleString() || puppy.price}</span>
                  <span className={`px-4 py-1 rounded-full text-sm font-semibold border-2 ${puppy.available
                    ? 'bg-green-50 text-green-800 border-green-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                    {puppy.available ? '✓ Available' : '✗ Sold'}
                  </span>
                </div>
                <div className="text-warm-600 dark:text-warm-300 mb-6">
                  <p><strong>Age:</strong> {puppy.age} months</p>
                </div>
                <p className="text-warm-700 dark:text-warm-200 leading-relaxed">{puppy.description}</p>
              </div>

              {/* Reviews Section */}
              {reviews.length > 0 && (
                <div className="mt-8 border-t-2 border-warm-100 pt-8">
                  <h3 className="text-2xl font-bold text-warm-800 dark:text-warm-100 mb-4">Customer Reviews</h3>
                  <div className="space-y-4 max-h-64 overflow-y-auto">
                    {reviews.map((review) => (
                      <div key={review.id} className="bg-warm-50 dark:bg-warm-700 border-2 border-warm-200 dark:border-warm-600 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <FaStar
                                key={i}
                                className={`w-4 h-4 ${i < review.rating ? 'text-gold fill-current' : 'text-warm-300 dark:text-warm-500'
                                  }`}
                              />
                            ))}
                          </div>
                          <span className="font-semibold text-warm-800 dark:text-warm-100">{review.customerName}</span>
                          {review.verified && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
                              ✓ Verified
                            </span>
                          )}
                        </div>
                        <p className="text-warm-700 dark:text-warm-200 text-sm italic">"{review.comment}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {puppy.available && (
                <div className="mt-8">
                  {!showInquiryForm ? (
                    <button
                      onClick={() => setShowInquiryForm(true)}
                      className="w-full bg-warm-800 dark:bg-warm-700 text-white py-3 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 text-lg font-semibold border-2 border-warm-800 dark:border-warm-700 transition-all"
                    >
                      Express Interest / Register
                    </button>
                  ) : (
                    <form onSubmit={handleInquirySubmit} className="space-y-4">
                      <h3 className="text-xl font-bold mb-4 text-warm-800 dark:text-warm-100">Express Your Interest</h3>
                      <div>
                        <label className="block text-warm-700 dark:text-warm-200 mb-2 font-semibold">Your Name *</label>
                        <input
                          type="text"
                          value={inquiryData.name}
                          onChange={(e) => setInquiryData({ ...inquiryData, name: e.target.value })}
                          required
                          className="w-full border-2 border-warm-200 dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:border-warm-400 dark:focus:border-warm-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-warm-700 dark:text-warm-200 mb-2 font-semibold">Email *</label>
                        <input
                          type="email"
                          value={inquiryData.email}
                          onChange={(e) => setInquiryData({ ...inquiryData, email: e.target.value })}
                          required
                          className="w-full border-2 border-warm-200 dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:border-warm-400 dark:focus:border-warm-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-warm-700 dark:text-warm-200 mb-2 font-semibold">Phone</label>
                        <input
                          type="tel"
                          value={inquiryData.phone}
                          onChange={(e) => setInquiryData({ ...inquiryData, phone: e.target.value })}
                          className="w-full border-2 border-warm-200 dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:border-warm-400 dark:focus:border-warm-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-warm-700 dark:text-warm-200 mb-2 font-semibold">Message *</label>
                        <textarea
                          value={inquiryData.message}
                          onChange={(e) => setInquiryData({ ...inquiryData, message: e.target.value })}
                          required
                          rows={4}
                          placeholder="Tell us about your interest in this puppy..."
                          className="w-full border-2 border-warm-200 dark:border-warm-600 dark:bg-warm-700 dark:text-warm-100 rounded-lg px-3 py-2 focus:border-warm-400 dark:focus:border-warm-500 focus:outline-none"
                        />
                      </div>
                      <div className="flex gap-4">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="flex-1 bg-warm-800 dark:bg-warm-700 text-white py-2 rounded-lg hover:bg-warm-700 dark:hover:bg-warm-600 disabled:opacity-50 border-2 border-warm-800 dark:border-warm-700 font-semibold transition-all"
                        >
                          {submitting ? 'Submitting...' : 'Submit Inquiry'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowInquiryForm(false);
                            setInquiryData({ name: '', email: '', phone: '', message: '' });
                          }}
                          className="flex-1 bg-warm-200 dark:bg-warm-700 text-warm-700 dark:text-warm-200 py-2 rounded-lg hover:bg-warm-300 dark:hover:bg-warm-600 border-2 border-warm-300 dark:border-warm-600 font-semibold transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recently Viewed Section */}
      <RecentlyViewedSection currentPuppyId={id} />

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={() => {
          // After successful login, show the video
          setShowVideo(true);
          // Scroll to top to show video
          setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }, 100);
        }}
        returnUrl={`/puppy/${id}#video`}
        message="Please login to watch this puppy's video"
      />
    </div>
  );
};
