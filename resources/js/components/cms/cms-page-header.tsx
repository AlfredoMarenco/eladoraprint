import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Clock, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface CmsPageHeaderProps {
    icon: LucideIcon;
    title: string;
    description: string;
    status?: 'active' | 'pending';
    action?: ReactNode;
    showPublicSiteButton?: boolean;
}

export function CmsPageHeader({
    icon: Icon,
    title,
    description,
    status = 'active',
    action,
    showPublicSiteButton = false,
}: CmsPageHeaderProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/60">
            <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                            {title}
                        </h1>
                        {status === 'pending' ? (
                            <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                                En desarrollo • Pendiente de configuración
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                                Módulo activo
                            </Badge>
                        )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
                        {description}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
                {showPublicSiteButton && (
                    <Button variant="outline" size="sm" asChild>
                        <a href="/" target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="mr-2 h-4 w-4" />
                            Ver sitio web
                        </a>
                    </Button>
                )}
                {action}
            </div>
        </div>
    );
}

interface CmsPendingNoticeProps {
    stageTitle: string;
    summary: string;
    plannedCapabilities: string[];
}

export function CmsPendingNotice({
    stageTitle,
    summary,
    plannedCapabilities,
}: CmsPendingNoticeProps) {
    return (
        <Card className="border-dashed border-amber-500/40 bg-amber-500/5">
            <CardContent className="p-5 sm:p-6">
                <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400">
                        <Clock className="h-4 w-4" />
                    </div>
                    <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-foreground">
                            {stageTitle}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {summary}
                        </p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs text-muted-foreground">
                            {plannedCapabilities.map((item) => (
                                <li key={item} className="flex items-center gap-1.5">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500/70 shrink-0" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
