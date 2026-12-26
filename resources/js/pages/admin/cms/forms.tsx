import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Inbox, UserPlus, CheckCircle2 } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function CmsForms({ forms, submissions }: { forms: any[]; submissions: any[] }) {
    const [tab, setTab] = useState<'submissions' | 'forms'>('submissions');

    return (
        <>
            <Head title="Formularios y solicitudes - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={Inbox}
                    title="Formularios y solicitudes"
                    description="Gestiona las solicitudes recibidas desde eladora.com.mx y conviértelas directamente en Clientes y Oportunidades del CRM."
                    showPublicSiteButton
                    action={
                        <div className="flex rounded-lg border bg-card p-1">
                            <button
                                type="button"
                                onClick={() => setTab('submissions')}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md ${tab === 'submissions' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                            >
                                Solicitudes ({submissions.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTab('forms')}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md ${tab === 'forms' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                            >
                                Formularios ({forms.length})
                            </button>
                        </div>
                    }
                />

                {tab === 'submissions' ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>Bandeja de Solicitudes Web</CardTitle>
                            <CardDescription>Convierte cada contacto en oportunidad comercial del CRM con un clic.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {submissions.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-10 text-center">
                                    Aún no hay solicitudes registradas desde el sitio público.
                                </p>
                            ) : (
                                submissions.map((sub) => (
                                    <div key={sub.id} className="border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold text-sm">
                                                    {sub.contact_name || sub.contact_email || `Solicitud #${sub.id}`}
                                                </p>
                                                <Badge variant={sub.status === 'converted' ? 'default' : 'secondary'}>
                                                    {sub.status}
                                                </Badge>
                                                <Badge variant="outline" className="text-[10px]">{sub.universe}</Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {sub.contact_email} • {sub.contact_phone} • {sub.form?.name}
                                            </p>
                                            <div className="text-xs text-foreground/80 pt-1">
                                                {Object.entries(sub.payload || {}).map(([k, v]) => (
                                                    <span key={k} className="mr-3">
                                                        <strong>{k}:</strong> {String(v)}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {sub.opportunity ? (
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href="/admin/opportunities">
                                                        <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                                                        {sub.opportunity.folio}
                                                    </Link>
                                                </Button>
                                            ) : (
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        router.post(
                                                            `/admin/cms/forms/submissions/${sub.id}/convert-crm`,
                                                            {},
                                                            { onSuccess: () => toast.success('Convertida a oportunidad en CRM.') },
                                                        )
                                                    }
                                                >
                                                    <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Enviar a CRM
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {forms.map((f) => (
                            <Card key={f.id}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle>{f.name}</CardTitle>
                                        <Badge variant={f.is_active ? 'default' : 'secondary'}>
                                            {f.is_active ? 'Activo' : 'Inactivo'}
                                        </Badge>
                                    </div>
                                    <CardDescription>{f.description}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2 text-xs">
                                    <p className="font-mono text-muted-foreground">Slug: {f.slug}</p>
                                    <p>Campos: {(f.fields || []).map((fld: any) => fld.label).join(', ')}</p>
                                    <p>Solicitudes recibidas: <strong>{f.submissions_count}</strong></p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

CmsForms.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Formularios y solicitudes', href: '/admin/cms/forms' },
    ],
};
