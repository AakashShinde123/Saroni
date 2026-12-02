import { Check } from 'lucide-react';

const STEPS = [
  { key: 'PENDING', label: 'Ordered' },
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
] as const;

// Map backend statuses to timeline step keys
const STATUS_TO_STEP: Record<string, string> = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'CONFIRMED',
  SHIPPED: 'SHIPPED',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
};

interface OrderTimelineProps {
  currentStatus: string;
  timestamps?: Partial<Record<string, string>>;
}

export function OrderTimeline({ currentStatus, timestamps = {} }: OrderTimelineProps) {
  const mappedStatus = STATUS_TO_STEP[currentStatus] ?? 'PENDING';
  const currentIndex = STEPS.findIndex((s) => s.key === mappedStatus);

  return (
    <ol className="relative flex flex-col gap-0">
      {STEPS.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === STEPS.length - 1;
        const ts = timestamps[step.key];

        return (
          <li key={step.key} className="flex items-start gap-4">
            {/* Dot + line column */}
            <div className="flex flex-col items-center shrink-0" style={{ width: 28 }}>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                  isCompleted
                    ? 'bg-gold border-gold'
                    : 'bg-white border-border'
                } ${isCurrent ? 'ring-4 ring-gold/20' : ''}`}
              >
                {isCompleted && <Check size={13} className="text-white" strokeWidth={3} />}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 my-1 min-h-[28px] transition-colors duration-300 ${
                    index < currentIndex ? 'bg-forest' : 'bg-border'
                  }`}
                />
              )}
            </div>

            {/* Label column */}
            <div className={`pb-6 ${isLast ? 'pb-0' : ''}`}>
              <p
                className={`font-sans text-sm font-medium leading-[28px] ${
                  isCompleted ? 'text-charcoal' : 'text-muted'
                }`}
              >
                {step.label}
              </p>
              {ts && (
                <p className="text-xs text-stone mt-0.5">
                  {new Date(ts).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
