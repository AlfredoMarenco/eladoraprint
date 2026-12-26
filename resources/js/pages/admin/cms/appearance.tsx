import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Palette, Save, Globe, UploadCloud, Trash2 } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { CmsMediaField } from '@/components/cms/cms-media-field';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const GOOGLE_HEADING_FONTS = [
    'Playfair Display',
    'Cormorant Garamond',
    'Lora',
    'Libre Baskerville',
    'Cinzel',
    'DM Serif Display',
    'Merriweather',
    'Google Sans',
    'Plus Jakarta Sans',
    'Montserrat',
    'Poppins',
    'Inter',
];

const GOOGLE_BODY_FONTS = [
    'Google Sans',
    'Plus Jakarta Sans',
    'Montserrat',
    'Poppins',
    'Inter',
    'Raleway',
    'Lato',
    'Lora',
];

export default function CmsAppearance({ config }: { config: any }) {
    const initial = config?.draft_data || config?.published_data || {};
    const [form, setForm] = useState<Record<string, any>>(initial);
    const [saving, setSaving] = useState(false);

    // Custom font uploader state
    const [fontFamily, setFontFamily] = useState('');
    const [fontWeight, setFontWeight] = useState('400');
    const [fontStyle, setFontStyle] = useState<'normal' | 'italic'>('normal');
    const [fontFile, setFontFile] = useState<File | null>(null);
    const [uploadingFont, setUploadingFont] = useState(false);

    const setField = (k: string, v: any) => setForm((prev) => ({ ...prev, [k]: v }));
    const customFonts: Array<any> = Array.isArray(form.custom_fonts) ? form.custom_fonts : [];

    const allHeadingFonts = Array.from(
        new Set([...GOOGLE_HEADING_FONTS, ...customFonts.map((f) => f.family)]),
    );
    const allBodyFonts = Array.from(
        new Set([...GOOGLE_BODY_FONTS, ...customFonts.map((f) => f.family)]),
    );

    const handleSave = (publish: boolean) => {
        setSaving(true);
        router.post(
            '/admin/cms/appearance/save',
            { data: form, publish },
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(publish ? 'Identidad y apariencia publicadas en el sitio.' : 'Borrador guardado.'),
                onError: () => toast.error('No se pudo guardar la apariencia.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    const handleUploadCustomFont = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!fontFile || !fontFamily.trim()) return;
        setUploadingFont(true);
        try {
            const fd = new FormData();
            fd.append('file', fontFile);
            fd.append('family', fontFamily.trim());
            fd.append('weight', fontWeight);
            fd.append('style', fontStyle);

            const csrf =
                document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ||
                decodeURIComponent(
                    document.cookie
                        .split('; ')
                        .find((r) => r.startsWith('XSRF-TOKEN='))
                        ?.split('=')[1] || '',
                );

            const res = await fetch('/admin/cms/appearance/upload-font', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                },
                body: fd,
            });
            const json = await res.json();
            if (res.ok) {
                setField('custom_fonts', [...customFonts, json]);
                setFontFamily('');
                setFontFile(null);
                toast.success(`Fuente "${json.family}" cargada. Ya puedes seleccionarla arriba y publicar.`);
            } else {
                toast.error(json.message || 'No se pudo cargar la fuente.');
            }
        } catch {
            toast.error('Error al subir la fuente.');
        } finally {
            setUploadingFont(false);
        }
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
                    description="Administra logotipos en todas sus ubicaciones, favicon, fuentes personalizadas, tipografías y colores globales HEX."
                    showPublicSiteButton
                    action={
                        <div className="flex flex-wrap items-center gap-2">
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
                    {/* Central de Logotipos */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Central de Logotipos y Favicon</CardTitle>
                            <CardDescription>
                                Reemplaza o desasigna cada ubicación de forma independiente.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                                <div className="sm:col-span-3">
                                    <CmsMediaField
                                        label="Logo Encabezado (Desktop)"
                                        value={form.header_logo_url || ''}
                                        onChange={(u) => setField('header_logo_url', u)}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">Alto (px)</Label>
                                    <Input
                                        type="number"
                                        min={24}
                                        max={120}
                                        value={form.header_logo_height ?? 44}
                                        onChange={(e) => setField('header_logo_height', Number(e.target.value))}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                                <div className="sm:col-span-3">
                                    <CmsMediaField
                                        label="Logo Navegación Móvil"
                                        value={form.mobile_logo_url || ''}
                                        onChange={(u) => setField('mobile_logo_url', u)}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">Alto (px)</Label>
                                    <Input
                                        type="number"
                                        min={24}
                                        max={100}
                                        value={form.mobile_logo_height ?? 36}
                                        onChange={(e) => setField('mobile_logo_height', Number(e.target.value))}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                                <div className="sm:col-span-3">
                                    <CmsMediaField
                                        label="Logo Hero Principal"
                                        value={form.hero_logo_url || ''}
                                        onChange={(u) => setField('hero_logo_url', u)}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">Alto (px)</Label>
                                    <Input
                                        type="number"
                                        min={40}
                                        max={180}
                                        value={form.hero_logo_height ?? 96}
                                        onChange={(e) => setField('hero_logo_height', Number(e.target.value))}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                                <div className="sm:col-span-3">
                                    <CmsMediaField
                                        label="Logo Pie de Página (Footer)"
                                        value={form.footer_logo_url || ''}
                                        onChange={(u) => setField('footer_logo_url', u)}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[11px]">Alto (px)</Label>
                                    <Input
                                        type="number"
                                        min={32}
                                        max={140}
                                        value={form.footer_logo_height ?? 56}
                                        onChange={(e) => setField('footer_logo_height', Number(e.target.value))}
                                    />
                                </div>
                            </div>

                            <CmsMediaField
                                label="Favicon (Ícono de pestaña del navegador)"
                                value={form.favicon_url || ''}
                                onChange={(u) => setField('favicon_url', u)}
                            />
                        </CardContent>
                    </Card>

                    {/* Paleta de Colores */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Paleta de Colores (HEX)</CardTitle>
                            <CardDescription>Se aplican al sitio público al publicar.</CardDescription>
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

                    {/* Tipografías */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Tipografías del Sitio Público</CardTitle>
                            <CardDescription>Configura fuentes independientes por elemento.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs">Fuente de Títulos</Label>
                                <select
                                    value={form.heading_font || 'Playfair Display'}
                                    onChange={(e) => setField('heading_font', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {allHeadingFonts.map((f) => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Fuente de Textos</Label>
                                <select
                                    value={form.body_font || 'Google Sans'}
                                    onChange={(e) => setField('body_font', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {allBodyFonts.map((f) => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Fuente de Navegación</Label>
                                <select
                                    value={form.nav_font || form.body_font || 'Google Sans'}
                                    onChange={(e) => setField('nav_font', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {allBodyFonts.map((f) => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs">Fuente de Botones</Label>
                                <select
                                    value={form.button_font || form.body_font || 'Google Sans'}
                                    onChange={(e) => setField('button_font', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {allBodyFonts.map((f) => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Fuentes Personalizadas */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Cargar Fuentes Personalizadas</CardTitle>
                            <CardDescription>Soporta WOFF2, WOFF, TTF y OTF.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form onSubmit={handleUploadCustomFont} className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <Input
                                        required
                                        value={fontFamily}
                                        onChange={(e) => setFontFamily(e.target.value)}
                                        placeholder="Nombre (ej. MiFuente)"
                                        className="sm:col-span-2"
                                    />
                                    <select
                                        value={fontWeight}
                                        onChange={(e) => setFontWeight(e.target.value)}
                                        className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="300">Light (300)</option>
                                        <option value="400">Regular (400)</option>
                                        <option value="500">Medium (500)</option>
                                        <option value="600">SemiBold (600)</option>
                                        <option value="700">Bold (700)</option>
                                    </select>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <select
                                        value={fontStyle}
                                        onChange={(e) => setFontStyle(e.target.value as 'normal' | 'italic')}
                                        className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="normal">Normal</option>
                                        <option value="italic">Itálica</option>
                                    </select>
                                    <Input
                                        type="file"
                                        accept=".woff2,.woff,.ttf,.otf"
                                        onChange={(e) => setFontFile(e.target.files?.[0] || null)}
                                        className="flex-1 text-xs"
                                        required
                                    />
                                    <Button type="submit" size="sm" disabled={uploadingFont}>
                                        <UploadCloud className="mr-1.5 h-4 w-4" />
                                        {uploadingFont ? 'Subiendo...' : 'Subir fuente'}
                                    </Button>
                                </div>
                            </form>

                            {customFonts.length > 0 && (
                                <div className="divide-y border rounded-lg">
                                    {customFonts.map((cf, idx) => (
                                        <div key={idx} className="flex items-center justify-between px-3 py-2 text-xs">
                                            <span>
                                                <strong>{cf.family}</strong> ({cf.weight} {cf.style})
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setField(
                                                        'custom_fonts',
                                                        customFonts.filter((_, i) => i !== idx),
                                                    )
                                                }
                                                className="text-destructive hover:opacity-75"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

CmsAppearance.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Identidad y apariencia', href: '/admin/cms/appearance' },
    ],
};
