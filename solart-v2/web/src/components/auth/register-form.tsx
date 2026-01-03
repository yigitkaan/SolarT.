'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Mail, Lock, Eye, EyeOff, User, Phone, Building2 } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { authApi, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

// ----------------------------------------------------------------------------
// Validation Schema
// ----------------------------------------------------------------------------

const roleValues = ['customer', 'contractor'] as const;
type RoleType = (typeof roleValues)[number];

const registerSchema = z
    .object({
        email: z
            .string()
            .min(1, 'Email is required')
            .email('Please enter a valid email address'),
        username: z
            .string()
            .min(1, 'Username is required')
            .min(3, 'Username must be at least 3 characters')
            .max(50, 'Username must be less than 50 characters')
            .regex(/^[a-zA-Z0-9]+$/, 'Username can only contain letters and numbers'),
        password: z
            .string()
            .min(1, 'Password is required')
            .min(8, 'Password must be at least 8 characters'),
        confirmPassword: z
            .string()
            .min(1, 'Please confirm your password'),
        firstName: z.string().max(100).optional().or(z.literal('')),
        lastName: z.string().max(100).optional().or(z.literal('')),
        phone: z.string().optional().or(z.literal('')),
        role: z.enum(roleValues),
        companyName: z.string().max(255).optional().or(z.literal('')),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ['confirmPassword'],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function RegisterForm() {
    const router = useRouter();
    const { setAuth, setLoading, isLoading } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: '',
            username: '',
            password: '',
            confirmPassword: '',
            firstName: '',
            lastName: '',
            phone: '',
            role: 'customer' as RoleType,
            companyName: '',
        },
    });

    const selectedRole = watch('role');

    const onSubmit = async (data: RegisterFormData) => {
        setServerError(null);
        setLoading(true);

        try {
            const response = await authApi.register({
                email: data.email,
                username: data.username,
                password: data.password,
                confirm_password: data.confirmPassword,
                first_name: data.firstName || undefined,
                last_name: data.lastName || undefined,
                phone: data.phone || undefined,
                role: data.role,
            });

            setAuth(response);

            // Redirect based on role
            if (data.role === 'contractor') {
                router.push('/contractor/dashboard');
            } else {
                router.push('/customer/dashboard');
            }
        } catch (error: unknown) {
            setLoading(false);

            if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error as { response?: { data?: ApiError } };
                const apiError = axiosError.response?.data;

                if (apiError?.code === 'EMAIL_TAKEN') {
                    setServerError('This email is already registered. Please login instead.');
                } else if (apiError?.code === 'USERNAME_TAKEN') {
                    setServerError('This username is already taken. Please choose another.');
                } else {
                    setServerError(apiError?.error || 'Registration failed. Please try again.');
                }
            } else {
                setServerError('Unable to connect to server. Please check your internet connection.');
            }
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Server Error Alert */}
            {serverError && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                    <p className="text-sm text-red-700">{serverError}</p>
                </div>
            )}

            {/* Role Selection */}
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">I am a...</label>
                <div className="grid grid-cols-2 gap-3">
                    <label
                        className={cn(
                            'flex items-center justify-center gap-2 p-3 border rounded-lg cursor-pointer transition-all',
                            selectedRole === 'customer'
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-300 hover:border-gray-400'
                        )}
                    >
                        <input
                            type="radio"
                            value="customer"
                            {...register('role')}
                            className="sr-only"
                        />
                        <User className="w-5 h-5" />
                        <span className="font-medium">Customer</span>
                    </label>
                    <label
                        className={cn(
                            'flex items-center justify-center gap-2 p-3 border rounded-lg cursor-pointer transition-all',
                            selectedRole === 'contractor'
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-gray-300 hover:border-gray-400'
                        )}
                    >
                        <input
                            type="radio"
                            value="contractor"
                            {...register('role')}
                            className="sr-only"
                        />
                        <Building2 className="w-5 h-5" />
                        <span className="font-medium">Contractor</span>
                    </label>
                </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                        First Name
                    </label>
                    <input
                        id="firstName"
                        type="text"
                        {...register('firstName')}
                        className={cn(
                            'block w-full px-3 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200 border-gray-300'
                        )}
                        placeholder="John"
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                        Last Name
                    </label>
                    <input
                        id="lastName"
                        type="text"
                        {...register('lastName')}
                        className={cn(
                            'block w-full px-3 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200 border-gray-300'
                        )}
                        placeholder="Doe"
                    />
                </div>
            </div>

            {/* Username Field */}
            <div className="space-y-2">
                <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                    Username <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        id="username"
                        type="text"
                        autoComplete="username"
                        {...register('username')}
                        className={cn(
                            'block w-full pl-10 pr-3 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            errors.username ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="johndoe123"
                    />
                </div>
                {errors.username && (
                    <p className="text-sm text-red-600">{errors.username.message}</p>
                )}
            </div>

            {/* Email Field */}
            <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address <span className="text-red-500">*</span>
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
                            errors.email ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="you@example.com"
                    />
                </div>
                {errors.email && (
                    <p className="text-sm text-red-600">{errors.email.message}</p>
                )}
            </div>

            {/* Phone Field */}
            <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone Number
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        {...register('phone')}
                        className={cn(
                            'block w-full pl-10 pr-3 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200 border-gray-300'
                        )}
                        placeholder="+90 555 123 4567"
                    />
                </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        {...register('password')}
                        className={cn(
                            'block w-full pl-10 pr-12 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            errors.password ? 'border-red-300' : 'border-gray-300'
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

            {/* Confirm Password Field */}
            <div className="space-y-2">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        {...register('confirmPassword')}
                        className={cn(
                            'block w-full pl-10 pr-12 py-3 border rounded-lg shadow-sm',
                            'placeholder:text-gray-400 text-gray-900',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                            'transition-colors duration-200',
                            errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                        )}
                        placeholder="••••••••"
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                        {showConfirmPassword ? (
                            <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                            <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                    </button>
                </div>
                {errors.confirmPassword && (
                    <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>
                )}
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start">
                <input
                    id="terms"
                    type="checkbox"
                    required
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                />
                <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
                    I agree to the{' '}
                    <Link href="/terms" className="text-blue-600 hover:text-blue-500">
                        Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="text-blue-600 hover:text-blue-500">
                        Privacy Policy
                    </Link>
                </label>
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
                        Creating account...
                    </>
                ) : (
                    'Create Account'
                )}
            </button>

            {/* Login Link */}
            <p className="text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                    href="/login"
                    className="font-medium text-blue-600 hover:text-blue-500"
                >
                    Sign in
                </Link>
            </p>
        </form>
    );
}
