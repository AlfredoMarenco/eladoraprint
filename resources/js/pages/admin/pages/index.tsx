import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Copy, Eye, Globe, EyeOff } from 'lucide-react';

export default function Index({ pages }: { pages: any }) {
    const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
    return (
        <>
            <Head title="Páginas y constructor - Sitio Web CMS" />
            <div className="flex h-full flex-1 flex-col gap-6 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-primary">Páginas y constructor</h1>
                        <p className="text-muted-foreground">
                            Crea, edita en el constructor visual, duplica, previsualiza y publica las páginas de eladora.com.mx.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/pages/create">
                            <Plus className="mr-2 h-4 w-4" /> Nueva Página
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Listado de Páginas</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="relative w-full overflow-auto rounded-md border">
                            <table className="w-full caption-bottom text-sm">
                                <thead className="[&_tr]:border-b bg-muted/50">
                                    <tr className="border-b">
                                        <th className="h-12 px-4 text-left font-semibold text-muted-foreground">Título</th>
                                        <th className="h-12 px-4 text-left font-semibold text-muted-foreground">URL Slug</th>
                                        <th className="h-12 px-4 text-left font-semibold text-muted-foreground">Estado</th>
                                        <th className="h-12 px-4 text-right font-semibold text-muted-foreground">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y">
                                    {pages.data.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="h-32 text-center text-muted-foreground">
                                                No hay páginas registradas.
                                            </td>
                                        </tr>
                                    )}
                                    {pages.data.map((page: any) => (
                                        <tr key={page.id} className="hover:bg-muted/20">
                                            <td className="p-4 font-medium text-foreground">{page.title}</td>
                                            <td className="p-4 font-mono text-xs text-muted-foreground">
                                                {page.slug === 'home' ? '/ (Inicio)' : `/${page.slug}`}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    <Badge variant={page.is_published ? 'default' : 'secondary'}>
                                                        {page.is_published ? 'Publicada' : 'Borrador'}
                                                    </Badge>
                                                    {page.has_unpublished_changes && (
                                                        <Badge variant="outline" className="border-amber-500/40 text-amber-700">
                                                            Cambios sin publicar
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={`/admin/pages/${page.id}/edit`}>
                                                            <Edit className="mr-1.5 h-3.5 w-3.5" /> Constructor
                                                        </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="sm" asChild title="Vista previa (borrador)">
                                                        <a
                                                            href={page.slug === 'home' ? '/?preview=1' : `/${page.slug}?preview=1`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </a>
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        title="Duplicar página"
                                                        onClick={() => router.post(`/admin/pages/${page.id}/duplicate`)}
                                                    >
                                                        <Copy className="h-4 w-4" />
                                                    </Button>
                                                    {page.slug !== 'home' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            title={page.is_published ? 'Despublicar' : 'Publicar'}
                                                            onClick={() => router.post(`/admin/pages/${page.id}/toggle-publish`)}
                                                        >
                                                            {page.is_published ? <EyeOff className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
                                                        </Button>
                                                    )}
                                                    {page.slug !== 'home' && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-destructive hover:text-destructive"
                                                            title="Eliminar página"
                                                            onClick={() => setDeleteTarget(page)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Eliminar página</DialogTitle>
                        <DialogDescription>
                            ¿Estás segura de eliminar la página "{deleteTarget?.title}"? Esta acción eliminará su borrador y su historial de versiones.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancelar
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (!deleteTarget) return;
                                router.post(`/admin/pages/${deleteTarget.id}/delete`, {}, {
                                    onFinish: () => setDeleteTarget(null),
                                });
                            }}
                        >
                            Eliminar definitivamente
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Páginas y constructor', href: '/admin/pages' },
    ],
};
