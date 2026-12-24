import { Head, Link } from '@inertiajs/react';
import { Inbox, ArrowUpRight } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FormsProps {
    crm_reference: {
        clients_count: number;
        opportunities_count: number;
    };
}

export default function CmsForms({ crm_reference }: FormsProps) {
    return (
        <>
            <Head title="Formularios y solicitudes - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Inbox}
                    title="Formularios y solicitudes"
                    description="Administración de formularios de contacto, solicitudes de cotización y consultas recibidas desde el sitio público."
                    status="pending"
                    showPublicSiteButton
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Clientes en CRM
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                            <p className="text-3xl font-bold text-foreground">{crm_reference.clients_count}</p>
                            <Link href="/admin/clients" className="inline-flex items-center text-xs font-medium text-primary hover:underline">
                                Ver clientes <ArrowUpRight className="ml-0.5 h-3 w-3" />
                            </Link>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Oportunidades en CRM
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                            <p className="text-3xl font-bold text-foreground">{crm_reference.opportunities_count}</p>
                            <Link href="/admin/opportunities" className="inline-flex items-center text-xs font-medium text-primary hover:underline">
                                Ver oportunidades <ArrowUpRight className="ml-0.5 h-3 w-3" />
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                <CmsPendingNotice
                    stageTitle="Bandeja de solicitudes web en desarrollo"
                    summary="Aquí se centralizarán las consultas enviadas desde los formularios del sitio público y su conversión directa a clientes y oportunidades del CRM."
                    plannedCapabilities={[
                        'Recepción de formularios de contacto y cotización',
                        'Estado de seguimiento (Nueva, Atendida, Convertida)',
                        'Conversión directa a Cliente y Oportunidad en el CRM',
                        'Notificaciones de nuevas solicitudes',
                    ]}
                />
            </div>
        </>
    );
}

CmsForms.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Formularios y solicitudes', href: '/admin/cms/forms' },
    ],
};
