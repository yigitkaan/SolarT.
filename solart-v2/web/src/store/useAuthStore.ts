import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export type UserRole = 'customer' | 'contractor' | 'consultant' | 'admin';

export interface User {
    id: string;
    email: string;
    username: string;
    first_name?: string;
    last_name?: string;
    full_name: string;
    phone?: string;
    avatar_url?: string;
    company_name?: string;
    role: UserRole;
    is_verified: boolean;
    city?: string;
    district?: string;
    created_at: string;
    last_login_at?: string;
}

export interface AuthResponse {
    token: string;
    expires_at: string;
    user: User;
}

interface AuthState {
    // State
    user: User | null;
    token: string | null;
    expiresAt: Date | null;
    isLoading: boolean;
    isAuthenticated: boolean;

    // Actions
    setAuth: (response: AuthResponse) => void;
    logout: () => void;
    setLoading: (loading: boolean) => void;
    updateUser: (user: Partial<User>) => void;
    checkTokenExpiry: () => boolean;
}

// ----------------------------------------------------------------------------
// Store
// ----------------------------------------------------------------------------

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            // Initial state
            user: null,
            token: null,
            expiresAt: null,
            isLoading: false,
            isAuthenticated: false,

            // Set auth data after login/register
            setAuth: (response: AuthResponse) => {
                set({
                    user: response.user,
                    token: response.token,
                    expiresAt: new Date(response.expires_at),
                    isAuthenticated: true,
                    isLoading: false,
                });
            },

            // Clear auth data on logout
            logout: () => {
                set({
                    user: null,
                    token: null,
                    expiresAt: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            },

            // Set loading state
            setLoading: (loading: boolean) => {
                set({ isLoading: loading });
            },

            // Update user profile data
            updateUser: (userData: Partial<User>) => {
                const currentUser = get().user;
                if (currentUser) {
                    set({
                        user: { ...currentUser, ...userData },
                    });
                }
            },

            // Check if token is expired
            checkTokenExpiry: () => {
                const { expiresAt, logout } = get();
                if (!expiresAt) return false;

                const isExpired = new Date() >= expiresAt;
                if (isExpired) {
                    logout();
                }
                return !isExpired;
            },
        }),
        {
            name: 'solart-auth-storage',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                expiresAt: state.expiresAt,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);

// ----------------------------------------------------------------------------
// Selectors (for optimized re-renders)
// ----------------------------------------------------------------------------

export const selectUser = (state: AuthState) => state.user;
export const selectToken = (state: AuthState) => state.token;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectIsLoading = (state: AuthState) => state.isLoading;
export const selectUserRole = (state: AuthState) => state.user?.role;

// ----------------------------------------------------------------------------
// Hooks
// ----------------------------------------------------------------------------

// Hook to get auth header for API requests
export const useAuthHeader = () => {
    const token = useAuthStore(selectToken);
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Hook to check if user has a specific role
export const useHasRole = (...roles: UserRole[]) => {
    const userRole = useAuthStore(selectUserRole);
    return userRole ? roles.includes(userRole) : false;
};
