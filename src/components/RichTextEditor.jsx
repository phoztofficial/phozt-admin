// [ADMIN] src/components/RichTextEditor.jsx

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";

export default function RichTextEditor({ value, onChange, disabled = false }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "",
    editable: !disabled,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // Sync external value changes (e.g. contentData arriving async from the API
  // after the editor already mounted) — without this the editor stays blank
  // even though the parent's state has the real content.
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if (value !== current && value !== undefined) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  // Keep editable state in sync if `disabled` changes after mount
  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [disabled, editor]);

  if (!editor) return null;

  return (
    <div className="border rounded-md">
      <div className="flex gap-2 border-b p-2 bg-gray-50">
        <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "font-bold text-purple-600" : ""}>B</button>
        <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "italic text-purple-600" : ""}>I</button>
        <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleBulletList().run()}>• List</button>
        <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleOrderedList().run()}>1. List</button>
        <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive("heading", { level: 2 }) ? "text-purple-600" : ""}>H2</button>
        <button type="button" disabled={disabled} onClick={() => editor.chain().focus().setHardBreak().run()}
          title="Insert line break (or press Shift+Enter)">↵ Line Break</button>
      </div>
      <EditorContent editor={editor} className="p-4 min-h-[200px] prose max-w-none" />
    </div>
  );
}