'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { authApi, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

// ----------------------------------------------------------------------------
// Validation Schema
// ----------------------------------------------------------------------------

const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email address'),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function LoginForm() {
    const router = useRouter();
    const { setAuth, setLoading, isLoading } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        setServerError(null);
        setLoading(true);

        try {
            const response = await authApi.login({
                email: data.email,
                password: data.password,
            });

            setAuth(response);

            // Redirect based on role
            const role = response.user.role;
            if (role === 'admin') {
                router.push('/admin/dashboard');
            } else if (role === 'contractor') {
                router.push('/contractor/dashboard');
            } else {
                router.push('/customer/dashboard');
            }
        } catch (error: unknown) {
            setLoading(false);

            if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error as { response?: { data?: ApiError } };
                const apiError = axiosError.response?.data;

                if (apiError?.code === 'INVALID_CREDENTIALS') {
                    setServerError('Invalid email or password. Please try again.');
                } else if (apiError?.code === 'ACCOUNT_INACTIVE') {
                    setServerError('Your account has been deactivated. Please contact support.');
                } else {
                    setServerError(apiError?.error || 'An unexpected error occurred. Please try again.');
                }
            } else {
                setServerError('Unable to connect to server. Please check your internet connection.');
            }
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Server Error Alert */}
            {serverError && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                    <p className="text-sm text-red-700">{serverError}</p>
                </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        {...register('email')}
                        className={cn(
                            'block w-full pl-10 pr-3 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            errors.email
                                ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                : 'border-gray-300'
                        )}
                        placeholder="you@example.com"
                    />
                </div>
                {errors.email && (
                    <p className="text-sm text-red-600">{errors.email.message}</p>
                )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        {...register('password')}
                        className={cn(
                            'block w-full pl-10 pr-12 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            errors.password
                                ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                                : 'border-gray-300'
                        )}
                        placeholder="••••••••"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                        {showPassword ? (
                            <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                            <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                    </button>
                </div>
                {errors.password && (
                    <p className="text-sm text-red-600">{errors.password.message}</p>
                )}
            </div>

            {/* Forgot Password Link */}
            <div className="flex items-center justify-end">
                <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-blue-600 hover:text-blue-500"
                >
                    Forgot your password?
                </Link>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className={cn(
                    'w-full flex justify-center items-center py-3 px-4',
                    'border border-transparent rounded-lg shadow-sm',
                    'text-base font-semibold text-white',
                    'bg-gradient-to-r from-blue-600 to-blue-700',
                    'hover:from-blue-700 hover:to-blue-800',
                    'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                    'transition-all duration-200',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
            >
                {(isSubmitting || isLoading) ? (
                    <>
                        <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                        Signing in...
                    </>
                ) : (
                    'Sign in'
                )}
            </button>

            {/* Register Link */}
            <p className="text-center text-sm text-gray-600">
                Don&apos;t have an account?{' '}
                <Link
                    href="/register"
                    className="font-medium text-blue-600 hover:text-blue-500"
                >
                    Create one now
                </Link>
            </p>
        </form>
    );
}
