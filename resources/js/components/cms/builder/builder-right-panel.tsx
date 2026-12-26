import { useState } from 'react';
import {
    Monitor,
    Palette,
    Plus,
    RotateCcw,
    Settings2,
    Smartphone,
    Tablet,
    Trash2,
    History,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CmsMediaField } from '@/components/cms/cms-media-field';
import {
    BUILDER_ICON_MAP,
    type CmsBlock,
    type CmsBlockStyle,
    type DeviceViewport,
} from '@/components/cms/cms-blocks-renderer';
import { TiptapRichtextEditor } from './tiptap-richtext-editor';

interface BuilderRightPanelProps {
    selectedBlock: CmsBlock | null;
    viewport: DeviceViewport;
    onViewportChange: (v: DeviceViewport) => void;
    onUpdateData: (key: string, value: any) => void;
    onUpdateStyle: (key: keyof CmsBlockStyle, value: any, targetViewport?: DeviceViewport) => void;
    onUpdateVisibility: (device: DeviceViewport, hidden: boolean) => void;
    onResetStyles: (scope: 'all' | DeviceViewport) => void;
    // Page settings & versions
    showPageSettings: boolean;
    onTogglePageSettings: (show: boolean) => void;
    pageTitle: string;
    onPageTitleChange: (v: string) => void;
    pageSlug: string;
    onPageSlugChange: (v: string) => void;
    isHome: boolean;
    seoTitle: string;
    onSeoTitleChange: (v: string) => void;
    seoDescription: string;
    onSeoDescriptionChange: (v: string) => void;
    ogImageUrl: string;
    onOgImageUrlChange: (v: string) => void;
    noindex: boolean;
    onNoindexChange: (v: boolean) => void;
    versions: any[];
    onRestoreVersion: (versionId: number) => void;
    // Catalog data
    divisions: any[];
    products: any[];
    projects: any[];
    forms: any[];
}

const GRADIENT_PRESETS = [
    { label: 'Champagne Eladora', value: 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF6 45%, #FFE8B6 100%)' },
    { label: 'Crema Dorado Suave', value: 'linear-gradient(90deg, #FFFDF8 0%, #FFF4DA 50%, #FFE6B0 100%)' },
    { label: 'Marfil Puro', value: 'linear-gradient(180deg, #FFFFFF 0%, #FFFBF4 100%)' },
];

export function BuilderRightPanel({
    selectedBlock,
    viewport,
    onViewportChange,
    onUpdateData,
    onUpdateStyle,
    onUpdateVisibility,
    onResetStyles,
    showPageSettings,
    onTogglePageSettings,
    pageTitle,
    onPageTitleChange,
    pageSlug,
    onPageSlugChange,
    isHome,
    seoTitle,
    onSeoTitleChange,
    seoDescription,
    onSeoDescriptionChange,
    ogImageUrl,
    onOgImageUrlChange,
    noindex,
    onNoindexChange,
    versions,
    onRestoreVersion,
    divisions,
    products,
    projects,
    forms,
}: BuilderRightPanelProps) {
    const [tab, setTab] = useState<'content' | 'style' | 'responsive'>('content');

    if (showPageSettings || !selectedBlock) {
        return (
            <div className="flex flex-col h-full bg-card">
                <div className="flex items-center justify-between border-b px-4 py-2.5 shrink-0">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Página, SEO e Historial
                    </span>
                    {selectedBlock && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => onTogglePageSettings(false)}>
                            Volver al bloque
                        </Button>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-5">
                    <div className="space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Configuración general
                        </h3>
                        <div className="space-y-1">
                            <Label className="text-xs">Título de página</Label>
                            <Input value={pageTitle} onChange={(e) => onPageTitleChange(e.target.value)} />
                        </div>
                        {!isHome && (
                            <div className="space-y-1">
                                <Label className="text-xs">URL Slug</Label>
                                <Input value={pageSlug} onChange={(e) => onPageSlugChange(e.target.value)} />
                            </div>
                        )}
                        <div className="space-y-1">
                            <Label className="text-xs">Título SEO</Label>
                            <Input value={seoTitle} onChange={(e) => onSeoTitleChange(e.target.value)} />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-xs">Meta descripción</Label>
                            <Textarea rows={2} value={seoDescription} onChange={(e) => onSeoDescriptionChange(e.target.value)} />
                        </div>
                        <CmsMediaField
                            label="Imagen OpenGraph (Redes)"
                            value={ogImageUrl}
                            onChange={onOgImageUrlChange}
                            acceptType="image"
                        />
                        <label className="flex items-center gap-2 text-xs cursor-pointer pt-1">
                            <input
                                type="checkbox"
                                checked={noindex}
                                onChange={(e) => onNoindexChange(e.target.checked)}
                                className="rounded border-input"
                            />
                            <span>Ocultar de buscadores (noindex)</span>
                        </label>
                    </div>

                    <div className="border-t pt-4 space-y-3">
                        <div className="flex items-center gap-1.5">
                            <History className="h-3.5 w-3.5 text-primary" />
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Historial de versiones ({versions.length})
                            </h3>
                        </div>
                        <div className="space-y-2">
                            {versions.length === 0 && (
                                <p className="text-xs text-muted-foreground">
                                    Las versiones se guardarán automáticamente al guardar o publicar.
                                </p>
                            )}
                            {versions.map((v: any) => (
                                <div key={v.id} className="rounded-lg border p-2.5 text-xs space-y-1.5 bg-background">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-medium truncate">{v.version_label}</span>
                                        {v.is_published_snapshot && (
                                            <Badge variant="default" className="text-[10px] px-1.5 py-0">En vivo</Badge>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">
                                        {new Date(v.created_at).toLocaleString('es-MX')}
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="w-full h-7 text-[11px]"
                                        onClick={() => onRestoreVersion(v.id)}
                                    >
                                        <RotateCcw className="mr-1 h-3 w-3" /> Recuperar versión
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const d = selectedBlock.data || {};
    const baseStyle = selectedBlock.style || {};
    const activeStyle: Partial<CmsBlockStyle> =
        viewport === 'desktop'
            ? baseStyle
            : selectedBlock.responsive?.[viewport] || {};

    const deviceLabel = viewport === 'desktop' ? 'Escritorio' : viewport === 'tablet' ? 'Tablet' : 'Celular';

    return (
        <div className="flex flex-col h-full bg-card">
            <div className="flex items-center justify-between border-b px-3 py-2 shrink-0">
                <span className="text-xs font-semibold capitalize truncate">
                    {selectedBlock.name || selectedBlock.type}
                </span>
                <Button variant="ghost" size="sm" className="h-7 text-[11px]" onClick={() => onTogglePageSettings(true)}>
                    Ajustes / SEO
                </Button>
            </div>

            <div className="grid grid-cols-3 border-b text-xs font-medium shrink-0">
                <button
                    type="button"
                    onClick={() => setTab('content')}
                    className={`flex items-center justify-center gap-1 py-2 border-b-2 ${
                        tab === 'content' ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted-foreground'
                    }`}
                >
                    <Settings2 className="h-3.5 w-3.5" /> Contenido
                </button>
                <button
                    type="button"
                    onClick={() => setTab('style')}
                    className={`flex items-center justify-center gap-1 py-2 border-b-2 ${
                        tab === 'style' ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted-foreground'
                    }`}
                >
                    <Palette className="h-3.5 w-3.5" /> Estilo
                </button>
                <button
                    type="button"
                    onClick={() => setTab('responsive')}
                    className={`flex items-center justify-center gap-1 py-2 border-b-2 ${
                        tab === 'responsive' ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted-foreground'
                    }`}
                >
                    <Smartphone className="h-3.5 w-3.5" /> Responsive
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
                {tab === 'content' && (
                    <div className="space-y-3.5">
                        {/* Richtext TipTap */}
                        {selectedBlock.type === 'richtext' && (
                            <div className="space-y-1.5">
                                <Label className="text-xs">Contenido enriquecido</Label>
                                <TiptapRichtextEditor
                                    value={d.html || ''}
                                    onChange={(html) => onUpdateData('html', html)}
                                />
                            </div>
                        )}

                        {/* Custom HTML */}
                        {selectedBlock.type === 'custom_html' && (
                            <div className="space-y-1.5">
                                <Label className="text-xs">Código HTML personalizado</Label>
                                <Textarea
                                    rows={8}
                                    className="font-mono text-xs"
                                    value={d.html || ''}
                                    onChange={(e) => onUpdateData('html', e.target.value)}
                                />
                                <p className="text-[10px] text-muted-foreground">
                                    Por seguridad, las etiquetas &lt;script&gt; y eventos inline se sanitizan automáticamente al guardar.
                                </p>
                            </div>
                        )}

                        {/* Button with PDF support */}
                        {selectedBlock.type === 'button' && (
                            <div className="space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Texto del botón</Label>
                                    <Input value={d.label || ''} onChange={(e) => onUpdateData('label', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Enlace (o escribe &quot;whatsapp&quot;)</Label>
                                    <Input value={d.href || ''} onChange={(e) => onUpdateData('href', e.target.value)} />
                                </div>
                                <CmsMediaField
                                    label="Documento PDF adjunto (opcional)"
                                    value={d.pdf_url || ''}
                                    onChange={(url) => onUpdateData('pdf_url', url)}
                                    acceptType="pdf"
                                />
                                <div className="space-y-1">
                                    <Label className="text-xs">Estilo visual</Label>
                                    <select
                                        value={d.variant || 'outline_gold'}
                                        onChange={(e) => onUpdateData('variant', e.target.value)}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="outline_gold">Contorno Dorado</option>
                                        <option value="solid_gold">Relleno Dorado</option>
                                        <option value="dark">Oscuro Editorial</option>
                                    </select>
                                </div>
                                <label className="flex items-center gap-2 text-xs">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(d.new_tab)}
                                        onChange={(e) => onUpdateData('new_tab', e.target.checked)}
                                    />
                                    <span>Abrir en nueva pestaña</span>
                                </label>
                            </div>
                        )}

                        {/* Spacer */}
                        {selectedBlock.type === 'spacer' && (
                            <div className="space-y-1">
                                <Label className="text-xs">Altura ({d.height || 48}px)</Label>
                                <Input
                                    type="range"
                                    min={12}
                                    max={200}
                                    value={d.height || 48}
                                    onChange={(e) => onUpdateData('height', Number(e.target.value))}
                                />
                            </div>
                        )}

                        {/* Dynamic Products selector */}
                        {selectedBlock.type === 'products' && (
                            <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Máximo de productos</Label>
                                    <Input
                                        type="number"
                                        min={1}
                                        max={24}
                                        value={d.limit || 6}
                                        onChange={(e) => onUpdateData('limit', Number(e.target.value))}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">Seleccionar productos específicos (opcional)</Label>
                                    <div className="max-h-36 overflow-y-auto space-y-1 border rounded p-2 bg-background">
                                        {products.map((p: any) => {
                                            const checked = (d.selected_ids || []).includes(p.id);
                                            return (
                                                <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={(e) => {
                                                            const prev: number[] = d.selected_ids || [];
                                                            onUpdateData(
                                                                'selected_ids',
                                                                e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                                                            );
                                                        }}
                                                    />
                                                    <span className="truncate">{p.name}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Dynamic Projects selector */}
                        {selectedBlock.type === 'projects' && (
                            <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Filtrar por división</Label>
                                    <select
                                        value={d.division_filter || ''}
                                        onChange={(e) => onUpdateData('division_filter', e.target.value)}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="">Todas las divisiones</option>
                                        <option value="print">Eladora Print</option>
                                        <option value="moments">Eladora Moments</option>
                                        <option value="studio">Eladora Studio</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs">O elegir proyectos específicos</Label>
                                    <div className="max-h-36 overflow-y-auto space-y-1 border rounded p-2 bg-background">
                                        {projects.map((p: any) => {
                                            const checked = (d.selected_ids || []).includes(p.id);
                                            return (
                                                <label key={p.id} className="flex items-center gap-2 text-xs cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={(e) => {
                                                            const prev: number[] = d.selected_ids || [];
                                                            onUpdateData(
                                                                'selected_ids',
                                                                e.target.checked ? [...prev, p.id] : prev.filter((id) => id !== p.id),
                                                            );
                                                        }}
                                                    />
                                                    <span className="truncate">{p.title}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Dynamic Divisions selector */}
                        {selectedBlock.type === 'divisions' && (
                            <div className="space-y-1.5 rounded-lg border bg-muted/20 p-3">
                                <Label className="text-xs">Divisiones visibles (vacío = todas)</Label>
                                {divisions.map((div: any) => {
                                    const checked = (d.selected_slugs || []).includes(div.slug);
                                    return (
                                        <label key={div.slug} className="flex items-center gap-2 text-xs cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={(e) => {
                                                    const prev: string[] = d.selected_slugs || [];
                                                    onUpdateData(
                                                        'selected_slugs',
                                                        e.target.checked ? [...prev, div.slug] : prev.filter((s) => s !== div.slug),
                                                    );
                                                }}
                                            />
                                            <span>{div.name}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        {/* Form selector */}
                        {selectedBlock.type === 'form' && (
                            <div className="space-y-1">
                                <Label className="text-xs">Formulario vinculado</Label>
                                <select
                                    value={d.form_slug || ''}
                                    onChange={(e) => onUpdateData('form_slug', e.target.value)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    {forms.map((f: any) => (
                                        <option key={f.slug} value={f.slug}>{f.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* FAQ items */}
                        {selectedBlock.type === 'faq' && (
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">Preguntas ({(d.items || []).length})</Label>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-[11px]"
                                        onClick={() =>
                                            onUpdateData('items', [...(d.items || []), { question: 'Nueva pregunta', answer: 'Respuesta...' }])
                                        }
                                    >
                                        <Plus className="mr-1 h-3 w-3" /> Agregar
                                    </Button>
                                </div>
                                {(d.items || []).map((item: any, idx: number) => (
                                    <div key={idx} className="rounded-lg border p-2.5 space-y-2 bg-muted/20">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-semibold">Pregunta #{idx + 1}</span>
                                            <button
                                                type="button"
                                                onClick={() => onUpdateData('items', (d.items || []).filter((_: any, i: number) => i !== idx))}
                                                className="text-destructive"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <Input
                                            value={item.question || ''}
                                            onChange={(e) => {
                                                const next = [...(d.items || [])];
                                                next[idx] = { ...item, question: e.target.value };
                                                onUpdateData('items', next);
                                            }}
                                            placeholder="Pregunta"
                                        />
                                        <Textarea
                                            rows={2}
                                            value={item.answer || ''}
                                            onChange={(e) => {
                                                const next = [...(d.items || [])];
                                                next[idx] = { ...item, answer: e.target.value };
                                                onUpdateData('items', next);
                                            }}
                                            placeholder="Respuesta"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Carousel slides */}
                        {selectedBlock.type === 'carousel' && (
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">Diapositivas ({(d.slides || []).length})</Label>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-[11px]"
                                        onClick={() =>
                                            onUpdateData('slides', [
                                                ...(d.slides || []),
                                                { image: '/images/eladora_print.jpg', title: 'Nueva diapositiva', subtitle: '', button_label: 'Ver más', button_href: 'whatsapp' },
                                            ])
                                        }
                                    >
                                        <Plus className="mr-1 h-3 w-3" /> Slide
                                    </Button>
                                </div>
                                {(d.slides || []).map((slide: any, idx: number) => (
                                    <div key={idx} className="rounded-lg border p-2.5 space-y-2 bg-muted/20">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-semibold">Slide #{idx + 1}</span>
                                            <button
                                                type="button"
                                                onClick={() => onUpdateData('slides', (d.slides || []).filter((_: any, i: number) => i !== idx))}
                                                className="text-destructive"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <CmsMediaField
                                            value={slide.image || ''}
                                            onChange={(url) => {
                                                const next = [...(d.slides || [])];
                                                next[idx] = { ...slide, image: url };
                                                onUpdateData('slides', next);
                                            }}
                                            acceptType="image"
                                        />
                                        <Input
                                            value={slide.title || ''}
                                            onChange={(e) => {
                                                const next = [...(d.slides || [])];
                                                next[idx] = { ...slide, title: e.target.value };
                                                onUpdateData('slides', next);
                                            }}
                                            placeholder="Título"
                                        />
                                        <Input
                                            value={slide.subtitle || ''}
                                            onChange={(e) => {
                                                const next = [...(d.slides || [])];
                                                next[idx] = { ...slide, subtitle: e.target.value };
                                                onUpdateData('slides', next);
                                            }}
                                            placeholder="Subtítulo"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Icon Box items */}
                        {selectedBlock.type === 'icon_box' && (
                            <div className="space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs">Iconos ({(d.items || []).length})</Label>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="h-7 text-[11px]"
                                        onClick={() =>
                                            onUpdateData('items', [...(d.items || []), { icon: 'Sparkles', title: 'Nuevo ítem', description: 'Descripción...' }])
                                        }
                                    >
                                        <Plus className="mr-1 h-3 w-3" /> Agregar
                                    </Button>
                                </div>
                                {(d.items || []).map((item: any, idx: number) => (
                                    <div key={idx} className="rounded-lg border p-2.5 space-y-2 bg-muted/20">
                                        <div className="flex items-center justify-between">
                                            <select
                                                value={item.icon || 'Sparkles'}
                                                onChange={(e) => {
                                                    const next = [...(d.items || [])];
                                                    next[idx] = { ...item, icon: e.target.value };
                                                    onUpdateData('items', next);
                                                }}
                                                className="h-7 rounded border bg-background px-2 text-xs"
                                            >
                                                {Object.keys(BUILDER_ICON_MAP).map((k) => (
                                                    <option key={k} value={k}>{k}</option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                onClick={() => onUpdateData('items', (d.items || []).filter((_: any, i: number) => i !== idx))}
                                                className="text-destructive"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <Input
                                            value={item.title || ''}
                                            onChange={(e) => {
                                                const next = [...(d.items || [])];
                                                next[idx] = { ...item, title: e.target.value };
                                                onUpdateData('items', next);
                                            }}
                                            placeholder="Título"
                                        />
                                        <Input
                                            value={item.description || ''}
                                            onChange={(e) => {
                                                const next = [...(d.items || [])];
                                                next[idx] = { ...item, description: e.target.value };
                                                onUpdateData('items', next);
                                            }}
                                            placeholder="Descripción"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Generic string fields (titles, subtitles, images, videos) */}
                        {selectedBlock.type !== 'button' &&
                            selectedBlock.type !== 'richtext' &&
                            selectedBlock.type !== 'custom_html' &&
                            Object.entries(d).map(([key, val]) => {
                                if (typeof val !== 'string') return null;
                                if (key === 'form_slug' || key === 'division_filter') return null;
                                const isImg = key.includes('image') || key === 'url' || key === 'logo_url';
                                const isVid = selectedBlock.type === 'video' && key === 'url';
                                if (isImg || isVid) {
                                    return (
                                        <CmsMediaField
                                            key={key}
                                            label={key.replace(/_/g, ' ')}
                                            value={val}
                                            onChange={(url) => onUpdateData(key, url)}
                                            acceptType={isVid ? 'video' : 'image'}
                                        />
                                    );
                                }
                                return (
                                    <div key={key} className="space-y-1">
                                        <Label className="text-xs capitalize">{key.replace(/_/g, ' ')}</Label>
                                        {val.length > 75 ? (
                                            <Textarea rows={3} value={val} onChange={(e) => onUpdateData(key, e.target.value)} />
                                        ) : (
                                            <Input value={val} onChange={(e) => onUpdateData(key, e.target.value)} />
                                        )}
                                    </div>
                                );
                            })}
                    </div>
                )}

                {tab === 'style' && (
                    <div className="space-y-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full text-xs"
                            onClick={() => onResetStyles('all')}
                        >
                            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Restaurar estilos originales
                        </Button>

                        <div className="space-y-2.5 border-t pt-3">
                            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Colores y fondo
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Fondo HEX</Label>
                                    <Input
                                        type="color"
                                        value={baseStyle.bgColor || '#FFFFFF'}
                                        onChange={(e) => onUpdateStyle('bgColor', e.target.value, 'desktop')}
                                        className="h-9 p-1"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Texto HEX</Label>
                                    <Input
                                        type="color"
                                        value={baseStyle.textColor || '#1F1B16'}
                                        onChange={(e) => onUpdateStyle('textColor', e.target.value, 'desktop')}
                                        className="h-9 p-1"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Degradado</Label>
                                <select
                                    value={baseStyle.bgGradient || ''}
                                    onChange={(e) => onUpdateStyle('bgGradient', e.target.value, 'desktop')}
                                    className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    <option value="">Sin degradado</option>
                                    {GRADIENT_PRESETS.map((g) => (
                                        <option key={g.label} value={g.value}>{g.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2.5 border-t pt-3">
                            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Columnas, bordes y dimensiones
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Columnas</Label>
                                    <select
                                        value={baseStyle.columns || 3}
                                        onChange={(e) => onUpdateStyle('columns', Number(e.target.value), 'desktop')}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value={1}>1 columna</option>
                                        <option value={2}>2 columnas</option>
                                        <option value={3}>3 columnas</option>
                                        <option value={4}>4 columnas</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Proporción</Label>
                                    <select
                                        value={baseStyle.columnRatio || 'equal'}
                                        onChange={(e) => onUpdateStyle('columnRatio', e.target.value, 'desktop')}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="equal">Iguales</option>
                                        <option value="1:2">33% / 67%</option>
                                        <option value="2:1">67% / 33%</option>
                                        <option value="1:3">25% / 75%</option>
                                        <option value="3:1">75% / 25%</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Radio esquinas</Label>
                                    <select
                                        value={baseStyle.borderRadius || '0px'}
                                        onChange={(e) => onUpdateStyle('borderRadius', e.target.value, 'desktop')}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="0px">Recto</option>
                                        <option value="12px">Suave (12px)</option>
                                        <option value="24px">Editorial (24px)</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Sombra</Label>
                                    <select
                                        value={baseStyle.shadow || 'none'}
                                        onChange={(e) => onUpdateStyle('shadow', e.target.value, 'desktop')}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="none">Ninguna</option>
                                        <option value="sm">Suave</option>
                                        <option value="md">Media</option>
                                        <option value="gold">Dorada Eladora</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Ajuste imagen</Label>
                                    <select
                                        value={baseStyle.imageFit || 'cover'}
                                        onChange={(e) => onUpdateStyle('imageFit', e.target.value, 'desktop')}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="cover">Cubrir (Cover)</option>
                                        <option value="contain">Contener (Contain)</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Espaciado vertical</Label>
                                    <select
                                        value={baseStyle.paddingY || 'md'}
                                        onChange={(e) => onUpdateStyle('paddingY', e.target.value, 'desktop')}
                                        className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                    >
                                        <option value="none">Sin espacio</option>
                                        <option value="sm">Compacto</option>
                                        <option value="md">Normal</option>
                                        <option value="lg">Amplio</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {tab === 'responsive' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-1 rounded-lg border p-1 bg-muted/30">
                            <button
                                type="button"
                                onClick={() => onViewportChange('desktop')}
                                className={`flex items-center justify-center gap-1 rounded py-1.5 text-[11px] font-medium ${
                                    viewport === 'desktop' ? 'bg-background shadow text-primary' : 'text-muted-foreground'
                                }`}
                            >
                                <Monitor className="h-3.5 w-3.5" /> Escritorio
                            </button>
                            <button
                                type="button"
                                onClick={() => onViewportChange('tablet')}
                                className={`flex items-center justify-center gap-1 rounded py-1.5 text-[11px] font-medium ${
                                    viewport === 'tablet' ? 'bg-background shadow text-primary' : 'text-muted-foreground'
                                }`}
                            >
                                <Tablet className="h-3.5 w-3.5" /> Tablet
                            </button>
                            <button
                                type="button"
                                onClick={() => onViewportChange('mobile')}
                                className={`flex items-center justify-center gap-1 rounded py-1.5 text-[11px] font-medium ${
                                    viewport === 'mobile' ? 'bg-background shadow text-primary' : 'text-muted-foreground'
                                }`}
                            >
                                <Smartphone className="h-3.5 w-3.5" /> Celular
                            </button>
                        </div>

                        <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-[11px] text-primary">
                            Editando ajustes exclusivos de: <strong>{deviceLabel}</strong>
                        </div>

                        <label className="flex items-center justify-between rounded-lg border p-2.5 text-xs cursor-pointer">
                            <span>Ocultar en {deviceLabel}</span>
                            <input
                                type="checkbox"
                                checked={
                                    viewport === 'desktop'
                                        ? Boolean(selectedBlock.hideDesktop)
                                        : viewport === 'tablet'
                                          ? Boolean(selectedBlock.hideTablet)
                                          : Boolean(selectedBlock.hideMobile)
                                }
                                onChange={(e) => onUpdateVisibility(viewport, e.target.checked)}
                            />
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="text-xs">Alineación</Label>
                                <select
                                    value={activeStyle.textAlign || ''}
                                    onChange={(e) => onUpdateStyle('textAlign', e.target.value || undefined, viewport)}
                                    className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    <option value="">Heredar</option>
                                    <option value="left">Izquierda</option>
                                    <option value="center">Centrado</option>
                                    <option value="right">Derecha</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Columnas</Label>
                                <select
                                    value={activeStyle.columns || ''}
                                    onChange={(e) =>
                                        onUpdateStyle('columns', e.target.value ? Number(e.target.value) : undefined, viewport)
                                    }
                                    className="w-full h-9 rounded-md border border-input bg-background px-2 text-xs"
                                >
                                    <option value="">Heredar</option>
                                    <option value={1}>1 col</option>
                                    <option value={2}>2 cols</option>
                                    <option value={3}>3 cols</option>
                                    <option value={4}>4 cols</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="text-xs">Tamaño título (px)</Label>
                                <Input
                                    value={activeStyle.headingSize || ''}
                                    placeholder={baseStyle.headingSize || 'Ej. 36px'}
                                    onChange={(e) => onUpdateStyle('headingSize', e.target.value || undefined, viewport)}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Tamaño texto (px)</Label>
                                <Input
                                    value={activeStyle.fontSize || ''}
                                    placeholder={baseStyle.fontSize || 'Ej. 15px'}
                                    onChange={(e) => onUpdateStyle('fontSize', e.target.value || undefined, viewport)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                                <Label className="text-xs">Padding Sup.</Label>
                                <Input
                                    value={activeStyle.paddingTop || ''}
                                    placeholder={baseStyle.paddingTop || 'Ej. 40px'}
                                    onChange={(e) => onUpdateStyle('paddingTop', e.target.value || undefined, viewport)}
                                />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Padding Inf.</Label>
                                <Input
                                    value={activeStyle.paddingBottom || ''}
                                    placeholder={baseStyle.paddingBottom || 'Ej. 40px'}
                                    onChange={(e) => onUpdateStyle('paddingBottom', e.target.value || undefined, viewport)}
                                />
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full text-xs"
                            onClick={() => onResetStyles(viewport)}
                        >
                            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Limpiar ajustes de {deviceLabel}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
