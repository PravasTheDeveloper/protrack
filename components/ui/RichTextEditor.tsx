import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { Bold, Italic, Strikethrough, Heading1, Heading2, Heading3, List, ListOrdered, Quote, Code, Undo, Redo, AlignLeft, AlignCenter, AlignRight, AlignJustify } from 'lucide-react';
import { marked } from 'marked';
import TurndownService from 'turndown';

interface RichTextEditorProps {
    content: string;
    onChange: (markdown: string) => void;
    editable?: boolean;
}

const turndownService = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced'
});

const RichTextEditor: React.FC<RichTextEditorProps> = ({ content, onChange, editable = true }) => {
    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: 'Start writing your project documentation...',
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
        ],
        content: '', // Initial content set via useEffect
        editable: editable,
        editorProps: {
            attributes: {
                class: 'prose prose-slate max-w-none focus:outline-none min-h-[297mm] p-[20mm]',
            },
        },
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const markdown = turndownService.turndown(html);
            onChange(markdown);
        },
    });

    // Sync content when it changes externally (only if editor is empty or initial load)
    useEffect(() => {
        if (editor && content && editor.isEmpty) {
            const html = marked.parse(content);
            editor.commands.setContent(html as string);
        }
    }, [content, editor]);

    // Update editable state
    useEffect(() => {
        if (editor) {
            editor.setEditable(editable);
        }
    }, [editable, editor]);

    // Page calculation
    const [pageCount, setPageCount] = React.useState(1);
    const editorRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!editorRef.current) return;

        const resizeObserver = new ResizeObserver(() => {
            if (editorRef.current) {
                const height = editorRef.current.scrollHeight;
                // A4 height in pixels at 96 DPI is approx 1123px (297mm)
                // We'll use a slightly safer calculation or just fixed mm if possible, 
                // but JS needs pixels. 1mm = 3.78px. 297mm = 1122.66px.
                const a4HeightPx = 1122.66;
                const pages = Math.max(1, Math.ceil(height / a4HeightPx));
                setPageCount(pages);
            }
        });

        resizeObserver.observe(editorRef.current);
        return () => resizeObserver.disconnect();
    }, [editor]);

    if (!editor) {
        return null;
    }

    const ToolbarButton = ({ onClick, isActive, icon: Icon, title }: any) => (
        <button
            onClick={onClick}
            className={`p-2 rounded hover:bg-slate-100 transition-colors ${isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-600'}`}
            title={title}
            type="button"
        >
            <Icon className="h-4 w-4" />
        </button>
    );

    return (
        <div className="relative">
            {/* Fixed Toolbar (Top of A4) */}
            {editable && (
                <div className="sticky top-4 z-50 mx-auto max-w-[210mm] mb-4 bg-white rounded-lg shadow-lg border border-slate-200 p-2 flex flex-wrap gap-1 items-center justify-center">
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        isActive={editor.isActive('bold')}
                        icon={Bold}
                        title="Bold"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        isActive={editor.isActive('italic')}
                        icon={Italic}
                        title="Italic"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        isActive={editor.isActive('strike')}
                        icon={Strikethrough}
                        title="Strikethrough"
                    />
                    <div className="w-px h-6 bg-slate-200 mx-1" />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                        isActive={editor.isActive('heading', { level: 1 })}
                        icon={Heading1}
                        title="Heading 1"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        isActive={editor.isActive('heading', { level: 2 })}
                        icon={Heading2}
                        title="Heading 2"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                        isActive={editor.isActive('heading', { level: 3 })}
                        icon={Heading3}
                        title="Heading 3"
                    />
                    <div className="w-px h-6 bg-slate-200 mx-1" />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        isActive={editor.isActive('bulletList')}
                        icon={List}
                        title="Bullet List"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        isActive={editor.isActive('orderedList')}
                        icon={ListOrdered}
                        title="Ordered List"
                    />
                    <div className="w-px h-6 bg-slate-200 mx-1" />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                        isActive={editor.isActive('blockquote')}
                        icon={Quote}
                        title="Quote"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                        isActive={editor.isActive('codeBlock')}
                        icon={Code}
                        title="Code Block"
                    />
                    <div className="w-px h-6 bg-slate-200 mx-1" />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('left').run()}
                        isActive={editor.isActive({ textAlign: 'left' })}
                        icon={AlignLeft}
                        title="Align Left"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('center').run()}
                        isActive={editor.isActive({ textAlign: 'center' })}
                        icon={AlignCenter}
                        title="Align Center"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('right').run()}
                        isActive={editor.isActive({ textAlign: 'right' })}
                        icon={AlignRight}
                        title="Align Right"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                        isActive={editor.isActive({ textAlign: 'justify' })}
                        icon={AlignJustify}
                        title="Justify"
                    />
                    <div className="w-px h-6 bg-slate-200 mx-1" />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().undo().run()}
                        icon={Undo}
                        title="Undo"
                    />
                    <ToolbarButton
                        onClick={() => editor.chain().focus().redo().run()}
                        icon={Redo}
                        title="Redo"
                    />
                </div>
            )}

            {/* A4 Paper Container */}
            <div className="flex justify-center relative bg-slate-100/50 py-8">
                <div
                    ref={editorRef}
                    className="w-full max-w-[210mm] min-h-[297mm] bg-white text-slate-900 shadow-2xl mx-auto rounded-sm relative"
                >
                    {/* Page Markers Layer */}
                    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                        {Array.from({ length: pageCount }).map((_, i) => (
                            <React.Fragment key={i}>
                                {/* Page Boundary / Gap */}
                                {i > 0 && (
                                    <div
                                        className="absolute w-full flex items-center justify-center z-10"
                                        style={{
                                            top: `${i * 297}mm`,
                                            height: '0px', // Zero height to not affect layout
                                            transform: 'translateY(-50%)',
                                        }}
                                    >
                                        {/* The Dashed Line */}
                                        <div className="w-full border-b-2 border-dashed border-slate-300"></div>
                                    </div>
                                )}

                                {/* Margin Guides (Visual Only - Faint Corners) */}
                                <div
                                    className="absolute pointer-events-none"
                                    style={{
                                        top: `${i * 297}mm`,
                                        left: '0',
                                        width: '100%',
                                        height: '297mm',
                                        padding: '25.4mm' // Standard 1 inch margin
                                    }}
                                >
                                    {/* Top Left Corner */}
                                    <div className="absolute top-[25.4mm] left-[25.4mm] w-4 h-4 border-t border-l border-slate-200"></div>
                                    {/* Top Right Corner */}
                                    <div className="absolute top-[25.4mm] right-[25.4mm] w-4 h-4 border-t border-r border-slate-200"></div>
                                    {/* Bottom Left Corner */}
                                    <div className="absolute bottom-[25.4mm] left-[25.4mm] w-4 h-4 border-b border-l border-slate-200"></div>
                                    {/* Bottom Right Corner */}
                                    <div className="absolute bottom-[25.4mm] right-[25.4mm] w-4 h-4 border-b border-r border-slate-200"></div>
                                </div>

                                {/* Page Number (Bottom Right) */}
                                <div
                                    className="absolute right-8 text-xs text-slate-400 font-mono"
                                    style={{ top: `${(i + 1) * 297 - 15}mm` }}
                                >
                                    Page {i + 1}
                                </div>
                            </React.Fragment>
                        ))}
                    </div>

                    <EditorContent editor={editor} className="relative z-10" />
                </div>
            </div>
        </div>
    );
};

export default RichTextEditor;
