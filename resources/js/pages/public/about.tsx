import { Head, usePage } from '@inertiajs/react';
import { buildWhatsAppUrl } from '@/components/eladora-crown-mark';

export default function About() {
    const shared = usePage<{
        crm_settings?: {
            company_phone?: string;
            company_email?: string;
        };
    }>();

    const whatsappUrl = buildWhatsAppUrl(
        shared.props.crm_settings?.company_phone,
        'Hola Daniela, visité la sección Sobre Mí en Eladora y me gustaría platicar sobre un proyecto.',
    );

    return (
        <>
            <Head title="Sobre Mí" />

            <section className="bg-[#FFFBF4] py-20 md:py-24">
                <div className="container mx-auto px-4 max-w-5xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="order-2 md:order-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C99D44] mb-3">
                                SOBRE ELADORA
                            </p>
                            <h1 className="font-serif text-4xl md:text-5xl text-[#1F1B16] mb-6">
                                Hola, soy{' '}
                                <span className="italic text-[#D4AD5F]">Daniela Eloísa.</span>
                            </h1>
                            <div className="space-y-5 text-base sm:text-lg text-[#8C6B2C] leading-relaxed">
                                <p>
                                    Soy la creadora y fundadora del universo{' '}
                                    <strong className="text-[#1F1B16]">Eladora</strong>, una apasionada por el diseño gráfico, la textura del papel y la creación de experiencias tangibles que conectan de forma genuina.
                                </p>
                                <p>
                                    Mi enfoque es artesanal y detallista. Cada proyecto que pasa por mis manos es tratado como una obra única: desde papelería fina y empaques hasta barras creativas para eventos y diseño digital estratégico.
                                </p>
                            </div>

                            <div className="mt-10 flex gap-4">
                                <a
                                    href={whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-12 items-center justify-center rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-8 text-sm font-medium text-white shadow-xs transition-colors"
                                >
                                    Trabajemos Juntos
                                </a>
                            </div>
                        </div>

                        <div className="order-1 md:order-2">
                            <div className="aspect-[4/5] rounded-3xl overflow-hidden border border-[#F3E2BA] bg-white shadow-[0_20px_50px_-15px_rgba(201,157,68,0.28)]">
                                <img
                                    src="/images/daniela_eloisa_portrait.jpg"
                                    alt="Daniela Eloísa — Fundadora de Eladora"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
