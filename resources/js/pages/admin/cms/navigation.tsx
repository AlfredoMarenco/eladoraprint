import { Head } from '@inertiajs/react';
import { Compass, ExternalLink } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface NavigationProps {
    published_pages_count: number;
    active_routes: Array<{
        label: string;
        href: string;
        location: string;
    }>;
}

export default function CmsNavigation({ published_pages_count, active_routes }: NavigationProps) {
    return (
        <>
            <Head title="Menús y navegación - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Compass}
                    title="Menús y navegación"
                    description="Administración del encabezado, menú principal, submenús, navegación móvil y pie de página del sitio público."
                    status="pending"
                    showPublicSiteButton
                />

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Estructura actual de navegación pública</CardTitle>
                            <CardDescription>
                                Enlaces activos actualmente en eladora.com.mx ({published_pages_count} páginas dinámicas publicadas).
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y divide-border/60">
                            {active_routes.map((route) => (
                                <div key={route.label} className="flex items-center justify-between py-3 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-foreground">{route.label}</p>
                                        <p className="text-xs text-muted-foreground">{route.location}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Badge variant="outline" className="font-mono text-xs">
                                            {route.href}
                                        </Badge>
                                        <a
                                            href={route.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary hover:opacity-80"
                                            aria-label={`Abrir ${route.label}`}
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <CmsPendingNotice
                    stageTitle="Editor de menús y pie de página en desarrollo"
                    summary="En etapas posteriores podrás reordenar enlaces, crear submenús y editar los textos del pie de página directamente desde aquí."
                    plannedCapabilities={[
                        'Editor de menú principal y botones de acción',
                        'Configuración de submenús desplegables',
                        'Personalización de menú móvil',
                        'Gestión de columnas y enlaces del footer',
                    ]}
                />
            </div>
        </>
    );
}

CmsNavigation.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Menús y navegación', href: '/admin/cms/navigation' },
    ],
};
