import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Megaphone, Plus, Trash2, Save, Image as ImageIcon } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { CmsMediaPicker } from '@/components/cms/cms-media-picker';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';

export default function CmsBanners({ banners }: { banners: any[] }) {
    const [form, setForm] = useState({
        id: null as number | null,
        title: '',
        subtitle: '',
        banner_type: 'top_bar',
        image_url: '',
        cta_label: '',
        cta_url: '',
        bg_color: '#FFE8B6',
        text_color: '#1F1B16',
        button_color: '#E5C37C',
        placement: 'all',
        show_desktop: true,
        show_tablet: true,
        show_mobile: true,
        is_active: true,
    });
    const [pickerOpen, setPickerOpen] = useState(false);

    const resetForm = () =>
        setForm({
            id: null,
            title: '',
            subtitle: '',
            banner_type: 'top_bar',
            image_url: '',
            cta_label: '',
            cta_url: '',
            bg_color: '#FFE8B6',
            text_color: '#1F1B16',
            button_color: '#E5C37C',
            placement: 'all',
            show_desktop: true,
            show_tablet: true,
            show_mobile: true,
            is_active: true,
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (form.id) {
            router.post(`/admin/cms/banners/${form.id}`, { ...form, _method: 'PUT' }, {
                onSuccess: () => {
                    toast.success('Banner actualizado.');
                    resetForm();
                },
            });
        } else {
            router.post('/admin/cms/banners', form, {
                onSuccess: () => {
                    toast.success('Banner creado.');
                    resetForm();
                },
            });
        }
    };

    return (
        <>
            <Head title="Banners y promociones - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Megaphone}
                    title="Banners y promociones"
                    description="Crea cintillos superiores, banners y pop-ups promocionales con colores HEX, vigencia y visibilidad."
                    showPublicSiteButton
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <Card className="lg:col-span-5">
                        <CardHeader>
                            <CardTitle>{form.id ? 'Editar banner' : 'Nuevo banner / anuncio'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Título *</Label>
                                    <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Subtítulo</Label>
                                    <Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Tipo</Label>
                                        <select
                                            value={form.banner_type}
                                            onChange={(e) => setForm({ ...form, banner_type: e.target.value })}
                                            className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                        >
                                            <option value="top_bar">Barra superior</option>
                                            <option value="popup">Pop-up flotante</option>
                                            <option value="inline_banner">Banner interno</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Ubicación</Label>
                                        <select
                                            value={form.placement}
                                            onChange={(e) => setForm({ ...form, placement: e.target.value })}
                                            className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                        >
                                            <option value="all">Todo el sitio</option>
                                            <option value="home">Solo Inicio</option>
                                            <option value="shop">Solo Tienda</option>
                                            <option value="portfolio">Solo Portafolio</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Imagen (opcional para pop-up)</Label>
                                    <div className="flex gap-1.5">
                                        <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
                                        <Button type="button" variant="outline" size="icon" onClick={() => setPickerOpen(true)}>
                                            <ImageIcon className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Texto botón</Label>
                                        <Input value={form.cta_label} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Enlace botón</Label>
                                        <Input value={form.cta_url} onChange={(e) => setForm({ ...form, cta_url: e.target.value })} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Fondo</Label>
                                        <Input type="color" value={form.bg_color} onChange={(e) => setForm({ ...form, bg_color: e.target.value })} className="h-9 p-1" />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Texto</Label>
                                        <Input type="color" value={form.text_color} onChange={(e) => setForm({ ...form, text_color: e.target.value })} className="h-9 p-1" />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Botón</Label>
                                        <Input type="color" value={form.button_color} onChange={(e) => setForm({ ...form, button_color: e.target.value })} className="h-9 p-1" />
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 pt-2">
                                    <label className="flex items-center gap-2 text-xs">
                                        <Checkbox checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c === true })} />
                                        Activo
                                    </label>
                                    <label className="flex items-center gap-2 text-xs">
                                        <Checkbox checked={form.show_desktop} onCheckedChange={(c) => setForm({ ...form, show_desktop: c === true })} />
                                        Desktop
                                    </label>
                                    <label className="flex items-center gap-2 text-xs">
                                        <Checkbox checked={form.show_mobile} onCheckedChange={(c) => setForm({ ...form, show_mobile: c === true })} />
                                        Móvil
                                    </label>
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <Button type="submit" size="sm" className="flex-1">
                                        {form.id ? <Save className="mr-1.5 h-4 w-4" /> : <Plus className="mr-1.5 h-4 w-4" />}
                                        {form.id ? 'Actualizar' : 'Crear banner'}
                                    </Button>
                                    {form.id && (
                                        <Button type="button" variant="outline" size="sm" onClick={resetForm}>
                                            Cancelar
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-7">
                        <CardHeader>
                            <CardTitle>Banners registrados ({banners.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {banners.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-8 text-center">No hay banners creados todavía.</p>
                            ) : (
                                banners.map((b) => (
                                    <div key={b.id} className="flex items-center justify-between gap-3 border rounded-xl p-4">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold text-sm truncate">{b.title}</p>
                                                <Badge variant={b.is_active ? 'default' : 'secondary'}>
                                                    {b.is_active ? 'Activo' : 'Inactivo'}
                                                </Badge>
                                                <Badge variant="outline" className="text-[10px]">{b.banner_type}</Badge>
                                            </div>
                                            {b.subtitle && <p className="text-xs text-muted-foreground truncate mt-1">{b.subtitle}</p>}
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Button variant="outline" size="sm" onClick={() => setForm(b)}>
                                                Editar
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-destructive"
                                                onClick={() => {
                                                    if (confirm('¿Eliminar este banner?')) {
                                                        router.post(`/admin/cms/banners/${b.id}`, { _method: 'DELETE' });
                                                    }
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <CmsMediaPicker
                open={pickerOpen}
                onOpenChange={setPickerOpen}
                onSelect={(item) => setForm({ ...form, image_url: item.url })}
            />
        </>
    );
}

CmsBanners.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Banners y promociones', href: '/admin/cms/banners' },
    ],
};
