import React from 'react';

interface Props {
    amount: number | string | null | undefined;
    currency?: string;
    showSign?: boolean;
    showCurrency?: boolean;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}

export function MoneyDisplay({
    amount,
    currency = 'MXN',
    showSign = false,
    showCurrency = true,
    size,
    className = '',
}: Props) {
    const num = typeof amount === 'number' ? amount : parseFloat(String(amount ?? '0')) || 0;

    // Format strictly as $X,XXX.XX so it is always formatted as desired in Mexico ($ at front, comma for thousands, period for decimals)
    const formattedNumber = Math.abs(num).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    const sign = num < 0 ? '-' : (showSign && num > 0 ? '+' : '');

    const sizeClass = {
        xs: 'text-xs',
        sm: 'text-sm',
        md: 'text-base',
        lg: 'text-lg',
        xl: 'text-2xl',
    }[size || 'md'];

    return (
        <span translate="no" className={`notranslate tabular-nums whitespace-nowrap font-medium ${sizeClass} ${className}`}>
            {sign}${formattedNumber}
            {showCurrency && (
                <span className="text-[0.72em] font-normal opacity-75 ml-1 uppercase">
                    {currency || 'MXN'}
                </span>
            )}
        </span>
    );
}
