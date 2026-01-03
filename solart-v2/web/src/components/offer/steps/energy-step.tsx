'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Zap, Receipt, Gauge, Power } from 'lucide-react';
import { useOfferStore, SubscriptionType } from '@/store/useOfferStore';
import { cn } from '@/lib/utils';

// ----------------------------------------------------------------------------
// Validation Schema
// ----------------------------------------------------------------------------

const energySchema = z.object({
    subscriptionType: z.enum(['low_voltage', 'medium_voltage', 'high_voltage']),
    lastInvoice: z.coerce.number().min(0, 'Invoice amount cannot be negative'),
    lastConsumptionAmount: z.coerce.number().min(0, 'Consumption cannot be negative'),
    policyPower: z.coerce.number().min(0).optional(),
    gridAvailability: z.boolean(),
});

type EnergyFormData = z.infer<typeof energySchema>;

// ----------------------------------------------------------------------------
// Options
// ----------------------------------------------------------------------------

const subscriptionTypes: { value: SubscriptionType; label: string; description: string }[] = [
    { value: 'low_voltage', label: 'Low Voltage', description: 'Homes & Small Businesses (up to 50 kW)' },
    { value: 'medium_voltage', label: 'Medium Voltage', description: 'Medium Businesses (50-1000 kW)' },
    { value: 'high_voltage', label: 'High Voltage', description: 'Industrial Facilities (1000+ kW)' },
];

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

interface EnergyStepProps {
    onNext: () => void;
    onPrev: () => void;
}

export function EnergyStep({ onNext, onPrev }: EnergyStepProps) {
    const { formData, updateMultipleFields } = useOfferStore();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<EnergyFormData>({
        resolver: zodResolver(energySchema),
        defaultValues: {
            subscriptionType: formData.subscriptionType,
            lastInvoice: formData.lastInvoice || undefined,
            lastConsumptionAmount: formData.lastConsumptionAmount || undefined,
            policyPower: formData.policyPower || undefined,
            gridAvailability: formData.gridAvailability,
        },
    });

    const selectedSubscription = watch('subscriptionType');
    const gridAvailable = watch('gridAvailability');

    const onSubmit = (data: EnergyFormData) => {
        updateMultipleFields({
            subscriptionType: data.subscriptionType,
            lastInvoice: data.lastInvoice,
            lastConsumptionAmount: data.lastConsumptionAmount,
            policyPower: data.policyPower || 0,
            gridAvailability: data.gridAvailability,
        });
        onNext();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100 mb-4">
                    <Zap className="w-8 h-8 text-yellow-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Energy Profile</h2>
                <p className="text-gray-500 mt-2">
                    Help us understand your current energy usage for optimal system sizing
                </p>
            </div>

            {/* Subscription Type */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    <Power className="inline w-4 h-4 mr-1" />
                    Electricity Subscription Type
                </label>
                <div className="space-y-2">
                    {subscriptionTypes.map((type) => (
                        <label
                            key={type.value}
                            className={cn(
                                'flex items-center p-4 border rounded-lg cursor-pointer transition-all',
                                selectedSubscription === type.value
                                    ? 'border-yellow-500 bg-yellow-50'
                                    : 'border-gray-200 hover:border-gray-300'
                            )}
                        >
                            <input
                                type="radio"
                                value={type.value}
                                {...register('subscriptionType')}
                                className="sr-only"
                            />
                            <div className="flex-1">
                                <p className="font-medium text-gray-900">{type.label}</p>
                                <p className="text-sm text-gray-500">{type.description}</p>
                            </div>
                            <div
                                className={cn(
                                    'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                                    selectedSubscription === type.value
                                        ? 'border-yellow-500 bg-yellow-500'
                                        : 'border-gray-300'
                                )}
                            >
                                {selectedSubscription === type.value && (
                                    <div className="w-2 h-2 bg-white rounded-full" />
                                )}
                            </div>
                        </label>
                    ))}
                </div>
            </div>

            {/* Last Invoice */}
            <div className="space-y-2">
                <label htmlFor="lastInvoice" className="block text-sm font-medium text-gray-700">
                    <Receipt className="inline w-4 h-4 mr-1" />
                    Last Electricity Invoice (TL)
                </label>
                <div className="relative">
                    <input
                        id="lastInvoice"
                        type="number"
                        min={0}
                        step={0.01}
                        {...register('lastInvoice')}
                        className={cn(
                            'block w-full pl-4 pr-12 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500',
                            errors.lastInvoice ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="e.g. 1500.00"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                        TL
                    </span>
                </div>
                {errors.lastInvoice && (
                    <p className="text-sm text-red-600">{errors.lastInvoice.message}</p>
                )}
                <p className="text-xs text-gray-500">
                    The average of your last 3 months is even more accurate
                </p>
            </div>

            {/* Last Consumption */}
            <div className="space-y-2">
                <label htmlFor="lastConsumptionAmount" className="block text-sm font-medium text-gray-700">
                    <Gauge className="inline w-4 h-4 mr-1" />
                    Monthly Consumption (kWh)
                </label>
                <div className="relative">
                    <input
                        id="lastConsumptionAmount"
                        type="number"
                        min={0}
                        {...register('lastConsumptionAmount')}
                        className={cn(
                            'block w-full pl-4 pr-16 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500',
                            errors.lastConsumptionAmount ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="e.g. 350"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                        kWh
                    </span>
                </div>
                {errors.lastConsumptionAmount && (
                    <p className="text-sm text-red-600">{errors.lastConsumptionAmount.message}</p>
                )}
            </div>

            {/* Policy Power (Optional) */}
            <div className="space-y-2">
                <label htmlFor="policyPower" className="block text-sm font-medium text-gray-700">
                    Subscribed Power (kW) <span className="text-gray-400">(optional)</span>
                </label>
                <div className="relative">
                    <input
                        id="policyPower"
                        type="number"
                        min={0}
                        step={0.1}
                        {...register('policyPower')}
                        className={cn(
                            'block w-full pl-4 pr-12 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500',
                            'border-gray-300'
                        )}
                        placeholder="e.g. 10"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                        kW
                    </span>
                </div>
                <p className="text-xs text-gray-500">
                    You can find this on your electricity bill under &quot;Sözleşme Gücü&quot;
                </p>
            </div>

            {/* Grid Availability */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                    Grid Connection
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label
                        className={cn(
                            'flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-all',
                            gridAvailable
                                ? 'border-green-500 bg-green-50 text-green-700'
                                : 'border-gray-200 hover:border-gray-300'
                        )}
                    >
                        <input
                            type="radio"
                            value="true"
                            checked={gridAvailable === true}
                            onChange={() =>
                                updateMultipleFields({ gridAvailability: true })
                            }
                            className="sr-only"
                        />
                        <span className="mr-2">✓</span>
                        <span className="font-medium">Grid Available</span>
                    </label>
                    <label
                        className={cn(
                            'flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-all',
                            !gridAvailable
                                ? 'border-orange-500 bg-orange-50 text-orange-700'
                                : 'border-gray-200 hover:border-gray-300'
                        )}
                    >
                        <input
                            type="radio"
                            value="false"
                            checked={gridAvailable === false}
                            onChange={() =>
                                updateMultipleFields({ gridAvailability: false })
                            }
                            className="sr-only"
                        />
                        <span className="mr-2">✗</span>
                        <span className="font-medium">Off-Grid</span>
                    </label>
                </div>
                <p className="text-xs text-gray-500">
                    Off-grid systems require battery storage for 24/7 power
                </p>
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-4">
                <button
                    type="button"
                    onClick={onPrev}
                    className={cn(
                        'flex-1 py-3 px-4 border border-gray-300 rounded-lg',
                        'text-gray-700 font-medium',
                        'hover:bg-gray-50 transition-colors'
                    )}
                >
                    Back
                </button>
                <button
                    type="submit"
                    className={cn(
                        'flex-1 py-3 px-4 rounded-lg',
                        'text-white font-semibold',
                        'bg-gradient-to-r from-yellow-500 to-orange-500',
                        'hover:from-yellow-600 hover:to-orange-600',
                        'transition-all'
                    )}
                >
                    Continue to Contact
                </button>
            </div>
        </form>
    );
}
