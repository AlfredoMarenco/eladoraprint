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
    Clock,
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
        media_total: number;
        banners_active: number;
        submissions_new: number;
        submissions_total: number;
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
        has_unpublished_changes?: boolean;
        updated_at: string;
    }>;
    recent_submissions: Array<{
        id: number;
        contact_name: string | null;
        contact_email: string | null;
        universe: string;
        status: string;
        created_at: string;
        form?: { name: string };
    }>;
    recent_changes: Array<{
        type: string;
        title: string;
        status: string;
        updated_at: string;
        href: string;
    }>;
}

export default function CmsOverview({
    stats,
    recent_pages,
    recent_submissions,
    recent_changes,
}: OverviewProps) {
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
            label: 'Solicitudes web',
            value: stats.submissions_new,
            helper: `${stats.submissions_total} recibidas en total`,
            href: '/admin/cms/forms',
            icon: Inbox,
        },
    ];

    const quickSections = [
        { title: 'Páginas y constructor', desc: 'Constructor visual por bloques', href: '/admin/pages', icon: LayoutTemplate },
        { title: 'Identidad y apariencia', desc: 'Logos, colores HEX y fuentes', href: '/admin/cms/appearance', icon: Palette },
        { title: 'Menús y navegación', desc: 'Encabezado, enlaces y footer', href: '/admin/cms/navigation', icon: Compass },
        { title: 'Biblioteca multimedia', desc: `${stats.media_total} archivos registrados`, href: '/admin/cms/media', icon: FolderOpen },
        { title: 'Servicios y divisiones', desc: 'Print, Moments y Studio', href: '/admin/cms/divisions', icon: Layers },
        { title: 'Proyectos y portafolio', desc: 'Trabajos y destacados', href: '/admin/projects', icon: Image },
        { title: 'Productos y tienda', desc: 'Catálogo, variantes y precios', href: '/admin/products', icon: ShoppingBag },
        { title: 'Categorías y colecciones', desc: `${stats.categories_total} categorías activas`, href: '/admin/categories', icon: Tags },
        { title: 'Banners y promociones', desc: `${stats.banners_active} activos ahora`, href: '/admin/cms/banners', icon: Megaphone },
        { title: 'Formularios y solicitudes', desc: 'Contacto y conversión a CRM', href: '/admin/cms/forms', icon: Inbox },
        { title: 'SEO y analítica', desc: 'Metadatos, sitemap y medición', href: '/admin/cms/seo', icon: Search },
        { title: 'Configuración web', desc: 'WhatsApp, redes y aviso legal', href: '/admin/cms/settings', icon: SlidersHorizontal },
    ];

    return (
        <>
            <Head title="Resumen del sitio - Sitio Web CMS" />
            <div className="flex flex-col gap-6 p-6 w-full">
                <CmsPageHeader
                    icon={LayoutDashboard}
                    title="Resumen del sitio"
                    description="Panel central de Sitio Web CMS para eladora.com.mx con métricas reales, últimas modificaciones y accesos directos."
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

                {/* Recent Pages + Submissions + Recent Changes */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Páginas registradas</CardTitle>
                                <CardDescription>Estado de publicación.</CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/admin/pages">Ver todas</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="divide-y divide-border/60">
                                {recent_pages.map((p) => (
                                    <div key={p.id} className="flex items-center justify-between py-2.5 gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium truncate">{p.title}</p>
                                                <p className="text-xs font-mono text-muted-foreground">/{p.slug}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <Badge variant={p.is_published ? 'default' : 'secondary'}>
                                                {p.has_unpublished_changes ? 'Cambios' : p.is_published ? 'Publicada' : 'Borrador'}
                                            </Badge>
                                            <Button variant="ghost" size="icon" asChild>
                                                <Link href={`/admin/pages/${p.id}/edit`}>
                                                    <Edit className="h-4 w-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Solicitudes recientes</CardTitle>
                                <CardDescription>Formularios recibidos ({stats.orders_total} pedidos tienda).</CardDescription>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/admin/cms/forms">Gestionar</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {recent_submissions.length === 0 ? (
                                <p className="text-sm text-muted-foreground py-6 text-center">
                                    Aún no hay solicitudes enviadas desde los formularios web.
                                </p>
                            ) : (
                                <div className="divide-y divide-border/60">
                                    {recent_submissions.map((sub) => (
                                        <div key={sub.id} className="py-2.5 flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium truncate">
                                                    {sub.contact_name || sub.contact_email || `Solicitud #${sub.id}`}
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {sub.form?.name || 'Formulario'} • {sub.universe}
                                                </p>
                                            </div>
                                            <Badge variant={sub.status === 'new' ? 'default' : 'secondary'}>
                                                {sub.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-primary" />
                                Últimas modificaciones
                            </CardTitle>
                            <CardDescription>Actividad reciente en el CMS.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="divide-y divide-border/60">
                                {recent_changes.map((chg, idx) => (
                                    <Link
                                        key={idx}
                                        href={chg.href}
                                        className="flex items-center justify-between py-2.5 gap-2 hover:bg-muted/30 rounded px-1 -mx-1 transition-colors"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium truncate">{chg.title}</p>
                                            <p className="text-xs text-muted-foreground">{chg.type}</p>
                                        </div>
                                        <Badge variant="outline" className="text-[11px] shrink-0">
                                            {chg.status}
                                        </Badge>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Access Directory */}
                <Card>
                    <CardHeader>
                        <CardTitle>Herramientas de Sitio Web CMS</CardTitle>
                        <CardDescription>Acceso directo a las 14 secciones administrativas.</CardDescription>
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
                                            <p className="text-sm font-semibold text-foreground truncate">{sec.title}</p>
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
