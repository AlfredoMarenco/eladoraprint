import { useCallback, useEffect, useRef, useState } from 'react';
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
    Settings2,
    CheckCircle2,
    Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    CmsBlocksRenderer,
    type CmsBlock,
    type CmsBlockStyle,
    type DeviceViewport,
} from '@/components/cms/cms-blocks-renderer';
import { BuilderLeftPanel } from '@/components/cms/builder/builder-left-panel';
import { BuilderRightPanel } from '@/components/cms/builder/builder-right-panel';
import {
    cloneBlockWithFreshIds,
    createBlock,
    duplicateBlockById,
    findBlockById,
    insertBlockIntoColumn,
    moveBlockById,
    removeBlockById,
    resetBlockStylesToDefault,
    updateBlockById,
} from '@/components/cms/builder/builder-catalog';
import { toast } from 'sonner';

interface EditPageProps {
    page: any;
    all_pages?: any[];
    divisions: any[];
    projects: any[];
    products: any[];
    testimonials: any[];
    forms: any[];
    templates?: any[];
    versions?: any[];
}

function getCsrfToken(): string {
    return (
        document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ||
        decodeURIComponent(
            document.cookie
                .split('; ')
                .find((r) => r.startsWith('XSRF-TOKEN='))
                ?.split('=')[1] || '',
        )
    );
}

export default function Edit({
    page,
    all_pages = [],
    divisions,
    projects,
    products,
    testimonials,
    forms,
    templates: initialTemplates = [],
    versions: initialVersions = [],
}: EditPageProps) {
    const initialBlocks: CmsBlock[] =
        (page.draft_blocks && page.draft_blocks.length > 0 ? page.draft_blocks : page.published_blocks) || [];

    const [title, setTitle] = useState<string>(page.title || '');
    const [slug, setSlug] = useState<string>(page.slug || '');
    const [seoTitle, setSeoTitle] = useState<string>(page.seo_title || '');
    const [seoDescription, setSeoDescription] = useState<string>(page.seo_description || '');
    const [ogImageUrl, setOgImageUrl] = useState<string>(page.og_image_url || '');
    const [noindex, setNoindex] = useState<boolean>(Boolean(page.noindex));

    const [blocks, setBlocks] = useState<CmsBlock[]>(initialBlocks);
    const [history, setHistory] = useState<CmsBlock[][]>([initialBlocks]);
    const [historyIdx, setHistoryIdx] = useState(0);
    const [selectedId, setSelectedId] = useState<string | null>(initialBlocks[0]?.id || null);
    const [viewport, setViewport] = useState<DeviceViewport>('desktop');
    const [saving, setSaving] = useState(false);
    const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    const [autosaveEnabled, setAutosaveEnabled] = useState(true);
    const [mobileTab, setMobileTab] = useState<'layers' | 'canvas' | 'props'>('canvas');
    const [showPageSettings, setShowPageSettings] = useState(false);
    const [targetColumn, setTargetColumn] = useState<{ sectionId: string; colIndex: number } | null>(null);

    const [templates, setTemplates] = useState<any[]>(initialTemplates);
    const [versions, setVersions] = useState<any[]>(initialVersions);

    const [tplModalOpen, setTplModalOpen] = useState(false);
    const [tplName, setTplName] = useState('');
    const [tplCategory, setTplCategory] = useState('Mis plantillas');
    const [tplType, setTplType] = useState<'section' | 'page'>('section');
    const [tplBlockPayload, setTplBlockPayload] = useState<CmsBlock | null>(null);

    const isFirstRender = useRef(true);

    const pushBlocks = useCallback(
        (next: CmsBlock[]) => {
            setHistory((prev) => {
                const sliced = prev.slice(0, historyIdx + 1);
                return [...sliced, next];
            });
            setHistoryIdx((idx) => idx + 1);
            setBlocks(next);
        },
        [historyIdx],
    );

    const undo = useCallback(() => {
        if (historyIdx > 0) {
            const idx = historyIdx - 1;
            setHistoryIdx(idx);
            setBlocks(history[idx]);
        }
    }, [historyIdx, history]);

    const redo = useCallback(() => {
        if (historyIdx < history.length - 1) {
            const idx = historyIdx + 1;
            setHistoryIdx(idx);
            setBlocks(history[idx]);
        }
    }, [historyIdx, history]);

    // Debounced Autosave (3.5s)
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (!autosaveEnabled) return;

        const timer = setTimeout(async () => {
            setAutosaveStatus('saving');
            try {
                const csrf = getCsrfToken();
                const res = await fetch(`/admin/pages/${page.id}/autosave`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                    },
                    body: JSON.stringify({
                        title,
                        seo_title: seoTitle,
                        seo_description: seoDescription,
                        og_image_url: ogImageUrl,
                        noindex,
                        draft_blocks: blocks,
                    }),
                });
                if (res.ok) {
                    const json = await res.json();
                    if (Array.isArray(json.versions)) {
                        setVersions(json.versions);
                    }
                    setAutosaveStatus('saved');
                } else {
                    setAutosaveStatus('idle');
                }
            } catch {
                setAutosaveStatus('idle');
            }
        }, 3500);

        return () => clearTimeout(timer);
    }, [blocks, title, seoTitle, seoDescription, ogImageUrl, noindex, autosaveEnabled, page.id]);

    const handleSave = useCallback(
        (publishNow: boolean) => {
            setSaving(true);
            router.post(
                `/admin/pages/${page.id}/save`,
                {
                    title,
                    slug,
                    seo_title: seoTitle,
                    seo_description: seoDescription,
                    og_image_url: ogImageUrl,
                    noindex,
                    draft_blocks: blocks as any,
                    publish_now: publishNow,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setAutosaveStatus('saved');
                        toast.success(publishNow ? 'Página publicada en el sitio.' : 'Borrador guardado.');
                    },
                    onError: () => toast.error('No se pudo guardar la página.'),
                    onFinish: () => setSaving(false),
                },
            );
        },
        [page.id, title, slug, seoTitle, seoDescription, ogImageUrl, noindex, blocks],
    );

    // Keyboard shortcuts: Ctrl+Z, Ctrl+Y, Ctrl+S
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const tag = (e.target as HTMLElement)?.tagName;
            const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                handleSave(false);
                return;
            }
            if (isInput) return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
                e.preventDefault();
                undo();
            } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
                e.preventDefault();
                redo();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [undo, redo, handleSave]);

    const addBlock = (type: string) => {
        const newBlock = createBlock(type);
        if (targetColumn) {
            pushBlocks(insertBlockIntoColumn(blocks, targetColumn.sectionId, targetColumn.colIndex, newBlock));
            setTargetColumn(null);
        } else {
            pushBlocks([...blocks, newBlock]);
        }
        setSelectedId(newBlock.id);
        setShowPageSettings(false);
        setMobileTab('canvas');
    };

    const selectedBlock = findBlockById(blocks, selectedId);

    const updateSelectedData = (key: string, value: any) => {
        if (!selectedBlock) return;
        pushBlocks(
            updateBlockById(blocks, selectedBlock.id, (b) => ({
                ...b,
                data: { ...b.data, [key]: value },
            })),
        );
    };

    const updateSelectedStyle = (key: keyof CmsBlockStyle, value: any, targetViewport: DeviceViewport = 'desktop') => {
        if (!selectedBlock) return;
        pushBlocks(
            updateBlockById(blocks, selectedBlock.id, (b) => {
                if (targetViewport === 'desktop') {
                    return { ...b, style: { ...(b.style || {}), [key]: value } };
                }
                const prevDevice = b.responsive?.[targetViewport] || {};
                const nextDevice = { ...prevDevice, [key]: value };
                if (value === undefined) delete nextDevice[key];
                return {
                    ...b,
                    responsive: {
                        ...(b.responsive || {}),
                        [targetViewport]: nextDevice,
                    },
                };
            }),
        );
    };

    const updateSelectedVisibility = (device: DeviceViewport, hidden: boolean) => {
        if (!selectedBlock) return;
        const field = device === 'desktop' ? 'hideDesktop' : device === 'tablet' ? 'hideTablet' : 'hideMobile';
        pushBlocks(updateBlockById(blocks, selectedBlock.id, (b) => ({ ...b, [field]: hidden })));
    };

    const handleResetStyles = (scope: 'all' | DeviceViewport) => {
        if (!selectedBlock) return;
        pushBlocks(updateBlockById(blocks, selectedBlock.id, (b) => resetBlockStylesToDefault(b, scope)));
        toast.success(scope === 'all' ? 'Estilos restaurados a valores originales.' : `Ajustes de ${scope} limpiados.`);
    };

    const handleSaveTemplateSubmit = async () => {
        if (!tplName.trim()) {
            toast.error('Escribe un nombre para la plantilla.');
            return;
        }
        try {
            const csrf = getCsrfToken();
            const payload = tplType === 'page' ? blocks : tplBlockPayload;
            if (!payload) return;
            const res = await fetch('/admin/cms/templates', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                },
                body: JSON.stringify({
                    name: tplName.trim(),
                    type: tplType,
                    category: tplCategory.trim() || 'Mis plantillas',
                    payload,
                }),
            });
            const json = await res.json();
            if (res.ok) {
                setTemplates(json.templates || []);
                setTplModalOpen(false);
                setTplName('');
                toast.success('Plantilla guardada.');
            } else {
                toast.error(json.message || 'No se pudo guardar la plantilla.');
            }
        } catch {
            toast.error('Error de conexión al guardar la plantilla.');
        }
    };

    const handleInsertTemplate = (tpl: any) => {
        if (tpl.type === 'page' && Array.isArray(tpl.payload)) {
            const cloned = tpl.payload.map(cloneBlockWithFreshIds);
            pushBlocks([...blocks, ...cloned]);
            if (cloned[0]) setSelectedId(cloned[0].id);
        } else if (tpl.payload) {
            const cloned = cloneBlockWithFreshIds(tpl.payload);
            pushBlocks([...blocks, cloned]);
            setSelectedId(cloned.id);
        }
        toast.success(`Plantilla "${tpl.name}" insertada.`);
    };

    const handleDeleteTemplate = async (templateId: number) => {
        try {
            const csrf = getCsrfToken();
            const res = await fetch(`/admin/cms/templates/${templateId}/delete`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                },
            });
            if (res.ok) {
                const json = await res.json();
                setTemplates(json.templates || []);
                toast.success('Plantilla eliminada.');
            }
        } catch {
            toast.error('No se pudo eliminar la plantilla.');
        }
    };

    const handleRestoreVersion = async (versionId: number) => {
        try {
            const csrf = getCsrfToken();
            const res = await fetch(`/admin/pages/${page.id}/versions/${versionId}/restore`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                },
            });
            const json = await res.json();
            if (res.ok && Array.isArray(json.blocks)) {
                pushBlocks(json.blocks);
                if (Array.isArray(json.versions)) setVersions(json.versions);
                toast.success('Versión restaurada en el borrador.');
            } else {
                toast.error('No se pudo restaurar la versión.');
            }
        } catch {
            toast.error('Error al restaurar la versión.');
        }
    };

    const canvasWidth =
        viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'w-full';

    return (
        <>
            <Head title={`Constructor: ${title} - Sitio Web CMS`} />
            <div className="flex flex-col min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] bg-muted/20">
                {/* Top Builder Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-card px-3 py-2">
                    <div className="flex items-center gap-2.5">
                        <Button variant="outline" size="icon" className="h-8 w-8" asChild>
                            <Link href="/admin/pages">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-2">
                                {all_pages.length > 0 ? (
                                    <select
                                        value={page.id}
                                        onChange={(e) => router.visit(`/admin/pages/${e.target.value}/edit`)}
                                        className="h-7 rounded border bg-background px-2 text-xs font-semibold"
                                    >
                                        {all_pages.map((p: any) => (
                                            <option key={p.id} value={p.id}>
                                                {p.title} (/{p.slug === 'home' ? '' : p.slug})
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <h1 className="text-sm font-bold">{title}</h1>
                                )}
                                <Badge variant={page.is_published ? 'default' : 'secondary'} className="text-[10px]">
                                    {page.is_published ? 'Publicada' : 'Borrador'}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                                {autosaveStatus === 'saving' && (
                                    <span className="flex items-center gap-1 text-amber-600">
                                        <Loader2 className="h-3 w-3 animate-spin" /> Autoguardando...
                                    </span>
                                )}
                                {autosaveStatus === 'saved' && (
                                    <span className="flex items-center gap-1 text-emerald-600">
                                        <CheckCircle2 className="h-3 w-3" /> Borrador guardado
                                    </span>
                                )}
                                <label className="flex items-center gap-1 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={autosaveEnabled}
                                        onChange={(e) => setAutosaveEnabled(e.target.checked)}
                                    />
                                    <span>Autoguardado</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={undo} disabled={historyIdx <= 0} title="Deshacer (Ctrl+Z)">
                            <Undo2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={redo} disabled={historyIdx >= history.length - 1} title="Rehacer (Ctrl+Y)">
                            <Redo2 className="h-4 w-4" />
                        </Button>
                        <div className="mx-1.5 h-5 w-px bg-border" />
                        <Button variant={viewport === 'desktop' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewport('desktop')} title="Escritorio">
                            <Monitor className="h-4 w-4" />
                        </Button>
                        <Button variant={viewport === 'tablet' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewport('tablet')} title="Tablet">
                            <Tablet className="h-4 w-4" />
                        </Button>
                        <Button variant={viewport === 'mobile' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => setViewport('mobile')} title="Celular">
                            <Smartphone className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => setShowPageSettings(!showPageSettings)}
                        >
                            <Settings2 className="mr-1 h-3.5 w-3.5" /> Página / Historial
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 text-xs" asChild>
                            <a href={slug === 'home' ? '/?preview=1' : `/${slug}?preview=1`} target="_blank" rel="noopener noreferrer">
                                <Eye className="mr-1 h-3.5 w-3.5" /> Vista previa
                            </a>
                        </Button>
                        <Button variant="outline" size="sm" className="h-8 text-xs" disabled={saving} onClick={() => handleSave(false)}>
                            <Save className="mr-1 h-3.5 w-3.5" /> Guardar
                        </Button>
                        <Button size="sm" className="h-8 text-xs" disabled={saving} onClick={() => handleSave(true)}>
                            <Globe className="mr-1 h-3.5 w-3.5" /> Publicar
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
                    <div className={`${mobileTab === 'layers' ? 'block' : 'hidden'} lg:block lg:col-span-3 border-r overflow-hidden`}>
                        <BuilderLeftPanel
                            blocks={blocks}
                            selectedId={selectedId}
                            templates={templates}
                            targetColumn={targetColumn}
                            onClearTargetColumn={() => setTargetColumn(null)}
                            onAddBlock={addBlock}
                            onSelectBlock={(id) => {
                                setSelectedId(id);
                                setShowPageSettings(false);
                                setMobileTab('props');
                            }}
                            onMoveBlock={(id, dir) => pushBlocks(moveBlockById(blocks, id, dir))}
                            onDuplicateBlock={(id) => {
                                const res = duplicateBlockById(blocks, id);
                                pushBlocks(res.next);
                                if (res.newId) setSelectedId(res.newId);
                            }}
                            onToggleHiddenBlock={(id) =>
                                pushBlocks(updateBlockById(blocks, id, (b) => ({ ...b, hidden: !b.hidden })))
                            }
                            onDeleteBlock={(id) => {
                                pushBlocks(removeBlockById(blocks, id));
                                if (selectedId === id) setSelectedId(null);
                            }}
                            onReorderRoot={(fromIdx, toIdx) => {
                                const copy = [...blocks];
                                const [moved] = copy.splice(fromIdx, 1);
                                copy.splice(toIdx, 0, moved);
                                pushBlocks(copy);
                            }}
                            onSaveBlockAsTemplate={(block) => {
                                setTplType('section');
                                setTplBlockPayload(block);
                                setTplName(`Sección ${block.type}`);
                                setTplModalOpen(true);
                            }}
                            onSavePageAsTemplate={() => {
                                setTplType('page');
                                setTplBlockPayload(null);
                                setTplName(`Plantilla ${title}`);
                                setTplModalOpen(true);
                            }}
                            onInsertTemplate={handleInsertTemplate}
                            onDeleteTemplate={handleDeleteTemplate}
                        />
                    </div>

                    {/* Center: Visual Canvas */}
                    <div className={`${mobileTab === 'canvas' ? 'flex' : 'hidden'} lg:flex lg:col-span-6 overflow-y-auto p-4 sm:p-6 bg-muted/40 justify-center`}>
                        <div className={`${canvasWidth} eladora-public-scope bg-white shadow-xl rounded-xl overflow-hidden border min-h-full transition-all`}>
                            <CmsBlocksRenderer
                                blocks={blocks}
                                divisions={divisions}
                                featuredProjects={projects}
                                featuredProducts={products}
                                testimonials={testimonials}
                                forms={forms}
                                isEditor
                                forceViewport={viewport}
                                selectedBlockId={selectedId}
                                onSelectBlock={(id) => {
                                    setSelectedId(id);
                                    setShowPageSettings(false);
                                    setMobileTab('props');
                                }}
                                onMoveBlock={(id, dir) => pushBlocks(moveBlockById(blocks, id, dir))}
                                onDuplicateBlock={(id) => {
                                    const res = duplicateBlockById(blocks, id);
                                    pushBlocks(res.next);
                                    if (res.newId) setSelectedId(res.newId);
                                }}
                                onToggleHiddenBlock={(id) =>
                                    pushBlocks(updateBlockById(blocks, id, (b) => ({ ...b, hidden: !b.hidden })))
                                }
                                onDeleteBlock={(id) => {
                                    pushBlocks(removeBlockById(blocks, id));
                                    if (selectedId === id) setSelectedId(null);
                                }}
                                onSaveAsTemplate={(block) => {
                                    setTplType('section');
                                    setTplBlockPayload(block);
                                    setTplName(`Sección ${block.type}`);
                                    setTplModalOpen(true);
                                }}
                                onAddChildToColumn={(sectionId, colIndex) => {
                                    setTargetColumn({ sectionId, colIndex });
                                    setMobileTab('layers');
                                }}
                                onDropNewBlock={(type, targetIndex) => {
                                    const nb = createBlock(type);
                                    const copy = [...blocks];
                                    copy.splice(targetIndex, 0, nb);
                                    pushBlocks(copy);
                                    setSelectedId(nb.id);
                                    setShowPageSettings(false);
                                }}
                            />
                        </div>
                    </div>

                    {/* Right: Properties, Styles, Responsive & Versions */}
                    <div className={`${mobileTab === 'props' ? 'block' : 'hidden'} lg:block lg:col-span-3 border-l overflow-hidden`}>
                        <BuilderRightPanel
                            selectedBlock={selectedBlock}
                            viewport={viewport}
                            onViewportChange={setViewport}
                            onUpdateData={updateSelectedData}
                            onUpdateStyle={updateSelectedStyle}
                            onUpdateVisibility={updateSelectedVisibility}
                            onResetStyles={handleResetStyles}
                            showPageSettings={showPageSettings}
                            onTogglePageSettings={setShowPageSettings}
                            pageTitle={title}
                            onPageTitleChange={setTitle}
                            pageSlug={slug}
                            onPageSlugChange={setSlug}
                            isHome={page.slug === 'home'}
                            seoTitle={seoTitle}
                            onSeoTitleChange={setSeoTitle}
                            seoDescription={seoDescription}
                            onSeoDescriptionChange={setSeoDescription}
                            ogImageUrl={ogImageUrl}
                            onOgImageUrlChange={setOgImageUrl}
                            noindex={noindex}
                            onNoindexChange={setNoindex}
                            versions={versions}
                            onRestoreVersion={handleRestoreVersion}
                            divisions={divisions}
                            products={products}
                            projects={projects}
                            forms={forms}
                        />
                    </div>
                </div>
            </div>

            {/* Save as Template Modal */}
            <Dialog open={tplModalOpen} onOpenChange={setTplModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Guardar como plantilla reutilizable</DialogTitle>
                        <DialogDescription>
                            Podrás insertar esta {tplType === 'page' ? 'página completa' : 'sección'} en cualquier otra página sin afectar el contenido original.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <div className="space-y-1">
                            <Label className="text-xs">Nombre de la plantilla</Label>
                            <Input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="Ej. Hero Editorial Eladora" />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Categoría</Label>
                            <Input value={tplCategory} onChange={(e) => setTplCategory(e.target.value)} placeholder="Ej. Hero y Banners" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setTplModalOpen(false)}>
                            Cancelar
                        </Button>
                        <Button onClick={handleSaveTemplateSubmit}>Guardar plantilla</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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
