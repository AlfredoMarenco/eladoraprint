import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function formatCrmDate(
    dateStr?: string | null,
    options?: Intl.DateTimeFormatOptions
): string {
    if (!dateStr) return '';
    try {
        const str = String(dateStr).trim();
        // Handle ISO date or YYYY-MM-DD safely in UTC without day shift
        const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
        const d = isoMatch
            ? new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])))
            : new Date(str);
        if (isNaN(d.getTime())) return str;
        return d.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
            ...options,
        });
    } catch {
        return dateStr || '';
    }
}

export function formatMoney(amount: number | string | null | undefined): string {
    const num = typeof amount === 'number' ? amount : parseFloat(String(amount ?? '0')) || 0;
    return `$${Math.abs(num).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} MXN`;
}
