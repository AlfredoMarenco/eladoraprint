import { Head } from '@inertiajs/react';
import { Megaphone } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';

export default function CmsBanners() {
    return (
        <>
            <Head title="Banners y promociones - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Megaphone}
                    title="Banners y promociones"
                    description="Administración de banners principales, pop-ups, anuncios de temporada y campañas comerciales del sitio público."
                    status="pending"
                    showPublicSiteButton
                />

                <CmsPendingNotice
                    stageTitle="Módulo de banners y campañas pendiente de configuración"
                    summary="Este espacio de trabajo permitirá programar y activar banners promocionales en eladora.com.mx sin necesidad de modificar código."
                    plannedCapabilities={[
                        'Banners principales y cintillos de aviso',
                        'Pop-ups informativos o de temporada',
                        'Programación por fechas de inicio y fin',
                        'Botones de llamada a la acción configurables',
                    ]}
                />
            </div>
        </>
    );
}

CmsBanners.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Banners y promociones', href: '/admin/cms/banners' },
    ],
};
