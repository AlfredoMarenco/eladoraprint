import { Head, Link } from '@inertiajs/react';
import { SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface WebSettingsProps {
    web_settings: {
        company_name: string;
        company_email: string;
        company_phone: string;
        company_address: string;
        company_website: string;
        company_tagline: string;
    };
}

export default function CmsSettings({ web_settings }: WebSettingsProps) {
    return (
        <>
            <Head title="Configuración web - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={SlidersHorizontal}
                    title="Configuración web"
                    description="Administración de ajustes generales, datos de contacto, redes sociales, integraciones y parámetros del sitio público."
                    status="pending"
                    showPublicSiteButton
                />

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Parámetros actuales compartidos con el sitio público</CardTitle>
                            <CardDescription>
                                Valores reales actuales administrados desde Configuración CRM.
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/crm-settings">
                                Editar en Configuración CRM <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        <div className="rounded-xl border border-border/60 p-3.5">
                            <p className="text-xs text-muted-foreground">Nombre</p>
                            <p className="font-medium text-foreground mt-0.5">{web_settings.company_name}</p>
                        </div>
                        <div className="rounded-xl border border-border/60 p-3.5">
                            <p className="text-xs text-muted-foreground">Correo de contacto</p>
                            <p className="font-medium text-foreground mt-0.5">{web_settings.company_email}</p>
                        </div>
                        <div className="rounded-xl border border-border/60 p-3.5">
                            <p className="text-xs text-muted-foreground">Teléfono / WhatsApp</p>
                            <p className="font-medium text-foreground mt-0.5">{web_settings.company_phone}</p>
                        </div>
                        <div className="rounded-xl border border-border/60 p-3.5">
                            <p className="text-xs text-muted-foreground">Ubicación</p>
                            <p className="font-medium text-foreground mt-0.5">{web_settings.company_address}</p>
                        </div>
                        <div className="rounded-xl border border-border/60 p-3.5">
                            <p className="text-xs text-muted-foreground">Dominio</p>
                            <p className="font-medium text-foreground mt-0.5">{web_settings.company_website}</p>
                        </div>
                        <div className="rounded-xl border border-border/60 p-3.5">
                            <p className="text-xs text-muted-foreground">Tagline</p>
                            <p className="font-medium text-foreground mt-0.5">{web_settings.company_tagline}</p>
                        </div>
                    </CardContent>
                </Card>

                <CmsPendingNotice
                    stageTitle="Ajustes exclusivos del sitio web en desarrollo"
                    summary="En etapas posteriores podrás gestionar aquí enlaces de redes sociales, textos legales y parámetros independientes para eladora.com.mx."
                    plannedCapabilities={[
                        'Enlaces oficiales de Instagram, Facebook y WhatsApp',
                        'Edición del Aviso de Privacidad del sitio público',
                        'Mensajes predeterminados de cotización por división',
                        'Integraciones y scripts externos del sitio web',
                    ]}
                />
            </div>
        </>
    );
}

CmsSettings.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Configuración web', href: '/admin/cms/settings' },
    ],
};
