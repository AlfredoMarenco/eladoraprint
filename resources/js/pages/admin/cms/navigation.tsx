import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Compass, Save, Globe, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function CmsNavigation({ config }: { config: any }) {
    const initial = config?.draft_data || config?.published_data || {};
    const [form, setForm] = useState<Record<string, any>>(initial);
    const [saving, setSaving] = useState(false);

    const menuItems: Array<any> = form.menu_items || [];
    const footerLinks: Array<any> = form.footer_links || [];

    const setField = (k: string, v: any) => setForm((prev) => ({ ...prev, [k]: v }));

    const handleSave = (publish: boolean) => {
        setSaving(true);
        router.post(
            '/admin/cms/navigation/save',
            { data: form, publish },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(publish ? 'Navegación publicada en el sitio.' : 'Borrador guardado.'),
                onError: () => toast.error('No se pudo guardar la navegación.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    const moveMenuItem = (idx: number, dir: -1 | 1) => {
        const target = idx + dir;
        if (target < 0 || target >= menuItems.length) return;
        const copy = [...menuItems];
        const [item] = copy.splice(idx, 1);
        copy.splice(target, 0, item);
        setField('menu_items', copy);
    };

    return (
        <>
            <Head title="Menús y navegación - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Compass}
                    title="Menús y navegación"
                    description="Administra el menú principal, enlaces internos o externos, botón destacado del encabezado y pie de página."
                    showPublicSiteButton
                    action={
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" disabled={saving} onClick={() => handleSave(false)}>
                                <Save className="mr-1.5 h-4 w-4" /> Guardar borrador
                            </Button>
                            <Button size="sm" disabled={saving} onClick={() => handleSave(true)}>
                                <Globe className="mr-1.5 h-4 w-4" /> Publicar cambios
                            </Button>
                        </div>
                    }
                />

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Menú Principal (Header)</CardTitle>
                            <CardDescription>Ordena, edita o agrega enlaces del encabezado.</CardDescription>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                setField('menu_items', [
                                    ...menuItems,
                                    { id: `nav-${Date.now()}`, label: 'Nuevo enlace', href: '/', new_tab: false, children: [] },
                                ])
                            }
                        >
                            <Plus className="mr-1.5 h-4 w-4" /> Agregar enlace
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {menuItems.map((item, idx) => (
                            <div key={item.id || idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center border rounded-lg p-3">
                                <div className="md:col-span-4">
                                    <Input
                                        value={item.label}
                                        onChange={(e) => {
                                            const next = [...menuItems];
                                            next[idx] = { ...item, label: e.target.value };
                                            setField('menu_items', next);
                                        }}
                                        placeholder="Etiqueta"
                                    />
                                </div>
                                <div className="md:col-span-5">
                                    <Input
                                        value={item.href}
                                        onChange={(e) => {
                                            const next = [...menuItems];
                                            next[idx] = { ...item, href: e.target.value };
                                            setField('menu_items', next);
                                        }}
                                        placeholder="/ruta o https://..."
                                    />
                                </div>
                                <div className="md:col-span-3 flex items-center justify-end gap-1">
                                    <Button variant="ghost" size="icon" onClick={() => moveMenuItem(idx, -1)}>
                                        <ArrowUp className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => moveMenuItem(idx, 1)}>
                                        <ArrowDown className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive"
                                        onClick={() => setField('menu_items', menuItems.filter((_, i) => i !== idx))}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Botón CTA del Encabezado</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label>Texto del botón</Label>
                                <Input value={form.header_cta_label || ''} onChange={(e) => setField('header_cta_label', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label>Enlace del botón</Label>
                                <Input value={form.header_cta_href || ''} onChange={(e) => setField('header_cta_href', e.target.value)} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Pie de Página (Footer)</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label>Título del Footer</Label>
                                <Input value={form.footer_headline || ''} onChange={(e) => setField('footer_headline', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label>Botón principal del Footer</Label>
                                <Input value={form.footer_cta_label || ''} onChange={(e) => setField('footer_cta_label', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label>Etiqueta de Aviso Legal</Label>
                                <Input value={form.privacy_label || ''} onChange={(e) => setField('privacy_label', e.target.value)} />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Enlaces del Footer</CardTitle>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setField('footer_links', [...footerLinks, { label: 'Nuevo enlace', href: '/' }])}
                        >
                            <Plus className="mr-1.5 h-4 w-4" /> Agregar
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {footerLinks.map((fl, idx) => (
                            <div key={idx} className="flex gap-2 items-center">
                                <Input
                                    value={fl.label}
                                    onChange={(e) => {
                                        const next = [...footerLinks];
                                        next[idx] = { ...fl, label: e.target.value };
                                        setField('footer_links', next);
                                    }}
                                />
                                <Input
                                    value={fl.href}
                                    onChange={(e) => {
                                        const next = [...footerLinks];
                                        next[idx] = { ...fl, href: e.target.value };
                                        setField('footer_links', next);
                                    }}
                                />
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive"
                                    onClick={() => setField('footer_links', footerLinks.filter((_, i) => i !== idx))}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </CardContent>
                </Card>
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
