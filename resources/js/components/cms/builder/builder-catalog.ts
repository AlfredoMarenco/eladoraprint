import type { CmsBlock, CmsBlockStyle, DeviceViewport } from '@/components/cms/cms-blocks-renderer';

export interface BlockCatalogItem {
    type: string;
    label: string;
    category: 'estructura' | 'multimedia' | 'tarjetas' | 'dinamico' | 'avanzado';
    defaultData: Record<string, any>;
    defaultStyle?: CmsBlockStyle;
}

export const BLOCK_CATEGORIES: Array<{ id: BlockCatalogItem['category']; label: string }> = [
    { id: 'estructura', label: 'Estructura y Textos' },
    { id: 'multimedia', label: 'Multimedia y Carruseles' },
    { id: 'tarjetas', label: 'Hero, Tarjetas e Iconos' },
    { id: 'dinamico', label: 'Contenido Dinámico Eladora' },
    { id: 'avanzado', label: 'Avanzado' },
];

export const BLOCK_CATALOG: BlockCatalogItem[] = [
    {
        type: 'section',
        label: 'Sección / Columnas',
        category: 'estructura',
        defaultData: {
            columns_data: [
                { id: 'col-1', blocks: [] },
                { id: 'col-2', blocks: [] },
            ],
        },
        defaultStyle: { paddingY: 'md', columns: 2, columnRatio: 'equal', gap: '24px' },
    },
    {
        type: 'heading',
        label: 'Título y subtítulo',
        category: 'estructura',
        defaultData: {
            eyebrow: 'ELADORA',
            text: 'Nuevo título de sección',
            subtitle: 'Subtítulo descriptivo opcional.',
            level: 'h2',
        },
        defaultStyle: { textAlign: 'center', paddingY: 'md' },
    },
    {
        type: 'richtext',
        label: 'Texto enriquecido',
        category: 'estructura',
        defaultData: { html: '<p>Escribe o pega aquí tu contenido con formato...</p>' },
        defaultStyle: { paddingY: 'md' },
    },
    {
        type: 'columns',
        label: 'Columnas rápidas',
        category: 'estructura',
        defaultData: {
            items: [
                { title: 'Columna 1', text: 'Descripción breve...' },
                { title: 'Columna 2', text: 'Descripción breve...' },
                { title: 'Columna 3', text: 'Descripción breve...' },
            ],
        },
        defaultStyle: { paddingY: 'md', columns: 3 },
    },
    {
        type: 'divider',
        label: 'Separador',
        category: 'estructura',
        defaultData: {},
        defaultStyle: { paddingY: 'sm' },
    },
    {
        type: 'spacer',
        label: 'Espaciador',
        category: 'estructura',
        defaultData: { height: 48 },
        defaultStyle: { paddingY: 'none' },
    },
    {
        type: 'image',
        label: 'Imagen',
        category: 'multimedia',
        defaultData: { url: '/images/eladora_print.jpg', alt: '', caption: '', href: '', new_tab: false },
        defaultStyle: { paddingY: 'md', imageFit: 'cover' },
    },
    {
        type: 'gallery',
        label: 'Galería',
        category: 'multimedia',
        defaultData: {
            images: ['/images/eladora_print.jpg', '/images/eladora_moments.jpg', '/images/eladora_studio.jpg'],
        },
        defaultStyle: { paddingY: 'md', columns: 3 },
    },
    {
        type: 'video',
        label: 'Video',
        category: 'multimedia',
        defaultData: { url: '', title: 'Video Eladora', controls: true, autoplay: false, muted: false, loop: false },
        defaultStyle: { paddingY: 'md' },
    },
    {
        type: 'carousel',
        label: 'Carrusel',
        category: 'multimedia',
        defaultData: {
            autoplay: true,
            interval_ms: 5000,
            slides: [
                {
                    image: '/images/eladora_print.jpg',
                    eyebrow: 'ELADORA PRINT',
                    title: 'Papelería Fina',
                    subtitle: 'Invitaciones, menús y empaques personalizados.',
                    button_label: 'Ver más',
                    button_href: '/eladora-print',
                },
                {
                    image: '/images/eladora_moments.jpg',
                    eyebrow: 'ELADORA MOMENTS',
                    title: 'Barra Creativa',
                    subtitle: 'Personalización en vivo para tus eventos.',
                    button_label: 'Ver más',
                    button_href: '/eladora-moments',
                },
            ],
        },
        defaultStyle: { paddingY: 'md' },
    },
    {
        type: 'hero',
        label: 'Portada / Hero',
        category: 'tarjetas',
        defaultData: {
            title_prefix: 'Imprimimos',
            title_italic_1: 'tus ideas.',
            title_mid: 'Creamos',
            title_italic_2: 'experiencias.',
            title_end: 'Diseñamos',
            title_italic_3: 'soluciones.',
            subtitle: 'Un universo creativo donde las ideas toman forma.',
            button_label: 'Ver más',
            button_href: '#universo',
            show_crown: true,
        },
        defaultStyle: {
            bgGradient: 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF6 45%, #FFE8B6 100%)',
            textAlign: 'center',
            paddingY: 'lg',
        },
    },
    {
        type: 'banner',
        label: 'Banner CTA',
        category: 'tarjetas',
        defaultData: {
            title_dark: '¿Tienes algo diferente',
            title_accent: 'en mente?',
            subtitle: 'Cuéntanos tu idea. En Eladora creamos proyectos a medida.',
            button_label: 'Escríbenos',
            button_href: 'whatsapp',
            show_email: false,
        },
        defaultStyle: {
            bgGradient: 'linear-gradient(90deg, #FFFDF8 0%, #FFF4DA 50%, #FFE6B0 100%)',
            textAlign: 'center',
            paddingY: 'md',
        },
    },
    {
        type: 'info_cards',
        label: 'Tarjetas informativas',
        category: 'tarjetas',
        defaultData: {
            title: 'Nuestras especialidades',
            subtitle: 'Diseñadas con dedicación artesanal.',
            items: [
                {
                    badge: 'PRINT',
                    title: 'Papelería Social',
                    description: 'Invitaciones, menús y etiquetas.',
                    image: '/images/eladora_print.jpg',
                    button_label: 'Ver más',
                    button_href: '/eladora-print',
                },
                {
                    badge: 'MOMENTS',
                    title: 'Barra Creativa',
                    description: 'Experiencias en vivo para eventos.',
                    image: '/images/eladora_moments.jpg',
                    button_label: 'Ver más',
                    button_href: '/eladora-moments',
                },
                {
                    badge: 'STUDIO',
                    title: 'Diseño Digital',
                    description: 'Identidad visual y diseño web.',
                    image: '/images/eladora_studio.jpg',
                    button_label: 'Ver más',
                    button_href: '/eladora-studio',
                },
            ],
        },
        defaultStyle: { paddingY: 'md', columns: 3 },
    },
    {
        type: 'icon_box',
        label: 'Bloque de iconos',
        category: 'tarjetas',
        defaultData: {
            title: '¿Por qué elegir Eladora?',
            items: [
                { icon: 'Sparkles', title: 'Diseño a medida', description: 'Cada pieza se adapta a tu evento o marca.' },
                { icon: 'Printer', title: 'Acabados finos', description: 'Papeles seleccionados e impresión boutique.' },
                { icon: 'Heart', title: 'Atención cercana', description: 'Acompañamiento personalizado de principio a fin.' },
            ],
        },
        defaultStyle: { paddingY: 'md', columns: 3 },
    },
    {
        type: 'button',
        label: 'Botón / PDF',
        category: 'tarjetas',
        defaultData: {
            label: 'Descargar catálogo',
            href: 'whatsapp',
            pdf_url: '',
            variant: 'outline_gold',
            new_tab: false,
            download: false,
        },
        defaultStyle: { textAlign: 'center', paddingY: 'sm' },
    },
    {
        type: 'divisions',
        label: 'Divisiones / Servicios',
        category: 'dinamico',
        defaultData: {
            title: 'Servicios',
            subtitle: 'Tres universos. Una misma intención.',
            selected_slugs: [],
        },
        defaultStyle: { bgColor: '#FFFBF4', paddingY: 'md' },
    },
    {
        type: 'products',
        label: 'Productos tienda',
        category: 'dinamico',
        defaultData: { title: 'Productos destacados', selected_ids: [], limit: 6 },
        defaultStyle: { paddingY: 'md', columns: 3 },
    },
    {
        type: 'projects',
        label: 'Proyectos portafolio',
        category: 'dinamico',
        defaultData: { title: 'Proyectos destacados', selected_ids: [], division_filter: '', limit: 6 },
        defaultStyle: { paddingY: 'md', columns: 3 },
    },
    {
        type: 'testimonials',
        label: 'Testimonios',
        category: 'dinamico',
        defaultData: { title: 'Lo que dicen nuestros clientes', mode: 'dynamic', custom_items: [] },
        defaultStyle: { bgColor: '#FFFBF4', paddingY: 'md', columns: 3 },
    },
    {
        type: 'faq',
        label: 'Preguntas frecuentes',
        category: 'dinamico',
        defaultData: {
            title: 'Preguntas frecuentes',
            items: [
                { question: '¿Con cuánto tiempo debo hacer mi pedido?', answer: 'Recomendamos 2 a 3 semanas de anticipación.' },
                { question: '¿Realizan envíos a todo México?', answer: 'Sí, enviamos a toda la República Mexicana.' },
            ],
        },
        defaultStyle: { paddingY: 'md' },
    },
    {
        type: 'form',
        label: 'Formulario web',
        category: 'dinamico',
        defaultData: { title: 'Solicita tu cotización', form_slug: 'contacto-web' },
        defaultStyle: { paddingY: 'md' },
    },
    {
        type: 'custom_html',
        label: 'HTML personalizado',
        category: 'avanzado',
        defaultData: { html: '<div class="p-6 text-center text-sm text-[#8C6B2C]">Bloque HTML personalizado</div>' },
        defaultStyle: { paddingY: 'md' },
    },
];

export function uid(prefix = 'blk'): string {
    return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createBlock(type: string): CmsBlock {
    const tpl = BLOCK_CATALOG.find((b) => b.type === type);
    return {
        id: uid('blk'),
        type,
        hidden: false,
        data: JSON.parse(JSON.stringify(tpl?.defaultData || {})),
        style: JSON.parse(JSON.stringify(tpl?.defaultStyle || { paddingY: 'md' })),
    };
}

export function cloneBlockWithFreshIds(block: CmsBlock): CmsBlock {
    const copy: CmsBlock = JSON.parse(JSON.stringify(block));
    copy.id = uid('blk');
    if (copy.type === 'section' && Array.isArray(copy.data?.columns_data)) {
        copy.data.columns_data = copy.data.columns_data.map((col: any) => ({
            ...col,
            id: uid('col'),
            blocks: Array.isArray(col.blocks) ? col.blocks.map(cloneBlockWithFreshIds) : [],
        }));
    }
    return copy;
}

export function resetBlockStylesToDefault(block: CmsBlock, scope: 'all' | DeviceViewport): CmsBlock {
    const tpl = BLOCK_CATALOG.find((b) => b.type === block.type);
    const defaultStyle: CmsBlockStyle = JSON.parse(JSON.stringify(tpl?.defaultStyle || { paddingY: 'md' }));

    if (scope === 'all') {
        return {
            ...block,
            style: defaultStyle,
            responsive: undefined,
            hideDesktop: false,
            hideTablet: false,
            hideMobile: false,
        };
    }

    if (scope === 'desktop') {
        return {
            ...block,
            style: defaultStyle,
            hideDesktop: false,
        };
    }

    const nextResp = { ...(block.responsive || {}) };
    delete nextResp[scope];
    return {
        ...block,
        responsive: nextResp,
        ...(scope === 'tablet' ? { hideTablet: false } : { hideMobile: false }),
    };
}

export function findBlockById(blocks: CmsBlock[], id: string | null): CmsBlock | null {
    if (!id) return null;
    for (const b of blocks) {
        if (b.id === id) return b;
        if (b.type === 'section' && Array.isArray(b.data?.columns_data)) {
            for (const col of b.data.columns_data) {
                const found = findBlockById(col.blocks || [], id);
                if (found) return found;
            }
        }
    }
    return null;
}

export function updateBlockById(blocks: CmsBlock[], id: string, updater: (b: CmsBlock) => CmsBlock): CmsBlock[] {
    return blocks.map((b) => {
        if (b.id === id) {
            return updater(b);
        }
        if (b.type === 'section' && Array.isArray(b.data?.columns_data)) {
            return {
                ...b,
                data: {
                    ...b.data,
                    columns_data: b.data.columns_data.map((col: any) => ({
                        ...col,
                        blocks: updateBlockById(col.blocks || [], id, updater),
                    })),
                },
            };
        }
        return b;
    });
}

export function removeBlockById(blocks: CmsBlock[], id: string): CmsBlock[] {
    return blocks
        .filter((b) => b.id !== id)
        .map((b) => {
            if (b.type === 'section' && Array.isArray(b.data?.columns_data)) {
                return {
                    ...b,
                    data: {
                        ...b.data,
                        columns_data: b.data.columns_data.map((col: any) => ({
                            ...col,
                            blocks: removeBlockById(col.blocks || [], id),
                        })),
                    },
                };
            }
            return b;
        });
}

export function duplicateBlockById(blocks: CmsBlock[], id: string): { next: CmsBlock[]; newId: string | null } {
    let newId: string | null = null;
    const next: CmsBlock[] = [];

    for (const b of blocks) {
        if (b.id === id) {
            const copy = cloneBlockWithFreshIds(b);
            newId = copy.id;
            next.push(b, copy);
        } else if (b.type === 'section' && Array.isArray(b.data?.columns_data)) {
            const updatedCols = b.data.columns_data.map((col: any) => {
                const res = duplicateBlockById(col.blocks || [], id);
                if (res.newId) newId = res.newId;
                return { ...col, blocks: res.next };
            });
            next.push({ ...b, data: { ...b.data, columns_data: updatedCols } });
        } else {
            next.push(b);
        }
    }

    return { next, newId };
}

export function moveBlockById(blocks: CmsBlock[], id: string, dir: -1 | 1): CmsBlock[] {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx !== -1) {
        const target = idx + dir;
        if (target < 0 || target >= blocks.length) return blocks;
        const copy = [...blocks];
        const [item] = copy.splice(idx, 1);
        copy.splice(target, 0, item);
        return copy;
    }

    return blocks.map((b) => {
        if (b.type === 'section' && Array.isArray(b.data?.columns_data)) {
            return {
                ...b,
                data: {
                    ...b.data,
                    columns_data: b.data.columns_data.map((col: any) => ({
                        ...col,
                        blocks: moveBlockById(col.blocks || [], id, dir),
                    })),
                },
            };
        }
        return b;
    });
}

export function insertBlockIntoColumn(
    blocks: CmsBlock[],
    sectionId: string,
    colIndex: number,
    newBlock: CmsBlock,
): CmsBlock[] {
    return blocks.map((b) => {
        if (b.id === sectionId && b.type === 'section') {
            const cols = [...(b.data?.columns_data || [])];
            if (cols[colIndex]) {
                cols[colIndex] = {
                    ...cols[colIndex],
                    blocks: [...(cols[colIndex].blocks || []), newBlock],
                };
            }
            return { ...b, data: { ...b.data, columns_data: cols } };
        }
        return b;
    });
}
