import { Head, Link } from '@inertiajs/react';
import { Layers, Printer, Sparkles, MonitorSmartphone, ArrowUpRight } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface DivisionsProps {
    services_count: number;
}

export default function CmsDivisions({ services_count }: DivisionsProps) {
    const divisions = [
        {
            name: 'Eladora Print',
            subtitle: 'Papelería social y creativa',
            description: 'Tarjetas, invitaciones impresas, etiquetas, stickers, menús, empaques y proyectos especiales.',
            icon: Printer,
        },
        {
            name: 'Eladora Moments',
            subtitle: 'Barra creativa para eventos',
            description: 'Experiencias de personalización en vivo para eventos: Barra Tiny, Barra Signature y Barra Boutique.',
            icon: Sparkles,
        },
        {
            name: 'Eladora Studio',
            subtitle: 'Diseño digital y soluciones creativas',
            description: 'Diseño digital, diseño web, diseño estratégico, invitaciones digitales y consultoría creativa.',
            icon: MonitorSmartphone,
        },
    ];

    return (
        <>
            <Head title="Servicios y divisiones - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Layers}
                    title="Servicios y divisiones"
                    description="Administración de las tres divisiones creativas de Eladora: Eladora Print, Eladora Moments y Eladora Studio."
                    status="pending"
                    action={
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/services">
                                Catálogo base ({services_count}) <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                            </Link>
                        </Button>
                    }
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {divisions.map((div) => {
                        const Icon = div.icon;
                        return (
                            <Card key={div.name}>
                                <CardHeader>
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-2">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <CardTitle translate="no">{div.name}</CardTitle>
                                    <CardDescription>{div.subtitle}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {div.description}
                                    </p>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <CmsPendingNotice
                    stageTitle="Administrador por división en desarrollo"
                    summary="En etapas posteriores podrás editar desde aquí las descripciones, listas de servicios, paquetes e imágenes de cada división publicados en el sitio web."
                    plannedCapabilities={[
                        'Edición de textos e imágenes de cada división',
                        'Gestión de ítems y paquetes por universo',
                        'Ordenamiento visual de tarjetas de servicio',
                        'Enlaces directos a cotización por WhatsApp',
                    ]}
                />
            </div>
        </>
    );
}

CmsDivisions.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Servicios y divisiones', href: '/admin/cms/divisions' },
    ],
};
