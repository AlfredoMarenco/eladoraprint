import { useEffect } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Heading2, Quote } from 'lucide-react';

interface TiptapRichtextEditorProps {
    value: string;
    onChange: (html: string) => void;
}

export function TiptapRichtextEditor({ value, onChange }: TiptapRichtextEditorProps) {
    const editor = useEditor({
        extensions: [StarterKit],
        content: value || '<p></p>',
        onUpdate: ({ editor: ed }) => {
            onChange(ed.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'min-h-[140px] max-h-[280px] overflow-y-auto p-3 text-xs leading-relaxed focus:outline-none prose prose-sm max-w-none',
            },
        },
    });

    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value || '<p></p>', { emitUpdate: false });
        }
    }, [value, editor]);

    if (!editor) return null;

    const btnClass = (active: boolean) =>
        `p-1.5 rounded text-xs transition-colors ${
            active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground'
        }`;

    return (
        <div className="rounded-lg border bg-background overflow-hidden">
            <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 px-2 py-1.5">
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={btnClass(editor.isActive('bold'))}
                    title="Negrita"
                >
                    <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={btnClass(editor.isActive('italic'))}
                    title="Cursiva"
                >
                    <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={btnClass(editor.isActive('heading', { level: 2 }))}
                    title="Subtítulo"
                >
                    <Heading2 className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={btnClass(editor.isActive('bulletList'))}
                    title="Lista con viñetas"
                >
                    <List className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={btnClass(editor.isActive('orderedList'))}
                    title="Lista numerada"
                >
                    <ListOrdered className="h-3.5 w-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={btnClass(editor.isActive('blockquote'))}
                    title="Cita"
                >
                    <Quote className="h-3.5 w-3.5" />
                </button>
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}
