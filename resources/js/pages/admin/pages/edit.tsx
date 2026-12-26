import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Save,
    Globe,
    Eye,
    Undo2,
    Redo2,
    Monitor,
    Tablet,
    Smartphone,
    Plus,
    Trash2,
    Copy,
    EyeOff,
    ArrowUp,
    ArrowDown,
    Image as ImageIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CmsBlocksRenderer, type CmsBlock } from '@/components/cms/cms-blocks-renderer';
import { CmsMediaPicker } from '@/components/cms/cms-media-picker';
import { toast } from 'sonner';

interface EditPageProps {
    page: any;
    divisions: any[];
    projects: any[];
    products: any[];
    testimonials: any[];
    forms: any[];
}

const BLOCK_LIBRARY: Array<{ type: string; label: string; defaultData: Record<string, any> }> = [
    { type: 'heading', label: 'Título', defaultData: { text: 'Nuevo título', level: 'h2' } },
    { type: 'richtext', label: 'Texto enriquecido', defaultData: { html: '<p>Escribe aquí tu contenido...</p>' } },
    { type: 'image', label: 'Imagen', defaultData: { url: '/images/eladora_print.jpg', alt: '', caption: '' } },
    { type: 'video', label: 'Video', defaultData: { url: '', title: 'Video' } },
    { type: 'button', label: 'Botón', defaultData: { label: 'Contáctanos', href: 'whatsapp' } },
    {
        type: 'columns',
        label: 'Columnas',
        defaultData: {
            items: [
                { title: 'Columna 1', text: 'Descripción breve...' },
                { title: 'Columna 2', text: 'Descripción breve...' },
                { title: 'Columna 3', text: 'Descripción breve...' },
            ],
        },
    },
    { type: 'gallery', label: 'Galería', defaultData: { images: ['/images/eladora_print.jpg', '/images/eladora_moments.jpg', '/images/eladora_studio.jpg'] } },
    { type: 'hero', label: 'Portada / Hero', defaultData: { title_prefix: 'Imprimimos', title_italic_1: 'tus ideas.', subtitle: 'Un universo creativo...', button_label: 'Ver más', button_href: '#universo', show_crown: true } },
    { type: 'banner', label: 'Banner CTA', defaultData: { title_dark: '¿Tienes algo diferente', title_accent: 'en mente?', subtitle: 'Cuéntanos tu idea.', button_label: 'Escríbenos', button_href: 'whatsapp' } },
    { type: 'divisions', label: 'Servicios / Divisiones', defaultData: { title: 'Servicios', subtitle: 'Tres universos. Una misma intención.' } },
    { type: 'products', label: 'Productos tienda', defaultData: { title: 'Productos destacados' } },
    { type: 'projects', label: 'Proyectos portafolio', defaultData: { title: 'Proyectos destacados' } },
    { type: 'testimonials', label: 'Testimonios', defaultData: { title: 'Lo que dicen nuestros clientes' } },
    { type: 'form', label: 'Formulario web', defaultData: { title: 'Solicita tu cotización', form_slug: 'contacto-web' } },
    { type: 'divider', label: 'Separador', defaultData: {} },
];

export default function Edit({ page, divisions, projects, products, testimonials, forms }: EditPageProps) {
    const initialBlocks: CmsBlock[] =
        (page.draft_blocks && page.draft_blocks.length > 0 ? page.draft_blocks : page.published_blocks) || [];

    const [title, setTitle] = useState<string>(page.title || '');
    const [slug, setSlug] = useState<string>(page.slug || '');
    const [seoTitle, setSeoTitle] = useState<string>(page.seo_title || '');
    const [seoDescription, setSeoDescription] = useState<string>(page.seo_description || '');

    const [blocks, setBlocks] = useState<CmsBlock[]>(initialBlocks);
    const [history, setHistory] = useState<CmsBlock[][]>([initialBlocks]);
    const [historyIdx, setHistoryIdx] = useState(0);
    const [selectedId, setSelectedId] = useState<string | null>(initialBlocks[0]?.id || null);
    const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
    const [saving, setSaving] = useState(false);
    const [mediaOpen, setMediaOpen] = useState(false);
    const [mediaTargetField, setMediaTargetField] = useState<string>('url');
    const [mobileTab, setMobileTab] = useState<'layers' | 'canvas' | 'props'>('canvas');
    const [dragIdx, setDragIdx] = useState<number | null>(null);

    const pushBlocks = (next: CmsBlock[]) => {
        const sliced = history.slice(0, historyIdx + 1);
        setHistory([...sliced, next]);
        setHistoryIdx(sliced.length);
        setBlocks(next);
    };

    const undo = () => {
        if (historyIdx > 0) {
            const idx = historyIdx - 1;
            setHistoryIdx(idx);
            setBlocks(history[idx]);
        }
    };

    const redo = () => {
        if (historyIdx < history.length - 1) {
            const idx = historyIdx + 1;
            setHistoryIdx(idx);
            setBlocks(history[idx]);
        }
    };

    const addBlock = (type: string) => {
        const tpl = BLOCK_LIBRARY.find((b) => b.type === type);
        const newBlock: CmsBlock = {
            id: `blk-${Math.random().toString(36).slice(2, 8)}`,
            type,
            hidden: false,
            data: JSON.parse(JSON.stringify(tpl?.defaultData || {})),
            style: { paddingY: 'md' },
        };
        pushBlocks([...blocks, newBlock]);
        setSelectedId(newBlock.id);
    };

    const selectedBlock = blocks.find((b) => b.id === selectedId) || null;

    const updateSelectedData = (key: string, value: any) => {
        if (!selectedBlock) return;
        pushBlocks(
            blocks.map((b) =>
                b.id === selectedBlock.id ? { ...b, data: { ...b.data, [key]: value } } : b,
            ),
        );
    };

    const updateSelectedStyle = (key: string, value: any) => {
        if (!selectedBlock) return;
        pushBlocks(
            blocks.map((b) =>
                b.id === selectedBlock.id ? { ...b, style: { ...(b.style || {}), [key]: value } } : b,
            ),
        );
    };

    const moveBlock = (index: number, dir: -1 | 1) => {
        const target = index + dir;
        if (target < 0 || target >= blocks.length) return;
        const copy = [...blocks];
        const [item] = copy.splice(index, 1);
        copy.splice(target, 0, item);
        pushBlocks(copy);
    };

    const duplicateBlock = (index: number) => {
        const orig = blocks[index];
        const copy: CmsBlock = {
            ...JSON.parse(JSON.stringify(orig)),
            id: `blk-${Math.random().toString(36).slice(2, 8)}`,
        };
        const next = [...blocks];
        next.splice(index + 1, 0, copy);
        pushBlocks(next);
        setSelectedId(copy.id);
    };

    const toggleHidden = (index: number) => {
        pushBlocks(blocks.map((b, i) => (i === index ? { ...b, hidden: !b.hidden } : b)));
    };

    const removeBlock = (index: number) => {
        const next = blocks.filter((_, i) => i !== index);
        pushBlocks(next);
        if (selectedId === blocks[index]?.id) {
            setSelectedId(next[0]?.id || null);
        }
    };

    const handleSave = (publishNow: boolean) => {
        setSaving(true);
        router.post(
            `/admin/pages/${page.id}`,
            {
                _method: 'PUT',
                title,
                slug,
                seo_title: seoTitle,
                seo_description: seoDescription,
                draft_blocks: blocks as any,
                publish_now: publishNow,
            },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(publishNow ? 'Página publicada en el sitio.' : 'Borrador guardado.'),
                onError: () => toast.error('No se pudo guardar la página.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    const canvasWidth =
        viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'w-full';

    return (
        <>
            <Head title={`Constructor: ${title} - Sitio Web CMS`} />
            <div className="flex flex-col min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] bg-muted/20">
                {/* Top Builder Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-card px-4 py-2.5">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/admin/pages">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-base font-bold">{title}</h1>
                                <Badge variant={page.is_published ? 'default' : 'secondary'}>
                                    {page.is_published ? 'Publicada' : 'Borrador'}
                                </Badge>
                            </div>
                            <p className="text-xs font-mono text-muted-foreground">/{slug}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <Button variant="ghost" size="icon" onClick={undo} disabled={historyIdx <= 0} title="Deshacer">
                            <Undo2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={redo} disabled={historyIdx >= history.length - 1} title="Rehacer">
                            <Redo2 className="h-4 w-4" />
                        </Button>
                        <div className="mx-2 h-5 w-px bg-border" />
                        <Button variant={viewport === 'desktop' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewport('desktop')} title="Escritorio">
                            <Monitor className="h-4 w-4" />
                        </Button>
                        <Button variant={viewport === 'tablet' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewport('tablet')} title="Tablet">
                            <Tablet className="h-4 w-4" />
                        </Button>
                        <Button variant={viewport === 'mobile' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewport('mobile')} title="Móvil">
                            <Smartphone className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <a href={slug === 'home' ? '/?preview=1' : `/${slug}?preview=1`} target="_blank" rel="noopener noreferrer">
                                <Eye className="mr-1.5 h-4 w-4" /> Vista previa
                            </a>
                        </Button>
                        <Button variant="outline" size="sm" disabled={saving} onClick={() => handleSave(false)}>
                            <Save className="mr-1.5 h-4 w-4" /> Guardar borrador
                        </Button>
                        <Button size="sm" disabled={saving} onClick={() => handleSave(true)}>
                            <Globe className="mr-1.5 h-4 w-4" /> Publicar
                        </Button>
                    </div>
                </div>

                {/* Mobile Tab Switcher (< lg) */}
                <div className="lg:hidden grid grid-cols-3 border-b bg-card text-xs font-medium">
                    <button
                        type="button"
                        onClick={() => setMobileTab('layers')}
                        className={`py-2.5 border-b-2 ${mobileTab === 'layers' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                    >
                        1. Bloques ({blocks.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setMobileTab('canvas')}
                        className={`py-2.5 border-b-2 ${mobileTab === 'canvas' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                    >
                        2. Lienzo
                    </button>
                    <button
                        type="button"
                        onClick={() => setMobileTab('props')}
                        className={`py-2.5 border-b-2 ${mobileTab === 'props' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                    >
                        3. Editar
                    </button>
                </div>

                {/* 3-Column Builder Workspace */}
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:overflow-hidden">
                    {/* Left: Elements Library & Layers */}
                    <div className={`${mobileTab === 'layers' ? 'block' : 'hidden'} lg:block lg:col-span-3 border-r bg-card overflow-y-auto p-4 space-y-6`}>
                        <div>
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                                Agregar bloque
                            </h2>
                            <div className="grid grid-cols-2 gap-1.5">
                                {BLOCK_LIBRARY.map((item) => (
                                    <button
                                        key={item.type}
                                        type="button"
                                        onClick={() => addBlock(item.type)}
                                        className="flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium hover:border-primary hover:bg-primary/5 text-left transition-colors"
                                    >
                                        <Plus className="h-3.5 w-3.5 text-primary shrink-0" />
                                        <span className="truncate">{item.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                                Capas ({blocks.length}) — Arrastra para ordenar
                            </h2>
                            <div className="space-y-1.5">
                                {blocks.map((b, idx) => (
                                    <div
                                        key={b.id}
                                        draggable
                                        onDragStart={() => setDragIdx(idx)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => {
                                            if (dragIdx === null || dragIdx === idx) return;
                                            const copy = [...blocks];
                                            const [moved] = copy.splice(dragIdx, 1);
                                            copy.splice(idx, 0, moved);
                                            pushBlocks(copy);
                                            setDragIdx(null);
                                        }}
                                        onClick={() => {
                                            setSelectedId(b.id);
                                            setMobileTab('props');
                                        }}
                                        className={`flex items-center justify-between gap-1 rounded-lg border px-2.5 py-2 text-xs cursor-pointer ${
                                            selectedId === b.id ? 'border-primary bg-primary/10 font-semibold' : 'bg-background'
                                        }`}
                                    >
                                        <span className="truncate capitalize">
                                            {idx + 1}. {b.type}
                                        </span>
                                        <div className="flex items-center gap-0.5 shrink-0">
                                            <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(idx, -1); }} className="p-1 hover:text-primary" title="Subir">
                                                <ArrowUp className="h-3 w-3" />
                                            </button>
                                            <button type="button" onClick={(e) => { e.stopPropagation(); moveBlock(idx, 1); }} className="p-1 hover:text-primary" title="Bajar">
                                                <ArrowDown className="h-3 w-3" />
                                            </button>
                                            <button type="button" onClick={(e) => { e.stopPropagation(); duplicateBlock(idx); }} className="p-1 hover:text-primary" title="Duplicar">
                                                <Copy className="h-3 w-3" />
                                            </button>
                                            <button type="button" onClick={(e) => { e.stopPropagation(); toggleHidden(idx); }} className="p-1 hover:text-primary" title="Ocultar/Mostrar">
                                                {b.hidden ? <EyeOff className="h-3 w-3 text-amber-600" /> : <Eye className="h-3 w-3" />}
                                            </button>
                                            <button type="button" onClick={(e) => { e.stopPropagation(); removeBlock(idx); }} className="p-1 hover:text-destructive" title="Eliminar">
                                                <Trash2 className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Center: Visual Canvas */}
                    <div className={`${mobileTab === 'canvas' ? 'flex' : 'hidden'} lg:flex lg:col-span-6 overflow-y-auto p-4 sm:p-6 bg-muted/40 justify-center`}>
                        <div className={`${canvasWidth} bg-white shadow-xl rounded-xl overflow-hidden border min-h-full transition-all`}>
                            <CmsBlocksRenderer
                                blocks={blocks}
                                divisions={divisions}
                                featuredProjects={projects}
                                featuredProducts={products}
                                testimonials={testimonials}
                                forms={forms}
                                isEditor
                                selectedBlockId={selectedId}
                                onSelectBlock={(id) => {
                                    setSelectedId(id);
                                    setMobileTab('props');
                                }}
                            />
                        </div>
                    </div>

                    {/* Right: Properties & Page Settings */}
                    <div className={`${mobileTab === 'props' ? 'block' : 'hidden'} lg:block lg:col-span-3 border-l bg-card overflow-y-auto p-4 space-y-6`}>
                        {selectedBlock ? (
                            <div className="space-y-4">
                                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Propiedades: {selectedBlock.type}
                                </h2>

                                {selectedBlock.type === 'founder' && (
                                    <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Distribución</Label>
                                            <select
                                                value={selectedBlock.data?.layout_style || 'left'}
                                                onChange={(e) => updateSelectedData('layout_style', e.target.value)}
                                                className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                            >
                                                <option value="left">Imagen a la izquierda</option>
                                                <option value="right">Imagen a la derecha</option>
                                                <option value="center">Diseño centrado</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Texto botón CTA (opcional)</Label>
                                            <Input
                                                value={selectedBlock.data?.button_label || ''}
                                                onChange={(e) => updateSelectedData('button_label', e.target.value)}
                                                placeholder="Ej. Trabajemos Juntos"
                                            />
                                        </div>
                                    </div>
                                )}

                                {selectedBlock.type === 'hero' && (
                                    <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Imagen de fondo (Escritorio)</Label>
                                            <div className="flex gap-1.5">
                                                <Input
                                                    value={selectedBlock.data?.bg_image || ''}
                                                    onChange={(e) => updateSelectedData('bg_image', e.target.value)}
                                                    placeholder="Opcional"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => {
                                                        setMediaTargetField('bg_image');
                                                        setMediaOpen(true);
                                                    }}
                                                >
                                                    <ImageIcon className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Imagen de fondo (Móvil)</Label>
                                            <div className="flex gap-1.5">
                                                <Input
                                                    value={selectedBlock.data?.mobile_bg_image || ''}
                                                    onChange={(e) => updateSelectedData('mobile_bg_image', e.target.value)}
                                                    placeholder="Opcional"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => {
                                                        setMediaTargetField('mobile_bg_image');
                                                        setMediaOpen(true);
                                                    }}
                                                >
                                                    <ImageIcon className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Opacidad overlay ({selectedBlock.data?.overlay_opacity ?? 35}%)</Label>
                                            <Input
                                                type="range"
                                                min={0}
                                                max={90}
                                                value={selectedBlock.data?.overlay_opacity ?? 35}
                                                onChange={(e) => updateSelectedData('overlay_opacity', Number(e.target.value))}
                                            />
                                        </div>
                                    </div>
                                )}

                                {Object.entries(selectedBlock.data || {}).map(([key, val]) => {
                                    if (typeof val === 'string') {
                                        const isImageField = key === 'url' || key === 'image';
                                        return (
                                            <div key={key} className="space-y-1.5">
                                                <Label className="text-xs capitalize">{key.replace(/_/g, ' ')}</Label>
                                                {val.length > 80 || key === 'html' ? (
                                                    <Textarea
                                                        rows={3}
                                                        value={val}
                                                        onChange={(e) => updateSelectedData(key, e.target.value)}
                                                    />
                                                ) : (
                                                    <div className="flex gap-1.5">
                                                        <Input
                                                            value={val}
                                                            onChange={(e) => updateSelectedData(key, e.target.value)}
                                                        />
                                                        {isImageField && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="icon"
                                                                onClick={() => {
                                                                    setMediaTargetField(key);
                                                                    setMediaOpen(true);
                                                                }}
                                                            >
                                                                <ImageIcon className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    }
                                    return null;
                                })}

                                <div className="border-t pt-4 space-y-3">
                                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Estilos del bloque
                                    </h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Fondo HEX</Label>
                                            <Input
                                                type="color"
                                                value={selectedBlock.style?.bgColor || '#FFFFFF'}
                                                onChange={(e) => updateSelectedStyle('bgColor', e.target.value)}
                                                className="h-9 p-1"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Texto HEX</Label>
                                            <Input
                                                type="color"
                                                value={selectedBlock.style?.textColor || '#1F1B16'}
                                                onChange={(e) => updateSelectedStyle('textColor', e.target.value)}
                                                className="h-9 p-1"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Espaciado vertical</Label>
                                        <select
                                            value={selectedBlock.style?.paddingY || 'md'}
                                            onChange={(e) => updateSelectedStyle('paddingY', e.target.value)}
                                            className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                        >
                                            <option value="sm">Compacto</option>
                                            <option value="md">Normal</option>
                                            <option value="lg">Amplio</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Alineación</Label>
                                        <select
                                            value={selectedBlock.style?.textAlign || 'left'}
                                            onChange={(e) => updateSelectedStyle('textAlign', e.target.value)}
                                            className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                        >
                                            <option value="left">Izquierda</option>
                                            <option value="center">Centrado</option>
                                            <option value="right">Derecha</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-muted-foreground">
                                Haz clic en cualquier bloque del lienzo para editar sus propiedades.
                            </p>
                        )}

                        <div className="border-t pt-4 space-y-3">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Ajustes y SEO de página
                            </h3>
                            <div className="space-y-1">
                                <Label className="text-xs">Título</Label>
                                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                            </div>
                            {page.slug !== 'home' && (
                                <div className="space-y-1">
                                    <Label className="text-xs">Slug URL</Label>
                                    <Input value={slug} onChange={(e) => setSlug(e.target.value)} />
                                </div>
                            )}
                            <div className="space-y-1">
                                <Label className="text-xs">Título SEO</Label>
                                <Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Meta descripción</Label>
                                <Textarea rows={2} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <CmsMediaPicker
                open={mediaOpen}
                onOpenChange={setMediaOpen}
                onSelect={(item) => updateSelectedData(mediaTargetField, item.url)}
            />
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Páginas y constructor', href: '/admin/pages' },
        { title: 'Constructor Visual', href: '#' },
    ],
};
