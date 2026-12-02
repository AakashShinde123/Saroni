'use client';

import { Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: 1 | 2 | 3;
  completedSteps: number[];
}

const steps = [
  { number: 1, label: 'Address' },
  { number: 2, label: 'Payment' },
  { number: 3, label: 'Confirmation' },
];

export function StepIndicator({ currentStep, completedSteps }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center w-full mb-8">
      {steps.map((step, index) => {
        const isCompleted = completedSteps.includes(step.number);
        const isActive = currentStep === step.number;
        const isUpcoming = !isCompleted && !isActive;

        return (
          <div key={step.number} className="flex items-center">
            {/* Step circle + label */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative">
                {/* Pulse ring for active step */}
                {isActive && (
                  <span className="absolute inset-0 rounded-full border-2 border-gold animate-gold-pulse" />
                )}
                <div
                  className={[
                    'w-9 h-9 rounded-full flex items-center justify-center font-sans font-semibold text-sm transition-all duration-300',
                    isCompleted
                      ? 'bg-gold text-white'
                      : isActive
                      ? 'bg-white border-2 border-gold text-gold'
                      : 'bg-white border-2 border-border text-muted',
                  ].join(' ')}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
                  ) : (
                    step.number
                  )}
                </div>
              </div>
              <span
                className={[
                  'text-xs font-sans font-medium whitespace-nowrap',
                  isCompleted || isActive ? 'text-gold' : 'text-muted',
                ].join(' ')}
              >
                {step.label}
              </span>
            </div>

            {/* Connector line (not after last step) */}
            {index < steps.length - 1 && (
              <div className="w-16 sm:w-24 h-px mx-2 mb-5 flex-shrink-0">
                <div
                  className={[
                    'h-full transition-colors duration-300',
                    isCompleted ? 'bg-gold' : 'bg-border',
                  ].join(' ')}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
