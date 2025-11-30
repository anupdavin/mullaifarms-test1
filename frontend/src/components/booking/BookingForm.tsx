import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import { CREATE_BOOKING } from '../../graphql/analytics';
import toast from 'react-hot-toast';

interface BookingFormProps {
    puppy: {
        id: string;
        name: string;
        breed: string;
        price: number;
        imageUrl?: string;
    };
    isOpen: boolean;
    onClose: () => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({ puppy, isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        notes: ''
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [createBooking, { loading }] = useMutation(CREATE_BOOKING, {
        onCompleted: (data) => {
            toast.success('Booking created successfully! Check your email for details.');
            console.log('Booking created:', data.createBooking);
            onClose();
            // Redirect to payment or show booking details
        },
        onError: (error) => {
            toast.error(error.message || 'Failed to create booking');
        }
    });

    const depositAmount = Math.round(puppy.price * 0.2); // 20% deposit
    const expiresIn = 24; // hours

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.customerName.trim()) {
            newErrors.customerName = 'Name is required';
        } else if (formData.customerName.trim().length < 2) {
            newErrors.customerName = 'Name must be at least 2 characters';
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.customerEmail.trim()) {
            newErrors.customerEmail = 'Email is required';
        } else if (!emailRegex.test(formData.customerEmail)) {
            newErrors.customerEmail = 'Invalid email format';
        }

        const phoneRegex = /^[6-9]\d{9}$/;
        const cleanPhone = formData.customerPhone.replace(/[\s\-\(\)]/g, '');
        if (!formData.customerPhone.trim()) {
            newErrors.customerPhone = 'Phone number is required';
        } else if (!phoneRegex.test(cleanPhone) && !cleanPhone.match(/^\+?91[6-9]\d{9}$/)) {
            newErrors.customerPhone = 'Invalid Indian phone number (10 digits starting with 6-9)';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the errors in the form');
            return;
        }

        try {
            await createBooking({
                variables: {
                    input: {
                        puppyId: puppy.id,
                        customerName: formData.customerName,
                        customerEmail: formData.customerEmail,
                        customerPhone: formData.customerPhone,
                        notes: formData.notes
                    }
                }
            });
        } catch (error) {
            console.error('Booking error:', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ duration: 0.2 }}
                        className="relative w-full max-w-2xl bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-2xl overflow-hidden"
                    >
                        {/* Header */}
                        <div className="relative h-48 bg-gradient-to-br from-amber-900 to-orange-800">
                            {puppy.imageUrl && (
                                <img
                                    src={puppy.imageUrl}
                                    alt={puppy.name}
                                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                                />
                            )}
                            <div className="relative h-full flex flex-col justify-end p-6 text-white">
                                <button
                                    onClick={onClose}
                                    className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                                <h2 className="text-3xl font-bold mb-1">Reserve {puppy.name}</h2>
                                <p className="text-amber-100">{puppy.breed}</p>
                            </div>
                        </div>

                        {/* Deposit Info Banner */}
                        <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4">
                            <div className="flex items-center justify-between max-w-xl mx-auto">
                                <div className="flex items-center gap-2">
                                    <CreditCard className="w-5 h-5" />
                                    <div>
                                        <p className="text-sm font-medium">Deposit Amount</p>
                                        <p className="text-2xl font-bold">₹{depositAmount.toLocaleString('en-IN')}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    <div className="text-right">
                                        <p className="text-sm font-medium">Valid For</p>
                                        <p className="text-lg font-bold">{expiresIn} Hours</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            {/* Info Alert */}
                            <div className="flex gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-900">
                                    <p className="font-semibold mb-1">Secure Your Puppy!</p>
                                    <p>Pay 20% deposit now to reserve {puppy.name}. Balance due before pickup. Booking expires in 24 hours.</p>
                                </div>
                            </div>

                            {/* Customer Name */}
                            <div>
                                <label htmlFor="customerName" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Your Name *
                                </label>
                                <input
                                    type="text"
                                    id="customerName"
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 rounded-lg border-2 ${errors.customerName ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
                                        } focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-colors`}
                                    placeholder="Enter your full name"
                                />
                                {errors.customerName && (
                                    <p className="mt-1 text-sm text-red-600">{errors.customerName}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div>
                                <label htmlFor="customerEmail" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    id="customerEmail"
                                    name="customerEmail"
                                    value={formData.customerEmail}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 rounded-lg border-2 ${errors.customerEmail ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
                                        } focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-colors`}
                                    placeholder="your@email.com"
                                />
                                {errors.customerEmail && (
                                    <p className="mt-1 text-sm text-red-600">{errors.customerEmail}</p>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label htmlFor="customerPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Phone Number *
                                </label>
                                <input
                                    type="tel"
                                    id="customerPhone"
                                    name="customerPhone"
                                    value={formData.customerPhone}
                                    onChange={handleChange}
                                    className={`w-full px-4 py-3 rounded-lg border-2 ${errors.customerPhone ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
                                        } focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-colors`}
                                    placeholder="9876543210 or +919876543210"
                                />
                                {errors.customerPhone && (
                                    <p className="mt-1 text-sm text-red-600">{errors.customerPhone}</p>
                                )}
                                <p className="mt-1 text-xs text-gray-500">Indian mobile number (10 digits)</p>
                            </div>

                            {/* Notes */}
                            <div>
                                <label htmlFor="notes" className="block text-sm font-semibold text-gray-700 mb-2">
                                    Additional Notes (Optional)
                                </label>
                                <textarea
                                    id="notes"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows={3}
                                    className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-colors resize-none"
                                    placeholder="Any special requests or questions?"
                                    maxLength={500}
                                />
                                <p className="mt-1 text-xs text-gray-500 text-right">{formData.notes.length}/500</p>
                            </div>

                            {/* Pricing Summary */}
                            <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-700">Total Price:</span>
                                    <span className="font-semibold">₹{puppy.price.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-700">Deposit (20%):</span>
                                    <span className="font-semibold text-amber-700">₹{depositAmount.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="border-t-2 border-amber-300 pt-2 flex justify-between">
                                    <span className="font-bold text-gray-900">Balance Due:</span>
                                    <span className="font-bold text-lg text-gray-900">
                                        ₹{(puppy.price - depositAmount).toLocaleString('en-IN')}
                                    </span>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 px-6 py-3 rounded-lg border-2 border-gray-300 bg-white text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold hover:from-amber-700 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-5 h-5" />
                                            Reserve for ₹{depositAmount.toLocaleString('en-IN')}
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Terms */}
                            <p className="text-xs text-gray-500 text-center">
                                By reserving, you agree to pay the deposit and complete the purchase within 24 hours. Full refund if puppy is unavailable.
                            </p>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
