import { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/register-form';
import { Sun } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Register | SolarT.',
    description: 'Create your SolarT. account to start receiving solar energy quotes.',
};

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding & Features */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 relative overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse animation-delay-2000" />

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-between p-12 w-full">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                            <Sun className="w-7 h-7 text-yellow-300" />
                        </div>
                        <span className="text-2xl font-bold text-white">SolarT.</span>
                    </Link>

                    {/* Features List */}
                    <div className="space-y-8">
                        <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
                            Join the Solar<br />
                            <span className="text-yellow-300">Revolution</span>
                        </h1>

                        <div className="space-y-6">
                            <div className="flex gap-4">
                                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0">
                                    <span className="text-xl">🌞</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">Get Free Quotes</h3>
                                    <p className="text-sm text-emerald-100">Receive competitive offers from verified contractors</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0">
                                    <span className="text-xl">🔒</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">Secure Platform</h3>
                                    <p className="text-sm text-emerald-100">Your data is protected with enterprise-grade security</p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0">
                                    <span className="text-xl">⚡</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">Fast & Easy</h3>
                                    <p className="text-sm text-emerald-100">From request to installation in just weeks</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <p className="text-sm text-emerald-200">
                        © 2026 SolarT. All rights reserved.
                    </p>
                </div>
            </div>

            {/* Right Panel - Register Form */}
            <div className="flex-1 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-20 xl:px-24 bg-gray-50 overflow-y-auto">
                <div className="mx-auto w-full max-w-sm lg:max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center">
                                <Sun className="w-6 h-6 text-yellow-300" />
                            </div>
                            <span className="text-xl font-bold text-gray-900">SolarT.</span>
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="text-center lg:text-left mb-6">
                        <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                            Create your account
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Start your solar journey today
                        </p>
                    </div>

                    {/* Register Form */}
                    <RegisterForm />
                </div>
            </div>
        </div>
    );
}
