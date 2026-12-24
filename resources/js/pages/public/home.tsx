import { Head, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckSquare,
    MessageSquareText,
    Sparkles,
    Gift,
    Printer,
    MonitorSmartphone,
    Store,
} from 'lucide-react';
import {
    EladoraCrownMark,
    EladoraWordmark,
    buildWhatsAppUrl,
} from '@/components/eladora-crown-mark';

interface HomeProps {
    page?: {
        title?: string;
        seo_description?: string;
        content?: Record<string, string>;
    };
}

export default function Home({ page }: HomeProps) {
    const shared = usePage<{
        crm_settings?: {
            company_phone?: string;
            company_email?: string;
        };
    }>();

    const phone = shared.props.crm_settings?.company_phone;
    const companyEmail = shared.props.crm_settings?.company_email || 'eladoraprint@gmail.com';
    const content = page?.content || {};

    const hasCustomHero =
        Boolean(content.hero_title_1) ||
        Boolean(content.hero_title_2) ||
        Boolean(content.hero_title_3) ||
        Boolean(content.hero_title_4);

    const heroSub =
        content.hero_subtitle_1 ||
        'Un universo creativo donde las ideas toman forma a través del diseño, el papel y las experiencias.';

    const aboutTitle1 = content.about_title_1 || 'Universo';
    const aboutTitle2 = content.about_title_2 || 'Eladora';
    const rawAboutText = content.about_text || '';
    const aboutText =
        rawAboutText && !rawAboutText.toLowerCase().includes('texto o párrafo')
            ? rawAboutText
            : 'Eladora nace como un universo creativo integrado por tres pilares pensados para acompañarte en cada etapa: papelería fina e impresión boutique, barras creativas en vivo para tus eventos y diseño digital estratégico para tu marca.';

    const founderName1 = content.founder_name_1 || 'Daniela';
    const founderName2 = content.founder_name_2 || 'Eloísa';
    const founderRole = content.founder_role || 'Diseñadora gráfica y mente creativa';
    const founderText1 =
        content.founder_text_1 ||
        '¡Hola! Soy la creadora y fundadora del universo Eladora, soy una apasionada por el diseño y la textura de lo tangible. En un mundo digital, el papel sigue teniendo el poder de crear conexiones genuinas.';
    const founderText2 =
        content.founder_text_2 ||
        'Mi enfoque es artesanal y detallista. Cada proyecto que pasa por mis manos es tratado como una obra única. Desde papelería fina hasta empaques que enamoran desde el primer vistazo.';

    const founderImageSrc = content.founder_img
        ? `/storage/${content.founder_img}`
        : '/images/daniela_eloisa_portrait.jpg';

    const pillOutlineBtn =
        'inline-flex items-center justify-center gap-2 rounded-full border border-[#DFBE7B] bg-[#FFFBF2]/90 px-8 py-2.5 text-sm font-medium text-[#B88F3C] shadow-xs transition-all hover:bg-[#FFF3D6] hover:border-[#C99D44]';

    const whatsappGeneral = buildWhatsAppUrl(
        phone,
        'Hola Eladora, me gustaría platicar sobre un proyecto personalizado.',
    );
    const whatsappPrint = buildWhatsAppUrl(
        phone,
        'Hola Eladora, me interesa cotizar un servicio de Eladora Print (papelería social y creativa).',
    );
    const whatsappStudio = buildWhatsAppUrl(
        phone,
        'Hola Eladora, me interesa información sobre Eladora Studio (diseño digital y branding).',
    );
    const whatsappMoments = buildWhatsAppUrl(
        phone,
        'Hola Eladora, me interesa cotizar una barra creativa de Eladora Moments para mi evento.',
    );

    const universes = [
        {
            eyebrow: 'ELADORA PRINT',
            image: '/images/eladora_print.jpg',
            alt: 'Papelería fina e impresión boutique de Eladora Print',
            href: '#servicio-print',
        },
        {
            eyebrow: 'ELADORA MOMENTS',
            image: '/images/eladora_moments.jpg',
            alt: 'Barra creativa personalizada para eventos Eladora Moments',
            href: '#servicio-moments',
        },
        {
            eyebrow: 'ELADORA STUDIO',
            image: '/images/eladora_studio.jpg',
            alt: 'Diseño digital y soluciones creativas Eladora Studio',
            href: '#servicio-studio',
        },
    ];

    const processSteps = [
        {
            icon: CheckSquare,
            title: 'Elige',
            description: 'Explora nuestros productos y servicios.',
        },
        {
            icon: MessageSquareText,
            title: 'Cuéntanos',
            description:
                'Selecciona lo que necesitas o contáctanos para desarrollar algo personalizado.',
        },
        {
            icon: Sparkles,
            title: 'Creamos',
            description: 'Diseñamos, producimos y preparamos tu pedido.',
        },
        {
            icon: Gift,
            title: 'Recibe',
            description: 'Recoge, recibe o disfruta tu pedido en tu evento.',
        },
    ];

    return (
        <div className="font-sans text-[#1F1B16] antialiased">
            <Head title={page?.title || 'Inicio'} />

            {/* 1. HERO */}
            <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#FFFDF6] to-[#FFE8B6] px-6 py-20 md:py-28 text-center">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-8 flex justify-center">
                        <EladoraWordmark
                            stacked
                            crownClassName="h-20 w-24 md:h-24 md:w-28"
                            textClassName="text-3xl md:text-4xl"
                        />
                    </div>

                    <h1 className="mx-auto max-w-3xl font-serif text-3xl sm:text-5xl lg:text-[3.35rem] leading-[1.2] text-[#C99D44] mb-6">
                        {hasCustomHero ? (
                            <>
                                {content.hero_title_1}{' '}
                                <span className="italic">{content.hero_title_2}</span>{' '}
                                {content.hero_title_3}{' '}
                                <span className="italic">{content.hero_title_4}</span>
                            </>
                        ) : (
                            <>
                                Imprimimos <span className="italic">tus ideas.</span>{' '}
                                Creamos <span className="italic">experiencias.</span>{' '}
                                Diseñamos <span className="italic">soluciones.</span>
                            </>
                        )}
                    </h1>

                    <p className="mx-auto max-w-2xl text-base sm:text-lg text-[#8C6B2C] leading-relaxed mb-10">
                        {heroSub}
                    </p>

                    <a href="#universo" className={pillOutlineBtn}>
                        <span>Ver más</span>
                        <ArrowRight className="h-4 w-4" />
                    </a>
                </div>
            </section>

            {/* 2. UNIVERSO ELADORA */}
            <section id="universo" className="bg-white px-6 py-20 md:py-24">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-2">
                        CONOCE UN POCO MÁS
                    </p>
                    <h2 className="font-serif text-4xl sm:text-5xl mb-5">
                        <span className="italic text-[#D4AD5F]">{aboutTitle1}</span>{' '}
                        <span className="font-semibold text-[#1F1B16]">{aboutTitle2}</span>
                    </h2>
                    <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#8C6B2C] leading-relaxed mb-14">
                        {aboutText}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
                        {universes.map((item) => (
                            <div key={item.eyebrow} className="flex flex-col items-center">
                                <p
                                    translate="no"
                                    className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C99D44] mb-4"
                                >
                                    {item.eyebrow}
                                </p>
                                <div className="w-full overflow-hidden rounded-2xl border border-[#F3E2BA] bg-[#FFFBF4] shadow-[0_12px_30px_-10px_rgba(201,157,68,0.22)] mb-5">
                                    <img
                                        src={item.image}
                                        alt={item.alt}
                                        className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                                    />
                                </div>
                                <a href={item.href} className={pillOutlineBtn}>
                                    <span>Ver más</span>
                                    <ArrowRight className="h-4 w-4" />
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. ¿CÓMO TRABAJAMOS? */}
            <section id="proceso" className="bg-white px-6 pb-24 pt-6">
                <div className="mx-auto max-w-5xl text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-2">
                        NUESTRO PROCESO
                    </p>
                    <h2 className="font-serif text-4xl sm:text-5xl mb-14">
                        <span className="italic text-[#D4AD5F]">¿Cómo</span>{' '}
                        <span className="font-semibold text-[#1F1B16]">trabajamos?</span>
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 relative">
                        {processSteps.map((step, index) => {
                            const Icon = step.icon;
                            return (
                                <div
                                    key={step.title}
                                    className="relative flex flex-col items-center text-center px-2"
                                >
                                    {index < processSteps.length - 1 && (
                                        <ArrowRight
                                            className="hidden md:block absolute -right-5 top-8 h-5 w-5 text-[#DFBE7B]"
                                            aria-hidden="true"
                                        />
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

            {/* 4. CTA BANNER 1 */}
            <section className="bg-gradient-to-r from-[#FFFDF8] via-[#FFF4DA] to-[#FFE6B0] px-6 py-20 text-center">
                <div className="mx-auto max-w-3xl">
                    <h2 className="font-serif text-3xl sm:text-5xl mb-4">
                        <span className="italic font-semibold text-[#1F1B16]">
                            ¿Tienes algo diferente
                        </span>{' '}
                        <span className="italic text-[#C99D44]">en mente?</span>
                    </h2>
                    <p className="text-sm sm:text-base text-[#8C6B2C] mb-8">
                        Cuéntanos tu idea. En Eladora también creamos proyectos a medida.
                    </p>
                    <a
                        href={whatsappGeneral}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={pillOutlineBtn}
                    >
                        Escríbenos
                    </a>
                </div>
            </section>

            {/* 5. FUNDADORA */}
            <section id="nosotros" className="bg-[#FFFBF4] px-6 py-20 md:py-28">
                <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                    <div className="md:col-span-5 relative flex justify-center">
                        <EladoraCrownMark
                            className="pointer-events-none absolute -right-4 top-6 h-52 w-56 text-[#EBD095]/35"
                        />
                        <div className="relative z-10 w-full max-w-[320px] overflow-hidden rounded-3xl border border-[#F3E2BA] bg-white shadow-[0_20px_50px_-15px_rgba(201,157,68,0.28)]">
                            <img
                                src={founderImageSrc}
                                alt={`${founderName1} ${founderName2}`}
                                className="aspect-[4/5] w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FFFBF4]/80 to-transparent" />
                        </div>
                    </div>

                    <div className="md:col-span-7 text-center md:text-left">
                        <h2 className="font-serif text-4xl sm:text-5xl mb-2">
                            <span className="italic text-[#D4AD5F]">{founderName1}</span>{' '}
                            <span className="font-semibold text-[#1F1B16]">{founderName2}</span>
                        </h2>
                        <p className="text-sm sm:text-base font-semibold text-[#1F1B16] mb-6">
                            {founderRole}
                        </p>
                        <div className="space-y-4 text-sm sm:text-base text-[#8C6B2C] leading-relaxed">
                            <p>{founderText1}</p>
                            <p>{founderText2}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. SERVICIOS */}
            <section id="servicios" className="bg-[#FFFBF4] px-6 pb-24 pt-4">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center mb-14">
                        <h2 className="font-serif italic text-4xl sm:text-5xl text-[#D4AD5F] mb-3">
                            Servicios
                        </h2>
                        <p className="text-sm sm:text-base text-[#8C6B2C]">
                            Tres universos. Una misma intención: crear cosas que se sientan especiales.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                        {/* Eladora Print */}
                        <div
                            id="servicio-print"
                            className="flex flex-col rounded-[28px] border border-[#F3E2BA] bg-gradient-to-b from-white via-[#FFFDF6] to-[#FFEDC6] p-8 sm:p-9 shadow-[0_18px_45px_-12px_rgba(201,157,68,0.22)]"
                        >
                            <div className="flex flex-col items-center text-center mb-6">
                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EFE3C8] bg-white text-[#C99D44] shadow-xs">
                                    <Printer className="h-6 w-6 stroke-[1.6]" />
                                </div>
                                <h3
                                    translate="no"
                                    className="font-serif text-2xl font-semibold text-[#1F1B16]"
                                >
                                    Eladora Print
                                </h3>
                                <p className="text-xs font-medium text-[#8C6B2C] mt-1">
                                    Papelería social y creativa
                                </p>
                            </div>

                            <ul className="space-y-1.5 text-sm text-[#4A4136] flex-1 mb-8">
                                <li>• Tarjetas de presentación</li>
                                <li>• Invitaciones impresas</li>
                                <li>• Etiquetas</li>
                                <li>• Stickers adhesivos</li>
                                <li>• Menús</li>
                                <li>• Gift cards</li>
                                <li>• Papelería para eventos</li>
                                <li>• Cake toppers</li>
                                <li>• Banderín de fiesta</li>
                                <li>• Empaques</li>
                                <li>• Detalles personalizados</li>
                                <li>• Impresión de proyectos especiales</li>
                            </ul>

                            <a
                                href={whatsappPrint}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] py-3 text-center text-sm font-medium text-white shadow-xs transition-colors"
                            >
                                Ver más
                            </a>
                        </div>

                        {/* Eladora Studio */}
                        <div
                            id="servicio-studio"
                            className="flex flex-col rounded-[28px] border border-[#F3E2BA] bg-gradient-to-b from-white via-[#FFFDF6] to-[#FFEDC6] p-8 sm:p-9 shadow-[0_18px_45px_-12px_rgba(201,157,68,0.22)]"
                        >
                            <div className="flex flex-col items-center text-center mb-6">
                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EFE3C8] bg-white text-[#C99D44] shadow-xs">
                                    <MonitorSmartphone className="h-6 w-6 stroke-[1.6]" />
                                </div>
                                <h3
                                    translate="no"
                                    className="font-serif text-2xl font-semibold text-[#1F1B16]"
                                >
                                    Eladora Studio
                                </h3>
                                <p className="text-xs font-medium text-[#8C6B2C] mt-1">
                                    Diseño digital y soluciones creativas
                                </p>
                            </div>

                            <p className="text-sm italic text-[#8C6B2C] text-center mb-5">
                                Diseño para marcas, eventos y proyectos que necesitan una identidad propia.
                            </p>

                            <ul className="space-y-2 text-sm text-[#4A4136] flex-1 mb-8">
                                <li>• Diseño digital</li>
                                <li>• Diseño web</li>
                                <li>• Diseño estratégico</li>
                                <li>• Invitaciones digitales</li>
                                <li>• Soluciones para eventos</li>
                                <li>• Consultoría creativa</li>
                            </ul>

                            <a
                                href={whatsappStudio}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] py-3 text-center text-sm font-medium text-white shadow-xs transition-colors"
                            >
                                Ver más
                            </a>
                        </div>

                        {/* Eladora Moments */}
                        <div
                            id="servicio-moments"
                            className="flex flex-col rounded-[28px] border border-[#F3E2BA] bg-gradient-to-b from-white via-[#FFFDF6] to-[#FFEDC6] p-8 sm:p-9 shadow-[0_18px_45px_-12px_rgba(201,157,68,0.22)]"
                        >
                            <div className="flex flex-col items-center text-center mb-6">
                                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#EFE3C8] bg-white text-[#C99D44] shadow-xs">
                                    <Store className="h-6 w-6 stroke-[1.6]" />
                                </div>
                                <h3
                                    translate="no"
                                    className="font-serif text-2xl font-semibold text-[#1F1B16]"
                                >
                                    Eladora Moments
                                </h3>
                                <p className="text-xs font-medium text-[#8C6B2C] mt-1">
                                    Barra creativa para eventos
                                </p>
                            </div>

                            <p className="text-sm italic text-[#8C6B2C] text-center mb-5">
                                Personalización que sucede frente a tus invitados.
                            </p>

                            <ul className="space-y-4 text-sm text-[#4A4136] flex-1 mb-8">
                                <li>
                                    <span className="font-semibold text-[#1F1B16]">• Barra Tiny:</span>{' '}
                                    Una pequeña experiencia de personalización
                                </li>
                                <li>
                                    <span className="font-semibold text-[#1F1B16]">• Barra Signature:</span>{' '}
                                    Nuestra experiencia esencial
                                </li>
                                <li>
                                    <span className="font-semibold text-[#1F1B16]">• Barra Boutique:</span>{' '}
                                    Una experiencia completamente personalizada
                                </li>
                            </ul>

                            <a
                                href={whatsappMoments}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] py-3 text-center text-sm font-medium text-white shadow-xs transition-colors"
                            >
                                Ver más
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* 7. CTA BANNER 2 */}
            <section
                id="contacto"
                className="bg-gradient-to-r from-[#FFFDF8] via-[#FFF4DA] to-[#FFE6B0] px-6 py-20 md:py-24 text-center"
            >
                <div className="mx-auto max-w-3xl">
                    <h2 className="font-serif text-3xl sm:text-5xl mb-4">
                        <span className="italic font-semibold text-[#1F1B16]">
                            Hagamos algo bonito
                        </span>{' '}
                        <span className="italic text-[#C99D44]">en conjunto</span>
                    </h2>
                    <p className="text-sm sm:text-base text-[#8C6B2C] mb-8">
                        ¿Tienes un proyecto en mente? Cuéntanos qué necesitas y encontraremos la mejor forma de hacerlo realidad.
                    </p>
                    <div className="flex flex-col items-center gap-3">
                        <a
                            href={whatsappGeneral}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={pillOutlineBtn}
                        >
                            Contacto
                        </a>
                        <a
                            href={`mailto:${companyEmail}`}
                            className="text-xs text-[#8C6B2C] hover:text-[#1F1B16] underline underline-offset-4 transition-colors"
                        >
                            {companyEmail}
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}
