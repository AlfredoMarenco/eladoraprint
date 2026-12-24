import { Head, Link } from '@inertiajs/react';
import { Palette, ArrowUpRight } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AppearanceProps {
    identity: {
        company_name: string;
        company_tagline: string;
        document_logo_url: string;
        panel_logo_url: string;
        has_custom_document_logo: boolean;
        has_custom_panel_logo: boolean;
    };
}

export default function CmsAppearance({ identity }: AppearanceProps) {
    return (
        <>
            <Head title="Identidad y apariencia - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Palette}
                    title="Identidad y apariencia"
                    description="Administración global de logotipos, favicon, paleta de colores, tipografías y estilos visuales del sitio público eladora.com.mx."
                    status="pending"
                    showPublicSiteButton
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Logotipos actuales registrados</CardTitle>
                            <CardDescription>
                                Recursos cargados actualmente en Configuración CRM.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-xl border border-border p-4 bg-muted/20 flex flex-col items-center gap-2">
                                    <img
                                        src={identity.panel_logo_url}
                                        alt="Logo del panel"
                                        className="h-14 w-auto object-contain"
                                    />
                                    <span className="text-xs text-muted-foreground">Logo del panel</span>
                                </div>
                                <div className="rounded-xl border border-border p-4 bg-muted/20 flex flex-col items-center gap-2">
                                    <img
                                        src={identity.document_logo_url}
                                        alt="Logo de documentos"
                                        className="h-14 w-auto object-contain"
                                    />
                                    <span className="text-xs text-muted-foreground">Logo de documentos</span>
                                </div>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/admin/crm-settings">
                                    Administrar logos actuales en Configuración CRM
                                    <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Identidad de marca activa</CardTitle>
                            <CardDescription>Referencia actual de nombre y lema institucional.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div>
                                <p className="text-xs text-muted-foreground">Nombre comercial</p>
                                <p className="font-semibold text-foreground">{identity.company_name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Tagline</p>
                                <p className="font-medium text-foreground">{identity.company_tagline}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <CmsPendingNotice
                    stageTitle="Personalizador visual del sitio público en desarrollo"
                    summary="Esta sección centralizará la apariencia exclusiva de eladora.com.mx sin requerir cambios en el código fuente."
                    plannedCapabilities={[
                        'Carga de logotipo exclusivo para cabecera y footer web',
                        'Gestión de favicon e íconos web',
                        'Selector de paleta de colores y gradientes del sitio público',
                        'Configuración de tipografías y estilos de botones',
                    ]}
                />
            </div>
        </>
    );
}

CmsAppearance.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Identidad y apariencia', href: '/admin/cms/appearance' },
    ],
};
