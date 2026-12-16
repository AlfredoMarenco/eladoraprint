import React, { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ImagePlus, RotateCcw, Save } from 'lucide-react';

interface CrmSettingsShared {
    document_logo_url?: string;
    panel_logo_url?: string;
    has_custom_document_logo?: boolean;
    has_custom_panel_logo?: boolean;
}

export function BrandingLogosCard() {
    const page = usePage<{ crm_settings?: CrmSettingsShared }>();
    const crmSettings = page.props.crm_settings || {};

    const [docPreview, setDocPreview] = useState<string | null>(null);
    const [panelPreview, setPanelPreview] = useState<string | null>(null);

    const form = useForm<{
        document_logo: File | null;
        panel_logo: File | null;
    }>({
        document_logo: null,
        panel_logo: null,
    });

    const handleFileChange = (field: 'document_logo' | 'panel_logo', file: File | null) => {
        form.setData(field, file);
        const url = file ? URL.createObjectURL(file) : null;
        if (field === 'document_logo') {
            setDocPreview(url);
        } else {
            setPanelPreview(url);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/crm-settings/logos', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setDocPreview(null);
                setPanelPreview(null);
            },
        });
    };

    const handleRestore = (target: 'remove_document_logo' | 'remove_panel_logo') => {
        router.post(
            '/admin/crm-settings/logos',
            { [target]: true },
            { preserveScroll: true }
        );
    };

    const currentDocLogo = docPreview || crmSettings.document_logo_url || '/images/logo.png';
    const currentPanelLogo = panelPreview || crmSettings.panel_logo_url || '/images/logo.png';

    return (
        <Card className="bg-card border-border/60 shadow-xs">
            <CardHeader className="p-4 pb-2 border-b border-border/40">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <ImagePlus className="w-4 h-4 text-primary" />
                    <span>Logos de Marca (Formato PNG)</span>
                </CardTitle>
                <CardDescription className="text-xs">
                    Personaliza el logo que aparece en tus cotizaciones y documentos PDF, así como el logo principal del panel.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Document / Quotation Logo */}
                        <div className="p-3.5 rounded-xl border border-border/60 bg-muted/20 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="document_logo" className="text-xs font-semibold">
                                    Logo para Cotizaciones y Documentos (PNG)
                                </Label>
                                {crmSettings.has_custom_document_logo && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground gap-1"
                                        onClick={() => handleRestore('remove_document_logo')}
                                    >
                                        <RotateCcw className="w-3 h-3" />
                                        <span>Restaurar</span>
                                    </Button>
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className="h-28 w-full sm:w-48 rounded-xl border border-border/60 bg-white flex items-center justify-center p-3 shrink-0 shadow-2xs">
                                    <img
                                        src={currentDocLogo}
                                        alt="Logo para documentos"
                                        className="max-h-full max-w-full object-contain"
                                    />
                                </div>
                                <Input
                                    id="document_logo"
                                    type="file"
                                    accept="image/png"
                                    className="text-xs cursor-pointer"
                                    onChange={(e) => handleFileChange('document_logo', e.target.files?.[0] ?? null)}
                                />
                            </div>
                            {form.errors.document_logo && (
                                <p className="text-xs text-red-500">{form.errors.document_logo}</p>
                            )}
                        </div>

                        {/* Panel Logo */}
                        <div className="p-3.5 rounded-xl border border-border/60 bg-muted/20 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="panel_logo" className="text-xs font-semibold">
                                    Logo del Panel CRM (PNG)
                                </Label>
                                {crmSettings.has_custom_panel_logo && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground gap-1"
                                        onClick={() => handleRestore('remove_panel_logo')}
                                    >
                                        <RotateCcw className="w-3 h-3" />
                                        <span>Restaurar</span>
                                    </Button>
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className="h-28 w-full sm:w-48 rounded-xl border border-border/60 bg-white flex items-center justify-center p-3 shrink-0 shadow-2xs">
                                    <img
                                        src={currentPanelLogo}
                                        alt="Logo del panel"
                                        className="max-h-full max-w-full object-contain"
                                    />
                                </div>
                                <Input
                                    id="panel_logo"
                                    type="file"
                                    accept="image/png"
                                    className="text-xs cursor-pointer"
                                    onChange={(e) => handleFileChange('panel_logo', e.target.files?.[0] ?? null)}
                                />
                            </div>
                            {form.errors.panel_logo && (
                                <p className="text-xs text-red-500">{form.errors.panel_logo}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            size="sm"
                            disabled={form.processing || (!form.data.document_logo && !form.data.panel_logo)}
                            className="gap-1.5"
                        >
                            <Save className="w-3.5 h-3.5" />
                            <span>{form.processing ? 'Subiendo...' : 'Guardar Logos PNG'}</span>
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
