import { useState } from 'react';
import {
    ArrowDown,
    ArrowUp,
    BookmarkPlus,
    Copy,
    Eye,
    EyeOff,
    Layers,
    LayoutTemplate,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { CmsBlock } from '@/components/cms/cms-blocks-renderer';
import { BLOCK_CATALOG, BLOCK_CATEGORIES } from './builder-catalog';

interface BuilderLeftPanelProps {
    blocks: CmsBlock[];
    selectedId: string | null;
    templates: any[];
    targetColumn: { sectionId: string; colIndex: number } | null;
    onClearTargetColumn: () => void;
    onAddBlock: (type: string) => void;
    onSelectBlock: (id: string) => void;
    onMoveBlock: (id: string, dir: -1 | 1) => void;
    onDuplicateBlock: (id: string) => void;
    onToggleHiddenBlock: (id: string) => void;
    onDeleteBlock: (id: string) => void;
    onReorderRoot: (fromIndex: number, toIndex: number) => void;
    onSaveBlockAsTemplate: (block: CmsBlock) => void;
    onSavePageAsTemplate: () => void;
    onInsertTemplate: (template: any) => void;
    onDeleteTemplate: (templateId: number) => void;
}

export function BuilderLeftPanel({
    blocks,
    selectedId,
    templates,
    targetColumn,
    onClearTargetColumn,
    onAddBlock,
    onSelectBlock,
    onMoveBlock,
    onDuplicateBlock,
    onToggleHiddenBlock,
    onDeleteBlock,
    onReorderRoot,
    onSaveBlockAsTemplate,
    onSavePageAsTemplate,
    onInsertTemplate,
    onDeleteTemplate,
}: BuilderLeftPanelProps) {
    const [tab, setTab] = useState<'blocks' | 'layers' | 'templates'>('blocks');
    const [search, setSearch] = useState('');
    const [dragIdx, setDragIdx] = useState<number | null>(null);

    const activeTab = targetColumn ? 'blocks' : tab;

    const filteredCatalog = BLOCK_CATALOG.filter((item) =>
        item.label.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <div className="flex flex-col h-full bg-card">
            <div className="grid grid-cols-3 border-b text-xs font-medium shrink-0">
                <button
                    type="button"
                    onClick={() => {
                        onClearTargetColumn();
                        setTab('blocks');
                    }}
                    className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors ${
                        activeTab === 'blocks' ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Plus className="h-3.5 w-3.5" /> Bloques
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onClearTargetColumn();
                        setTab('layers');
                    }}
                    className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors ${
                        activeTab === 'layers' ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Layers className="h-3.5 w-3.5" /> Capas ({blocks.length})
                </button>
                <button
                    type="button"
                    onClick={() => {
                        onClearTargetColumn();
                        setTab('templates');
                    }}
                    className={`flex items-center justify-center gap-1 py-2.5 border-b-2 transition-colors ${
                        activeTab === 'templates' ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <LayoutTemplate className="h-3.5 w-3.5" /> Plantillas
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {activeTab === 'blocks' && (
                    <>
                        {targetColumn && (
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/40 bg-primary/10 px-2.5 py-2 text-[11px]">
                                <span className="font-medium text-primary">
                                    Insertando en Columna {targetColumn.colIndex + 1}
                                </span>
                                <button
                                    type="button"
                                    onClick={onClearTargetColumn}
                                    className="text-muted-foreground hover:text-foreground underline"
                                >
                                    Cancelar
                                </button>
                            </div>
                        )}

                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar bloque..."
                                className="h-8 pl-8 text-xs"
                            />
                        </div>

                        {BLOCK_CATEGORIES.map((cat) => {
                            const items = filteredCatalog.filter((i) => i.category === cat.id);
                            if (items.length === 0) return null;
                            return (
                                <div key={cat.id} className="space-y-2">
                                    <h3 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        {cat.label}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {items.map((item) => (
                                            <button
                                                key={item.type}
                                                type="button"
                                                draggable
                                                onDragStart={(e) => {
                                                    e.dataTransfer.setData('text/cms-new-block', item.type);
                                                }}
                                                onClick={() => onAddBlock(item.type)}
                                                className="flex items-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium hover:border-primary hover:bg-primary/5 text-left transition-colors"
                                                title="Clic para agregar o arrastra al lienzo"
                                            >
                                                <Plus className="h-3 w-3 text-primary shrink-0" />
                                                <span className="truncate">{item.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}

                {activeTab === 'layers' && (
                    <div className="space-y-2">
                        <p className="text-[11px] text-muted-foreground">
                            Arrastra las secciones para reordenarlas o haz clic para editar.
                        </p>
                        {blocks.map((b, idx) => (
                            <div key={b.id} className="space-y-1">
                                <div
                                    draggable
                                    onDragStart={() => setDragIdx(idx)}
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={() => {
                                        if (dragIdx !== null && dragIdx !== idx) {
                                            onReorderRoot(dragIdx, idx);
                                        }
                                        setDragIdx(null);
                                    }}
                                    onClick={() => onSelectBlock(b.id)}
                                    className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1.5 text-xs cursor-pointer ${
                                        selectedId === b.id ? 'border-primary bg-primary/10 font-semibold' : 'bg-background hover:bg-muted/30'
                                    }`}
                                >
                                    <span className="truncate capitalize">
                                        {idx + 1}. {b.name || b.type}
                                    </span>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onMoveBlock(b.id, -1); }} className="p-1 hover:text-primary" title="Subir">
                                            <ArrowUp className="h-3 w-3" />
                                        </button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onMoveBlock(b.id, 1); }} className="p-1 hover:text-primary" title="Bajar">
                                            <ArrowDown className="h-3 w-3" />
                                        </button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onDuplicateBlock(b.id); }} className="p-1 hover:text-primary" title="Duplicar">
                                            <Copy className="h-3 w-3" />
                                        </button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onSaveBlockAsTemplate(b); }} className="p-1 hover:text-primary" title="Guardar plantilla">
                                            <BookmarkPlus className="h-3 w-3" />
                                        </button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onToggleHiddenBlock(b.id); }} className="p-1 hover:text-primary" title="Ocultar/Mostrar">
                                            {b.hidden ? <EyeOff className="h-3 w-3 text-amber-600" /> : <Eye className="h-3 w-3" />}
                                        </button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); onDeleteBlock(b.id); }} className="p-1 hover:text-destructive" title="Eliminar">
                                            <Trash2 className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>

                                {b.type === 'section' && Array.isArray(b.data?.columns_data) && (
                                    <div className="ml-3 pl-2 border-l space-y-1">
                                        {b.data.columns_data.map((col: any, cIdx: number) => (
                                            <div key={col.id || cIdx} className="space-y-1">
                                                <p className="text-[10px] font-medium text-muted-foreground">Columna {cIdx + 1}</p>
                                                {(col.blocks || []).map((child: CmsBlock) => (
                                                    <div
                                                        key={child.id}
                                                        onClick={() => onSelectBlock(child.id)}
                                                        className={`flex items-center justify-between gap-1 rounded border px-2 py-1 text-[11px] cursor-pointer ${
                                                            selectedId === child.id ? 'border-primary bg-primary/10 font-semibold' : 'bg-background'
                                                        }`}
                                                    >
                                                        <span className="truncate capitalize">{child.type}</span>
                                                        <div className="flex items-center gap-0.5 shrink-0">
                                                            <button type="button" onClick={(e) => { e.stopPropagation(); onDuplicateBlock(child.id); }} className="p-0.5 hover:text-primary">
                                                                <Copy className="h-3 w-3" />
                                                            </button>
                                                            <button type="button" onClick={(e) => { e.stopPropagation(); onDeleteBlock(child.id); }} className="p-0.5 hover:text-destructive">
                                                                <Trash2 className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'templates' && (
                    <div className="space-y-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full text-xs"
                            onClick={onSavePageAsTemplate}
                        >
                            <BookmarkPlus className="mr-1.5 h-3.5 w-3.5" />
                            Guardar página actual como plantilla
                        </Button>

                        <div className="space-y-2">
                            {templates.length === 0 && (
                                <p className="text-xs text-muted-foreground text-center py-6">
                                    Aún no hay plantillas guardadas.
                                </p>
                            )}
                            {templates.map((tpl: any) => (
                                <div key={tpl.id} className="rounded-lg border p-2.5 space-y-1.5 bg-background">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-xs font-semibold leading-tight">{tpl.name}</p>
                                            <div className="flex items-center gap-1 mt-1">
                                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                                    {tpl.type === 'page' ? 'Página' : 'Sección'}
                                                </Badge>
                                                {tpl.category && (
                                                    <span className="text-[10px] text-muted-foreground">{tpl.category}</span>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onDeleteTemplate(tpl.id)}
                                            className="p-1 text-muted-foreground hover:text-destructive"
                                            title="Eliminar plantilla"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        className="w-full h-7 text-[11px]"
                                        onClick={() => onInsertTemplate(tpl)}
                                    >
                                        <Plus className="mr-1 h-3 w-3" /> Insertar en página
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
