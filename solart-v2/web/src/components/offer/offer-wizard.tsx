'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stepper, Step } from '@/components/ui/stepper';
import { useOfferStore } from '@/store/useOfferStore';
import { offerApi, ApiError } from '@/lib/api';
import { LocationStep } from './steps/location-step';
import { PropertyStep } from './steps/property-step';
import { EnergyStep } from './steps/energy-step';
import { ContactStep } from './steps/contact-step';
import { cn } from '@/lib/utils';
import { Sun, ArrowLeft, CheckCircle2, PartyPopper, Zap } from 'lucide-react';
import Link from 'next/link';

// ----------------------------------------------------------------------------
// Steps Config
// ----------------------------------------------------------------------------

const STEPS: Step[] = [
    { id: 'location', title: 'Location', description: 'Where is your property?' },
    { id: 'property', title: 'Property', description: 'Roof & building details' },
    { id: 'energy', title: 'Energy', description: 'Your consumption profile' },
    { id: 'contact', title: 'Contact', description: 'How to reach you' },
];

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function OfferWizard() {
    const router = useRouter();
    const {
        currentStep,
        setStep,
        nextStep,
        prevStep,
        formData,
        setSubmitting,
        setSubmitError,
        resetForm,
    } = useOfferStore();

    const [isComplete, setIsComplete] = useState(false);
    const [offerId, setOfferId] = useState<string | null>(null);
    const [estimatedSize, setEstimatedSize] = useState<number | null>(null);
    const [estimatedProduction, setEstimatedProduction] = useState<number | null>(null);

    // Handle final submission
    const handleSubmit = useCallback(async () => {
        setSubmitting(true);
        setSubmitError(null);

        try {
            // Call the backend API
            const response = await offerApi.createOffer(formData);

            // Set the offer ID and estimates from response
            setOfferId(response.offer.id);
            setEstimatedSize(response.offer.estimated_system_size || null);
            setEstimatedProduction(response.offer.estimated_production || null);
            setIsComplete(true);

            // Clear the draft from localStorage
            resetForm();
        } catch (error: unknown) {
            console.error('Submit error:', error);

            if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error as { response?: { data?: ApiError } };
                const apiError = axiosError.response?.data;
                setSubmitError(apiError?.error || 'Failed to submit your request. Please try again.');
            } else {
                setSubmitError('Unable to connect to server. Please check your internet connection.');
            }
        } finally {
            setSubmitting(false);
        }
    }, [formData, setSubmitting, setSubmitError, resetForm]);

    // Navigate to step (for stepper click navigation)
    const handleStepClick = useCallback(
        (stepIndex: number) => {
            if (stepIndex < currentStep) {
                setStep(stepIndex);
            }
        },
        [currentStep, setStep]
    );

    // Success Screen
    if (isComplete) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center max-w-md mx-auto p-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
                        <PartyPopper className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Request Submitted!
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Your solar quote request has been sent to our network of verified contractors.
                        You&apos;ll receive competitive offers within 24-48 hours.
                    </p>

                    {offerId && (
                        <div className="bg-gray-50 rounded-lg p-4 mb-6">
                            <p className="text-sm text-gray-500">Your Request ID</p>
                            <p className="text-lg font-mono font-semibold text-gray-900">{offerId}</p>
                        </div>
                    )}

                    {/* Estimates from backend */}
                    {(estimatedSize || estimatedProduction) && (
                        <div className="bg-blue-50 rounded-lg p-4 mb-6 text-left">
                            <div className="flex items-center gap-2 mb-2">
                                <Zap className="w-5 h-5 text-blue-600" />
                                <span className="font-medium text-blue-900">System Estimate</span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {estimatedSize && (
                                    <div>
                                        <p className="text-gray-500">System Size</p>
                                        <p className="font-semibold text-gray-900">{estimatedSize.toFixed(1)} kW</p>
                                    </div>
                                )}
                                {estimatedProduction && (
                                    <div>
                                        <p className="text-gray-500">Annual Production</p>
                                        <p className="font-semibold text-gray-900">{estimatedProduction.toLocaleString()} kWh</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-col gap-3">
                        <Link
                            href="/dashboard"
                            className={cn(
                                'flex items-center justify-center gap-2 py-3 px-4 rounded-lg',
                                'text-white font-semibold',
                                'bg-gradient-to-r from-blue-600 to-blue-700',
                                'hover:from-blue-700 hover:to-blue-800',
                                'transition-all'
                            )}
                        >
                            <CheckCircle2 className="w-5 h-5" />
                            Go to Dashboard
                        </Link>
                        <Link
                            href="/"
                            className={cn(
                                'flex items-center justify-center gap-2 py-3 px-4 rounded-lg',
                                'border border-gray-300 text-gray-700 font-medium',
                                'hover:bg-gray-50 transition-colors'
                            )}
                        >
                            Return to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <Link
                    href="/dashboard"
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="text-sm font-medium">Back to Dashboard</span>
                </Link>
                <div className="flex items-center gap-2">
                    <Sun className="w-6 h-6 text-yellow-500" />
                    <span className="font-semibold text-gray-900">New Solar Request</span>
                </div>
            </div>

            {/* Stepper */}
            <div className="mb-10">
                <Stepper
                    steps={STEPS}
                    currentStep={currentStep}
                    onStepClick={handleStepClick}
                    allowClickNavigation={true}
                />
            </div>

            {/* Step Content */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                {currentStep === 0 && <LocationStep onNext={nextStep} />}
                {currentStep === 1 && <PropertyStep onNext={nextStep} onPrev={prevStep} />}
                {currentStep === 2 && <EnergyStep onNext={nextStep} onPrev={prevStep} />}
                {currentStep === 3 && <ContactStep onPrev={prevStep} onSubmit={handleSubmit} />}
            </div>

            {/* Draft Notice */}
            <p className="text-center text-xs text-gray-400 mt-6">
                Your progress is automatically saved. You can continue later.
            </p>
        </div>
    );
}
