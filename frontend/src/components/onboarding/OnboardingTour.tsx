import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-react';

interface OnboardingStep {
    title: string;
    description: string;
    target?: string; // CSS selector
    position?: 'top' | 'bottom' | 'left' | 'right';
    image?: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
    {
        title: 'Welcome to MullaiFarm! 🐕',
        description: 'Find your perfect puppy companion from trusted breeders across India. Let\'s take a quick tour!',
        image: '/logo.png'
    },
    {
        title: 'Browse Available Puppies',
        description: 'Scroll through our curated selection of healthy, vaccinated puppies. Click any card to see details!',
        target: '.puppy-carousel',
        position: 'bottom'
    },
    {
        title: 'Filter by Your Preferences',
        description: 'Use filters to find puppies by breed, price range, age, and availability. Make it easy!',
        target: '.puppy-filters',
        position: 'bottom'
    },
    {
        title: 'Watch Videos Before Buying',
        description: 'Click "Video Available" to see puppies in action! Login required to protect privacy.',
        target: '[data-tour="video-button"]',
        position: 'top'
    },
    {
        title: 'Reserve Your Puppy',
        description: 'Found the one? Click "Reserve Now" to secure with a 20% deposit. Booking expires in 24 hours!',
        target: '[data-tour="reserve-button"]',
        position: 'top'
    },
    {
        title: 'Submit Inquiries',
        description: 'Have questions? Use the inquiry form to connect directly with breeders via WhatsApp.',
        target: '[data-tour="inquiry-form"]',
        position: 'left'
    },
    {
        title: 'Track Your Bookings',
        description: 'Login to view your reservations, payment status, and pickup details in "My Bookings".',
        target: '[data-tour="my-bookings"]',
        position: 'bottom'
    },
    {
        title: 'You\'re All Set! 🎉',
        description: 'Start browsing for your perfect furry friend. Need help? Use the chatbot at the bottom-right!',
        image: '/logo.png'
    }
];

interface OnboardingTourProps {
    onComplete?: () => void;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ onComplete }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [targetPosition, setTargetPosition] = useState({ top: 0, left: 0, width: 0, height: 0 });

    useEffect(() => {
        // Check if user has seen onboarding
        const hasSeenOnboarding = localStorage.getItem('mullaifarm_onboarding_seen');
        if (!hasSeenOnboarding) {
            setTimeout(() => setIsOpen(true), 1000); // Show after 1 second
        }
    }, []);

    useEffect(() => {
        if (isOpen && ONBOARDING_STEPS[currentStep].target) {
            const element = document.querySelector(ONBOARDING_STEPS[currentStep].target!);
            if (element) {
                const rect = element.getBoundingClientRect();
                setTargetPosition({
                    top: rect.top + window.scrollY,
                    left: rect.left + window.scrollX,
                    width: rect.width,
                    height: rect.height
                });

                // Scroll target into view
                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, [currentStep, isOpen]);

    const handleNext = () => {
        if (currentStep < ONBOARDING_STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        } else {
            handleComplete();
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handleSkip = () => {
        localStorage.setItem('mullaifarm_onboarding_seen', 'true');
        setIsOpen(false);
        onComplete?.();
    };

    const handleComplete = () => {
        localStorage.setItem('mullaifarm_onboarding_seen', 'true');
        setIsOpen(false);
        onComplete?.();
    };

    const step = ONBOARDING_STEPS[currentStep];
    const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
                        onClick={handleSkip}
                    />

                    {/* Spotlight on target element */}
                    {step.target && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="fixed z-[9999] pointer-events-none"
                            style={{
                                top: targetPosition.top - 8,
                                left: targetPosition.left - 8,
                                width: targetPosition.width + 16,
                                height: targetPosition.height + 16,
                                boxShadow: '0 0 0 4px rgba(251, 191, 36, 0.5), 0 0 0 9999px rgba(0, 0, 0, 0.6)',
                                borderRadius: '12px'
                            }}
                        />
                    )}

                    {/* Tour Card */}
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className={`fixed z-[10000] ${step.target ? 'w-80' : 'w-96'
                            } bg-white rounded-2xl shadow-2xl overflow-hidden`}
                        style={
                            step.target
                                ? {
                                    top: step.position === 'bottom' ? targetPosition.top + targetPosition.height + 20 :
                                        step.position === 'top' ? targetPosition.top - 300 :
                                            targetPosition.top,
                                    left: step.position === 'right' ? targetPosition.left + targetPosition.width + 20 :
                                        step.position === 'left' ? targetPosition.left - 320 - 20 :
                                            targetPosition.left + targetPosition.width / 2 - 160
                                }
                                : {
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)'
                                }
                        }
                    >
                        {/* Progress Bar */}
                        <div className="h-2 bg-gray-200">
                            <motion.div
                                className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.3 }}
                            />
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {/* Close Button */}
                            <button
                                onClick={handleSkip}
                                className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-600" />
                            </button>

                            {/* Step Number */}
                            <div className="flex items-center gap-2 mb-4">
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white font-bold text-sm">
                                    {currentStep + 1}
                                </div>
                                <span className="text-sm font-semibold text-gray-500">
                                    Step {currentStep + 1} of {ONBOARDING_STEPS.length}
                                </span>
                            </div>

                            {/* Image */}
                            {step.image && (
                                <div className="mb-4 flex justify-center">
                                    <img src={step.image} alt="Tour" className="w-24 h-24 object-contain" />
                                </div>
                            )}

                            {/* Title & Description */}
                            <div className="mb-6">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                                    {currentStep === 0 && <Sparkles className="w-6 h-6 text-amber-500" />}
                                    {step.title}
                                </h3>
                                <p className="text-gray-600 leading-relaxed">{step.description}</p>
                            </div>

                            {/* Navigation */}
                            <div className="flex items-center justify-between gap-3">
                                <button
                                    onClick={handleSkip}
                                    className="px-4 py-2 text-gray-600 hover:text-gray-900 font-semibold transition-colors"
                                >
                                    Skip Tour
                                </button>

                                <div className="flex gap-2">
                                    {currentStep > 0 && (
                                        <button
                                            onClick={handlePrevious}
                                            className="px-4 py-2 rounded-lg border-2 border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition-colors flex items-center gap-1"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                            Back
                                        </button>
                                    )}

                                    <button
                                        onClick={handleNext}
                                        className="px-6 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold hover:from-amber-700 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-1"
                                    >
                                        {currentStep === ONBOARDING_STEPS.length - 1 ? (
                                            <>
                                                <Check className="w-5 h-5" />
                                                Finish
                                            </>
                                        ) : (
                                            <>
                                                Next
                                                <ChevronRight className="w-5 h-5" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// Hook to manually trigger onboarding tour
export const useOnboardingTour = () => {
    const startTour = () => {
        localStorage.removeItem('mullaifarm_onboarding_seen');
        window.location.reload(); // Reload to trigger tour on mount
    };

    return { startTour };
};
