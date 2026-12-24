import { Link, router, usePage } from '@inertiajs/react';
import { ReactNode, useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Menu, Instagram, Facebook, Mail } from 'lucide-react';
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

interface SharedCrmSettings {
    company_name?: string;
    company_email?: string;
    company_phone?: string;
    company_address?: string;
}

export default function PublicLayout({ children }: { children: ReactNode }) {
    const page = usePage<{ crm_settings?: SharedCrmSettings }>();
    const crm = page.props.crm_settings;
    const companyEmail = crm?.company_email || 'eladoraprint@gmail.com';
    const whatsappHref = buildWhatsAppUrl(
        crm?.company_phone,
        'Hola Eladora, me gustaría cotizar un proyecto o recibir más información.',
    );

    const { items, removeItem, updateQuantity, getCartTotal, getCartCount } = useCartStore();
    const [mounted, setMounted] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [privacyOpen, setPrivacyOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const proceedToCheckout = () => {
        setCartOpen(false);
        router.visit('/checkout');
    };

    const navLinks = [
        { label: 'Inicio', href: '/' },
        { label: 'Servicios', href: '/#servicios' },
        { label: 'Catálogo', href: '/portfolio' },
        { label: 'Tienda', href: '/shop' },
        { label: 'Nosotros', href: '/#nosotros' },
        { label: 'Contacto', href: '/#contacto' },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-white text-[#1F1B16] selection:bg-[#E5C37C]/30">
            {/* Header / Navbar */}
            <header className="sticky top-0 z-50 w-full border-b border-[#EFE3C8]/70 bg-white/95 backdrop-blur-md">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex items-center hover:opacity-85 transition-opacity"
                        aria-label="Ir al inicio de Eladora"
                    >
                        <EladoraWordmark />
                    </Link>

                    <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C49B45]">
                        {navLinks.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="hover:text-[#8C6B2C] transition-colors"
                            >
                                {item.label}
                            </Link>
                        ))}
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
                            href="/shop"
                            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-6 py-2 text-sm font-medium text-white shadow-xs transition-colors"
                        >
                            Tienda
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
                                        <EladoraWordmark />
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
                                        Contáctame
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
            <footer className="relative overflow-hidden border-t border-[#F0E2C0]/70 bg-[#FFFBF4]">
                {/* Right watermark crown */}
                <EladoraCrownMark className="pointer-events-none absolute -right-12 -bottom-10 h-64 w-72 text-[#EBD095]/20" />

                <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10">
                        <div className="space-y-5">
                            <EladoraWordmark stacked className="items-start" />
                            <h3 className="font-serif italic font-semibold text-2xl sm:text-3xl text-[#1F1B16]">
                                ¿Lista para impresionar?
                            </h3>
                            <div className="space-y-2.5">
                                <p className="text-xs font-medium tracking-wide text-[#8C6B2C]">
                                    Síguenos en redes sociales
                                </p>
                                <div className="flex items-center gap-3">
                                    <a
                                        href="https://instagram.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Instagram de Eladora"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFBE7B] bg-white/80 text-[#C99D44] hover:bg-[#E5C37C] hover:text-white transition-colors"
                                    >
                                        <Instagram className="h-4 w-4" />
                                    </a>
                                    <a
                                        href="https://facebook.com"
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
                                className="inline-flex items-center justify-center rounded-full bg-[#E5C37C] hover:bg-[#D4AD5F] px-10 py-3.5 text-sm font-medium text-white shadow-sm transition-colors"
                            >
                                Contáctame
                            </a>
                        </div>
                    </div>

                    <div className="mt-12 border-t border-[#EFE3C8] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C6B2C]">
                        <p>© {new Date().getFullYear()} Eladora. Todos los derechos reservados.</p>
                        <div className="flex flex-wrap items-center gap-5">
                            <Link href="/portfolio" className="hover:text-[#1F1B16] transition-colors">
                                Catálogo
                            </Link>
                            <Link href="/shop" className="hover:text-[#1F1B16] transition-colors">
                                Tienda
                            </Link>
                            <Link href="/blog" className="hover:text-[#1F1B16] transition-colors">
                                Blog
                            </Link>
                            <Link href="/about" className="hover:text-[#1F1B16] transition-colors">
                                Sobre Mí
                            </Link>
                            <button
                                type="button"
                                onClick={() => setPrivacyOpen(true)}
                                className="underline underline-offset-4 hover:text-[#1F1B16] transition-colors cursor-pointer"
                            >
                                Aviso de privacidad
                            </button>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Privacy Notice Dialog */}
            <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
                <DialogContent className="bg-[#FFFBF4] border-[#EFE3C8] max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="font-serif text-2xl text-[#1F1B16]">
                            Aviso de Privacidad
                        </DialogTitle>
                        <DialogDescription className="text-[#8C6B2C]">
                            Eladora — {crm?.company_address || 'Mérida, Yucatán.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 text-sm text-[#4A4136] leading-relaxed">
                        <p>
                            En Eladora respetamos y protegemos tus datos personales. La información que nos compartes al solicitar cotizaciones, realizar compras o contactarnos se utiliza únicamente para brindarte atención personalizada, dar seguimiento a tus pedidos y coordinar entregas.
                        </p>
                        <p>
                            No compartimos ni vendemos tu información a terceros. Si deseas actualizar, rectificar o eliminar tus datos, escríbenos directamente a{' '}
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
