import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    FolderOpen,
    Folder,
    FolderPlus,
    UploadCloud,
    Search,
    Copy,
    Check,
    Trash2,
    Edit2,
    FileText,
    Film,
    Grid3X3,
    List,
    Download,
    ExternalLink,
    X,
    ChevronRight,
    ShieldAlert,
    RefreshCw,
    MoveRight,
} from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface MediaFolder {
    id: number;
    parent_id: number | null;
    name: string;
    slug: string;
    sort_order: number;
    is_system: boolean;
    media_items_count?: number;
    children_count?: number;
}

interface MediaItem {
    id: number;
    folder_id: number | null;
    folder: string;
    folder_name?: string;
    name: string;
    original_name?: string | null;
    filename: string;
    url: string;
    full_url?: string;
    file_type: 'image' | 'video' | 'pdf' | 'graphic';
    extension?: string | null;
    size_bytes: number;
    width?: number | null;
    height?: number | null;
    alt_text?: string | null;
    description?: string | null;
    usages?: string[];
    usage_count?: number;
}

function getAbsoluteUrl(item: MediaItem): string {
    if (item.full_url && item.full_url.startsWith('http')) {
        return item.full_url;
    }
    if (typeof window !== 'undefined') {
        return `${window.location.origin}${item.url}`;
    }
    return item.url;
}

function copyUrlSafariSafe(urlToCopy: string): boolean {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            void navigator.clipboard.writeText(urlToCopy);
            return true;
        }
    } catch {
        // fallback below
    }

    try {
        const ta = document.createElement('textarea');
        ta.value = urlToCopy;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
    } catch {
        return false;
    }
}

export default function CmsMedia({
    media_items,
    folders,
}: {
    media_items: MediaItem[];
    folders: MediaFolder[];
}) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [search, setSearch] = useState('');
    const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
    const [selectedType, setSelectedType] = useState('all');
    const [copiedId, setCopiedId] = useState<number | null>(null);

    // Selection
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [bulkMoveOpen, setBulkMoveOpen] = useState(false);
    const [bulkTargetFolderId, setBulkTargetFolderId] = useState<number>(folders[0]?.id || 0);

    // Upload modal
    const [uploadOpen, setUploadOpen] = useState(false);
    const [uploadFiles, setUploadFiles] = useState<File[]>([]);
    const [uploadFolderId, setUploadFolderId] = useState<number>(folders[0]?.id || 0);
    const [uploadAlt, setUploadAlt] = useState('');
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);

    // Preview modal
    const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

    // Edit metadata modal
    const [editItem, setEditItem] = useState<MediaItem | null>(null);
    const [editForm, setEditForm] = useState({ name: '', alt_text: '', description: '', folder_id: 0 });
    const [savingEdit, setSavingEdit] = useState(false);

    // Delete modal
    const [deleteItem, setDeleteItem] = useState<MediaItem | null>(null);

    // New folder modal
    const [newFolderOpen, setNewFolderOpen] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');

    const folderMap = useMemo(() => {
        const m = new Map<number, MediaFolder>();
        folders.forEach((f) => m.set(f.id, f));
        return m;
    }, [folders]);

    const breadcrumbs = useMemo(() => {
        const trail: MediaFolder[] = [];
        let cursor = currentFolderId ? folderMap.get(currentFolderId) : undefined;
        while (cursor) {
            trail.unshift(cursor);
            cursor = cursor.parent_id ? folderMap.get(cursor.parent_id) : undefined;
        }
        return trail;
    }, [currentFolderId, folderMap]);

    const childFolders = useMemo(
        () => folders.filter((f) => (f.parent_id ?? null) === currentFolderId),
        [folders, currentFolderId],
    );

    const filteredItems = useMemo(() => {
        return media_items.filter((item) => {
            if (currentFolderId !== null && item.folder_id !== currentFolderId) return false;
            if (selectedType !== 'all' && item.file_type !== selectedType) return false;
            if (search.trim()) {
                const q = search.trim().toLowerCase();
                const haystack = [
                    item.name,
                    item.original_name,
                    item.filename,
                    item.alt_text,
                    item.description,
                    item.folder_name,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [media_items, currentFolderId, selectedType, search]);

    const handleCopy = (item: MediaItem) => {
        const abs = getAbsoluteUrl(item);
        const ok = copyUrlSafariSafe(abs);
        if (ok) {
            setCopiedId(item.id);
            toast.success('URL copiada al portapapeles.');
            setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
        } else {
            toast.error('No se pudo copiar automáticamente.');
        }
    };

    const openEditModal = (item: MediaItem) => {
        setEditItem(item);
        setEditForm({
            name: item.name || '',
            alt_text: item.alt_text || '',
            description: item.description || '',
            folder_id: item.folder_id || folders[0]?.id || 0,
        });
    };

    const submitEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editItem) return;
        setSavingEdit(true);
        router.post(`/admin/cms/media/${editItem.id}/update`, editForm, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Metadatos actualizados.');
                setEditItem(null);
            },
            onError: () => toast.error('No se pudieron guardar los cambios.'),
            onFinish: () => setSavingEdit(false),
        });
    };

    const confirmDelete = () => {
        if (!deleteItem) return;
        router.post(
            `/admin/cms/media/${deleteItem.id}/delete`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Archivo eliminado.');
                    setDeleteItem(null);
                    setSelectedIds((prev) => prev.filter((id) => id !== deleteItem.id));
                },
                onError: () => toast.error('No se pudo eliminar el archivo.'),
            },
        );
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (uploadFiles.length === 0) return;

        const formData = new FormData();
        uploadFiles.forEach((f) => formData.append('files[]', f));
        if (uploadFolderId) formData.append('folder_id', String(uploadFolderId));
        if (uploadAlt.trim()) formData.append('alt_text', uploadAlt.trim());

        setUploadProgress(10);
        router.post('/admin/cms/media', formData, {
            forceFormData: true,
            onProgress: (p) => {
                if (p && typeof p.percentage === 'number') {
                    setUploadProgress(p.percentage);
                }
            },
            onSuccess: () => {
                toast.success(`${uploadFiles.length} archivo(s) subido(s) correctamente.`);
                setUploadOpen(false);
                setUploadFiles([]);
                setUploadAlt('');
                setUploadProgress(null);
            },
            onError: () => {
                toast.error('Error al subir archivo(s). Verifica formato y tamaño (máx. 20MB).');
                setUploadProgress(null);
            },
        });
    };

    const handleCreateFolder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newFolderName.trim()) return;
        router.post(
            '/admin/cms/media/folders',
            { name: newFolderName.trim(), parent_id: currentFolderId },
            {
                onSuccess: () => {
                    toast.success('Carpeta creada.');
                    setNewFolderName('');
                    setNewFolderOpen(false);
                },
            },
        );
    };

    const toggleSelect = (id: number) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const hasActiveFilters = currentFolderId !== null || selectedType !== 'all' || search.trim() !== '';

    return (
        <>
            <Head title="Biblioteca multimedia - Sitio Web CMS" />
            <div className="flex flex-col gap-5 p-4 sm:p-6 w-full">
                <CmsPageHeader
                    icon={FolderOpen}
                    title="Biblioteca multimedia"
                    description="Administra carpetas, imágenes optimizadas, videos y PDF de eladora.com.mx."
                    showPublicSiteButton
                    action={
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setNewFolderOpen(true)}
                            >
                                <FolderPlus className="mr-1.5 h-4 w-4" /> Nueva carpeta
                            </Button>
                            <Button
                                size="sm"
                                onClick={() => {
                                    setUploadFolderId(currentFolderId || folders[0]?.id || 0);
                                    setUploadOpen(true);
                                }}
                            >
                                <UploadCloud className="mr-1.5 h-4 w-4" /> Subir archivos
                            </Button>
                        </div>
                    }
                />

                {/* Toolbar: Search, Folder filter, Type filter, View mode */}
                <Card>
                    <CardContent className="p-3.5 sm:p-4 space-y-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="relative flex-1 min-w-[210px]">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar por nombre, archivo o texto ALT..."
                                    className="pl-8 pr-8"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch('')}
                                        className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                                        aria-label="Limpiar búsqueda"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            <select
                                value={currentFolderId ?? 'all'}
                                onChange={(e) =>
                                    setCurrentFolderId(e.target.value === 'all' ? null : Number(e.target.value))
                                }
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="all">Todas las carpetas</option>
                                {folders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.parent_id ? `↳ ${f.name}` : f.name} ({f.media_items_count ?? 0})
                                    </option>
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

                            <div className="flex items-center rounded-md border bg-muted/30 p-0.5">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-background shadow-xs' : 'text-muted-foreground'}`}
                                    aria-label="Vista cuadrícula"
                                >
                                    <Grid3X3 className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-background shadow-xs' : 'text-muted-foreground'}`}
                                    aria-label="Vista lista"
                                >
                                    <List className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Breadcrumbs */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-1 text-muted-foreground">
                                <button
                                    type="button"
                                    onClick={() => setCurrentFolderId(null)}
                                    className={`hover:text-foreground ${currentFolderId === null ? 'font-semibold text-foreground' : ''}`}
                                >
                                    Todas las carpetas
                                </button>
                                {breadcrumbs.map((b) => (
                                    <span key={b.id} className="flex items-center gap-1">
                                        <ChevronRight className="h-3.5 w-3.5" />
                                        <button
                                            type="button"
                                            onClick={() => setCurrentFolderId(b.id)}
                                            className={`hover:text-foreground ${currentFolderId === b.id ? 'font-semibold text-foreground' : ''}`}
                                        >
                                            {b.name}
                                        </button>
                                    </span>
                                ))}
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch('');
                                        setCurrentFolderId(null);
                                        setSelectedType('all');
                                    }}
                                    className="text-primary hover:underline font-medium"
                                >
                                    Limpiar filtros
                                </button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Bulk Selection Bar */}
                {selectedIds.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-2.5 text-sm">
                        <span className="font-medium">{selectedIds.length} archivo(s) seleccionado(s)</span>
                        <div className="flex flex-wrap items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => setBulkMoveOpen(true)}>
                                <MoveRight className="mr-1.5 h-3.5 w-3.5" /> Mover a carpeta
                            </Button>
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                    router.post(
                                        '/admin/cms/media/bulk-delete',
                                        { media_ids: selectedIds },
                                        {
                                            onSuccess: () => setSelectedIds([]),
                                        },
                                    );
                                }}
                            >
                                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Eliminar seleccionados
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                                Deseleccionar
                            </Button>
                        </div>
                    </div>
                )}

                {/* Subfolders */}
                {childFolders.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                        {childFolders.map((f) => (
                            <div
                                key={f.id}
                                className="group flex items-center justify-between gap-2 rounded-xl border bg-card px-3 py-2.5 hover:border-primary/50 transition-colors"
                            >
                                <button
                                    type="button"
                                    onClick={() => setCurrentFolderId(f.id)}
                                    className="flex items-center gap-2 min-w-0 text-left flex-1"
                                >
                                    <Folder className="h-4 w-4 text-primary shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold truncate">{f.name}</p>
                                        <p className="text-[10px] text-muted-foreground">
                                            {f.media_items_count ?? 0} archivos
                                        </p>
                                    </div>
                                </button>
                                {!f.is_system && (f.media_items_count ?? 0) === 0 && (f.children_count ?? 0) === 0 && (
                                    <button
                                        type="button"
                                        onClick={() => router.post(`/admin/cms/media/folders/${f.id}/delete`)}
                                        className="opacity-70 hover:text-destructive p-1"
                                        title="Eliminar carpeta vacía"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Files: Empty State vs Grid vs List */}
                {filteredItems.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center space-y-3">
                            <p className="text-sm text-muted-foreground">
                                No se encontraron archivos con los filtros actuales.
                            </p>
                            {hasActiveFilters && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setSearch('');
                                        setCurrentFolderId(null);
                                        setSelectedType('all');
                                    }}
                                >
                                    Restablecer filtros
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                        {filteredItems.map((item) => {
                            const isSelected = selectedIds.includes(item.id);
                            return (
                                <Card
                                    key={item.id}
                                    className={`overflow-hidden flex flex-col transition-all ${
                                        isSelected ? 'ring-2 ring-primary' : ''
                                    }`}
                                >
                                    <div className="aspect-square bg-muted/40 flex items-center justify-center overflow-hidden relative">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewItem(item)}
                                            className="h-full w-full block cursor-pointer"
                                        >
                                            {item.file_type === 'image' || item.file_type === 'graphic' ? (
                                                <img
                                                    src={item.url}
                                                    alt={item.alt_text || item.name}
                                                    className="h-full w-full object-cover hover:scale-105 transition-transform"
                                                />
                                            ) : item.file_type === 'video' ? (
                                                <Film className="h-10 w-10 text-muted-foreground mx-auto" />
                                            ) : (
                                                <FileText className="h-10 w-10 text-muted-foreground mx-auto" />
                                            )}
                                        </button>

                                        <div className="absolute top-2 left-2">
                                            <Checkbox
                                                checked={isSelected}
                                                onCheckedChange={() => toggleSelect(item.id)}
                                                className="bg-white/90"
                                            />
                                        </div>

                                        {(item.usage_count ?? 0) > 0 && (
                                            <Badge className="absolute top-2 right-2 text-[10px] bg-emerald-600">
                                                En uso ({item.usage_count})
                                            </Badge>
                                        )}
                                    </div>

                                    <CardContent className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                                        <div>
                                            <p className="text-xs font-semibold truncate">{item.name}</p>
                                            <p className="text-[10px] text-muted-foreground truncate">
                                                {(item.extension || item.file_type).toUpperCase()} •{' '}
                                                {(item.size_bytes / 1024).toFixed(0)} KB
                                                {item.width && item.height ? ` • ${item.width}×${item.height}` : ''}
                                            </p>
                                            <p className="text-[10px] text-muted-foreground truncate">
                                                {item.folder_name || item.folder}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between pt-1.5 border-t">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                title="Copiar URL"
                                                onClick={() => handleCopy(item)}
                                            >
                                                {copiedId === item.id ? (
                                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                ) : (
                                                    <Copy className="h-3.5 w-3.5" />
                                                )}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                title="Editar metadatos"
                                                onClick={() => openEditModal(item)}
                                            >
                                                <Edit2 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-destructive"
                                                title="Eliminar"
                                                onClick={() => setDeleteItem(item)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 border-b text-xs text-muted-foreground">
                                    <tr>
                                        <th className="p-3 w-8"></th>
                                        <th className="p-3 text-left">Archivo</th>
                                        <th className="p-3 text-left">Carpeta</th>
                                        <th className="p-3 text-left">Formato / Peso</th>
                                        <th className="p-3 text-left">Estado</th>
                                        <th className="p-3 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {filteredItems.map((item) => (
                                        <tr key={item.id} className="hover:bg-muted/20">
                                            <td className="p-3">
                                                <Checkbox
                                                    checked={selectedIds.includes(item.id)}
                                                    onCheckedChange={() => toggleSelect(item.id)}
                                                />
                                            </td>
                                            <td className="p-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewItem(item)}
                                                    className="flex items-center gap-2.5 text-left hover:underline"
                                                >
                                                    <img
                                                        src={item.url}
                                                        alt={item.alt_text || item.name}
                                                        className="h-9 w-9 rounded object-cover border shrink-0"
                                                    />
                                                    <span className="font-medium truncate max-w-[200px]">{item.name}</span>
                                                </button>
                                            </td>
                                            <td className="p-3 text-xs text-muted-foreground">
                                                {item.folder_name || item.folder}
                                            </td>
                                            <td className="p-3 text-xs text-muted-foreground">
                                                {(item.extension || '').toUpperCase()} • {(item.size_bytes / 1024).toFixed(0)} KB
                                                {item.width && item.height ? ` • ${item.width}×${item.height}` : ''}
                                            </td>
                                            <td className="p-3">
                                                {(item.usage_count ?? 0) > 0 ? (
                                                    <Badge className="text-[10px] bg-emerald-600">En uso ({item.usage_count})</Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="text-[10px]">Sin referencias</Badge>
                                                )}
                                            </td>
                                            <td className="p-3 text-right space-x-1">
                                                <Button variant="ghost" size="icon" onClick={() => handleCopy(item)}>
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => openEditModal(item)}>
                                                    <Edit2 className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-destructive"
                                                    onClick={() => setDeleteItem(item)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>

            {/* Upload Modal */}
            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Subir archivos a Biblioteca Multimedia</DialogTitle>
                        <DialogDescription>
                            Formatos permitidos: JPG, PNG, WEBP, GIF, SVG, PDF, MP4, WEBM (máx. 20 MB).
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUploadSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Carpeta destino</Label>
                            <select
                                value={uploadFolderId}
                                onChange={(e) => setUploadFolderId(Number(e.target.value))}
                                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {folders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.parent_id ? `↳ ${f.name}` : f.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Seleccionar archivo(s)</Label>
                            <Input
                                type="file"
                                multiple
                                accept="image/*,video/mp4,video/webm,application/pdf"
                                onChange={(e) => setUploadFiles(Array.from(e.target.files || []))}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Texto alternativo (Opcional)</Label>
                            <Input
                                value={uploadAlt}
                                onChange={(e) => setUploadAlt(e.target.value)}
                                placeholder="Descripción corta para SEO y accesibilidad"
                            />
                        </div>
                        {uploadProgress !== null && (
                            <div className="space-y-1">
                                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                    <div
                                        className="h-full bg-primary transition-all"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground text-right">{uploadProgress}%</p>
                            </div>
                        )}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={uploadProgress !== null || uploadFiles.length === 0}>
                                {uploadProgress !== null ? 'Subiendo...' : 'Subir archivos'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Preview Modal */}
            <Dialog open={previewItem !== null} onOpenChange={(o) => !o && setPreviewItem(null)}>
                <DialogContent className="max-w-3xl">
                    {previewItem && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{previewItem.name}</DialogTitle>
                                <DialogDescription>
                                    {(previewItem.extension || previewItem.file_type).toUpperCase()} •{' '}
                                    {(previewItem.size_bytes / 1024).toFixed(0)} KB
                                    {previewItem.width && previewItem.height
                                        ? ` • ${previewItem.width}×${previewItem.height} px`
                                        : ''}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="max-h-[55vh] overflow-hidden rounded-xl border bg-muted/30 flex items-center justify-center p-2">
                                {previewItem.file_type === 'video' ? (
                                    <video src={previewItem.url} controls className="max-h-[50vh] w-auto" />
                                ) : previewItem.file_type === 'pdf' ? (
                                    <iframe src={previewItem.url} className="h-[50vh] w-full" title={previewItem.name} />
                                ) : (
                                    <img
                                        src={previewItem.url}
                                        alt={previewItem.alt_text || previewItem.name}
                                        className="max-h-[50vh] w-auto object-contain"
                                    />
                                )}
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="flex items-center gap-2">
                                    <Input readOnly value={getAbsoluteUrl(previewItem)} className="font-mono text-xs" />
                                    <Button variant="outline" size="sm" onClick={() => handleCopy(previewItem)}>
                                        <Copy className="mr-1.5 h-3.5 w-3.5" /> Copiar URL
                                    </Button>
                                    <Button variant="outline" size="sm" asChild>
                                        <a href={getAbsoluteUrl(previewItem)} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    </Button>
                                </div>
                                {previewItem.usages && previewItem.usages.length > 0 && (
                                    <p className="text-emerald-700">
                                        <strong>En uso en:</strong> {previewItem.usages.join(', ')}
                                    </p>
                                )}
                            </div>
                            <DialogFooter className="gap-2">
                                <Button variant="outline" size="sm" asChild>
                                    <a href={`/admin/cms/media/${previewItem.id}/download`}>
                                        <Download className="mr-1.5 h-3.5 w-3.5" /> Descargar
                                    </a>
                                </Button>
                                <label className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer hover:bg-muted">
                                    <RefreshCw className="h-3.5 w-3.5" /> Reemplazar
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            if (!f) return;
                                            const fd = new FormData();
                                            fd.append('file', f);
                                            router.post(`/admin/cms/media/${previewItem.id}/replace`, fd, {
                                                forceFormData: true,
                                                onSuccess: () => {
                                                    toast.success('Archivo reemplazado.');
                                                    setPreviewItem(null);
                                                },
                                            });
                                        }}
                                    />
                                </label>
                                <Button
                                    size="sm"
                                    onClick={() => {
                                        const target = previewItem;
                                        setPreviewItem(null);
                                        openEditModal(target);
                                    }}
                                >
                                    <Edit2 className="mr-1.5 h-3.5 w-3.5" /> Editar metadatos
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Metadata Modal */}
            <Dialog open={editItem !== null} onOpenChange={(o) => !o && setEditItem(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Editar metadatos del archivo</DialogTitle>
                        <DialogDescription>
                            La URL pública se mantiene intacta para no romper referencias.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitEdit} className="space-y-3">
                        <div className="space-y-1">
                            <Label>Nombre visible *</Label>
                            <Input
                                required
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Texto alternativo (ALT)</Label>
                            <Input
                                value={editForm.alt_text}
                                onChange={(e) => setEditForm({ ...editForm, alt_text: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Descripción</Label>
                            <Textarea
                                rows={2}
                                value={editForm.description}
                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Carpeta</Label>
                            <select
                                value={editForm.folder_id}
                                onChange={(e) => setEditForm({ ...editForm, folder_id: Number(e.target.value) })}
                                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {folders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.parent_id ? `↳ ${f.name}` : f.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setEditItem(null)}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={savingEdit}>
                                {savingEdit ? 'Guardando...' : 'Guardar cambios'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation / Protection Modal */}
            <Dialog open={deleteItem !== null} onOpenChange={(o) => !o && setDeleteItem(null)}>
                <DialogContent>
                    {deleteItem && (
                        <>
                            <DialogHeader>
                                <DialogTitle>
                                    {(deleteItem.usage_count ?? 0) > 0
                                        ? 'Archivo protegido (en uso)'
                                        : 'Confirmar eliminación'}
                                </DialogTitle>
                                <DialogDescription>
                                    {(deleteItem.usage_count ?? 0) > 0
                                        ? `El archivo "${deleteItem.name}" no puede eliminarse porque está vinculado actualmente en:`
                                        : `¿Seguro que deseas eliminar permanentemente "${deleteItem.name}"?`}
                                </DialogDescription>
                            </DialogHeader>
                            {(deleteItem.usage_count ?? 0) > 0 && (
                                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs space-y-1">
                                    <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                                        <ShieldAlert className="h-4 w-4" /> Referencias activas:
                                    </div>
                                    <ul className="list-disc pl-5 text-amber-900">
                                        {(deleteItem.usages || []).map((u) => (
                                            <li key={u}>{u}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setDeleteItem(null)}>
                                    Cerrar
                                </Button>
                                {(deleteItem.usage_count ?? 0) === 0 && (
                                    <Button variant="destructive" onClick={confirmDelete}>
                                        Eliminar archivo
                                    </Button>
                                )}
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* New Folder Modal */}
            <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nueva carpeta</DialogTitle>
                        <DialogDescription>
                            Se creará dentro de: {currentFolderId ? folderMap.get(currentFolderId)?.name : 'Raíz'}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateFolder} className="space-y-4">
                        <Input
                            required
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                            placeholder="Nombre de la carpeta"
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setNewFolderOpen(false)}>
                                Cancelar
                            </Button>
                            <Button type="submit">Crear carpeta</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Bulk Move Modal */}
            <Dialog open={bulkMoveOpen} onOpenChange={setBulkMoveOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Mover {selectedIds.length} archivo(s)</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3">
                        <Label>Carpeta destino</Label>
                        <select
                            value={bulkTargetFolderId}
                            onChange={(e) => setBulkTargetFolderId(Number(e.target.value))}
                            className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            {folders.map((f) => (
                                <option key={f.id} value={f.id}>
                                    {f.parent_id ? `↳ ${f.name}` : f.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setBulkMoveOpen(false)}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => {
                                router.post(
                                    '/admin/cms/media/bulk-move',
                                    { media_ids: selectedIds, folder_id: bulkTargetFolderId },
                                    {
                                        onSuccess: () => {
                                            toast.success('Archivos movidos.');
                                            setBulkMoveOpen(false);
                                            setSelectedIds([]);
                                        },
                                    },
                                );
                            }}
                        >
                            Mover archivos
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

CmsMedia.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Biblioteca multimedia', href: '/admin/cms/media' },
    ],
};
