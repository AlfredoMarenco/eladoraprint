import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Palette, Save, Globe, Image as ImageIcon } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { CmsMediaPicker } from '@/components/cms/cms-media-picker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function CmsAppearance({ config }: { config: any }) {
    const initial = config?.draft_data || config?.published_data || {};
    const [form, setForm] = useState<Record<string, any>>(initial);
    const [saving, setSaving] = useState(false);
    const [pickerField, setPickerField] = useState<string | null>(null);

    const setField = (k: string, v: any) => setForm((prev) => ({ ...prev, [k]: v }));

    const handleSave = (publish: boolean) => {
        setSaving(true);
        router.post(
            '/admin/cms/appearance/save',
            { data: form, publish },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(publish ? 'Apariencia publicada en el sitio.' : 'Borrador guardado.'),
                onError: () => toast.error('No se pudo guardar la apariencia.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    const colorFields = [
        { key: 'primary_color', label: 'Color primario (Dorado)' },
        { key: 'secondary_color', label: 'Color de botones' },
        { key: 'accent_color', label: 'Color de acento / gradientes' },
        { key: 'bg_color', label: 'Fondo principal' },
        { key: 'surface_color', label: 'Fondo secundario (Tarjetas / Footer)' },
        { key: 'text_color', label: 'Texto principal' },
    ];

    return (
        <>
            <Head title="Identidad y apariencia - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Palette}
                    title="Identidad y apariencia"
                    description="Personaliza logotipos, favicon, colores globales HEX, tipografías y estilos del sitio público eladora.com.mx."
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

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Logotipos y Favicon</CardTitle>
                            <CardDescription>Selecciona desde la biblioteca multimedia o pega una URL.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { key: 'header_logo_url', label: 'Logo del encabezado (Header)' },
                                { key: 'footer_logo_url', label: 'Logo del pie de página (Footer)' },
                                { key: 'favicon_url', label: 'Favicon / Ícono web' },
                            ].map((item) => (
                                <div key={item.key} className="space-y-1.5">
                                    <Label>{item.label}</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={form[item.key] || ''}
                                            onChange={(e) => setField(item.key, e.target.value)}
                                            placeholder="Usa emblema Eladora por defecto si está vacío"
                                        />
                                        <Button type="button" variant="outline" size="icon" onClick={() => setPickerField(item.key)}>
                                            <ImageIcon className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Paleta de Colores (HEX)</CardTitle>
                            <CardDescription>Se aplican automáticamente al publicar.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {colorFields.map((c) => (
                                <div key={c.key} className="space-y-1.5">
                                    <Label className="text-xs">{c.label}</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="color"
                                            value={form[c.key] || '#C99D44'}
                                            onChange={(e) => setField(c.key, e.target.value)}
                                            className="h-9 w-12 p-1 cursor-pointer"
                                        />
                                        <Input
                                            value={form[c.key] || ''}
                                            onChange={(e) => setField(c.key, e.target.value)}
                                            className="font-mono text-xs"
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle>Tipografías y Botones</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-1.5">
                                <Label>Fuente de títulos</Label>
                                <select
                                    value={form.heading_font || 'Playfair Display'}
                                    onChange={(e) => setField('heading_font', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="Playfair Display">Playfair Display</option>
                                    <option value="Cormorant Garamond">Cormorant Garamond</option>
                                    <option value="Google Sans">Google Sans</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Fuente de cuerpo</Label>
                                <select
                                    value={form.body_font || 'Google Sans'}
                                    onChange={(e) => setField('body_font', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="Google Sans">Google Sans</option>
                                    <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Estilo de botones</Label>
                                <select
                                    value={form.button_radius || 'full'}
                                    onChange={(e) => setField('button_radius', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="full">Píldora redondeada</option>
                                    <option value="lg">Bordes suaves</option>
                                    <option value="md">Rectangular clásico</option>
                                </select>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <CmsMediaPicker
                open={pickerField !== null}
                onOpenChange={(o) => !o && setPickerField(null)}
                onSelect={(item) => {
                    if (pickerField) setField(pickerField, item.url);
                }}
            />
        </>
    );
}

CmsAppearance.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Identidad y apariencia', href: '/admin/cms/appearance' },
    ],
};
