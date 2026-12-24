import { cn } from '@/lib/utils';

interface CrownProps {
    className?: string;
}

/**
 * Vector emblem of Eladora's signature crown/lotus mark.
 * Renders cleanly on any light or gradient background without rectangular clipping.
 */
export function EladoraCrownMark({ className }: CrownProps) {
    return (
        <svg
            viewBox="0 0 120 104"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={cn('text-[#C99D44]', className)}
            aria-hidden="true"
        >
            {/* Three floating pearls */}
            <circle cx="24" cy="24" r="5" stroke="currentColor" strokeWidth="4" />
            <circle cx="60" cy="14" r="5.5" stroke="currentColor" strokeWidth="4" />
            <circle cx="96" cy="24" r="5" stroke="currentColor" strokeWidth="4" />

            {/* Left petal loop */}
            <path
                d="M27 64 C22 44, 34 32, 46 42 C53 48, 49 60, 41 59 C35 58, 36 47, 45 45"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Center tall arch */}
            <path
                d="M45 64 C47 36, 53 26, 60 26 C67 26, 73 36, 75 64"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Right petal loop */}
            <path
                d="M93 64 C98 44, 86 32, 74 42 C67 48, 71 60, 79 59 C85 58, 84 47, 75 45"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* Curved smile base with signature bottom loop */}
            <path
                d="M15 68 C31 92, 56 96, 66 86 C71 81, 67 74, 60 74 C53 74, 49 81, 54 86 C64 96, 89 92, 105 68"
                stroke="currentColor"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

interface WordmarkProps {
    stacked?: boolean;
    className?: string;
    crownClassName?: string;
    textClassName?: string;
}

export function EladoraWordmark({
    stacked = false,
    className,
    crownClassName,
    textClassName,
}: WordmarkProps) {
    return (
        <div
            className={cn(
                'inline-flex items-center',
                stacked ? 'flex-col gap-1.5' : 'flex-row gap-2.5',
                className,
            )}
        >
            <EladoraCrownMark
                className={cn(
                    stacked ? 'h-12 w-14' : 'h-7 w-8',
                    crownClassName,
                )}
            />
            <span
                translate="no"
                className={cn(
                    'font-sans font-light tracking-[0.06em] text-[#C99D44] lowercase select-none',
                    stacked ? 'text-2xl' : 'text-xl',
                    textClassName,
                )}
            >
                eladora
            </span>
        </div>
    );
}

export function buildWhatsAppUrl(phone: string | undefined, message: string): string {
    const rawDigits = (phone || '9993096360').replace(/\D/g, '');
    const normalized = rawDigits.length === 10 ? `52${rawDigits}` : rawDigits || '529993096360';
    return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
