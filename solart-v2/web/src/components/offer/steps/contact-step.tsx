'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Phone, FileText, Loader2, CheckCircle2 } from 'lucide-react';
import { useOfferStore } from '@/store/useOfferStore';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

// ----------------------------------------------------------------------------
// Validation Schema
// ----------------------------------------------------------------------------

const contactSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    surname: z.string().min(2, 'Surname is required'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().min(10, 'Please enter a valid phone number'),
    notes: z.string().optional().or(z.literal('')),
    acceptTerms: z.boolean().refine((val) => val === true, {
        message: 'You must accept the terms and conditions',
    }),
});

type ContactFormData = z.infer<typeof contactSchema>;

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

import { ContactSubmitData } from '../offer-wizard';

interface ContactStepProps {
    onPrev: () => void;
    onSubmit: (data: ContactSubmitData) => Promise<void>;
}

export function ContactStep({ onPrev, onSubmit }: ContactStepProps) {
    const { formData, isSubmitting } = useOfferStore();
    const { user, isAuthenticated } = useAuthStore();

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<ContactFormData>({
        resolver: zodResolver(contactSchema),
        defaultValues: {
            name: formData.name,
            surname: formData.surname,
            email: formData.email,
            phone: formData.phone,
            notes: formData.notes,
            acceptTerms: false,
        },
    });

    // Pre-fill from user profile if authenticated
    useEffect(() => {
        if (isAuthenticated && user) {
            if (!formData.name && user.first_name) {
                setValue('name', user.first_name);
            }
            if (!formData.surname && user.last_name) {
                setValue('surname', user.last_name);
            }
            if (!formData.email && user.email) {
                setValue('email', user.email);
            }
            if (!formData.phone && user.phone) {
                setValue('phone', user.phone);
            }
        }
    }, [isAuthenticated, user, formData, setValue]);

    // Pass contact data DIRECTLY to onSubmit to avoid race condition
    const handleFormSubmit = async (data: ContactFormData) => {
        await onSubmit({
            name: data.name,
            surname: data.surname,
            email: data.email,
            phone: data.phone,
            notes: data.notes || '',
        });
    };

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-4">
                    <User className="w-8 h-8 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Contact Information</h2>
                <p className="text-gray-500 mt-2">
                    Almost done! We&apos;ll send your quotes to these details
                </p>
            </div>

            {/* Logged in notice */}
            {isAuthenticated && user && (
                <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <p className="text-sm text-green-700">
                        We&apos;ve pre-filled your contact details from your account.
                    </p>
                </div>
            )}

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="name"
                        type="text"
                        {...register('name')}
                        className={cn(
                            'block w-full px-4 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500',
                            errors.name ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="John"
                    />
                    {errors.name && (
                        <p className="text-sm text-red-600">{errors.name.message}</p>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="surname" className="block text-sm font-medium text-gray-700">
                        Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="surname"
                        type="text"
                        {...register('surname')}
                        className={cn(
                            'block w-full px-4 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500',
                            errors.surname ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="Doe"
                    />
                    {errors.surname && (
                        <p className="text-sm text-red-600">{errors.surname.message}</p>
                    )}
                </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    <Mail className="inline w-4 h-4 mr-1" />
                    Email Address <span className="text-red-500">*</span>
                </label>
                <input
                    id="email"
                    type="email"
                    {...register('email')}
                    className={cn(
                        'block w-full px-4 py-3 border rounded-lg shadow-sm',
                        'text-gray-900 placeholder:text-gray-400',
                        'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500',
                        errors.email ? 'border-red-300' : 'border-gray-300'
                    )}
                    placeholder="john@example.com"
                />
                {errors.email && (
                    <p className="text-sm text-red-600">{errors.email.message}</p>
                )}
            </div>

            {/* Phone */}
            <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    <Phone className="inline w-4 h-4 mr-1" />
                    Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                    id="phone"
                    type="tel"
                    {...register('phone')}
                    className={cn(
                        'block w-full px-4 py-3 border rounded-lg shadow-sm',
                        'text-gray-900 placeholder:text-gray-400',
                        'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500',
                        errors.phone ? 'border-red-300' : 'border-gray-300'
                    )}
                    placeholder="+90 555 123 4567"
                />
                {errors.phone && (
                    <p className="text-sm text-red-600">{errors.phone.message}</p>
                )}
            </div>

            {/* Additional Notes */}
            <div className="space-y-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                    <FileText className="inline w-4 h-4 mr-1" />
                    Additional Notes <span className="text-gray-400">(optional)</span>
                </label>
                <textarea
                    id="notes"
                    rows={3}
                    {...register('notes')}
                    className={cn(
                        'block w-full px-4 py-3 border rounded-lg shadow-sm resize-none',
                        'text-gray-900 placeholder:text-gray-400',
                        'focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500',
                        'border-gray-300'
                    )}
                    placeholder="Any special requirements or questions..."
                />
            </div>

            {/* Terms Acceptance */}
            <div className="space-y-2">
                <div className="flex items-start">
                    <input
                        id="acceptTerms"
                        type="checkbox"
                        {...register('acceptTerms')}
                        className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500 mt-1"
                    />
                    <label htmlFor="acceptTerms" className="ml-2 text-sm text-gray-600">
                        I agree to the{' '}
                        <a href="/terms" className="text-purple-600 hover:text-purple-500 underline">
                            Terms of Service
                        </a>{' '}
                        and{' '}
                        <a href="/privacy" className="text-purple-600 hover:text-purple-500 underline">
                            Privacy Policy
                        </a>
                        . I consent to receiving solar quotes from verified contractors.
                    </label>
                </div>
                {errors.acceptTerms && (
                    <p className="text-sm text-red-600">{errors.acceptTerms.message}</p>
                )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-4">
                <button
                    type="button"
                    onClick={onPrev}
                    disabled={isSubmitting}
                    className={cn(
                        'flex-1 py-3 px-4 border border-gray-300 rounded-lg',
                        'text-gray-700 font-medium',
                        'hover:bg-gray-50 transition-colors',
                        'disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                >
                    Back
                </button>
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                        'flex-1 flex justify-center items-center py-3 px-4 rounded-lg',
                        'text-white font-semibold',
                        'bg-gradient-to-r from-purple-600 to-indigo-600',
                        'hover:from-purple-700 hover:to-indigo-700',
                        'transition-all',
                        'disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                            Submitting...
                        </>
                    ) : (
                        <>
                            <CheckCircle2 className="-ml-1 mr-2 h-5 w-5" />
                            Submit Request
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
