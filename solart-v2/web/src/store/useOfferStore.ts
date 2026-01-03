import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// ----------------------------------------------------------------------------
// Types - Based on Backend CreateOfferRequest
// ----------------------------------------------------------------------------

export type OfferType = 'residential' | 'commercial' | 'agricultural' | 'industrial';
export type HouseType = 'apartment' | 'villa' | 'detached' | 'commercial_building' | 'factory' | 'farm';
export type RoofType = 'flat' | 'sloped' | 'metal' | 'tile' | 'concrete';
export type SubscriptionType = 'low_voltage' | 'medium_voltage' | 'high_voltage';

export interface OfferFormData {
    // Step 1: Location
    city: string;
    district: string;
    neighborhood: string;
    address: string;
    location?: { lat: number; lng: number };

    // Step 2: Property Details
    offerType: OfferType;
    houseType: HouseType;
    roofType: RoofType;
    roofArea: number;
    roofSlope: number; // degrees
    roofFacade: string; // N, S, E, W, NE, NW, SE, SW
    shadowElements: string[];

    // Step 3: Energy Profile
    subscriptionType: SubscriptionType;
    lastInvoice: number; // TL
    lastConsumptionAmount: number; // kWh
    policyPower: number; // kW
    gridAvailability: boolean;

    // Step 4: Additional Info
    name: string;
    surname: string;
    email: string;
    phone: string;
    notes: string;
}

// Default empty form data
const defaultFormData: OfferFormData = {
    // Step 1
    city: '',
    district: '',
    neighborhood: '',
    address: '',
    location: undefined,

    // Step 2
    offerType: 'residential',
    houseType: 'detached',
    roofType: 'sloped',
    roofArea: 0,
    roofSlope: 15,
    roofFacade: 'S',
    shadowElements: [],

    // Step 3
    subscriptionType: 'low_voltage',
    lastInvoice: 0,
    lastConsumptionAmount: 0,
    policyPower: 0,
    gridAvailability: true,

    // Step 4
    name: '',
    surname: '',
    email: '',
    phone: '',
    notes: '',
};

// ----------------------------------------------------------------------------
// Store
// ----------------------------------------------------------------------------

interface OfferState {
    // Current step (0-indexed)
    currentStep: number;

    // Form data
    formData: OfferFormData;

    // Submission state
    isSubmitting: boolean;
    submitError: string | null;

    // Draft ID (for resuming)
    draftId: string | null;

    // Actions
    setStep: (step: number) => void;
    nextStep: () => void;
    prevStep: () => void;
    updateFormData: <K extends keyof OfferFormData>(field: K, value: OfferFormData[K]) => void;
    updateMultipleFields: (data: Partial<OfferFormData>) => void;
    setSubmitting: (isSubmitting: boolean) => void;
    setSubmitError: (error: string | null) => void;
    resetForm: () => void;
    saveDraft: () => void;
    loadDraft: (draftId: string) => void;
}

export const useOfferStore = create<OfferState>()(
    persist(
        (set, get) => ({
            currentStep: 0,
            formData: { ...defaultFormData },
            isSubmitting: false,
            submitError: null,
            draftId: null,

            setStep: (step: number) => {
                set({ currentStep: step });
            },

            nextStep: () => {
                const { currentStep } = get();
                set({ currentStep: currentStep + 1 });
            },

            prevStep: () => {
                const { currentStep } = get();
                if (currentStep > 0) {
                    set({ currentStep: currentStep - 1 });
                }
            },

            updateFormData: <K extends keyof OfferFormData>(field: K, value: OfferFormData[K]) => {
                set((state) => ({
                    formData: { ...state.formData, [field]: value },
                }));
            },

            updateMultipleFields: (data: Partial<OfferFormData>) => {
                set((state) => ({
                    formData: { ...state.formData, ...data },
                }));
            },

            setSubmitting: (isSubmitting: boolean) => {
                set({ isSubmitting });
            },

            setSubmitError: (error: string | null) => {
                set({ submitError: error });
            },

            resetForm: () => {
                set({
                    currentStep: 0,
                    formData: { ...defaultFormData },
                    isSubmitting: false,
                    submitError: null,
                    draftId: null,
                });
            },

            saveDraft: () => {
                const draftId = `draft-${Date.now()}`;
                set({ draftId });
                // Draft is automatically persisted by zustand/persist
            },

            loadDraft: (draftId: string) => {
                // In a real app, you might fetch from server
                set({ draftId });
            },
        }),
        {
            name: 'solart-offer-draft',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                currentStep: state.currentStep,
                formData: state.formData,
                draftId: state.draftId,
            }),
        }
    )
);

// ----------------------------------------------------------------------------
// Selectors
// ----------------------------------------------------------------------------

export const selectCurrentStep = (state: OfferState) => state.currentStep;
export const selectFormData = (state: OfferState) => state.formData;
export const selectIsSubmitting = (state: OfferState) => state.isSubmitting;

// Step completion checkers
export const isStep1Complete = (data: OfferFormData) =>
    data.city.length > 0 && data.district.length > 0 && data.address.length > 0;

export const isStep2Complete = (data: OfferFormData) =>
    data.roofArea > 0 && data.roofFacade.length > 0;

export const isStep3Complete = (data: OfferFormData) =>
    data.lastInvoice > 0 || data.lastConsumptionAmount > 0;

export const isStep4Complete = (data: OfferFormData) =>
    data.name.length > 0 && data.email.length > 0 && data.phone.length > 0;
