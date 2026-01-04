'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Home, Ruler, Compass, Sun, CloudOff } from 'lucide-react';
import { useOfferStore, OfferType, HouseType, RoofType } from '@/store/useOfferStore';
import { cn } from '@/lib/utils';

// ----------------------------------------------------------------------------
// Validation Schema (string inputs for locale-friendly decimals)
// ----------------------------------------------------------------------------

const propertySchema = z.object({
    offerType: z.enum(['residential', 'commercial', 'agricultural', 'industrial']),
    houseType: z.enum(['apartment', 'villa', 'detached', 'commercial_building', 'factory', 'farm']),
    roofType: z.enum(['flat', 'sloped', 'metal', 'tile', 'concrete']),
    roofArea: z.string().min(1, 'Roof area is required'),
    roofSlope: z.string().optional(),
    roofFacade: z.string().min(1, 'Please select roof orientation'),
    shadowElements: z.array(z.string()).optional(),
});

type PropertyFormData = z.infer<typeof propertySchema>;

// Helper to parse locale numbers
const parseLocaleNumber = (value: string | undefined): number => {
    if (!value || value.trim() === '') return 0;
    const normalized = value.replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? 0 : parsed;
};

// ----------------------------------------------------------------------------
// Options
// ----------------------------------------------------------------------------

const offerTypes: { value: OfferType; label: string; icon: string }[] = [
    { value: 'residential', label: 'Residential', icon: '🏠' },
    { value: 'commercial', label: 'Commercial', icon: '🏢' },
    { value: 'agricultural', label: 'Agricultural', icon: '🌾' },
    { value: 'industrial', label: 'Industrial', icon: '🏭' },
];

const houseTypes: { value: HouseType; label: string }[] = [
    { value: 'detached', label: 'Detached House' },
    { value: 'villa', label: 'Villa' },
    { value: 'apartment', label: 'Apartment Building' },
    { value: 'commercial_building', label: 'Commercial Building' },
    { value: 'factory', label: 'Factory/Warehouse' },
    { value: 'farm', label: 'Farm' },
];

const roofTypes: { value: RoofType; label: string; icon: string }[] = [
    { value: 'flat', label: 'Flat', icon: '▬' },
    { value: 'sloped', label: 'Sloped (Tile)', icon: '△' },
    { value: 'metal', label: 'Metal Sheet', icon: '▤' },
    { value: 'tile', label: 'Clay Tile', icon: '⌂' },
    { value: 'concrete', label: 'Concrete', icon: '▣' },
];

const facadeOptions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

const shadowOptions = [
    'Trees',
    'Nearby Buildings',
    'Chimneys',
    'Antennas',
    'Water Tanks',
    'No Shadows',
];

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

interface PropertyStepProps {
    onNext: () => void;
    onPrev: () => void;
}

export function PropertyStep({ onNext, onPrev }: PropertyStepProps) {
    const { formData, updateMultipleFields } = useOfferStore();

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<PropertyFormData>({
        resolver: zodResolver(propertySchema),
        defaultValues: {
            offerType: formData.offerType,
            houseType: formData.houseType,
            roofType: formData.roofType,
            roofArea: formData.roofArea ? String(formData.roofArea) : '',
            roofSlope: formData.roofSlope ? String(formData.roofSlope) : '15',
            roofFacade: formData.roofFacade,
            shadowElements: formData.shadowElements,
        },
    });

    const selectedOfferType = watch('offerType');
    const selectedRoofType = watch('roofType');
    const selectedFacade = watch('roofFacade');
    const selectedShadows = watch('shadowElements') || [];

    const toggleShadow = (shadow: string) => {
        const current = selectedShadows;
        if (shadow === 'No Shadows') {
            setValue('shadowElements', current.includes(shadow) ? [] : ['No Shadows']);
        } else {
            const filtered = current.filter((s) => s !== 'No Shadows');
            if (filtered.includes(shadow)) {
                setValue('shadowElements', filtered.filter((s) => s !== shadow));
            } else {
                setValue('shadowElements', [...filtered, shadow]);
            }
        }
    };

    const onSubmit = (data: PropertyFormData) => {
        updateMultipleFields({
            offerType: data.offerType,
            houseType: data.houseType,
            roofType: data.roofType,
            roofArea: parseLocaleNumber(data.roofArea),
            roofSlope: parseLocaleNumber(data.roofSlope),
            roofFacade: data.roofFacade,
            shadowElements: data.shadowElements || [],
        });
        onNext();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
                    <Home className="w-8 h-8 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Property Details</h2>
                <p className="text-gray-500 mt-2">
                    Tell us about your property and roof characteristics
                </p>
            </div>

            {/* Offer Type */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    Property Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {offerTypes.map((type) => (
                        <label
                            key={type.value}
                            className={cn(
                                'flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer transition-all',
                                selectedOfferType === type.value
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                                    : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                            )}
                        >
                            <input
                                type="radio"
                                value={type.value}
                                {...register('offerType')}
                                className="sr-only"
                            />
                            <span className="text-2xl mb-1">{type.icon}</span>
                            <span className="text-sm font-medium">{type.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* House Type */}
            <div className="space-y-2">
                <label htmlFor="houseType" className="block text-sm font-medium text-gray-700">
                    Building Type <span className="text-red-500">*</span>
                </label>
                <select
                    id="houseType"
                    {...register('houseType')}
                    className={cn(
                        'block w-full px-4 py-3 border rounded-lg shadow-sm appearance-none',
                        'text-gray-900 bg-white',
                        'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500',
                        'transition-colors duration-200 border-gray-300'
                    )}
                >
                    {houseTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Roof Type */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    Roof Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                    {roofTypes.map((type) => (
                        <label
                            key={type.value}
                            className={cn(
                                'flex flex-col items-center justify-center p-3 border rounded-lg cursor-pointer transition-all',
                                selectedRoofType === type.value
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-200'
                                    : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                            )}
                        >
                            <input
                                type="radio"
                                value={type.value}
                                {...register('roofType')}
                                className="sr-only"
                            />
                            <span className="text-xl mb-1">{type.icon}</span>
                            <span className="text-xs font-medium text-center">{type.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Roof Area & Slope - TEXT INPUTS */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="roofArea" className="block text-sm font-medium text-gray-700">
                        <Ruler className="inline w-4 h-4 mr-1" />
                        Roof Area (m²) <span className="text-red-500">*</span>
                    </label>
                    <input
                        id="roofArea"
                        type="text"
                        inputMode="decimal"
                        {...register('roofArea')}
                        className={cn(
                            'block w-full px-4 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500',
                            errors.roofArea ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="e.g. 100 or 100,5"
                    />
                    {errors.roofArea && (
                        <p className="text-sm text-red-600">{errors.roofArea.message}</p>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="roofSlope" className="block text-sm font-medium text-gray-700">
                        Roof Slope (°)
                    </label>
                    <input
                        id="roofSlope"
                        type="text"
                        inputMode="decimal"
                        {...register('roofSlope')}
                        className={cn(
                            'block w-full px-4 py-3 border rounded-lg shadow-sm',
                            'text-gray-900 placeholder:text-gray-400',
                            'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500',
                            'border-gray-300'
                        )}
                        placeholder="e.g. 15"
                    />
                </div>
            </div>

            {/* Roof Facade (Orientation) */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    <Compass className="inline w-4 h-4 mr-1" />
                    Roof Orientation <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                    {facadeOptions.map((dir) => (
                        <button
                            key={dir}
                            type="button"
                            onClick={() => setValue('roofFacade', dir)}
                            className={cn(
                                'flex items-center justify-center w-12 h-12 border rounded-full cursor-pointer transition-all',
                                selectedFacade === dir
                                    ? 'border-emerald-500 bg-emerald-500 text-white ring-2 ring-emerald-200'
                                    : 'border-gray-300 hover:border-emerald-400 bg-white text-gray-700'
                            )}
                        >
                            <span className="text-sm font-semibold">{dir}</span>
                        </button>
                    ))}
                </div>
                {errors.roofFacade && (
                    <p className="text-sm text-red-600">{errors.roofFacade.message}</p>
                )}
                <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Sun className="w-3 h-3" />
                    South-facing roofs receive the most sunlight in Turkey
                </p>
            </div>

            {/* Hidden input for form registration */}
            <input type="hidden" {...register('roofFacade')} />

            {/* Shadow Elements */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    <CloudOff className="inline w-4 h-4 mr-1" />
                    Shadow Elements
                </label>
                <div className="flex flex-wrap gap-2">
                    {shadowOptions.map((shadow) => (
                        <button
                            key={shadow}
                            type="button"
                            onClick={() => toggleShadow(shadow)}
                            className={cn(
                                'px-3 py-2 text-sm border rounded-full transition-all',
                                selectedShadows.includes(shadow)
                                    ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-200'
                                    : 'border-gray-300 hover:border-gray-400 bg-white text-gray-700'
                            )}
                        >
                            {shadow}
                        </button>
                    ))}
                </div>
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
                        'bg-gradient-to-r from-emerald-600 to-emerald-700',
                        'hover:from-emerald-700 hover:to-emerald-800',
                        'transition-all'
                    )}
                >
                    Continue to Energy
                </button>
            </div>
        </form>
    );
}
