import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Layers, Plus, Save, Eye, EyeOff, Image as ImageIcon } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { CmsMediaPicker } from '@/components/cms/cms-media-picker';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function CmsDivisions({ divisions }: { divisions: any[] }) {
    const [items, setItems] = useState<any[]>(divisions);
    const [pickerIdx, setPickerIdx] = useState<number | null>(null);
    const [newName, setNewName] = useState('');

    const updateItem = (idx: number, key: string, val: any) => {
        setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: val } : it)));
    };

    const saveDivision = (div: any, publish = true) => {
        router.post(
            `/admin/cms/divisions/${div.id}`,
            { ...div, publish, _method: 'PUT' },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(`División "${div.name}" guardada.`),
                onError: () => toast.error('No se pudo guardar la división.'),
            },
        );
    };

    const createDivision = () => {
        if (!newName.trim()) return;
        router.post(
            '/admin/cms/divisions',
            { name: newName.trim(), subtitle: 'Nueva división', is_visible: true, services_list: [] },
            {
                onSuccess: () => {
                    setNewName('');
                    toast.success('División creada.');
                },
            },
        );
    };

    return (
        <>
            <Head title="Servicios y divisiones - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Layers}
                    title="Servicios y divisiones"
                    description="Administra Eladora Print, Eladora Moments, Eladora Studio y nuevas divisiones vinculadas al sitio público."
                    showPublicSiteButton
                    action={
                        <div className="flex items-center gap-2">
                            <Input
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="Nueva división..."
                                className="w-44 h-9"
                            />
                            <Button size="sm" onClick={createDivision}>
                                <Plus className="mr-1.5 h-4 w-4" /> Crear
                            </Button>
                        </div>
                    }
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {items.map((div, idx) => (
                        <Card key={div.id} className="flex flex-col">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle translate="no">{div.name}</CardTitle>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => updateItem(idx, 'is_visible', !div.is_visible)}
                                    title={div.is_visible ? 'Visible' : 'Oculta'}
                                >
                                    {div.is_visible ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-3 flex-1">
                                <div className="space-y-1">
                                    <Label className="text-xs">Nombre</Label>
                                    <Input value={div.name} onChange={(e) => updateItem(idx, 'name', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Subtítulo</Label>
                                    <Input value={div.subtitle || ''} onChange={(e) => updateItem(idx, 'subtitle', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Introducción</Label>
                                    <Textarea rows={2} value={div.intro_text || ''} onChange={(e) => updateItem(idx, 'intro_text', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Imagen de portada</Label>
                                    <div className="flex gap-1.5">
                                        <Input value={div.cover_image_url || ''} onChange={(e) => updateItem(idx, 'cover_image_url', e.target.value)} />
                                        <Button variant="outline" size="icon" onClick={() => setPickerIdx(idx)}>
                                            <ImageIcon className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Lista de servicios (1 por línea)</Label>
                                    <Textarea
                                        rows={5}
                                        value={(div.services_list || []).join('\n')}
                                        onChange={(e) =>
                                            updateItem(
                                                idx,
                                                'services_list',
                                                e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                                            )
                                        }
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Texto botón</Label>
                                        <Input value={div.cta_label || ''} onChange={(e) => updateItem(idx, 'cta_label', e.target.value)} />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Enlace (opcional)</Label>
                                        <Input value={div.cta_url || ''} onChange={(e) => updateItem(idx, 'cta_url', e.target.value)} placeholder="WhatsApp por defecto" />
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <Button className="w-full" size="sm" onClick={() => saveDivision(div, true)}>
                                        <Save className="mr-1.5 h-4 w-4" /> Guardar y publicar
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            <CmsMediaPicker
                open={pickerIdx !== null}
                onOpenChange={(o) => !o && setPickerIdx(null)}
                onSelect={(item) => {
                    if (pickerIdx !== null) updateItem(pickerIdx, 'cover_image_url', item.url);
                }}
            />
        </>
    );
}

CmsDivisions.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Servicios y divisiones', href: '/admin/cms/divisions' },
    ],
};
