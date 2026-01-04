'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapPin, Building, Home } from 'lucide-react';
import { useOfferStore } from '@/store/useOfferStore';
import { cn } from '@/lib/utils';
import { getCities, getDistrictsForCity } from '@/lib/turkey-data';
import { useMemo } from 'react';

// ----------------------------------------------------------------------------
// Validation Schema
// ----------------------------------------------------------------------------

const locationSchema = z.object({
    city: z.string().min(1, 'City is required'),
    district: z.string().min(1, 'District is required'),
    neighborhood: z.string().optional().or(z.literal('')),
    address: z.string().min(5, 'Please provide a detailed address'),
});

type LocationFormData = z.infer<typeof locationSchema>;

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

interface LocationStepProps {
    onNext: () => void;
}

export function LocationStep({ onNext }: LocationStepProps) {
    const { formData, updateMultipleFields } = useOfferStore();

    // Get all cities from Turkey data
    const cities = useMemo(() => getCities(), []);

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<LocationFormData>({
        resolver: zodResolver(locationSchema),
        defaultValues: {
            city: formData.city,
            district: formData.district,
            neighborhood: formData.neighborhood,
            address: formData.address,
        },
    });

    const selectedCity = watch('city');

    // Get districts for the selected city
    const districts = useMemo(() => {
        if (!selectedCity) return [];
        return getDistrictsForCity(selectedCity);
    }, [selectedCity]);

    // Reset district when city changes
    const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newCity = e.target.value;
        setValue('city', newCity);
        setValue('district', ''); // Reset district when city changes
    };

    const onSubmit = (data: LocationFormData) => {
        updateMultipleFields({
            city: data.city,
            district: data.district,
            neighborhood: data.neighborhood || '',
            address: data.address,
        });
        onNext();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
                    <MapPin className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Where is your property?</h2>
                <p className="text-gray-500 mt-2">
                    Help us find accurate solar irradiation data for your location
                </p>
            </div>

            {/* City Selection */}
            <div className="space-y-2">
                <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                    City <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                        id="city"
                        {...register('city')}
                        onChange={handleCityChange}
                        className={cn(
                            'block w-full pl-10 pr-4 py-3 border rounded-lg shadow-sm appearance-none',
                            'text-gray-900 bg-white',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            errors.city ? 'border-red-300' : 'border-gray-300'
                        )}
                    >
                        <option value="">Select a city</option>
                        {cities.map((city) => (
                            <option key={city} value={city}>
                                {city}
                            </option>
                        ))}
                    </select>
                </div>
                {errors.city && (
                    <p className="text-sm text-red-600">{errors.city.message}</p>
                )}
                <p className="text-xs text-gray-500">All 81 provinces of Turkey</p>
            </div>

            {/* District Selection */}
            <div className="space-y-2">
                <label htmlFor="district" className="block text-sm font-medium text-gray-700">
                    District <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                        id="district"
                        {...register('district')}
                        disabled={!selectedCity || districts.length === 0}
                        className={cn(
                            'block w-full pl-10 pr-4 py-3 border rounded-lg shadow-sm appearance-none',
                            'text-gray-900 bg-white',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            'disabled:bg-gray-100 disabled:cursor-not-allowed',
                            errors.district ? 'border-red-300' : 'border-gray-300'
                        )}
                    >
                        <option value="">
                            {selectedCity
                                ? districts.length > 0
                                    ? 'Select a district'
                                    : 'No districts available'
                                : 'First select a city'}
                        </option>
                        {districts.map((district) => (
                            <option key={district} value={district}>
                                {district}
                            </option>
                        ))}
                    </select>
                </div>
                {errors.district && (
                    <p className="text-sm text-red-600">{errors.district.message}</p>
                )}
                {selectedCity && districts.length > 0 && (
                    <p className="text-xs text-gray-500">{districts.length} districts in {selectedCity}</p>
                )}
            </div>

            {/* Neighborhood (Optional) */}
            <div className="space-y-2">
                <label htmlFor="neighborhood" className="block text-sm font-medium text-gray-700">
                    Neighborhood <span className="text-gray-400">(optional)</span>
                </label>
                <input
                    id="neighborhood"
                    type="text"
                    {...register('neighborhood')}
                    className={cn(
                        'block w-full px-4 py-3 border rounded-lg shadow-sm',
                        'text-gray-900 placeholder:text-gray-400',
                        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                        'transition-colors duration-200 border-gray-300'
                    )}
                    placeholder="e.g. Fenerbahçe Mahallesi"
                />
            </div>

            {/* Full Address */}
            <div className="space-y-2">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Full Address <span className="text-red-500">*</span>
                </label>
                <textarea
                    id="address"
                    rows={3}
                    {...register('address')}
                    className={cn(
                        'block w-full px-4 py-3 border rounded-lg shadow-sm resize-none',
                        'text-gray-900 placeholder:text-gray-400',
                        'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                        'transition-colors duration-200',
                        errors.address ? 'border-red-300' : 'border-gray-300'
                    )}
                    placeholder="Street name, building number, floor, apartment..."
                />
                {errors.address && (
                    <p className="text-sm text-red-600">{errors.address.message}</p>
                )}
            </div>

            {/* Map Placeholder */}
            <div className="rounded-lg border-2 border-dashed border-gray-300 p-6 text-center bg-gray-50">
                <MapPin className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Google Maps integration coming soon</p>
                <p className="text-xs text-gray-400 mt-1">
                    You&apos;ll be able to pin your exact location on the map
                </p>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                className={cn(
                    'w-full flex justify-center items-center py-3 px-4',
                    'border border-transparent rounded-lg shadow-sm',
                    'text-base font-semibold text-white',
                    'bg-gradient-to-r from-blue-600 to-blue-700',
                    'hover:from-blue-700 hover:to-blue-800',
                    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                    'transition-all duration-200'
                )}
            >
                Continue to Property Details
            </button>
        </form>
    );
}
