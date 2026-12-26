import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { SlidersHorizontal, Save, Globe } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function CmsSettings({ config }: { config: any }) {
    const initial = config?.draft_data || config?.published_data || {};
    const [form, setForm] = useState<Record<string, any>>(initial);
    const [saving, setSaving] = useState(false);

    const setField = (k: string, v: any) => setForm((prev) => ({ ...prev, [k]: v }));

    const handleSave = (publish: boolean) => {
        setSaving(true);
        router.post(
            '/admin/cms/settings/save',
            { data: form, publish },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(publish ? 'Configuración web publicada.' : 'Borrador guardado.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <>
            <Head title="Configuración web - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={SlidersHorizontal}
                    title="Configuración web"
                    description="Administra datos de contacto, WhatsApp, redes sociales, horarios e información legal del sitio público."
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
                            <CardTitle>Contacto y Redes Sociales</CardTitle>
                            <CardDescription>Al publicar, se sincronizan con el sitio público y botones de WhatsApp.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Nombre comercial</Label>
                                    <Input value={form.company_name || ''} onChange={(e) => setField('company_name', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Correo de contacto</Label>
                                    <Input value={form.company_email || ''} onChange={(e) => setField('company_email', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Teléfono</Label>
                                    <Input value={form.company_phone || ''} onChange={(e) => setField('company_phone', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">WhatsApp</Label>
                                    <Input value={form.whatsapp_number || ''} onChange={(e) => setField('whatsapp_number', e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Ubicación / Dirección</Label>
                                <Input value={form.company_address || ''} onChange={(e) => setField('company_address', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Horarios de atención</Label>
                                <Input value={form.business_hours || ''} onChange={(e) => setField('business_hours', e.target.value)} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Instagram URL</Label>
                                    <Input value={form.instagram_url || ''} onChange={(e) => setField('instagram_url', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Facebook URL</Label>
                                    <Input value={form.facebook_url || ''} onChange={(e) => setField('facebook_url', e.target.value)} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Información Legal</CardTitle>
                            <CardDescription>Textos mostrados en el Aviso de Privacidad y condiciones.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-xs">Aviso de Privacidad</Label>
                                <Textarea rows={6} value={form.privacy_notice || ''} onChange={(e) => setField('privacy_notice', e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Términos y condiciones generales</Label>
                                <Textarea rows={4} value={form.terms_notice || ''} onChange={(e) => setField('terms_notice', e.target.value)} />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

CmsSettings.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Configuración web', href: '/admin/cms/settings' },
    ],
};
