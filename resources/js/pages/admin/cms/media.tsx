import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { FolderOpen, UploadCloud, Search, Copy, Trash2, Edit2, FileText, Film } from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface MediaItem {
    id: number;
    folder: string;
    name: string;
    filename: string;
    url: string;
    file_type: string;
    size_bytes: number;
    alt_text?: string | null;
    usage_count?: number;
}

export default function CmsMedia({ media_items, folders }: { media_items: MediaItem[]; folders: string[] }) {
    const [search, setSearch] = useState('');
    const [selectedFolder, setSelectedFolder] = useState('all');
    const [selectedType, setSelectedType] = useState('all');
    const [uploadFolder, setUploadFolder] = useState('general');
    const [uploading, setUploading] = useState(false);

    const filtered = media_items.filter((item) => {
        if (selectedFolder !== 'all' && item.folder !== selectedFolder) return false;
        if (selectedType !== 'all' && item.file_type !== selectedType) return false;
        if (search.trim()) {
            const q = search.toLowerCase();
            return (
                item.name.toLowerCase().includes(q) ||
                item.filename.toLowerCase().includes(q) ||
                (item.alt_text || '').toLowerCase().includes(q)
            );
        }
        return true;
    });

    const handleUpload = (files: FileList | null) => {
        if (!files || files.length === 0) return;
        setUploading(true);
        const formData = new FormData();
        Array.from(files).forEach((f) => formData.append('files[]', f));
        formData.append('folder', uploadFolder || 'general');

        router.post('/admin/cms/media', formData, {
            forceFormData: true,
            onSuccess: () => toast.success('Archivo(s) subido(s) correctamente.'),
            onError: () => toast.error('Error al subir archivo(s).'),
            onFinish: () => setUploading(false),
        });
    };

    const handleRename = (item: MediaItem) => {
        const newName = window.prompt('Nuevo nombre del archivo:', item.name);
        if (!newName) return;
        const newAlt = window.prompt('Texto alternativo (ALT):', item.alt_text || '');
        router.put(
            `/admin/cms/media/${item.id}`,
            { name: newName, folder: item.folder, alt_text: newAlt ?? item.alt_text },
            { onSuccess: () => toast.success('Archivo actualizado.') },
        );
    };

    const handleDelete = (item: MediaItem) => {
        const warning =
            item.usage_count && item.usage_count > 0
                ? `ADVERTENCIA: Este archivo está en uso en ${item.usage_count} lugar(es). ¿Seguro que deseas eliminarlo?`
                : `¿Eliminar "${item.name}" de la biblioteca?`;
        if (!window.confirm(warning)) return;
        router.delete(`/admin/cms/media/${item.id}`, {
            onSuccess: () => toast.success('Archivo eliminado.'),
        });
    };

    return (
        <>
            <Head title="Biblioteca multimedia - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={FolderOpen}
                    title="Biblioteca multimedia"
                    description="Sube, organiza por carpetas, busca, renombra y reutiliza imágenes, videos, PDF y gráficos en todo el CMS."
                    showPublicSiteButton
                />

                {/* Upload & Filters */}
                <Card>
                    <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 flex-1">
                            <div className="relative min-w-[200px] flex-1 max-w-xs">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar archivo..."
                                    className="pl-8"
                                />
                            </div>
                            <select
                                value={selectedFolder}
                                onChange={(e) => setSelectedFolder(e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="all">Todas las carpetas</option>
                                {folders.map((f) => (
                                    <option key={f} value={f}>{f}</option>
                                ))}
                            </select>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="all">Todos los tipos</option>
                                <option value="image">Imágenes</option>
                                <option value="video">Videos</option>
                                <option value="pdf">PDF</option>
                                <option value="graphic">Gráficos / SVG</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <Input
                                value={uploadFolder}
                                onChange={(e) => setUploadFolder(e.target.value)}
                                placeholder="Carpeta destino"
                                className="w-36 h-9 text-xs"
                            />
                            <label className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground cursor-pointer hover:bg-primary/90">
                                <UploadCloud className="h-4 w-4" />
                                <span>{uploading ? 'Subiendo...' : 'Subir archivos'}</span>
                                <input
                                    type="file"
                                    multiple
                                    className="hidden"
                                    disabled={uploading}
                                    onChange={(e) => handleUpload(e.target.files)}
                                />
                            </label>
                        </div>
                    </CardContent>
                </Card>

                {/* Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filtered.map((item) => (
                        <Card key={item.id} className="overflow-hidden flex flex-col">
                            <div className="aspect-square bg-muted/40 flex items-center justify-center overflow-hidden relative">
                                {item.file_type === 'image' || item.file_type === 'graphic' ? (
                                    <img src={item.url} alt={item.alt_text || item.name} className="h-full w-full object-cover" />
                                ) : item.file_type === 'video' ? (
                                    <Film className="h-10 w-10 text-muted-foreground" />
                                ) : (
                                    <FileText className="h-10 w-10 text-muted-foreground" />
                                )}
                                <Badge className="absolute top-2 left-2 text-[10px]" variant="secondary">
                                    {item.folder}
                                </Badge>
                            </div>
                            <CardContent className="p-3 flex-1 flex flex-col justify-between gap-2">
                                <div>
                                    <p className="text-xs font-semibold truncate">{item.name}</p>
                                    <p className="text-[10px] text-muted-foreground">
                                        {(item.size_bytes / 1024).toFixed(0)} KB
                                        {item.usage_count ? ` • En uso (${item.usage_count})` : ''}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between pt-1 border-t">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        title="Copiar URL"
                                        onClick={() => {
                                            void navigator.clipboard?.writeText(item.url);
                                            toast.success('URL copiada al portapapeles.');
                                        }}
                                    >
                                        <Copy className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7" title="Renombrar / ALT" onClick={() => handleRename(item)}>
                                        <Edit2 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" title="Eliminar" onClick={() => handleDelete(item)}>
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </>
    );
}

CmsMedia.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Biblioteca multimedia', href: '/admin/cms/media' },
    ],
};
