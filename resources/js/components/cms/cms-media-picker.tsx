import { useEffect, useState } from 'react';
import { UploadCloud, Search, Check, FileText, Film, Image as ImageIcon } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export interface CmsMediaItem {
    id: number;
    folder: string;
    name: string;
    filename: string;
    url: string;
    file_type: 'image' | 'video' | 'pdf' | 'graphic';
    alt_text?: string | null;
}

interface CmsMediaPickerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (item: CmsMediaItem) => void;
    acceptType?: 'all' | 'image' | 'video' | 'pdf';
    title?: string;
}

export function CmsMediaPicker({
    open,
    onOpenChange,
    onSelect,
    acceptType = 'image',
    title = 'Seleccionar de la Biblioteca Multimedia',
}: CmsMediaPickerProps) {
    const [items, setItems] = useState<CmsMediaItem[]>([]);
    const [folders, setFolders] = useState<Array<{ id: number; name: string; parent_id: number | null }>>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [search, setSearch] = useState('');
    const [folderId, setFolderId] = useState<string>('all');

    const loadMedia = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ json: '1' });
            if (acceptType !== 'all') params.set('type', acceptType);
            if (folderId !== 'all') params.set('folder_id', folderId);
            if (search.trim()) params.set('search', search.trim());

            const res = await fetch(`/admin/cms/media?${params.toString()}`, {
                headers: { Accept: 'application/json' },
            });
            if (res.ok) {
                const json = await res.json();
                setItems(json.items || []);
                setFolders(json.folders || []);
            }
        } catch {
            toast.error('No se pudo cargar la biblioteca multimedia.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            void loadMedia();
        }
    }, [open, folderId, acceptType]);

    const handleDirectUpload = async (files: FileList | null) => {
        if (!files || files.length === 0) return;
        setUploading(true);
        try {
            const formData = new FormData();
            Array.from(files).forEach((f) => formData.append('files[]', f));
            if (folderId !== 'all') {
                formData.append('folder_id', folderId);
            }

            const csrf =
                document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ||
                decodeURIComponent(
                    document.cookie
                        .split('; ')
                        .find((r) => r.startsWith('XSRF-TOKEN='))
                        ?.split('=')[1] || '',
                );

            const res = await fetch('/admin/cms/media', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                },
                body: formData,
            });
            if (res.ok) {
                toast.success('Archivo subido correctamente.');
                await loadMedia();
            } else {
                toast.error('Error al subir el archivo.');
            }
        } catch {
            toast.error('No se pudo subir el archivo.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        Elige un recurso existente o sube uno nuevo sin salir de esta pantalla.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-wrap items-center gap-2 py-2 border-b">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && void loadMedia()}
                            placeholder="Buscar por nombre..."
                            className="pl-8"
                        />
                    </div>
                    <select
                        value={folderId}
                        onChange={(e) => setFolderId(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="all">Todas las carpetas</option>
                        {folders.map((f) => (
                            <option key={f.id} value={String(f.id)}>
                                {f.parent_id ? `↳ ${f.name}` : f.name}
                            </option>
                        ))}
                    </select>
                    <Button variant="outline" size="sm" onClick={() => void loadMedia()}>
                        Buscar
                    </Button>
                    <label className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground cursor-pointer hover:bg-primary/90">
                        <UploadCloud className="h-4 w-4" />
                        <span>{uploading ? 'Subiendo...' : 'Subir archivo'}</span>
                        <input
                            type="file"
                            multiple
                            className="hidden"
                            disabled={uploading}
                            onChange={(e) => void handleDirectUpload(e.target.files)}
                        />
                    </label>
                </div>

                <div className="flex-1 overflow-y-auto py-3">
                    {loading ? (
                        <div className="py-12 text-center text-sm text-muted-foreground">
                            Cargando biblioteca...
                        </div>
                    ) : items.length === 0 ? (
                        <div className="py-12 text-center text-sm text-muted-foreground">
                            No se encontraron archivos.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {items.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        onSelect(item);
                                        onOpenChange(false);
                                    }}
                                    className="group relative flex flex-col overflow-hidden rounded-lg border bg-card text-left hover:border-primary transition-colors"
                                >
                                    <div className="aspect-square w-full bg-muted/40 flex items-center justify-center overflow-hidden">
                                        {item.file_type === 'image' || item.file_type === 'graphic' ? (
                                            <img
                                                src={item.url}
                                                alt={item.alt_text || item.name}
                                                className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                                            />
                                        ) : item.file_type === 'video' ? (
                                            <Film className="h-8 w-8 text-muted-foreground" />
                                        ) : item.file_type === 'pdf' ? (
                                            <FileText className="h-8 w-8 text-muted-foreground" />
                                        ) : (
                                            <ImageIcon className="h-8 w-8 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="p-2">
                                        <p className="text-xs font-medium truncate">{item.name}</p>
                                        <p className="text-[10px] text-muted-foreground truncate">{item.folder}</p>
                                    </div>
                                    <span className="absolute top-2 right-2 hidden group-hover:flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                                        <Check className="h-3.5 w-3.5" />
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
