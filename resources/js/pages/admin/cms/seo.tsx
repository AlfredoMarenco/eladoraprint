import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, Save, Globe, Edit, ExternalLink } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';

export default function CmsSeo({ config, pages, seo_stats }: { config: any; pages: any[]; seo_stats: any }) {
    const initial = config?.draft_data || config?.published_data || {};
    const [form, setForm] = useState<Record<string, any>>(initial);
    const [saving, setSaving] = useState(false);

    const setField = (k: string, v: any) => setForm((prev) => ({ ...prev, [k]: v }));

    const handleSave = (publish: boolean) => {
        setSaving(true);
        router.post(
            '/admin/cms/seo/save',
            { data: form, publish },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(publish ? 'SEO publicado.' : 'Borrador SEO guardado.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <>
            <Head title="SEO y analítica - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Search}
                    title="SEO y analítica"
                    description="Administra títulos SEO, metadescripciones, indexación, sitemap XML y códigos de medición autorizados."
                    showPublicSiteButton
                    action={
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" asChild>
                                <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
                                    Sitemap XML <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                                </a>
                            </Button>
                            <Button variant="outline" size="sm" disabled={saving} onClick={() => handleSave(false)}>
                                <Save className="mr-1.5 h-4 w-4" /> Borrador
                            </Button>
                            <Button size="sm" disabled={saving} onClick={() => handleSave(true)}>
                                <Globe className="mr-1.5 h-4 w-4" /> Publicar
                            </Button>
                        </div>
                    }
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Páginas con SEO</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-emerald-600">{seo_stats.with_description} / {seo_stats.total_pages}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Proyectos indexables</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">{seo_stats.published_projects}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Productos indexables</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold">{seo_stats.active_products}</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>SEO Global y Analítica</CardTitle>
                            <CardDescription>Configuración general de buscadores y medición.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-xs">Título por defecto</Label>
                                <Input value={form.default_title || ''} onChange={(e) => setField('default_title', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Meta descripción por defecto</Label>
                                <Textarea rows={3} value={form.default_description || ''} onChange={(e) => setField('default_description', e.target.value)} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Google Analytics (G-...)</Label>
                                    <Input value={form.ga_measurement_id || ''} onChange={(e) => setField('ga_measurement_id', e.target.value)} placeholder="G-XXXXXXXXXX" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Tag Manager (GTM-...)</Label>
                                    <Input value={form.gtm_container_id || ''} onChange={(e) => setField('gtm_container_id', e.target.value)} placeholder="GTM-XXXXXXX" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Meta Pixel ID</Label>
                                    <Input value={form.meta_pixel_id || ''} onChange={(e) => setField('meta_pixel_id', e.target.value)} />
                                </div>
                            </div>
                            <label className="flex items-center gap-2 text-xs pt-2">
                                <Checkbox checked={form.allow_indexing !== false} onCheckedChange={(c) => setField('allow_indexing', c === true)} />
                                Permitir indexación en buscadores (robots.txt)
                            </label>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Metadatos por página</CardTitle>
                        </CardHeader>
                        <CardContent className="divide-y">
                            {pages.map((p) => (
                                <div key={p.id} className="flex items-center justify-between py-2.5 gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium">{p.title}</p>
                                        <p className="text-xs text-muted-foreground truncate">{p.seo_description || 'Sin descripción SEO'}</p>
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
                        </CardContent>
                    </Card>
                </div>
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
