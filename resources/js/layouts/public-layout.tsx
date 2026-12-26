import { Link, router, usePage } from '@inertiajs/react';
import { ReactNode, useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Menu, Instagram, Facebook, Mail, X } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    EladoraCrownMark,
    EladoraWordmark,
    buildWhatsAppUrl,
} from '@/components/eladora-crown-mark';

export default function PublicLayout({ children }: { children: ReactNode }) {
    const page = usePage<{
        crm_settings?: {
            company_name?: string;
            company_email?: string;
            company_phone?: string;
            company_address?: string;
        };
        public_cms?: {
            appearance?: Record<string, any>;
            navigation?: Record<string, any>;
            seo?: Record<string, any>;
            web_settings?: Record<string, any>;
            active_banners?: Array<Record<string, any>>;
        };
    }>();

    const crm = page.props.crm_settings;
    const cms = page.props.public_cms;
    const appearance = cms?.appearance || {};
    const navigation = cms?.navigation || {};
    const webSettings = cms?.web_settings || {};
    const activeBanners = cms?.active_banners || [];

    const companyEmail = webSettings.company_email || crm?.company_email || 'eladoraprint@gmail.com';
    const whatsappHref = buildWhatsAppUrl(
        webSettings.whatsapp_number || crm?.company_phone,
        'Hola Eladora, me gustaría cotizar un proyecto o recibir más información.',
    );

    const { items, removeItem, updateQuantity, getCartTotal, getCartCount } = useCartStore();
    const [mounted, setMounted] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [privacyOpen, setPrivacyOpen] = useState(false);
    const [dismissedPopup, setDismissedPopup] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const proceedToCheckout = () => {
        setCartOpen(false);
        router.visit('/checkout');
    };

    const navLinks: Array<{ label: string; href: string; new_tab?: boolean }> =
        navigation.menu_items && navigation.menu_items.length > 0
            ? navigation.menu_items
            : [
                  { label: 'Inicio', href: '/' },
                  { label: 'Servicios', href: '/#servicios' },
                  { label: 'Catálogo', href: '/portfolio' },
                  { label: 'Tienda', href: '/shop' },
                  { label: 'Nosotros', href: '/#nosotros' },
                  { label: 'Contacto', href: '/#contacto' },
              ];

    const footerLinks: Array<{ label: string; href: string }> =
        navigation.footer_links && navigation.footer_links.length > 0
            ? navigation.footer_links
            : [
                  { label: 'Catálogo', href: '/portfolio' },
                  { label: 'Tienda', href: '/shop' },
                  { label: 'Blog', href: '/blog' },
                  { label: 'Sobre Mí', href: '/about' },
              ];

    const topBanner = activeBanners.find((b) => b.banner_type === 'top_bar');
    const popupBanner = activeBanners.find((b) => b.banner_type === 'popup');

    const primaryColor = appearance.primary_color || '#C99D44';
    const buttonColor = appearance.secondary_color || '#E5C37C';
    const surfaceColor = appearance.surface_color || '#FFFBF4';

    const publicCssVars = {
        backgroundColor: appearance.bg_color || '#FFFFFF',
        '--eladora-font-heading': appearance.heading_font ? `'${appearance.heading_font}', serif` : "'Playfair Display', serif",
        '--eladora-font-body': appearance.body_font ? `'${appearance.body_font}', sans-serif` : "'Google Sans', sans-serif",
        '--eladora-font-nav': appearance.nav_font ? `'${appearance.nav_font}', sans-serif` : undefined,
        '--eladora-font-button': appearance.button_font ? `'${appearance.button_font}', sans-serif` : undefined,
        '--eladora-text-color': appearance.text_color || '#1F1B16',
    } as React.CSSProperties;

    const headerLogoHeight = Number(appearance.header_logo_height || 44);
    const mobileLogoHeight = Number(appearance.mobile_logo_height || 36);
    const footerLogoHeight = Number(appearance.footer_logo_height || 56);

    return (
        <div
            className="eladora-public-scope min-h-screen flex flex-col bg-white text-[#1F1B16] selection:bg-[#E5C37C]/30"
            style={publicCssVars}
        >
            {/* Top Promotional Bar */}
            {topBanner && (
                <div
                    style={{
                        backgroundColor: topBanner.bg_color || '#FFE8B6',
                        color: topBanner.text_color || '#1F1B16',
                    }}
                    className="px-4 py-2 text-center text-xs sm:text-sm font-medium"
                >
                    <span>{topBanner.title}</span>
                    {topBanner.subtitle && <span className="ml-2 opacity-85">{topBanner.subtitle}</span>}
                    {topBanner.cta_label && topBanner.cta_url && (
                        <a
                            href={topBanner.cta_url}
                            className="ml-3 underline underline-offset-4 font-semibold"
                        >
                            {topBanner.cta_label}
                        </a>
                    )}
                </div>
            )}

            {/* Header / Navbar */}
            <header className="sticky top-0 z-50 w-full border-b border-[#EFE3C8]/70 bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex items-center hover:opacity-85 transition-opacity"
                        aria-label="Ir al inicio de Eladora"
                    >
                        {appearance.header_logo_url ? (
                            <img
                                src={appearance.header_logo_url}
                                alt={webSettings.company_name || 'Eladora'}
                                style={{ height: `${headerLogoHeight}px` }}
                                className="w-auto object-contain"
                            />
                        ) : (
                            <EladoraWordmark />
                        )}
                    </Link>

                    <nav
                        className="eladora-nav-font hidden md:flex items-center gap-7 text-sm font-medium"
                        style={{ color: primaryColor }}
                    >
                        {navLinks.map((item) =>
                            item.new_tab ? (
                                <a
                                    key={item.label}
                                    href={item.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:opacity-75 transition-opacity"
                                >
                                    {item.label}
                                </a>
                            ) : (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="hover:opacity-75 transition-opacity"
                                >
                                    {item.label}
                                </Link>
                            ),
                        )}
                    </nav>

                    <div className="flex items-center gap-3">
                        {/* Cart Drawer */}
                        <Sheet open={cartOpen} onOpenChange={setCartOpen}>
                            <SheetTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Abrir carrito de compras"
                                    className="relative p-2 text-[#8C6B2C] hover:bg-[#FFF8E7] rounded-full transition-colors"
                                >
                                    <ShoppingCart className="h-5 w-5" />
                                    {mounted && getCartCount() > 0 && (
                                        <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 rounded-full bg-[#D4AF37] text-white text-[11px]">
                                            {getCartCount()}
                                        </Badge>
                                    )}
                                </button>
                            </SheetTrigger>
                            <SheetContent className="w-full sm:max-w-md bg-[#FFFBF4] flex flex-col h-full">
                                <SheetHeader>
                                    <SheetTitle className="text-2xl font-serif text-[#1F1B16]">
                                        Tu Carrito
                                    </SheetTitle>
                                </SheetHeader>

                                <div className="flex-1 overflow-y-auto py-4">
                                    {mounted && items.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-[#8C6B2C]/60">
                                            <ShoppingCart className="h-12 w-12 mb-4 opacity-50" />
                                            <p>Tu carrito está vacío.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {mounted &&
                                                items.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="flex gap-4 bg-white p-3 rounded-xl border border-[#F3E2BA]/70 shadow-xs"
                                                    >
                                                        <div className="h-20 w-20 bg-[#FFF8E7] rounded-lg overflow-hidden shrink-0">
                                                            {item.image_url ? (
                                                                <img
                                                                    src={item.image_url}
                                                                    alt={item.name}
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="h-full w-full flex items-center justify-center text-xs text-[#8C6B2C]/60">
                                                                    Sin img
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1 flex flex-col">
                                                            <div className="flex justify-between items-start gap-2">
                                                                <h4 className="font-medium text-[#1F1B16] line-clamp-1">
                                                                    {item.name}
                                                                </h4>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeItem(item.id)}
                                                                    className="text-red-500 hover:bg-red-50 p-1 rounded"
                                                                    aria-label={`Eliminar ${item.name}`}
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                            <p className="text-[#C99D44] font-semibold">
                                                                ${item.price.toLocaleString('es-MX', {
                                                                    minimumFractionDigits: 2,
                                                                })}
                                                            </p>

                                                            <div className="flex items-center gap-3 mt-auto">
                                                                <div className="flex items-center border border-[#EFE3C8] rounded-md">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            updateQuantity(
                                                                                item.id,
                                                                                Math.max(1, item.quantity - 1),
                                                                            )
                                                                        }
                                                                        className="px-2.5 py-0.5 hover:bg-[#FFF8E7]"
                                                                    >
                                                                        -
                                                                    </button>
                                                                    <span className="px-2 py-0.5 text-sm">
                                                                        {item.quantity}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            updateQuantity(item.id, item.quantity + 1)
                                                                        }
                                                                        className="px-2.5 py-0.5 hover:bg-[#FFF8E7]"
                                                                    >
                                                                        +
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </div>

                                {mounted && items.length > 0 && (
                                    <div className="border-t border-[#EFE3C8] pt-4 mt-auto">
                                        <div className="flex justify-between text-lg font-semibold text-[#1F1B16] mb-6">
                                            <span>Subtotal</span>
                                            <span>
                                                ${getCartTotal().toLocaleString('es-MX', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </span>
                                        </div>
                                        <Button
                                            onClick={proceedToCheckout}
                                            className="w-full bg-[#E5C37C] text-white hover:bg-[#D4AD5F] py-6 text-base rounded-full"
                                        >
                                            Ir al Checkout
                                        </Button>
                                    </div>
                                )}
                            </SheetContent>
                        </Sheet>

                        {/* Primary Gold Pill CTA */}
                        <Link
                            href={navigation.header_cta_href || '/shop'}
                            style={{ backgroundColor: buttonColor }}
                            className="eladora-btn-font hidden sm:inline-flex items-center justify-center rounded-full px-6 py-2 text-sm font-medium text-white shadow-xs transition-opacity hover:opacity-90"
                        >
                            {navigation.header_cta_label || 'Tienda'}
                        </Link>

                        {/* Mobile Navigation Menu */}
                        <Sheet>
                            <SheetTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Abrir menú de navegación"
                                    className="md:hidden p-2 text-[#8C6B2C] hover:bg-[#FFF8E7] rounded-full transition-colors"
                                >
                                    <Menu className="h-6 w-6" />
                                </button>
                            </SheetTrigger>
                            <SheetContent side="left" className="bg-[#FFFBF4] w-[300px] p-6 pt-12">
                                <SheetHeader className="mb-6 p-0">
                                    <SheetTitle className="text-left">
                                        {appearance.mobile_logo_url || appearance.header_logo_url ? (
                                            <img
                                                src={appearance.mobile_logo_url || appearance.header_logo_url}
                                                alt={webSettings.company_name || 'Eladora'}
                                                style={{ height: `${mobileLogoHeight}px` }}
                                                className="w-auto object-contain"
                                            />
                                        ) : (
                                            <EladoraWordmark />
                                        )}
                                    </SheetTitle>
                                </SheetHeader>
                                <nav className="flex flex-col">
                                    {navLinks.map((item) => (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            className="hover:text-[#C99D44] transition-colors border-b border-[#EFE3C8] py-4 text-lg font-medium text-[#1F1B16]"
                                        >
                                            {item.label}
                                        </Link>
                                    ))}
                                    <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-8 flex items-center justify-center rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-6 py-3.5 text-base font-medium text-white shadow-xs transition-colors"
                                    >
                                        {navigation.footer_cta_label || 'Contáctame'}
                                    </a>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer
                className="relative overflow-hidden border-t border-[#F0E2C0]/70"
                style={{ backgroundColor: surfaceColor }}
            >
                <EladoraCrownMark className="pointer-events-none absolute -right-12 -bottom-10 h-64 w-72 text-[#EBD095]/20" />

                <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10">
                        <div className="space-y-5">
                            {appearance.footer_logo_url ? (
                                <img
                                    src={appearance.footer_logo_url}
                                    alt={webSettings.company_name || 'Eladora'}
                                    style={{ height: `${footerLogoHeight}px` }}
                                    className="w-auto object-contain"
                                />
                            ) : (
                                <EladoraWordmark stacked className="items-start" />
                            )}
                            <h3 className="font-serif italic font-semibold text-2xl sm:text-3xl text-[#1F1B16]">
                                {navigation.footer_headline || '¿Lista para impresionar?'}
                            </h3>
                            <div className="space-y-2.5">
                                <p className="text-xs font-medium tracking-wide text-[#8C6B2C]">
                                    Síguenos en redes sociales
                                </p>
                                <div className="flex items-center gap-3">
                                    <a
                                        href={webSettings.instagram_url || 'https://instagram.com'}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Instagram de Eladora"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFBE7B] bg-white/80 text-[#C99D44] hover:bg-[#E5C37C] hover:text-white transition-colors"
                                    >
                                        <Instagram className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={webSettings.facebook_url || 'https://facebook.com'}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Facebook de Eladora"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFBE7B] bg-white/80 text-[#C99D44] hover:bg-[#E5C37C] hover:text-white transition-colors"
                                    >
                                        <Facebook className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={`mailto:${companyEmail}`}
                                        aria-label="Correo de Eladora"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFBE7B] bg-white/80 text-[#C99D44] hover:bg-[#E5C37C] hover:text-white transition-colors"
                                    >
                                        <Mail className="h-4 w-4" />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="flex md:justify-end">
                            <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ backgroundColor: buttonColor }}
                                className="inline-flex items-center justify-center rounded-full px-10 py-3.5 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90"
                            >
                                {navigation.footer_cta_label || 'Contáctame'}
                            </a>
                        </div>
                    </div>

                    <div className="mt-12 border-t border-[#EFE3C8] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C6B2C]">
                        <p>
                            © {new Date().getFullYear()} {webSettings.company_name || 'Eladora'}. Todos los derechos reservados.
                        </p>
                        <div className="flex flex-wrap items-center gap-5">
                            {footerLinks.map((fl) => (
                                <Link key={fl.label} href={fl.href} className="hover:text-[#1F1B16] transition-colors">
                                    {fl.label}
                                </Link>
                            ))}
                            <button
                                type="button"
                                onClick={() => setPrivacyOpen(true)}
                                className="underline underline-offset-4 hover:text-[#1F1B16] transition-colors cursor-pointer"
                            >
                                {navigation.privacy_label || 'Aviso de privacidad'}
                            </button>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Optional Active Popup Banner */}
            {popupBanner && !dismissedPopup && (
                <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-[#DFBE7B] bg-white p-5 shadow-xl">
                    <button
                        type="button"
                        onClick={() => setDismissedPopup(true)}
                        className="absolute top-3 right-3 text-[#8C6B2C] hover:text-[#1F1B16]"
                        aria-label="Cerrar anuncio"
                    >
                        <X className="h-4 w-4" />
                    </button>
                    {popupBanner.image_url && (
                        <img src={popupBanner.image_url} alt={popupBanner.title} className="mb-3 h-32 w-full rounded-xl object-cover" />
                    )}
                    <h4 className="font-serif text-lg font-semibold text-[#1F1B16]">{popupBanner.title}</h4>
                    {popupBanner.subtitle && <p className="mt-1 text-xs text-[#8C6B2C]">{popupBanner.subtitle}</p>}
                    {popupBanner.cta_label && popupBanner.cta_url && (
                        <a
                            href={popupBanner.cta_url}
                            className="mt-3 inline-flex rounded-full bg-[#E5C37C] px-4 py-1.5 text-xs font-medium text-white"
                        >
                            {popupBanner.cta_label}
                        </a>
                    )}
                </div>
            )}

            {/* Privacy Notice Dialog */}
            <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
                <DialogContent className="bg-[#FFFBF4] border-[#EFE3C8] max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-2xl text-[#1F1B16]">
                            Aviso de Privacidad
                        </DialogTitle>
                        <DialogDescription className="text-[#8C6B2C]">
                            {webSettings.company_name || 'Eladora'} — {webSettings.company_address || crm?.company_address || 'Mérida, Yucatán.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 text-sm text-[#4A4136] leading-relaxed">
                        <p>
                            {webSettings.privacy_notice ||
                                'En Eladora respetamos y protegemos tus datos personales. La información que nos compartes al solicitar cotizaciones, realizar compras o contactarnos se utiliza únicamente para brindarte atención personalizada, dar seguimiento a tus pedidos y coordinar entregas.'}
                        </p>
                        <p>
                            Si deseas actualizar o eliminar tus datos, escríbenos a{' '}
                            <a href={`mailto:${companyEmail}`} className="underline text-[#C99D44]">
                                {companyEmail}
                            </a>.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
