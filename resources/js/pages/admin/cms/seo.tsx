import { Head, Link } from '@inertiajs/react';
import { Search, Edit } from 'lucide-react';
import { CmsPageHeader, CmsPendingNotice } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SeoProps {
    pages: Array<{
        id: number;
        title: string;
        slug: string;
        seo_description: string | null;
        is_published: boolean;
    }>;
    seo_stats: {
        total_pages: number;
        with_description: number;
        without_description: number;
    };
}

export default function CmsSeo({ pages, seo_stats }: SeoProps) {
    return (
        <>
            <Head title="SEO y analítica - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Search}
                    title="SEO y analítica"
                    description="Administración de metadatos, posicionamiento, indexación y futuras integraciones de medición del tráfico web."
                    status="pending"
                    showPublicSiteButton
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Páginas totales</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-foreground">{seo_stats.total_pages}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Con descripción SEO</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-emerald-600">{seo_stats.with_description}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Sin descripción SEO</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-amber-600">{seo_stats.without_description}</p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Estado actual de metadatos por página</CardTitle>
                        <CardDescription>Puedes editar la descripción SEO individual desde cada página.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {pages.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-6 text-center">No hay páginas registradas.</p>
                        ) : (
                            <div className="divide-y divide-border/60">
                                {pages.map((p) => (
                                    <div key={p.id} className="flex items-center justify-between py-3 gap-4">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-foreground">{p.title}</p>
                                            <p className="text-xs text-muted-foreground truncate">
                                                {p.seo_description || 'Sin descripción SEO configurada'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Badge variant={p.seo_description ? 'default' : 'secondary'}>
                                                {p.seo_description ? 'Completa' : 'Pendiente'}
                                            </Badge>
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/admin/pages/${p.id}/edit`}>
                                                    <Edit className="mr-1.5 h-3.5 w-3.5" /> Editar
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <CmsPendingNotice
                    stageTitle="Analítica e indexación global en desarrollo"
                    summary="En etapas posteriores podrás conectar Google Analytics, Search Console y etiquetas Open Graph globales desde este panel."
                    plannedCapabilities={[
                        'Metadatos Open Graph globales',
                        'Integración con Google Analytics / Tag Manager',
                        'Control de indexación y sitemap',
                        'Verificación de dominio y Search Console',
                    ]}
                />
            </div>
        </>
    );
}

CmsSeo.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'SEO y analítica', href: '/admin/cms/seo' },
    ],
};
