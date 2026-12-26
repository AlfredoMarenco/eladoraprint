import { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CmsMediaPicker } from '@/components/cms/cms-media-picker';

interface CmsMediaFieldProps {
    label?: string;
    value: string;
    onChange: (url: string) => void;
    acceptType?: 'all' | 'image' | 'video' | 'pdf';
    placeholder?: string;
    helperText?: string;
}

export function CmsMediaField({
    label,
    value,
    onChange,
    acceptType = 'image',
    placeholder = 'https://... o selecciona de la biblioteca',
    helperText,
}: CmsMediaFieldProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className="space-y-1.5">
            {label && <Label className="text-xs">{label}</Label>}
            <div className="flex items-center gap-2">
                {value && acceptType === 'image' && (
                    <img
                        src={value}
                        alt=""
                        className="h-9 w-9 rounded-md border object-cover shrink-0 bg-muted/30"
                    />
                )}
                <Input
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="flex-1 text-xs"
                />
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setOpen(true)}
                    title="Elegir o subir desde Biblioteca Multimedia"
                >
                    <ImageIcon className="h-4 w-4" />
                </Button>
                {value && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onChange('')}
                        title="Desasignar"
                        className="text-muted-foreground hover:text-destructive"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </div>
            {helperText && <p className="text-[11px] text-muted-foreground">{helperText}</p>}

            <CmsMediaPicker
                open={open}
                onOpenChange={setOpen}
                acceptType={acceptType}
                onSelect={(item) => onChange(item.url)}
            />
        </div>
    );
}
