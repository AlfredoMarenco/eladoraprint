import { Head } from '@inertiajs/react';
import { FolderOpen } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MediaProps {
    media_stats: {
        project_images: number;
        product_images: number;
        projects_with_cover: number;
    };
}

export default function CmsMedia({ media_stats }: MediaProps) {
    return (
        <>
            <Head title="Biblioteca multimedia - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={FolderOpen}
                    title="Biblioteca multimedia"
                    description="Administración centralizada de fotografías, videos, documentos, íconos y recursos gráficos reutilizables."
                    status="pending"
                    showPublicSiteButton
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Imágenes de proyectos
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-foreground">{media_stats.project_images}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Imágenes de productos
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-foreground">{media_stats.product_images}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Portadas de portafolio
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-foreground">{media_stats.projects_with_cover}</p>
                        </CardContent>
                    </Card>
                </div>

                <CmsPendingNotice
                    stageTitle="Gestor centralizado de archivos en desarrollo"
                    summary="Actualmente las imágenes se cargan de forma individual dentro de Proyectos y Productos. Próximamente tendrás aquí una galería unificada reutilizable."
                    plannedCapabilities={[
                        'Carga múltiple de fotografías e íconos',
                        'Organización por carpetas (Print, Moments, Studio)',
                        'Reutilización de imágenes en páginas y banners',
                        'Vista previa y optimización automática',
                    ]}
                />
            </div>
        </>
    );
}

CmsMedia.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Biblioteca multimedia', href: '/admin/cms/media' },
    ],
};
