import { Head } from '@inertiajs/react';
import { CmsBlocksRenderer, type CmsBlock } from '@/components/cms/cms-blocks-renderer';

interface HomeProps {
    page?: {
        title?: string;
        seo_title?: string;
        seo_description?: string;
    };
    blocks?: CmsBlock[];
    divisions?: any[];
    featured_projects?: any[];
    featured_products?: any[];
    testimonials?: any[];
    forms?: any[];
    isPreview?: boolean;
}

export default function Home({
    page,
    blocks = [],
    divisions = [],
    featured_projects = [],
    featured_products = [],
    testimonials = [],
    forms = [],
    isPreview = false,
}: HomeProps) {
    return (
        <>
            <Head title={page?.seo_title || page?.title || 'Inicio'} />
            {isPreview && (
                <div className="bg-amber-500 text-white text-center text-xs font-medium py-1.5 px-4">
                    Modo Vista Previa (Borrador) — Solo visible para administradores
                </div>
            )}
            <CmsBlocksRenderer
                blocks={blocks}
                divisions={divisions}
                featuredProjects={featured_projects}
                featuredProducts={featured_products}
                testimonials={testimonials}
                forms={forms}
            />
        </>
    );
}
