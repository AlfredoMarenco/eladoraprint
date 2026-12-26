import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckSquare,
    MessageSquareText,
    Sparkles,
    Gift,
    Printer,
    MonitorSmartphone,
    Store,
    Star,
} from 'lucide-react';
import {
    EladoraCrownMark,
    EladoraWordmark,
    buildWhatsAppUrl,
} from '@/components/eladora-crown-mark';

export interface CmsBlock {
    id: string;
    type: string;
    hidden?: boolean;
    hideDesktop?: boolean;
    hideTablet?: boolean;
    hideMobile?: boolean;
    data: Record<string, any>;
    style?: Record<string, any>;
}

interface BlocksRendererProps {
    blocks: CmsBlock[];
    divisions?: any[];
    featuredProjects?: any[];
    featuredProducts?: any[];
    testimonials?: any[];
    forms?: any[];
    isEditor?: boolean;
    selectedBlockId?: string | null;
    onSelectBlock?: (id: string) => void;
}

const iconMap: Record<string, any> = {
    Printer,
    MonitorSmartphone,
    Store,
    Sparkles,
};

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

export function CmsBlocksRenderer({
    blocks,
    divisions = [],
    featuredProjects = [],
    featuredProducts = [],
    testimonials = [],
    forms = [],
    isEditor = false,
    selectedBlockId = null,
    onSelectBlock,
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

    return (
        <div className="font-sans text-[#1F1B16] antialiased">
            {blocks.map((block) => {
                if (block.hidden && !isEditor) {
                    return null;
                }

                const d = block.data || {};
                const s = block.style || {};

                const visibilityClasses = [
                    block.hideDesktop ? 'lg:hidden' : '',
                    block.hideTablet ? 'md:hidden lg:block' : '',
                    block.hideMobile ? 'hidden md:block' : '',
                ]
                    .filter(Boolean)
                    .join(' ');

                const padClass =
                    s.paddingY === 'lg'
                        ? 'py-20 md:py-28'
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

                const isSelected = isEditor && selectedBlockId === block.id;

                let inner: React.ReactNode = null;

                switch (block.type) {
                    case 'hero': {
                        const heroLogoUrl = d.logo_url || appearance.hero_logo_url;
                        const heroLogoHeight = Number(d.logo_height || appearance.hero_logo_height || 96);
                        const hasBgMedia = Boolean(d.bg_image || d.mobile_bg_image || d.bg_video);
                        const overlayOpacity = Number(d.overlay_opacity ?? 35) / 100;

                        inner = (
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
                                        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                                    />
                                ) : (
                                    <>
                                        {d.bg_image && (
                                            <img
                                                src={d.bg_image}
                                                alt=""
                                                className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${d.mobile_bg_image ? 'hidden md:block' : ''}`}
                                            />
                                        )}
                                        {d.mobile_bg_image && (
                                            <img
                                                src={d.mobile_bg_image}
                                                alt=""
                                                className="pointer-events-none absolute inset-0 h-full w-full object-cover md:hidden"
                                            />
                                        )}
                                    </>
                                )}
                                {hasBgMedia && (
                                    <div
                                        className="pointer-events-none absolute inset-0"
                                        style={{ backgroundColor: `rgba(255, 251, 244, ${overlayOpacity})` }}
                                    />
                                )}
                                <div className="relative z-10 mx-auto max-w-4xl">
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
                        break;
                    }

                    case 'universes': {
                        const cards = d.cards || [];
                        inner = (
                            <section id={d.anchor || 'universo'} style={wrapperStyle} className={`bg-white px-6 ${padClass}`}>
                                <div className="mx-auto max-w-5xl text-center">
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
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
                                        {cards.map((item: any, i: number) => (
                                            <div key={i} className="flex flex-col items-center">
                                                <p translate="no" className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C99D44] mb-4">
                                                    {item.eyebrow}
                                                </p>
                                                <div className="w-full overflow-hidden rounded-2xl border border-[#F3E2BA] bg-[#FFFBF4] shadow-[0_12px_30px_-10px_rgba(201,157,68,0.22)] mb-5">
                                                    <img
                                                        src={item.image}
                                                        alt={item.eyebrow}
                                                        className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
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
                        break;
                    }

                    case 'process': {
                        const steps = d.steps || [];
                        const stepIcons = [CheckSquare, MessageSquareText, Sparkles, Gift];
                        inner = (
                            <section id={d.anchor || 'proceso'} style={wrapperStyle} className={`bg-white px-6 ${padClass}`}>
                                <div className="mx-auto max-w-5xl text-center">
                                    {d.eyebrow && (
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-2">
                                            {d.eyebrow}
                                        </p>
                                    )}
                                    <h2 className="font-serif text-4xl sm:text-5xl mb-14">
                                        <span className="italic text-[#D4AD5F]">{d.title_italic || '¿Cómo'}</span>{' '}
                                        <span className="font-semibold text-[#1F1B16]">{d.title_bold || 'trabajamos?'}</span>
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative">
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
                        break;
                    }

                    case 'founder': {
                        const layoutStyle = d.layout_style || 'left';
                        const isCentered = layoutStyle === 'center';
                        const isRight = layoutStyle === 'right';
                        inner = (
                            <section id={d.anchor || 'nosotros'} style={wrapperStyle} className={`bg-[#FFFBF4] px-6 ${padClass}`}>
                                <div
                                    className={`mx-auto max-w-5xl ${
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
                                                className="aspect-[4/5] w-full object-cover"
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
                        break;
                    }

                    case 'divisions': {
                        inner = (
                            <section id={d.anchor || 'servicios'} style={wrapperStyle} className={`bg-[#FFFBF4] px-6 ${padClass}`}>
                                <div className="mx-auto max-w-6xl">
                                    <div className="text-center mb-14">
                                        <h2 className="font-serif italic text-4xl sm:text-5xl text-[#D4AD5F] mb-3">
                                            {d.title || 'Servicios'}
                                        </h2>
                                        <p className="text-sm sm:text-base text-[#8C6B2C]">
                                            {d.subtitle || 'Tres universos. Una misma intención: crear cosas que se sientan especiales.'}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                                        {divisions.map((div: any) => {
                                            const Icon = iconMap[div.icon_name] || Sparkles;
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
                        break;
                    }

                    case 'banner': {
                        inner = (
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
                                <div className="mx-auto max-w-3xl">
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
                                                target="_blank"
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
                        break;
                    }

                    case 'heading': {
                        const Tag = (d.level || 'h2') as 'h1' | 'h2' | 'h3';
                        const sizeClass =
                            Tag === 'h1'
                                ? 'text-4xl sm:text-5xl'
                                : Tag === 'h3'
                                    ? 'text-2xl sm:text-3xl'
                                    : 'text-3xl sm:text-4xl';
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-4xl">
                                    <Tag className={`font-serif font-semibold ${sizeClass}`}>
                                        {d.text || 'Título de sección'}
                                    </Tag>
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'richtext': {
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div
                                    className="mx-auto max-w-4xl prose prose-stone max-w-none text-[#4A4136]"
                                    dangerouslySetInnerHTML={{ __html: d.html || '<p>Escribe aquí tu contenido...</p>' }}
                                />
                            </section>
                        );
                        break;
                    }

                    case 'image': {
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-4xl text-center">
                                    {d.url ? (
                                        <img
                                            src={d.url}
                                            alt={d.alt || ''}
                                            className="mx-auto max-h-[540px] w-auto rounded-2xl border border-[#F3E2BA] object-cover shadow-md"
                                        />
                                    ) : (
                                        <div className="rounded-2xl border border-dashed border-[#DFBE7B] p-12 text-sm text-[#8C6B2C]">
                                            Selecciona una imagen en el panel de propiedades.
                                        </div>
                                    )}
                                    {d.caption && <p className="mt-3 text-xs text-[#8C6B2C]">{d.caption}</p>}
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'video': {
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-4xl">
                                    {d.url ? (
                                        d.url.includes('youtube.com') || d.url.includes('youtu.be') || d.url.includes('vimeo.com') ? (
                                            <div className="aspect-video overflow-hidden rounded-2xl border border-[#F3E2BA] shadow-md">
                                                <iframe src={d.url} className="h-full w-full" allowFullScreen title={d.title || 'Video'} />
                                            </div>
                                        ) : (
                                            <video src={d.url} controls className="w-full rounded-2xl border border-[#F3E2BA] shadow-md" />
                                        )
                                    ) : (
                                        <div className="rounded-2xl border border-dashed border-[#DFBE7B] p-12 text-center text-sm text-[#8C6B2C]">
                                            Agrega una URL de video o selecciona uno de la biblioteca.
                                        </div>
                                    )}
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'button': {
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-4xl">
                                    <a href={resolveHref(d.href)} className={pillOutlineBtn}>
                                        {d.label || 'Botón de acción'}
                                    </a>
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'columns': {
                        const cols = d.items || [];
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {cols.map((col: any, idx: number) => (
                                        <div key={idx} className="rounded-2xl border border-[#F3E2BA] bg-[#FFFBF4] p-6">
                                            {col.image && (
                                                <img src={col.image} alt={col.title || ''} className="mb-4 aspect-[4/3] w-full rounded-xl object-cover" />
                                            )}
                                            <h3 className="font-serif text-xl font-semibold mb-2">{col.title}</h3>
                                            <p className="text-sm text-[#8C6B2C] leading-relaxed">{col.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'gallery': {
                        const imgs = d.images || [];
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-6xl grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {imgs.map((url: string, idx: number) => (
                                        <img
                                            key={idx}
                                            src={url}
                                            alt=""
                                            className="aspect-square w-full rounded-2xl border border-[#F3E2BA] object-cover"
                                        />
                                    ))}
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'products': {
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-6xl">
                                    <h2 className="font-serif text-3xl sm:text-4xl text-center mb-10">
                                        {d.title || 'Productos destacados'}
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                        {featuredProducts.map((prod: any) => (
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
                                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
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
                        break;
                    }

                    case 'projects': {
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-6xl">
                                    <h2 className="font-serif text-3xl sm:text-4xl text-center mb-10">
                                        {d.title || 'Proyectos destacados'}
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                                        {featuredProjects.map((proj: any) => (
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
                                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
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
                        break;
                    }

                    case 'testimonials': {
                        inner = (
                            <section style={wrapperStyle} className={`bg-[#FFFBF4] px-6 ${padClass}`}>
                                <div className="mx-auto max-w-6xl">
                                    <h2 className="font-serif text-3xl sm:text-4xl text-center mb-10">
                                        {d.title || 'Lo que dicen nuestros clientes'}
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {testimonials.map((t: any) => (
                                            <div key={t.id} className="rounded-2xl border border-[#F3E2BA] bg-white p-6">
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
                        break;
                    }

                    case 'form': {
                        const targetForm = forms.find((f: any) => f.slug === d.form_slug) || forms[0];
                        inner = (
                            <section style={wrapperStyle} className={`px-6 ${padClass}`}>
                                <div className="mx-auto max-w-2xl">
                                    {d.title && (
                                        <h2 className="font-serif text-3xl text-center mb-6">{d.title}</h2>
                                    )}
                                    <EmbeddedFormBlock form={targetForm} />
                                </div>
                            </section>
                        );
                        break;
                    }

                    case 'divider': {
                        inner = (
                            <div style={wrapperStyle} className="px-6 py-8">
                                <hr className="mx-auto max-w-5xl border-[#EFE3C8]" />
                            </div>
                        );
                        break;
                    }

                    default:
                        return null;
                }

                if (!isEditor) {
                    return (
                        <div key={block.id} className={visibilityClasses}>
                            {inner}
                        </div>
                    );
                }

                return (
                    <div
                        key={block.id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelectBlock?.(block.id);
                        }}
                        className={`relative cursor-pointer transition-all ${
                            block.hidden ? 'opacity-40 grayscale' : ''
                        } ${
                            isSelected
                                ? 'ring-2 ring-primary ring-offset-2'
                                : 'hover:ring-1 hover:ring-primary/50'
                        }`}
                    >
                        {inner}
                    </div>
                );
            })}
        </div>
    );
}
