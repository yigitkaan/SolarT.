'use client';

import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

// ----------------------------------------------------------------------------
// Types
// ----------------------------------------------------------------------------

export interface Step {
    id: string;
    title: string;
    description?: string;
}

export interface StepperProps {
    steps: Step[];
    currentStep: number;
    onStepClick?: (stepIndex: number) => void;
    orientation?: 'horizontal' | 'vertical';
    allowClickNavigation?: boolean;
    className?: string;
}

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------

export function Stepper({
    steps,
    currentStep,
    onStepClick,
    orientation = 'horizontal',
    allowClickNavigation = false,
    className,
}: StepperProps) {
    const isHorizontal = orientation === 'horizontal';

    const handleStepClick = (index: number) => {
        if (allowClickNavigation && onStepClick && index < currentStep) {
            onStepClick(index);
        }
    };

    return (
        <nav
            aria-label="Progress"
            className={cn(
                isHorizontal ? 'w-full' : 'flex flex-col',
                className
            )}
        >
            <ol
                role="list"
                className={cn(
                    'flex',
                    isHorizontal ? 'items-center justify-between' : 'flex-col space-y-4'
                )}
            >
                {steps.map((step, index) => {
                    const isCompleted = index < currentStep;
                    const isCurrent = index === currentStep;
                    const isClickable = allowClickNavigation && index < currentStep;

                    return (
                        <li
                            key={step.id}
                            className={cn(
                                'relative',
                                isHorizontal && index !== steps.length - 1 && 'flex-1'
                            )}
                        >
                            {/* Connector Line - Horizontal */}
                            {isHorizontal && index !== steps.length - 1 && (
                                <div
                                    className="absolute top-5 left-[calc(50%+20px)] w-[calc(100%-40px)] h-0.5"
                                    aria-hidden="true"
                                >
                                    <div
                                        className={cn(
                                            'h-full transition-colors duration-300',
                                            isCompleted ? 'bg-blue-600' : 'bg-gray-200'
                                        )}
                                    />
                                </div>
                            )}

                            {/* Step Content */}
                            <div
                                className={cn(
                                    'group flex',
                                    isHorizontal ? 'flex-col items-center' : 'items-start gap-4',
                                    isClickable && 'cursor-pointer'
                                )}
                                onClick={() => handleStepClick(index)}
                            >
                                {/* Step Circle */}
                                <div
                                    className={cn(
                                        'relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300',
                                        isCompleted && 'bg-blue-600 border-blue-600',
                                        isCurrent && 'bg-white border-blue-600 ring-4 ring-blue-100',
                                        !isCompleted && !isCurrent && 'bg-white border-gray-300',
                                        isClickable && 'group-hover:border-blue-400'
                                    )}
                                >
                                    {isCompleted ? (
                                        <Check className="w-5 h-5 text-white" />
                                    ) : (
                                        <span
                                            className={cn(
                                                'text-sm font-semibold',
                                                isCurrent ? 'text-blue-600' : 'text-gray-500'
                                            )}
                                        >
                                            {index + 1}
                                        </span>
                                    )}
                                </div>

                                {/* Step Label */}
                                <div
                                    className={cn(
                                        isHorizontal ? 'mt-3 text-center' : ''
                                    )}
                                >
                                    <p
                                        className={cn(
                                            'text-sm font-medium transition-colors',
                                            isCurrent && 'text-blue-600',
                                            isCompleted && 'text-gray-900',
                                            !isCurrent && !isCompleted && 'text-gray-500'
                                        )}
                                    >
                                        {step.title}
                                    </p>
                                    {step.description && (
                                        <p className="text-xs text-gray-400 mt-0.5 max-w-[120px]">
                                            {step.description}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Connector Line - Vertical */}
                            {!isHorizontal && index !== steps.length - 1 && (
                                <div
                                    className="absolute left-5 top-12 w-0.5 h-8"
                                    aria-hidden="true"
                                >
                                    <div
                                        className={cn(
                                            'h-full transition-colors duration-300',
                                            isCompleted ? 'bg-blue-600' : 'bg-gray-200'
                                        )}
                                    />
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

// ----------------------------------------------------------------------------
// Step Indicator (Compact Version)
// ----------------------------------------------------------------------------

export interface StepIndicatorProps {
    currentStep: number;
    totalSteps: number;
    className?: string;
}

export function StepIndicator({ currentStep, totalSteps, className }: StepIndicatorProps) {
    return (
        <div className={cn('flex items-center gap-2', className)}>
            <span className="text-sm font-medium text-blue-600">
                Step {currentStep + 1}
            </span>
            <span className="text-sm text-gray-400">of {totalSteps}</span>
            <div className="flex-1 ml-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                />
            </div>
        </div>
    );
}
