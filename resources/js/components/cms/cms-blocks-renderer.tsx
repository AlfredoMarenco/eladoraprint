import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    Award,
    BookmarkPlus,
    Calendar,
    Camera,
    CheckCircle2,
    CheckSquare,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Clock,
    Copy,
    Crown,
    Download,
    Eye,
    EyeOff,
    FileText,
    Gift,
    Globe,
    Heart,
    Layers,
    Mail,
    MapPin,
    MessageCircle,
    MessageSquareText,
    MonitorSmartphone,
    Palette,
    Phone,
    Plus,
    Printer,
    Scissors,
    Send,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Star,
    Store,
    Trash2,
    Truck,
    Wand2,
} from 'lucide-react';
import {
    EladoraCrownMark,
    EladoraWordmark,
    buildWhatsAppUrl,
} from '@/components/eladora-crown-mark';

export type DeviceViewport = 'desktop' | 'tablet' | 'mobile';

export interface CmsBlockStyle {
    fontFamily?: string;
    fontSize?: string;
    headingSize?: string;
    fontWeight?: string;
    lineHeight?: string;
    bgColor?: string;
    bgGradient?: string;
    bgImage?: string;
    overlayColor?: string;
    overlayOpacity?: number;
    textColor?: string;
    accentColor?: string;
    opacity?: number;
    borderWidth?: string;
    borderColor?: string;
    borderRadius?: string;
    shadow?: 'none' | 'sm' | 'md' | 'lg' | 'gold' | string;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | string;
    width?: string;
    minHeight?: string;
    paddingY?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | string;
    paddingTop?: string;
    paddingBottom?: string;
    paddingX?: string;
    marginTop?: string;
    marginBottom?: string;
    gap?: string;
    textAlign?: 'left' | 'center' | 'right' | string;
    alignItems?: 'start' | 'center' | 'stretch' | 'end' | string;
    justifyContent?: 'start' | 'center' | 'between' | 'end' | string;
    columns?: number;
    columnRatio?: string;
    order?: number;
    imageFit?: 'cover' | 'contain' | string;
    imagePosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | string;
    aspectRatio?: 'auto' | '16/9' | '4/3' | '1/1' | '4/5' | string;
}

export interface CmsBlock {
    id: string;
    type: string;
    name?: string;
    hidden?: boolean;
    hideDesktop?: boolean;
    hideTablet?: boolean;
    hideMobile?: boolean;
    data: Record<string, any>;
    style?: CmsBlockStyle;
    responsive?: {
        tablet?: Partial<CmsBlockStyle>;
        mobile?: Partial<CmsBlockStyle>;
    };
}

interface BlocksRendererProps {
    blocks: CmsBlock[];
    divisions?: any[];
    featuredProjects?: any[];
    featuredProducts?: any[];
    testimonials?: any[];
    forms?: any[];
    isEditor?: boolean;
    forceViewport?: DeviceViewport;
    selectedBlockId?: string | null;
    onSelectBlock?: (id: string) => void;
    onMoveBlock?: (id: string, dir: -1 | 1) => void;
    onDuplicateBlock?: (id: string) => void;
    onToggleHiddenBlock?: (id: string) => void;
    onDeleteBlock?: (id: string) => void;
    onSaveAsTemplate?: (block: CmsBlock) => void;
    onAddChildToColumn?: (sectionId: string, colIndex: number) => void;
    onDropNewBlock?: (type: string, targetIndex: number) => void;
}

export const BUILDER_ICON_MAP: Record<string, any> = {
    Sparkles,
    Printer,
    MonitorSmartphone,
    Store,
    Gift,
    Heart,
    Star,
    Award,
    CheckCircle2,
    Clock,
    MapPin,
    Phone,
    Mail,
    FileText,
    Palette,
    Camera,
    ShoppingBag,
    Calendar,
    ShieldCheck,
    Truck,
    Wand2,
    Layers,
    Scissors,
    Crown,
    MessageCircle,
    Globe,
    Send,
    Download,
};

const BLOCK_TYPE_LABELS: Record<string, string> = {
    section: 'Sección / Columnas',
    hero: 'Portada Hero',
    universes: 'Universos Eladora',
    process: 'Proceso',
    founder: 'Fundadora / Sobre mí',
    divisions: 'Divisiones / Servicios',
    banner: 'Banner CTA',
    heading: 'Título y subtítulo',
    richtext: 'Texto enriquecido',
    image: 'Imagen',
    video: 'Video',
    button: 'Botón / PDF',
    columns: 'Columnas rápidas',
    gallery: 'Galería',
    info_cards: 'Tarjetas informativas',
    icon_box: 'Bloque de iconos',
    carousel: 'Carrusel',
    products: 'Productos tienda',
    projects: 'Proyectos portafolio',
    testimonials: 'Testimonios',
    faq: 'Preguntas frecuentes',
    form: 'Formulario',
    divider: 'Separador',
    spacer: 'Espaciador',
    custom_html: 'HTML personalizado',
};

function toEmbedVideoUrl(raw: string): string {
    if (!raw) return '';
    const ytWatch = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    if (ytWatch?.[1]) {
        return `https://www.youtube.com/embed/${ytWatch[1]}`;
    }
    const vimeo = raw.match(/vimeo\.com\/(\d+)/);
    if (vimeo?.[1]) {
        return `https://player.vimeo.com/video/${vimeo[1]}`;
    }
    return raw;
}

function resolveGridTemplate(columns: number, ratio?: string): string {
    if (columns <= 1) return 'minmax(0, 1fr)';
    if (columns === 2) {
        if (ratio === '1:2') return 'minmax(0, 1fr) minmax(0, 2fr)';
        if (ratio === '2:1') return 'minmax(0, 2fr) minmax(0, 1fr)';
        if (ratio === '1:3') return 'minmax(0, 1fr) minmax(0, 3fr)';
        if (ratio === '3:1') return 'minmax(0, 3fr) minmax(0, 1fr)';
    }
    if (columns === 3 && ratio === '1:2:1') {
        return 'minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr)';
    }
    return `repeat(${columns}, minmax(0, 1fr))`;
}

function buildStyleRules(selector: string, st: Partial<CmsBlockStyle>, fallbackMobile1Col = false): string {
    const rules: string[] = [];
    const outerProps: string[] = [];

    if (st.bgColor) outerProps.push(`background-color: ${st.bgColor} !important;`);
    if (st.bgGradient) outerProps.push(`background-image: ${st.bgGradient} !important;`);
    if (st.textColor) outerProps.push(`color: ${st.textColor} !important;`);
    if (st.fontFamily && st.fontFamily !== 'inherit') outerProps.push(`font-family: ${st.fontFamily} !important;`);
    if (st.fontSize) outerProps.push(`font-size: ${st.fontSize} !important;`);
    if (st.fontWeight) outerProps.push(`font-weight: ${st.fontWeight} !important;`);
    if (st.lineHeight) outerProps.push(`line-height: ${st.lineHeight} !important;`);
    if (st.textAlign) outerProps.push(`text-align: ${st.textAlign} !important;`);
    if (st.paddingTop) outerProps.push(`padding-top: ${st.paddingTop} !important;`);
    if (st.paddingBottom) outerProps.push(`padding-bottom: ${st.paddingBottom} !important;`);
    if (st.paddingX) {
        outerProps.push(`padding-left: ${st.paddingX} !important;`);
        outerProps.push(`padding-right: ${st.paddingX} !important;`);
    }
    if (st.marginTop) outerProps.push(`margin-top: ${st.marginTop} !important;`);
    if (st.marginBottom) outerProps.push(`margin-bottom: ${st.marginBottom} !important;`);
    if (st.minHeight) outerProps.push(`min-height: ${st.minHeight} !important;`);
    if (st.width) outerProps.push(`width: ${st.width} !important;`);
    if (st.borderRadius) outerProps.push(`border-radius: ${st.borderRadius} !important;`);
    if (st.borderWidth && st.borderWidth !== '0px') {
        outerProps.push(`border-width: ${st.borderWidth} !important;`);
        outerProps.push(`border-style: solid !important;`);
        outerProps.push(`border-color: ${st.borderColor || '#EFE3C8'} !important;`);
    }
    if (st.opacity !== undefined && st.opacity < 100) {
        outerProps.push(`opacity: ${Math.max(0.1, st.opacity / 100)} !important;`);
    }
    if (st.shadow && st.shadow !== 'none') {
        const shadowMap: Record<string, string> = {
            sm: '0 2px 8px rgba(0,0,0,0.06)',
            md: '0 10px 25px -5px rgba(0,0,0,0.1)',
            lg: '0 20px 45px -12px rgba(0,0,0,0.16)',
            gold: '0 18px 45px -12px rgba(201,157,68,0.28)',
        };
        if (shadowMap[st.shadow]) {
            outerProps.push(`box-shadow: ${shadowMap[st.shadow]} !important;`);
        }
    }

    if (outerProps.length > 0) {
        rules.push(`${selector} > section, ${selector} > div.cms-block-surface { ${outerProps.join(' ')} }`);
    }

    if (st.order !== undefined) {
        rules.push(`${selector} { order: ${st.order}; }`);
    }

    if (st.headingSize) {
        rules.push(`${selector} h1, ${selector} h2, ${selector} h3 { font-size: ${st.headingSize} !important; }`);
    }

    if (st.maxWidth) {
        const mwMap: Record<string, string> = {
            sm: '42rem',
            md: '56rem',
            lg: '64rem',
            xl: '72rem',
            full: '100%',
        };
        if (mwMap[st.maxWidth]) {
            rules.push(`${selector} .cms-container { max-width: ${mwMap[st.maxWidth]} !important; }`);
        }
    }

    if (st.columns || st.gap || st.columnRatio || fallbackMobile1Col) {
        const gridProps: string[] = [];
        if (st.columns) {
            gridProps.push(`grid-template-columns: ${resolveGridTemplate(st.columns, st.columnRatio)} !important;`);
        } else if (fallbackMobile1Col) {
            gridProps.push(`grid-template-columns: minmax(0, 1fr) !important;`);
        }
        if (st.gap) {
            gridProps.push(`gap: ${st.gap} !important;`);
        }
        if (gridProps.length > 0) {
            rules.push(`${selector} .cms-grid { ${gridProps.join(' ')} }`);
        }
    }

    if (st.imageFit || st.imagePosition || st.aspectRatio) {
        const imgProps: string[] = [];
        if (st.imageFit) imgProps.push(`object-fit: ${st.imageFit} !important;`);
        if (st.imagePosition) imgProps.push(`object-position: ${st.imagePosition} !important;`);
        if (st.aspectRatio && st.aspectRatio !== 'auto') imgProps.push(`aspect-ratio: ${st.aspectRatio} !important;`);
        if (imgProps.length > 0) {
            rules.push(`${selector} .cms-media { ${imgProps.join(' ')} }`);
        }
    }

    return rules.join('\n');
}

function BlockScopedStyle({
    block,
    forceViewport,
}: {
    block: CmsBlock;
    forceViewport?: DeviceViewport;
}) {
    const sel = `[data-cms-block="${block.id}"]`;
    const base = block.style || {};
    const tablet = block.responsive?.tablet || {};
    const mobile = block.responsive?.mobile || {};

    if (forceViewport) {
        const merged: Partial<CmsBlockStyle> =
            forceViewport === 'desktop'
                ? base
                : forceViewport === 'tablet'
                  ? { ...base, ...tablet }
                  : { ...base, ...tablet, ...mobile };
        const css = buildStyleRules(sel, merged, forceViewport === 'mobile' && !mobile.columns);
        return css ? <style>{css}</style> : null;
    }

    const parts: string[] = [];
    const baseCss = buildStyleRules(sel, base, false);
    if (baseCss) parts.push(baseCss);

    if (block.hideDesktop) {
        parts.push(`@media (min-width: 1024px) { ${sel} { display: none !important; } }`);
    }

    const tabletCss = buildStyleRules(sel, tablet, false);
    if (tabletCss || block.hideTablet) {
        parts.push(
            `@media (max-width: 1023px) {\n${tabletCss}\n${block.hideTablet ? `${sel} { display: none !important; }` : ''}\n}`,
        );
    }

    const mobileCss = buildStyleRules(sel, mobile, !mobile.columns);
    if (mobileCss || block.hideMobile) {
        parts.push(
            `@media (max-width: 767px) {\n${mobileCss}\n${block.hideMobile ? `${sel} { display: none !important; }` : ''}\n}`,
        );
    }

    if (parts.length === 0) return null;
    return <style>{parts.join('\n')}</style>;
}

function EmbeddedFormBlock({ form }: { form: any }) {
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [sentMessage, setSentMessage] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    if (!form) {
        return (
            <div className="rounded-2xl border border-dashed border-[#DFBE7B] p-8 text-center text-sm text-[#8C6B2C]">
                Selecciona un formulario activo en las propiedades del bloque.
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setErrorMsg(null);
        try {
            const csrf =
                document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ||
                decodeURIComponent(
                    document.cookie
                        .split('; ')
                        .find((r) => r.startsWith('XSRF-TOKEN='))
                        ?.split('=')[1] || '',
                );

            const res = await fetch(`/forms/${form.slug}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrf ? { 'X-XSRF-TOKEN': csrf } : {}),
                },
                body: JSON.stringify({
                    answers,
                    source_url: window.location.href,
                }),
            });

            const json = await res.json();
            if (res.ok) {
                setSentMessage(json.message || form.confirmation_message || '¡Solicitud enviada!');
                setAnswers({});
            } else {
                setErrorMsg(json.message || 'Revisa los campos requeridos e intenta de nuevo.');
            }
        } catch {
            setErrorMsg('No se pudo enviar la solicitud. Intenta de nuevo.');
        } finally {
            setSubmitting(false);
        }
    };

    if (sentMessage) {
        return (
            <div className="rounded-2xl border border-[#DFBE7B] bg-[#FFFBF4] p-8 text-center">
                <p className="font-serif text-2xl text-[#1F1B16] mb-2">¡Gracias!</p>
                <p className="text-sm text-[#8C6B2C]">{sentMessage}</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#F3E2BA] bg-white p-6 sm:p-8 shadow-sm text-left">
            {(form.fields || []).map((field: any) => (
                <div key={field.id} className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#1F1B16]">
                        {field.label} {field.required && <span className="text-[#C99D44]">*</span>}
                    </label>
                    {field.type === 'textarea' ? (
                        <textarea
                            required={Boolean(field.required)}
                            placeholder={field.placeholder || ''}
                            value={answers[field.id] || ''}
                            onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.value })}
                            rows={4}
                            className="w-full rounded-xl border border-[#EFE3C8] bg-[#FFFBF4]/50 px-3.5 py-2.5 text-sm focus:border-[#C99D44] focus:outline-none"
                        />
                    ) : field.type === 'select' ? (
                        <select
                            required={Boolean(field.required)}
                            value={answers[field.id] || ''}
                            onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.value })}
                            className="w-full rounded-xl border border-[#EFE3C8] bg-[#FFFBF4]/50 px-3.5 py-2.5 text-sm focus:border-[#C99D44] focus:outline-none"
                        >
                            <option value="">Selecciona una opción...</option>
                            {(field.options || []).map((opt: string) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type={field.type || 'text'}
                            required={Boolean(field.required)}
                            placeholder={field.placeholder || ''}
                            value={answers[field.id] || ''}
                            onChange={(e) => setAnswers({ ...answers, [field.id]: e.target.value })}
                            className="w-full rounded-xl border border-[#EFE3C8] bg-[#FFFBF4]/50 px-3.5 py-2.5 text-sm focus:border-[#C99D44] focus:outline-none"
                        />
                    )}
                </div>
            ))}
            {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
            <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] py-3 text-sm font-medium text-white transition-colors disabled:opacity-60"
            >
                {submitting ? 'Enviando...' : form.submit_label || 'Enviar solicitud'}
            </button>
        </form>
    );
}

function FaqBlock({ data, isEditor }: { data: Record<string, any>; isEditor?: boolean }) {
    const items: Array<{ question: string; answer: string }> = data.items || [];
    const [openIdx, setOpenIdx] = useState<number | null>(0);

    return (
        <div className="cms-container mx-auto max-w-3xl">
            {data.title && (
                <h2 className="font-serif text-3xl sm:text-4xl text-center mb-8 text-[#1F1B16]">
                    {data.title}
                </h2>
            )}
            <div className="space-y-3 text-left">
                {items.map((item, idx) => {
                    const isOpen = openIdx === idx;
                    return (
                        <div key={idx} className="rounded-2xl border border-[#F3E2BA] bg-white overflow-hidden">
                            <button
                                type="button"
                                onClick={(e) => {
                                    if (isEditor) e.stopPropagation();
                                    setOpenIdx(isOpen ? null : idx);
                                }}
                                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-[#1F1B16] hover:bg-[#FFFBF4] transition-colors"
                            >
                                <span className="text-sm sm:text-base">{item.question}</span>
                                <ChevronDown
                                    className={`h-4 w-4 shrink-0 text-[#C99D44] transition-transform ${
                                        isOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>
                            {isOpen && (
                                <div className="px-5 pb-4 text-sm text-[#8C6B2C] leading-relaxed border-t border-[#F9EFD8] pt-3">
                                    {item.answer}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function CarouselBlock({
    data,
    resolveHref,
    isEditor,
}: {
    data: Record<string, any>;
    resolveHref: (h?: string) => string;
    isEditor?: boolean;
}) {
    const slides: Array<{
        image?: string;
        eyebrow?: string;
        title?: string;
        subtitle?: string;
        button_label?: string;
        button_href?: string;
    }> = data.slides || [];
    const [active, setActive] = useState(0);

    useEffect(() => {
        if (!data.autoplay || slides.length <= 1 || isEditor) return;
        const timer = setInterval(() => {
            setActive((prev) => (prev + 1) % slides.length);
        }, Number(data.interval_ms || 5000));
        return () => clearInterval(timer);
    }, [data.autoplay, data.interval_ms, slides.length, isEditor]);

    if (slides.length === 0) {
        return (
            <div className="cms-container mx-auto max-w-5xl rounded-2xl border border-dashed border-[#DFBE7B] p-12 text-center text-sm text-[#8C6B2C]">
                Agrega diapositivas en el panel de propiedades del carrusel.
            </div>
        );
    }

    const current = slides[active % slides.length];

    return (
        <div className="cms-container mx-auto max-w-5xl relative overflow-hidden rounded-3xl border border-[#F3E2BA] bg-[#FFFBF4] shadow-md">
            <div className="relative aspect-[16/9] min-h-[280px] sm:min-h-[380px] w-full">
                {current.image && (
                    <img
                        src={current.image}
                        alt={current.title || ''}
                        className="cms-media absolute inset-0 h-full w-full object-cover"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
                <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-10 text-left text-white">
                    {current.eyebrow && (
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFE8B6] mb-1">
                            {current.eyebrow}
                        </p>
                    )}
                    {current.title && (
                        <h3 className="font-serif text-2xl sm:text-4xl font-semibold mb-2">{current.title}</h3>
                    )}
                    {current.subtitle && (
                        <p className="max-w-xl text-xs sm:text-sm text-white/90 mb-4">{current.subtitle}</p>
                    )}
                    {current.button_label && (
                        <div>
                            <a
                                href={resolveHref(current.button_href)}
                                className="inline-flex items-center gap-2 rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-6 py-2.5 text-xs sm:text-sm font-medium text-white transition-colors"
                            >
                                <span>{current.button_label}</span>
                                <ArrowRight className="h-4 w-4" />
                            </a>
                        </div>
                    )}
                </div>
            </div>

            {slides.length > 1 && (
                <>
                    <button
                        type="button"
                        onClick={(e) => {
                            if (isEditor) e.stopPropagation();
                            setActive((prev) => (prev - 1 + slides.length) % slides.length);
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1F1B16] shadow hover:bg-white"
                        aria-label="Anterior"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                        type="button"
                        onClick={(e) => {
                            if (isEditor) e.stopPropagation();
                            setActive((prev) => (prev + 1) % slides.length);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#1F1B16] shadow hover:bg-white"
                        aria-label="Siguiente"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>
                    <div className="absolute bottom-3 right-5 z-20 flex gap-1.5">
                        {slides.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={(e) => {
                                    if (isEditor) e.stopPropagation();
                                    setActive(idx);
                                }}
                                className={`h-2 rounded-full transition-all ${
                                    idx === active ? 'w-6 bg-[#E5C37C]' : 'w-2 bg-white/60'
                                }`}
                                aria-label={`Slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

export function CmsBlocksRenderer({
    blocks,
    divisions = [],
    featuredProjects = [],
    featuredProducts = [],
    testimonials = [],
    forms = [],
    isEditor = false,
    forceViewport,
    selectedBlockId = null,
    onSelectBlock,
    onMoveBlock,
    onDuplicateBlock,
    onToggleHiddenBlock,
    onDeleteBlock,
    onSaveAsTemplate,
    onAddChildToColumn,
    onDropNewBlock,
}: BlocksRendererProps) {
    const shared = usePage<{
        crm_settings?: { company_phone?: string; company_email?: string };
        public_cms?: {
            appearance?: Record<string, any>;
            web_settings?: { whatsapp_number?: string; company_email?: string };
        };
    }>();

    const appearance = shared.props.public_cms?.appearance || {};
    const phone =
        shared.props.public_cms?.web_settings?.whatsapp_number ||
        shared.props.crm_settings?.company_phone;
    const companyEmail =
        shared.props.public_cms?.web_settings?.company_email ||
        shared.props.crm_settings?.company_email ||
        'eladoraprint@gmail.com';

    const pillOutlineBtn =
        'inline-flex items-center justify-center gap-2 rounded-full border border-[#DFBE7B] bg-[#FFFBF2]/90 px-8 py-2.5 text-sm font-medium text-[#B88F3C] shadow-xs transition-all hover:bg-[#FFF3D6] hover:border-[#C99D44]';

    const resolveHref = (rawHref: string | undefined, defaultMsg = 'Hola Eladora, me gustaría recibir más información.') => {
        if (!rawHref || rawHref === 'whatsapp') {
            return buildWhatsAppUrl(phone, defaultMsg);
        }
        return rawHref;
    };

    const renderBlockInner = (block: CmsBlock): React.ReactNode => {
        const d = block.data || {};
        const s = block.style || {};

        const padClass =
            s.paddingY === 'none'
                ? 'py-0'
                : s.paddingY === 'lg'
                  ? 'py-20 md:py-28'
                  : s.paddingY === 'xl'
                    ? 'py-24 md:py-36'
                    : s.paddingY === 'sm'
                      ? 'py-10 md:py-12'
                      : 'py-16 md:py-20';

        const wrapperStyle: React.CSSProperties = {
            backgroundColor: s.bgColor || undefined,
            backgroundImage: s.bgGradient || undefined,
            color: s.textColor || undefined,
            textAlign: (s.textAlign as any) || undefined,
            borderRadius: s.borderRadius || undefined,
        };

        switch (block.type) {
            case 'section': {
                const cols: Array<{ id: string; blocks: CmsBlock[] }> = d.columns_data || [
                    { id: 'col-1', blocks: [] },
                    { id: 'col-2', blocks: [] },
                ];
                const colCount = Number(s.columns || cols.length || 2);
                const gridTemplate = resolveGridTemplate(colCount, s.columnRatio);

                return (
                    <section id={d.anchor || undefined} style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div
                            className="cms-container cms-grid mx-auto max-w-6xl grid gap-6"
                            style={{ gridTemplateColumns: gridTemplate }}
                        >
                            {cols.slice(0, colCount).map((col, colIdx) => (
                                <div
                                    key={col.id || colIdx}
                                    className={`min-w-0 flex flex-col gap-4 ${
                                        isEditor ? 'rounded-xl border border-dashed border-[#DFBE7B]/70 p-3 min-h-[100px] bg-white/40' : ''
                                    }`}
                                >
                                    {(col.blocks || []).map((child) => {
                                        if (child.hidden && !isEditor) return null;
                                        const childSelected = isEditor && selectedBlockId === child.id;
                                        return (
                                            <div
                                                key={child.id}
                                                data-cms-block={child.id}
                                                onClick={(e) => {
                                                    if (!isEditor) return;
                                                    e.stopPropagation();
                                                    onSelectBlock?.(child.id);
                                                }}
                                                className={`relative min-w-0 break-words ${
                                                    isEditor ? 'cursor-pointer transition-all rounded-lg' : ''
                                                } ${child.hidden ? 'opacity-40 grayscale' : ''} ${
                                                    childSelected ? 'ring-2 ring-primary ring-offset-1' : isEditor ? 'hover:ring-1 hover:ring-primary/50' : ''
                                                }`}
                                            >
                                                <BlockScopedStyle block={child} forceViewport={forceViewport} />
                                                {renderBlockInner(child)}
                                            </div>
                                        );
                                    })}
                                    {isEditor && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onAddChildToColumn?.(block.id, colIdx);
                                            }}
                                            className="mt-auto flex items-center justify-center gap-1 rounded-lg border border-dashed border-primary/40 py-2 text-[11px] font-medium text-primary hover:bg-primary/5"
                                        >
                                            <Plus className="h-3.5 w-3.5" /> Agregar bloque aquí
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                );
            }

            case 'hero': {
                const heroLogoUrl = d.logo_url || appearance.hero_logo_url;
                const heroLogoHeight = Number(d.logo_height || appearance.hero_logo_height || 96);
                const hasBgMedia = Boolean(d.bg_image || d.mobile_bg_image || d.bg_video);
                const overlayOpacity = Number(s.overlayOpacity ?? d.overlay_opacity ?? 35) / 100;

                return (
                    <section
                        id={d.anchor || undefined}
                        style={{
                            backgroundImage: !hasBgMedia
                                ? s.bgGradient || 'linear-gradient(135deg, #FFFFFF 0%, #FFFDF6 45%, #FFE8B6 100%)'
                                : undefined,
                            ...wrapperStyle,
                        }}
                        className={`relative overflow-hidden px-6 ${padClass} text-center`}
                    >
                        {d.bg_video ? (
                            <video
                                src={d.bg_video}
                                autoPlay
                                muted
                                loop
                                playsInline
                                className="cms-media pointer-events-none absolute inset-0 h-full w-full object-cover"
                            />
                        ) : (
                            <>
                                {d.bg_image && (
                                    <img
                                        src={d.bg_image}
                                        alt=""
                                        className={`cms-media pointer-events-none absolute inset-0 h-full w-full object-cover ${d.mobile_bg_image ? 'hidden md:block' : ''}`}
                                    />
                                )}
                                {d.mobile_bg_image && (
                                    <img
                                        src={d.mobile_bg_image}
                                        alt=""
                                        className="cms-media pointer-events-none absolute inset-0 h-full w-full object-cover md:hidden"
                                    />
                                )}
                            </>
                        )}
                        {hasBgMedia && (
                            <div
                                className="pointer-events-none absolute inset-0"
                                style={{ backgroundColor: s.overlayColor || `rgba(255, 251, 244, ${overlayOpacity})`, opacity: s.overlayColor ? overlayOpacity : 1 }}
                            />
                        )}
                        <div className="cms-container relative z-10 mx-auto max-w-4xl">
                            {heroLogoUrl ? (
                                <div className="mb-8 flex justify-center">
                                    <img
                                        src={heroLogoUrl}
                                        alt="Eladora"
                                        style={{ height: `${heroLogoHeight}px` }}
                                        className="w-auto object-contain"
                                    />
                                </div>
                            ) : (
                                d.show_crown !== false && (
                                    <div className="mb-8 flex justify-center">
                                        <EladoraWordmark
                                            stacked
                                            crownClassName="h-20 w-24 md:h-24 md:w-28"
                                            textClassName="text-3xl md:text-4xl"
                                        />
                                    </div>
                                )
                            )}
                            <h1 className="mx-auto max-w-3xl font-serif text-3xl sm:text-5xl lg:text-[3.35rem] leading-[1.2] text-[#C99D44] mb-6">
                                {d.title_prefix || 'Imprimimos'}{' '}
                                <span className="italic">{d.title_italic_1 || 'tus ideas.'}</span>{' '}
                                {d.title_mid || 'Creamos'}{' '}
                                <span className="italic">{d.title_italic_2 || 'experiencias.'}</span>{' '}
                                {d.title_end || 'Diseñamos'}{' '}
                                <span className="italic">{d.title_italic_3 || 'soluciones.'}</span>
                            </h1>
                            <p className="mx-auto max-w-2xl text-base sm:text-lg text-[#8C6B2C] leading-relaxed mb-10">
                                {d.subtitle}
                            </p>
                            {d.button_label && (
                                <a href={resolveHref(d.button_href || '#universo')} className={pillOutlineBtn}>
                                    <span>{d.button_label}</span>
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            )}
                        </div>
                    </section>
                );
            }

            case 'universes': {
                const cards = d.cards || [];
                return (
                    <section id={d.anchor || 'universo'} style={wrapperStyle} className={`bg-white px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-5xl text-center">
                            {d.eyebrow && (
                                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-2">
                                    {d.eyebrow}
                                </p>
                            )}
                            <h2 className="font-serif text-4xl sm:text-5xl mb-5">
                                <span className="italic text-[#D4AD5F]">{d.title_italic || 'Universo'}</span>{' '}
                                <span className="font-semibold text-[#1F1B16]">{d.title_bold || 'Eladora'}</span>
                            </h2>
                            <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#8C6B2C] leading-relaxed mb-14">
                                {d.description}
                            </p>
                            <div className="cms-grid grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
                                {cards.map((item: any, i: number) => (
                                    <div key={i} className="flex flex-col items-center">
                                        <p translate="no" className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C99D44] mb-4">
                                            {item.eyebrow}
                                        </p>
                                        <div className="w-full overflow-hidden rounded-2xl border border-[#F3E2BA] bg-[#FFFBF4] shadow-[0_12px_30px_-10px_rgba(201,157,68,0.22)] mb-5">
                                            <img
                                                src={item.image}
                                                alt={item.eyebrow}
                                                className="cms-media aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                                            />
                                        </div>
                                        <a href={item.href || '#servicios'} className={pillOutlineBtn}>
                                            <span>Ver más</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'process': {
                const steps = d.steps || [];
                const stepIcons = [CheckSquare, MessageSquareText, Sparkles, Gift];
                return (
                    <section id={d.anchor || 'proceso'} style={wrapperStyle} className={`bg-white px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-5xl text-center">
                            {d.eyebrow && (
                                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-2">
                                    {d.eyebrow}
                                </p>
                            )}
                            <h2 className="font-serif text-4xl sm:text-5xl mb-14">
                                <span className="italic text-[#D4AD5F]">{d.title_italic || '¿Cómo'}</span>{' '}
                                <span className="font-semibold text-[#1F1B16]">{d.title_bold || 'trabajamos?'}</span>
                            </h2>
                            <div className="cms-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative">
                                {steps.map((step: any, index: number) => {
                                    const Icon = stepIcons[index % stepIcons.length];
                                    return (
                                        <div key={index} className="relative flex flex-col items-center text-center px-2">
                                            {index < steps.length - 1 && (
                                                <ArrowRight className="hidden md:block absolute -right-5 top-8 h-5 w-5 text-[#DFBE7B]" />
                                            )}
                                            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#F0D9A3] bg-gradient-to-br from-[#FFFDF7] to-[#FCE9BE] text-[#C99D44] shadow-[0_10px_25px_-8px_rgba(201,157,68,0.28)]">
                                                <Icon className="h-8 w-8 stroke-[1.6]" />
                                            </div>
                                            <h3 className="font-serif text-xl font-semibold text-[#1F1B16] mb-2">
                                                {step.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm text-[#8C6B2C] leading-relaxed max-w-[210px]">
                                                {step.description}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'founder': {
                const layoutStyle = d.layout_style || 'left';
                const isCentered = layoutStyle === 'center';
                const isRight = layoutStyle === 'right';
                return (
                    <section id={d.anchor || 'nosotros'} style={wrapperStyle} className={`bg-[#FFFBF4] px-6 ${padClass}`}>
                        <div
                            className={`cms-container mx-auto max-w-5xl ${
                                isCentered
                                    ? 'flex flex-col items-center text-center gap-8 max-w-3xl'
                                    : 'grid grid-cols-1 md:grid-cols-12 gap-12 items-center'
                            }`}
                        >
                            <div
                                className={`${
                                    isCentered ? '' : isRight ? 'md:col-span-5 md:order-2' : 'md:col-span-5'
                                } relative flex justify-center`}
                            >
                                {d.show_watermark !== false && (
                                    <EladoraCrownMark className="pointer-events-none absolute -right-4 top-6 h-52 w-56 text-[#EBD095]/35" />
                                )}
                                <div className="relative z-10 w-full max-w-[320px] overflow-hidden rounded-3xl border border-[#F3E2BA] bg-white shadow-[0_20px_50px_-15px_rgba(201,157,68,0.28)]">
                                    <img
                                        src={d.image || '/images/daniela_eloisa_portrait.jpg'}
                                        alt={`${d.name_italic || 'Daniela'} ${d.name_bold || 'Eloísa'}`}
                                        className="cms-media aspect-[4/5] w-full object-cover"
                                    />
                                </div>
                            </div>
                            <div
                                className={`${
                                    isCentered ? '' : isRight ? 'md:col-span-7 md:order-1' : 'md:col-span-7'
                                } text-center ${isCentered ? '' : 'md:text-left'}`}
                            >
                                {d.eyebrow && (
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-2">
                                        {d.eyebrow}
                                    </p>
                                )}
                                <h2 className="font-serif text-4xl sm:text-5xl mb-2">
                                    <span className="italic text-[#D4AD5F]">{d.name_italic || 'Daniela'}</span>{' '}
                                    <span className="font-semibold text-[#1F1B16]">{d.name_bold || 'Eloísa'}</span>
                                </h2>
                                <p className="text-sm sm:text-base font-semibold text-[#1F1B16] mb-6">
                                    {d.role}
                                </p>
                                <div className="space-y-4 text-sm sm:text-base text-[#8C6B2C] leading-relaxed">
                                    {d.paragraph_1 && <p>{d.paragraph_1}</p>}
                                    {d.paragraph_2 && <p>{d.paragraph_2}</p>}
                                </div>
                                {d.button_label && (
                                    <div className="mt-8">
                                        <a
                                            href={resolveHref(d.button_href)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="eladora-btn-font inline-flex items-center justify-center rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-8 py-3 text-sm font-medium text-white shadow-xs transition-colors"
                                        >
                                            {d.button_label}
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'divisions': {
                const selectedSlugs: string[] = Array.isArray(d.selected_slugs) ? d.selected_slugs : [];
                const list = selectedSlugs.length > 0
                    ? divisions.filter((div: any) => selectedSlugs.includes(div.slug))
                    : divisions;

                return (
                    <section id={d.anchor || 'servicios'} style={wrapperStyle} className={`bg-[#FFFBF4] px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-6xl">
                            <div className="text-center mb-14">
                                <h2 className="font-serif italic text-4xl sm:text-5xl text-[#D4AD5F] mb-3">
                                    {d.title || 'Servicios'}
                                </h2>
                                <p className="text-sm sm:text-base text-[#8C6B2C]">
                                    {d.subtitle || 'Tres universos. Una misma intención: crear cosas que se sientan especiales.'}
                                </p>
                            </div>
                            <div className={`cms-grid grid grid-cols-1 ${list.length === 1 ? 'md:grid-cols-1 max-w-xl mx-auto' : list.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-8 items-stretch`}>
                                {list.map((div: any) => {
                                    const Icon = BUILDER_ICON_MAP[div.icon_name] || Sparkles;
                                    const href = div.cta_url
                                        ? div.cta_url
                                        : buildWhatsAppUrl(phone, `Hola Eladora, me interesa información sobre ${div.name}.`);
                                    return (
                                        <div
                                            key={div.id || div.slug}
                                            id={`servicio-${div.slug?.replace('eladora-', '')}`}
                                            className="flex flex-col rounded-[28px] border border-[#F3E2BA] bg-gradient-to-b from-white via-[#FFFDF6] to-[#FFEDC6] p-8 sm:p-9 shadow-[0_18px_45px_-12px_rgba(201,157,68,0.22)]"
                                        >
                                            <div className="flex flex-col items-center text-center mb-6">
                                                {div.logo_url ? (
                                                    <img
                                                        src={div.logo_url}
                                                        alt={div.name}
                                                        className="mb-4 h-12 w-auto object-contain"
                                                    />
                                                ) : (
                                                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EFE3C8] bg-white text-[#C99D44] shadow-xs">
                                                        <Icon className="h-6 w-6 stroke-[1.6]" />
                                                    </div>
                                                )}
                                                <h3 translate="no" className="font-serif text-2xl font-semibold text-[#1F1B16]">
                                                    {div.name}
                                                </h3>
                                                {div.subtitle && (
                                                    <p className="text-xs font-medium text-[#8C6B2C] mt-1">{div.subtitle}</p>
                                                )}
                                            </div>
                                            {div.intro_text && (
                                                <p className="text-sm italic text-[#8C6B2C] text-center mb-5">{div.intro_text}</p>
                                            )}
                                            <ul className="space-y-2 text-sm text-[#4A4136] flex-1 mb-8">
                                                {(div.services_list || []).map((item: string, idx: number) => (
                                                    <li key={idx}>• {item}</li>
                                                ))}
                                            </ul>
                                            <a
                                                href={href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] py-3 text-center text-sm font-medium text-white shadow-xs transition-colors"
                                            >
                                                {div.cta_label || 'Ver más'}
                                            </a>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'banner': {
                return (
                    <section
                        id={d.anchor || undefined}
                        style={{
                            backgroundImage:
                                s.bgGradient ||
                                'linear-gradient(90deg, #FFFDF8 0%, #FFF4DA 50%, #FFE6B0 100%)',
                            ...wrapperStyle,
                        }}
                        className={`px-6 ${padClass} text-center`}
                    >
                        <div className="cms-container mx-auto max-w-3xl">
                            <h2 className="font-serif text-3xl sm:text-5xl mb-4">
                                <span className="italic font-semibold text-[#1F1B16]">{d.title_dark}</span>{' '}
                                <span className="italic text-[#C99D44]">{d.title_accent}</span>
                            </h2>
                            {d.subtitle && (
                                <p className="text-sm sm:text-base text-[#8C6B2C] mb-8">{d.subtitle}</p>
                            )}
                            <div className="flex flex-col items-center gap-3">
                                {d.button_label && (
                                    <a
                                        href={resolveHref(d.button_href)}
                                        target={d.button_href?.startsWith('http') || !d.button_href || d.button_href === 'whatsapp' ? '_blank' : undefined}
                                        rel="noopener noreferrer"
                                        className={pillOutlineBtn}
                                    >
                                        {d.button_label}
                                    </a>
                                )}
                                {d.show_email && (
                                    <a
                                        href={`mailto:${companyEmail}`}
                                        className="text-xs text-[#8C6B2C] hover:text-[#1F1B16] underline underline-offset-4 transition-colors"
                                    >
                                        {companyEmail}
                                    </a>
                                )}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'heading': {
                const Tag = (d.level || 'h2') as 'h1' | 'h2' | 'h3' | 'h4';
                const sizeClass =
                    Tag === 'h1'
                        ? 'text-4xl sm:text-5xl'
                        : Tag === 'h3'
                          ? 'text-2xl sm:text-3xl'
                          : Tag === 'h4'
                            ? 'text-xl sm:text-2xl'
                            : 'text-3xl sm:text-4xl';
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-4xl space-y-2">
                            {d.eyebrow && (
                                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44]">
                                    {d.eyebrow}
                                </p>
                            )}
                            <Tag className={`font-serif font-semibold ${sizeClass}`}>
                                {d.text || 'Título de sección'}
                            </Tag>
                            {d.subtitle && (
                                <p className="text-sm sm:text-base text-[#8C6B2C] leading-relaxed">{d.subtitle}</p>
                            )}
                        </div>
                    </section>
                );
            }

            case 'richtext': {
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div
                            className="cms-container mx-auto max-w-4xl prose prose-stone max-w-none text-[#4A4136]"
                            dangerouslySetInnerHTML={{ __html: d.html || '<p>Escribe aquí tu contenido...</p>' }}
                        />
                    </section>
                );
            }

            case 'image': {
                const imgEl = d.url ? (
                    <img
                        src={d.url}
                        alt={d.alt || ''}
                        className="cms-media mx-auto max-h-[540px] w-auto rounded-2xl border border-[#F3E2BA] object-cover shadow-md"
                    />
                ) : (
                    <div className="rounded-2xl border border-dashed border-[#DFBE7B] p-12 text-sm text-[#8C6B2C]">
                        Selecciona una imagen en el panel de propiedades.
                    </div>
                );

                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-4xl text-center">
                            {d.href ? (
                                <a href={resolveHref(d.href)} target={d.new_tab ? '_blank' : undefined} rel="noopener noreferrer">
                                    {imgEl}
                                </a>
                            ) : (
                                imgEl
                            )}
                            {d.caption && <p className="mt-3 text-xs text-[#8C6B2C]">{d.caption}</p>}
                        </div>
                    </section>
                );
            }

            case 'video': {
                const rawUrl = d.url || '';
                const isEmbed = rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be') || rawUrl.includes('vimeo.com');
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-4xl">
                            {rawUrl ? (
                                isEmbed ? (
                                    <div className="aspect-video overflow-hidden rounded-2xl border border-[#F3E2BA] shadow-md">
                                        <iframe src={toEmbedVideoUrl(rawUrl)} className="h-full w-full" allowFullScreen title={d.title || 'Video'} />
                                    </div>
                                ) : (
                                    <video
                                        src={rawUrl}
                                        controls={d.controls !== false}
                                        autoPlay={Boolean(d.autoplay)}
                                        muted={Boolean(d.muted)}
                                        loop={Boolean(d.loop)}
                                        className="cms-media w-full rounded-2xl border border-[#F3E2BA] shadow-md"
                                    />
                                )
                            ) : (
                                <div className="rounded-2xl border border-dashed border-[#DFBE7B] p-12 text-center text-sm text-[#8C6B2C]">
                                    Agrega una URL de video o selecciona uno de la biblioteca.
                                </div>
                            )}
                        </div>
                    </section>
                );
            }

            case 'button': {
                const variant = d.variant || 'outline_gold';
                const btnClass =
                    variant === 'solid_gold'
                        ? 'inline-flex items-center justify-center gap-2 rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-8 py-3 text-sm font-medium text-white shadow-xs transition-colors'
                        : variant === 'dark'
                          ? 'inline-flex items-center justify-center gap-2 rounded-full bg-[#1F1B16] hover:bg-[#3A332A] px-8 py-3 text-sm font-medium text-white shadow-xs transition-colors'
                          : pillOutlineBtn;
                const isPdf = Boolean(d.pdf_url) || String(d.href || '').toLowerCase().endsWith('.pdf');
                const targetUrl = d.pdf_url || resolveHref(d.href);

                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-4xl">
                            <a
                                href={targetUrl}
                                target={d.new_tab || isPdf ? '_blank' : undefined}
                                rel="noopener noreferrer"
                                download={d.download ? true : undefined}
                                className={btnClass}
                            >
                                {isPdf && <Download className="h-4 w-4" />}
                                <span>{d.label || 'Botón de acción'}</span>
                                {!isPdf && <ArrowRight className="h-4 w-4" />}
                            </a>
                        </div>
                    </section>
                );
            }

            case 'columns': {
                const cols = d.items || [];
                const colCount = Number(s.columns || 3);
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div
                            className="cms-container cms-grid mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-6"
                            style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                        >
                            {cols.map((col: any, idx: number) => (
                                <div key={idx} className="rounded-2xl border border-[#F3E2BA] bg-[#FFFBF4] p-6">
                                    {col.image && (
                                        <img src={col.image} alt={col.title || ''} className="cms-media mb-4 aspect-[4/3] w-full rounded-xl object-cover" />
                                    )}
                                    <h3 className="font-serif text-xl font-semibold mb-2">{col.title}</h3>
                                    <p className="text-sm text-[#8C6B2C] leading-relaxed">{col.text}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                );
            }

            case 'info_cards': {
                const items: Array<any> = d.items || [];
                const colCount = Number(s.columns || 3);
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-6xl">
                            {(d.title || d.subtitle) && (
                                <div className="text-center mb-10">
                                    {d.title && <h2 className="font-serif text-3xl sm:text-4xl text-[#1F1B16] mb-2">{d.title}</h2>}
                                    {d.subtitle && <p className="text-sm sm:text-base text-[#8C6B2C]">{d.subtitle}</p>}
                                </div>
                            )}
                            <div
                                className="cms-grid grid grid-cols-1 md:grid-cols-3 gap-6"
                                style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                            >
                                {items.map((card, idx) => (
                                    <div
                                        key={idx}
                                        className="flex flex-col rounded-2xl border border-[#F3E2BA] bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                                    >
                                        {card.image && (
                                            <div className="aspect-[4/3] overflow-hidden bg-[#FFFBF4]">
                                                <img src={card.image} alt={card.title || ''} className="cms-media h-full w-full object-cover" />
                                            </div>
                                        )}
                                        <div className="p-6 flex flex-col flex-1 text-left">
                                            {card.badge && (
                                                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C99D44] mb-1.5">
                                                    {card.badge}
                                                </span>
                                            )}
                                            <h3 className="font-serif text-xl font-semibold text-[#1F1B16] mb-2">{card.title}</h3>
                                            <p className="text-sm text-[#8C6B2C] leading-relaxed flex-1 mb-4">{card.description}</p>
                                            {card.button_label && (
                                                <a
                                                    href={resolveHref(card.button_href)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C99D44] hover:underline"
                                                >
                                                    <span>{card.button_label}</span>
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'icon_box': {
                const items: Array<any> = d.items || [];
                const colCount = Number(s.columns || 3);
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-6xl">
                            {d.title && <h2 className="font-serif text-3xl text-center mb-10 text-[#1F1B16]">{d.title}</h2>}
                            <div
                                className="cms-grid grid grid-cols-1 md:grid-cols-3 gap-6"
                                style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                            >
                                {items.map((item, idx) => {
                                    const Icon = BUILDER_ICON_MAP[item.icon] || Sparkles;
                                    return (
                                        <div key={idx} className="flex flex-col items-center text-center rounded-2xl border border-[#F3E2BA] bg-[#FFFBF4] p-6">
                                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-[#EFE3C8] text-[#C99D44] shadow-xs">
                                                <Icon className="h-7 w-7 stroke-[1.6]" />
                                            </div>
                                            <h3 className="font-serif text-lg font-semibold text-[#1F1B16] mb-1.5">{item.title}</h3>
                                            <p className="text-xs sm:text-sm text-[#8C6B2C] leading-relaxed">{item.description}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'carousel': {
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <CarouselBlock data={d} resolveHref={resolveHref} isEditor={isEditor} />
                    </section>
                );
            }

            case 'gallery': {
                const imgs = d.images || [];
                const colCount = Number(s.columns || 3);
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div
                            className="cms-container cms-grid mx-auto max-w-6xl grid grid-cols-2 md:grid-cols-3 gap-4"
                            style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                        >
                            {imgs.map((url: string, idx: number) => (
                                <img
                                    key={idx}
                                    src={url}
                                    alt=""
                                    className="cms-media aspect-square w-full rounded-2xl border border-[#F3E2BA] object-cover"
                                />
                            ))}
                        </div>
                    </section>
                );
            }

            case 'products': {
                const selectedIds: number[] = Array.isArray(d.selected_ids) ? d.selected_ids : [];
                const limit = Number(d.limit || 6);
                const list = (selectedIds.length > 0
                    ? featuredProducts.filter((p: any) => selectedIds.includes(p.id))
                    : featuredProducts
                ).slice(0, limit);
                const colCount = Number(s.columns || 3);

                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-6xl">
                            <h2 className="font-serif text-3xl sm:text-4xl text-center mb-10">
                                {d.title || 'Productos destacados'}
                            </h2>
                            <div
                                className="cms-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
                                style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                            >
                                {list.map((prod: any) => (
                                    <Link
                                        key={prod.id}
                                        href={`/shop/${prod.slug}`}
                                        className="group rounded-2xl border border-[#F3E2BA] bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                                    >
                                        <div className="aspect-[4/3] bg-[#FFFBF4] overflow-hidden">
                                            {prod.images?.[0]?.image_url && (
                                                <img
                                                    src={prod.images[0].image_url}
                                                    alt={prod.name}
                                                    className="cms-media h-full w-full object-cover group-hover:scale-105 transition-transform"
                                                />
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-medium text-[#1F1B16]">{prod.name}</h3>
                                            <p className="text-sm font-semibold text-[#C99D44] mt-1">
                                                ${Number(prod.promo_price || prod.base_price).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'projects': {
                const selectedIds: number[] = Array.isArray(d.selected_ids) ? d.selected_ids : [];
                const limit = Number(d.limit || 6);
                let list = featuredProjects;
                if (selectedIds.length > 0) {
                    list = featuredProjects.filter((p: any) => selectedIds.includes(p.id));
                } else if (d.division_filter) {
                    list = featuredProjects.filter((p: any) => p.division === d.division_filter);
                }
                list = list.slice(0, limit);
                const colCount = Number(s.columns || 3);

                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-6xl">
                            <h2 className="font-serif text-3xl sm:text-4xl text-center mb-10">
                                {d.title || 'Proyectos destacados'}
                            </h2>
                            <div
                                className="cms-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
                                style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                            >
                                {list.map((proj: any) => (
                                    <Link
                                        key={proj.id}
                                        href={`/portfolio/${proj.slug}`}
                                        className="group rounded-2xl border border-[#F3E2BA] bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                                    >
                                        <div className="aspect-[4/3] bg-[#FFFBF4] overflow-hidden">
                                            {proj.cover_image && (
                                                <img
                                                    src={proj.cover_image.startsWith('/') ? proj.cover_image : `/storage/${proj.cover_image}`}
                                                    alt={proj.title}
                                                    className="cms-media h-full w-full object-cover group-hover:scale-105 transition-transform"
                                                />
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-medium text-[#1F1B16]">{proj.title}</h3>
                                            {proj.category?.name && (
                                                <p className="text-xs text-[#8C6B2C] mt-1">{proj.category.name}</p>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'testimonials': {
                const customItems: Array<any> = d.custom_items || [];
                const list = d.mode === 'custom' && customItems.length > 0 ? customItems : testimonials;
                const colCount = Number(s.columns || 3);

                return (
                    <section style={wrapperStyle} className={`bg-[#FFFBF4] px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-6xl">
                            <h2 className="font-serif text-3xl sm:text-4xl text-center mb-10">
                                {d.title || 'Lo que dicen nuestros clientes'}
                            </h2>
                            <div
                                className="cms-grid grid grid-cols-1 md:grid-cols-3 gap-6"
                                style={{ gridTemplateColumns: resolveGridTemplate(colCount, s.columnRatio) }}
                            >
                                {list.map((t: any, idx: number) => (
                                    <div key={t.id || idx} className="rounded-2xl border border-[#F3E2BA] bg-white p-6">
                                        <div className="flex gap-1 text-[#D4AF37] mb-3">
                                            <Star className="h-4 w-4 fill-current" />
                                            <Star className="h-4 w-4 fill-current" />
                                            <Star className="h-4 w-4 fill-current" />
                                            <Star className="h-4 w-4 fill-current" />
                                            <Star className="h-4 w-4 fill-current" />
                                        </div>
                                        <p className="text-sm text-[#4A4136] italic mb-4">“{t.content}”</p>
                                        <p className="text-xs font-semibold text-[#1F1B16]">{t.client_name}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                );
            }

            case 'faq': {
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <FaqBlock data={d} isEditor={isEditor} />
                    </section>
                );
            }

            case 'form': {
                const targetForm = forms.find((f: any) => f.slug === d.form_slug) || forms[0];
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div className="cms-container mx-auto max-w-2xl">
                            {d.title && <h2 className="font-serif text-3xl text-center mb-6">{d.title}</h2>}
                            <EmbeddedFormBlock form={targetForm} />
                        </div>
                    </section>
                );
            }

            case 'divider': {
                return (
                    <div style={wrapperStyle} className="cms-block-surface px-6 py-8">
                        <hr className="cms-container mx-auto max-w-5xl border-[#EFE3C8]" />
                    </div>
                );
            }

            case 'spacer': {
                const h = Number(d.height || 48);
                return <div style={{ ...wrapperStyle, height: `${h}px` }} className="cms-block-surface w-full" />;
            }

            case 'custom_html': {
                return (
                    <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                        <div
                            className="cms-container mx-auto max-w-5xl"
                            dangerouslySetInnerHTML={{ __html: d.html || '' }}
                        />
                    </section>
                );
            }

            default:
                return null;
        }
    };

    return (
        <div className="cms-blocks-root flex flex-col overflow-x-clip font-sans text-[#1F1B16] antialiased">
            {blocks.map((block, index) => {
                if (block.hidden && !isEditor) {
                    return null;
                }

                const isHiddenInCurrentViewport =
                    isEditor &&
                    forceViewport &&
                    ((forceViewport === 'desktop' && block.hideDesktop) ||
                        (forceViewport === 'tablet' && block.hideTablet) ||
                        (forceViewport === 'mobile' && block.hideMobile));

                const inner = renderBlockInner(block);
                if (!inner) return null;

                if (!isEditor) {
                    return (
                        <div key={block.id} data-cms-block={block.id} className="min-w-0 break-words">
                            <BlockScopedStyle block={block} />
                            {inner}
                        </div>
                    );
                }

                const isSelected = selectedBlockId === block.id;

                return (
                    <div
                        key={block.id}
                        data-cms-block={block.id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelectBlock?.(block.id);
                        }}
                        onDragOver={(e) => {
                            if (onDropNewBlock) e.preventDefault();
                        }}
                        onDrop={(e) => {
                            const newType = e.dataTransfer.getData('text/cms-new-block');
                            if (newType && onDropNewBlock) {
                                e.preventDefault();
                                e.stopPropagation();
                                onDropNewBlock(newType, index);
                            }
                        }}
                        className={`group/block relative min-w-0 break-words cursor-pointer transition-all ${
                            block.hidden || isHiddenInCurrentViewport ? 'opacity-40 grayscale' : ''
                        } ${
                            isSelected
                                ? 'ring-2 ring-primary ring-offset-1 z-10'
                                : 'hover:ring-1 hover:ring-primary/50'
                        }`}
                    >
                        <BlockScopedStyle block={block} forceViewport={forceViewport} />

                        {/* Floating Quick Actions Bar */}
                        <div
                            className={`absolute top-2 left-2 right-2 z-30 flex items-center justify-between pointer-events-none transition-opacity ${
                                isSelected ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100'
                            }`}
                        >
                            <span className="pointer-events-auto rounded-md bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground shadow">
                                {block.name || BLOCK_TYPE_LABELS[block.type] || block.type}
                                {isHiddenInCurrentViewport ? ` (Oculto en ${forceViewport})` : ''}
                            </span>
                            <div className="pointer-events-auto flex items-center gap-0.5 rounded-md border bg-white/95 p-0.5 shadow text-foreground">
                                {onMoveBlock && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onMoveBlock(block.id, -1);
                                            }}
                                            className="p-1 hover:bg-muted rounded"
                                            title="Subir"
                                        >
                                            <ArrowUp className="h-3 w-3" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onMoveBlock(block.id, 1);
                                            }}
                                            className="p-1 hover:bg-muted rounded"
                                            title="Bajar"
                                        >
                                            <ArrowDown className="h-3 w-3" />
                                        </button>
                                    </>
                                )}
                                {onDuplicateBlock && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDuplicateBlock(block.id);
                                        }}
                                        className="p-1 hover:bg-muted rounded"
                                        title="Duplicar"
                                    >
                                        <Copy className="h-3 w-3" />
                                    </button>
                                )}
                                {onSaveAsTemplate && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onSaveAsTemplate(block);
                                        }}
                                        className="p-1 hover:bg-muted rounded"
                                        title="Guardar como plantilla"
                                    >
                                        <BookmarkPlus className="h-3 w-3" />
                                    </button>
                                )}
                                {onToggleHiddenBlock && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleHiddenBlock(block.id);
                                        }}
                                        className="p-1 hover:bg-muted rounded"
                                        title="Ocultar / Mostrar"
                                    >
                                        {block.hidden ? <EyeOff className="h-3 w-3 text-amber-600" /> : <Eye className="h-3 w-3" />}
                                    </button>
                                )}
                                {onDeleteBlock && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteBlock(block.id);
                                        }}
                                        className="p-1 hover:bg-destructive/10 text-destructive rounded"
                                        title="Eliminar"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {inner}
                    </div>
                );
            })}
        </div>
    );
}
