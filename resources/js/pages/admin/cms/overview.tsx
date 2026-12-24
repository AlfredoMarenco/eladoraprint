import { Head, Link } from '@inertiajs/react';
import {
    LayoutDashboard,
    LayoutTemplate,
    Palette,
    Compass,
    FolderOpen,
    Layers,
    Image,
    ShoppingBag,
    Tags,
    Megaphone,
    Inbox,
    Search,
    SlidersHorizontal,
    ExternalLink,
    ArrowUpRight,
    FileText,
    Edit,
} from 'lucide-react';
import { CmsPageHeader } from '@/components/cms/cms-page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface OverviewProps {
    stats: {
        pages_total: number;
        pages_published: number;
        pages_draft: number;
        projects_total: number;
        projects_published: number;
        products_total: number;
        products_active: number;
        categories_total: number;
        posts_total: number;
        posts_published: number;
        orders_total: number;
        testimonials_total: number;
    };
    recent_pages: Array<{
        id: number;
        title: string;
        slug: string;
        is_published: boolean;
        updated_at: string;
    }>;
}

export default function CmsOverview({ stats, recent_pages }: OverviewProps) {
    const kpis = [
        {
            label: 'Páginas publicadas',
            value: stats.pages_published,
            helper: `${stats.pages_draft} en borrador (${stats.pages_total} total)`,
            href: '/admin/pages',
            icon: LayoutTemplate,
        },
        {
            label: 'Proyectos portafolio',
            value: stats.projects_published,
            helper: `${stats.projects_total} registrados en total`,
            href: '/admin/projects',
            icon: Image,
        },
        {
            label: 'Productos tienda',
            value: stats.products_active,
            helper: `${stats.products_total} productos registrados`,
            href: '/admin/products',
            icon: ShoppingBag,
        },
        {
            label: 'Categorías',
            value: stats.categories_total,
            helper: `${stats.posts_published} artículos publicados`,
            href: '/admin/categories',
            icon: Tags,
        },
    ];

    const quickSections = [
        { title: 'Páginas y constructor', desc: 'Administra páginas y contenidos', href: '/admin/pages', icon: LayoutTemplate, active: true },
        { title: 'Identidad y apariencia', desc: 'Logotipos, colores y estilos', href: '/admin/cms/appearance', icon: Palette, active: false },
        { title: 'Menús y navegación', desc: 'Encabezado, enlaces y footer', href: '/admin/cms/navigation', icon: Compass, active: false },
        { title: 'Biblioteca multimedia', desc: 'Imágenes y recursos gráficos', href: '/admin/cms/media', icon: FolderOpen, active: false },
        { title: 'Servicios y divisiones', desc: 'Print, Moments y Studio', href: '/admin/cms/divisions', icon: Layers, active: false },
        { title: 'Proyectos y portafolio', desc: 'Trabajos publicados', href: '/admin/projects', icon: Image, active: true },
        { title: 'Productos y tienda', desc: 'Catálogo e inventario', href: '/admin/products', icon: ShoppingBag, active: true },
        { title: 'Categorías y colecciones', desc: 'Clasificación del catálogo', href: '/admin/categories', icon: Tags, active: true },
        { title: 'Banners y promociones', desc: 'Campañas y anuncios', href: '/admin/cms/banners', icon: Megaphone, active: false },
        { title: 'Formularios y solicitudes', desc: 'Consultas del sitio público', href: '/admin/cms/forms', icon: Inbox, active: false },
        { title: 'SEO y analítica', desc: 'Metadatos e indexación', href: '/admin/cms/seo', icon: Search, active: false },
        { title: 'Configuración web', desc: 'Datos de contacto y redes', href: '/admin/cms/settings', icon: SlidersHorizontal, active: false },
    ];

    return (
        <>
            <Head title="Resumen del sitio - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={LayoutDashboard}
                    title="Resumen del sitio"
                    description="Centro de control de Sitio Web CMS para eladora.com.mx. Muestra únicamente registros reales almacenados actualmente en la plataforma."
                    showPublicSiteButton
                />

                {/* Real KPIs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {kpis.map((kpi) => {
                        const Icon = kpi.icon;
                        return (
                            <Card key={kpi.label} className="hover:border-primary/40 transition-colors">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {kpi.label}
                                    </CardTitle>
                                    <Icon className="h-4 w-4 text-primary" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-foreground">{kpi.value}</div>
                                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                                        <span>{kpi.helper}</span>
                                        <Link href={kpi.href} className="inline-flex items-center text-primary font-medium hover:underline">
                                            Abrir <ArrowUpRight className="ml-0.5 h-3 w-3" />
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Recent Pages & Web Requests Status */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Páginas registradas</CardTitle>
                                <CardDescription>Estado real de publicación en el sitio web.</CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/admin/pages">Ver todas</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {recent_pages.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-6 text-center">
                                    No hay páginas registradas todavía.
                                </p>
                            ) : (
                                <div className="divide-y divide-border/60">
                                    {recent_pages.map((p) => (
                                        <div key={p.id} className="flex items-center justify-between py-3 gap-4">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
                                                    <p className="text-xs font-mono text-muted-foreground">/{p.slug}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <Badge variant={p.is_published ? 'default' : 'secondary'}>
                                                    {p.is_published ? 'Publicada' : 'Borrador'}
                                                </Badge>
                                                <Button variant="ghost" size="icon" asChild>
                                                    <Link href={`/admin/pages/${p.id}/edit`} aria-label={`Editar ${p.title}`}>
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Solicitudes web</CardTitle>
                            <CardDescription>Formularios y pedidos registrados.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                                <p className="text-xs font-medium text-muted-foreground">Pedidos de tienda registrados</p>
                                <p className="text-2xl font-bold text-foreground mt-1">{stats.orders_total}</p>
                            </div>
                            <div className="rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 p-4 space-y-1.5">
                                <p className="text-xs font-semibold text-foreground">Bandeja de formularios web</p>
                                <p className="text-xs text-muted-foreground">
                                    Pendiente de configuración en una etapa posterior del CMS.
                                </p>
                                <Link href="/admin/cms/forms" className="inline-flex items-center text-xs font-medium text-primary hover:underline pt-1">
                                    Ir a Formularios y solicitudes <ArrowUpRight className="ml-0.5 h-3 w-3" />
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Access Directory */}
                <Card>
                    <CardHeader>
                        <CardTitle>Secciones de Sitio Web CMS</CardTitle>
                        <CardDescription>Acceso rápido a las 14 áreas administrativas del nuevo CMS.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {quickSections.map((sec) => {
                                const Icon = sec.icon;
                                return (
                                    <Link
                                        key={sec.title}
                                        href={sec.href}
                                        className="flex items-start gap-3 rounded-xl border border-border/70 p-3.5 hover:border-primary/50 hover:bg-muted/30 transition-colors"
                                    >
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <Icon className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-sm font-semibold text-foreground truncate">{sec.title}</p>
                                                {!sec.active && (
                                                    <span className="text-[10px] font-medium text-amber-700 dark:text-amber-400 shrink-0">
                                                        Etapa 2+
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5 truncate">{sec.desc}</p>
                                        </div>
                                    </Link>
                                );
                            })}
                            <a
                                href="/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-start gap-3 rounded-xl border border-border/70 p-3.5 hover:border-primary/50 hover:bg-muted/30 transition-colors"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                    <ExternalLink className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-foreground">Ver sitio web</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">Abrir eladora.com.mx en nueva pestaña</p>
                                </div>
                            </a>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CmsOverview.layout = {
    breadcrumbs: [
        { title: 'Sitio Web CMS', href: '/admin/cms' },
        { title: 'Resumen del sitio', href: '/admin/cms' },
    ],
};
