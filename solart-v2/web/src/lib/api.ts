import axios from 'axios';
import { AuthResponse } from '@/store/useAuthStore';
import { OfferFormData } from '@/store/useOfferStore';

// ----------------------------------------------------------------------------
// API Client Configuration
// ----------------------------------------------------------------------------

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const storage = localStorage.getItem('solart-auth-storage');
        if (storage) {
            try {
                const { state } = JSON.parse(storage);
                if (state?.token) {
                    config.headers.Authorization = `Bearer ${state.token}`;
                }
            } catch {
                // Invalid storage, ignore
            }
        }
    }
    return config;
});

// Handle auth errors globally
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid - clear storage
            if (typeof window !== 'undefined') {
                localStorage.removeItem('solart-auth-storage');
                // Only redirect if not on auth pages
                if (!window.location.pathname.startsWith('/login') &&
                    !window.location.pathname.startsWith('/register')) {
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

// ----------------------------------------------------------------------------
// Auth API Functions
// ----------------------------------------------------------------------------

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    email: string;
    username: string;
    password: string;
    confirm_password: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    role?: 'customer' | 'contractor' | 'consultant';
}

export interface ApiError {
    error: string;
    code: string;
    details?: Record<string, string>;
}

export const authApi = {
    // Login user
    login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/api/v1/auth/login', credentials);
        return response.data;
    },

    // Register new user
    register: async (data: RegisterData): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/api/v1/auth/register', data);
        return response.data;
    },

    // Get current user profile
    getMe: async (): Promise<{ user: AuthResponse['user'] }> => {
        const response = await apiClient.get('/api/v1/auth/me');
        return response.data;
    },

    // Refresh token
    refreshToken: async (): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/api/v1/auth/refresh');
        return response.data;
    },

    // Update profile
    updateProfile: async (data: Partial<RegisterData>): Promise<{ user: AuthResponse['user'] }> => {
        const response = await apiClient.patch('/api/v1/auth/profile', data);
        return response.data;
    },

    // Change password
    changePassword: async (data: {
        current_password: string;
        new_password: string;
        confirm_password: string;
    }): Promise<{ message: string }> => {
        const response = await apiClient.post('/api/v1/auth/change-password', data);
        return response.data;
    },
};

// ----------------------------------------------------------------------------
// Offer API Functions
// ----------------------------------------------------------------------------

export interface CreateOfferResponse {
    message: string;
    offer: {
        id: string;
        created_at: string;
        status: string;
        city: string;
        district: string;
        roof_area: number;
        estimated_system_size?: number;
        estimated_production?: number;
    };
}

export interface OfferListResponse {
    data: CreateOfferResponse['offer'][];
    page: number;
    page_size: number;
    total_items: number;
    total_pages: number;
}

// ----------------------------------------------------------------------------
// Helper: Parse locale-specific numbers (handles comma as decimal separator)
// ----------------------------------------------------------------------------

function parseLocaleNumber(value: number | string | undefined): number {
    if (value === undefined || value === null || value === '') {
        return 0;
    }
    if (typeof value === 'number') {
        return value;
    }
    // Replace comma with dot for locales that use comma as decimal separator
    const normalized = String(value).replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? 0 : parsed;
}

export const offerApi = {
    // Create a new offer (from wizard)
    createOffer: async (data: OfferFormData): Promise<CreateOfferResponse> => {
        // Transform frontend form data to backend API format
        // Parse numbers to handle locale-specific comma decimals
        const payload = {
            // Location
            city: data.city,
            district: data.district,
            neighborhood: data.neighborhood || undefined,
            address: data.address,
            latitude: data.location?.lat,
            longitude: data.location?.lng,

            // Property (ensure enums are lowercase)
            offer_type: String(data.offerType).toLowerCase(),
            house_type: String(data.houseType).toLowerCase(),
            roof_type: String(data.roofType).toLowerCase(),
            roof_area: parseLocaleNumber(data.roofArea),
            roof_slope: parseLocaleNumber(data.roofSlope),
            roof_facade: data.roofFacade,
            shadow_elements: data.shadowElements,

            // Energy (parse numbers for locale support)
            subscription_type: String(data.subscriptionType).toLowerCase(),
            last_invoice: parseLocaleNumber(data.lastInvoice),
            last_consumption_amount: parseLocaleNumber(data.lastConsumptionAmount),
            policy_power: parseLocaleNumber(data.policyPower),
            grid_availability: data.gridAvailability,

            // Contact
            name: data.name,
            surname: data.surname,
            email: data.email,
            phone: data.phone,
            notes: data.notes || undefined,
        };

        const response = await apiClient.post<CreateOfferResponse>('/api/v1/offers', payload);
        return response.data;
    },

    // Get user's own offers
    getMyOffers: async (page = 1, pageSize = 10): Promise<OfferListResponse> => {
        const response = await apiClient.get<OfferListResponse>('/api/v1/offers/my', {
            params: { page, page_size: pageSize },
        });
        return response.data;
    },

    // Get a single offer by ID
    getOffer: async (offerId: string): Promise<CreateOfferResponse['offer']> => {
        const response = await apiClient.get(`/api/v1/offers/${offerId}`);
        return response.data;
    },

    // Get pending offers (for contractors)
    getPendingOffers: async (city?: string, district?: string, limit = 20) => {
        const response = await apiClient.get('/api/v1/offers/pending', {
            params: { city, district, limit },
        });
        return response.data;
    },

    // Cancel an offer
    cancelOffer: async (offerId: string): Promise<{ message: string }> => {
        const response = await apiClient.post(`/api/v1/offers/${offerId}/cancel`);
        return response.data;
    },
};
