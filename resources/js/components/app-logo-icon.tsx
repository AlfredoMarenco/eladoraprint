import { usePage } from '@inertiajs/react';
import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon(props: ImgHTMLAttributes<HTMLImageElement>) {
    const page = usePage<{ crm_settings?: { panel_logo_url?: string } }>();
    const panelLogoUrl = page.props.crm_settings?.panel_logo_url || '/images/logo.png';

    return (
        <img {...props} src={props.src || panelLogoUrl} alt={props.alt || 'Logo'} />
    );
}
