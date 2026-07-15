import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useRef } from 'react';
import {
  Bold,
  Code2,
  Heading2,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Terminal,
  Undo2,
} from 'lucide-react';

const ToolbarButton = ({ onClick, active, disabled, children, title }) => (
  <button
    type="button"
    title={title}
    className={`blog-editor__tool${active ? ' is-active' : ''}`}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);

const isEditorReady = (editor) =>
  Boolean(editor && !editor.isDestroyed && editor.view && editor.schema);

const RichTextEditor = ({
  value = '',
  onChange,
  onUploadImage,
  placeholder = 'Tell your story…',
  editable = true,
}) => {
  const onChangeRef = useRef(onChange);
  const lastEmittedHtml = useRef(null);
  onChangeRef.current = onChange;

  const editor = useEditor({
    // Required for TipTap v3 + React 19 / Strict Mode — avoids schema null crashes
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Image.configure({ inline: false }),
      Link.configure({ openOnClick: false, defaultProtocol: 'https' }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '',
    editable,
    onUpdate: ({ editor: ed }) => {
      if (!isEditorReady(ed)) return;
      try {
        const html = ed.getHTML();
        lastEmittedHtml.current = html;
        onChangeRef.current?.(html);
      } catch {
        // Schema may briefly be unavailable during teardown
      }
    },
  });

  useEffect(() => {
    if (!isEditorReady(editor)) return;
    // Ignore echoes from our own onUpdate
    if (value === lastEmittedHtml.current) return;

    try {
      const current = editor.getHTML();
      if ((value || '') !== current) {
        editor.commands.setContent(value || '', { emitUpdate: false });
        lastEmittedHtml.current = value || '';
      }
    } catch {
      // Ignore during Strict Mode remount / destroy races
    }
  }, [value, editor]);

  useEffect(() => {
    if (!isEditorReady(editor)) return;
    editor.setEditable(editable);
  }, [editable, editor]);

  if (!editor) {
    return (
      <div className="blog-editor">
        <div className="blog-editor__content p-4" style={{ color: 'var(--color-text-muted)' }}>
          Loading editor…
        </div>
      </div>
    );
  }

  const addLink = () => {
    if (!isEditorReady(editor)) return;
    const prev = editor.getAttributes('link').href;
    const url = window.prompt('Link URL', prev || 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const addImage = async () => {
    if (!isEditorReady(editor)) return;
    if (onUploadImage) {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        const url = await onUploadImage(file);
        if (url && isEditorReady(editor)) {
          editor.chain().focus().setImage({ src: url }).run();
        }
      };
      input.click();
      return;
    }
    const url = window.prompt('Image URL');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div className={`blog-editor${!editable ? ' blog-editor--readonly' : ''}`}>
      {editable && (
        <div className="blog-editor__toolbar">
          <ToolbarButton
            title="Bold"
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Heading"
            active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Bullet list"
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Ordered list"
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Quote"
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote size={16} />
          </ToolbarButton>
          <ToolbarButton title="Link" active={editor.isActive('link')} onClick={addLink}>
            <Link2 size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Inline code"
            active={editor.isActive('code')}
            onClick={() => editor.chain().focus().toggleCode().run()}
          >
            <Code2 size={16} />
          </ToolbarButton>
          <ToolbarButton
            title="Code block"
            active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          >
            <Terminal size={16} />
          </ToolbarButton>
          <ToolbarButton title="Image" onClick={addImage}>
            <ImageIcon size={16} />
          </ToolbarButton>
          <span className="blog-editor__sep" />
          <ToolbarButton title="Undo" onClick={() => editor.chain().focus().undo().run()}>
            <Undo2 size={16} />
          </ToolbarButton>
          <ToolbarButton title="Redo" onClick={() => editor.chain().focus().redo().run()}>
            <Redo2 size={16} />
          </ToolbarButton>
        </div>
      )}
      <EditorContent editor={editor} className="blog-editor__content" />
    </div>
  );
};

export default RichTextEditor;
