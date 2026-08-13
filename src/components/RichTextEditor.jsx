// [ADMIN] src/components/RichTextEditor.jsx

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";

export default function RichTextEditor({
  value,
  onChange,
  disabled = false,
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "",
    editable: !disabled,

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // =========================================================
  // SYNC EXTERNAL VALUE CHANGES
  // =========================================================

  useEffect(() => {
    if (!editor) return;

    const current = editor.getHTML();

    if (value !== current && value !== undefined) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  // =========================================================
  // KEEP EDITABLE STATE IN SYNC
  // =========================================================

  useEffect(() => {
    if (!editor) return;

    editor.setEditable(!disabled);
  }, [disabled, editor]);

  if (!editor) return null;

  return (
    <div className="rounded-md bg-white">
      {/* =====================================================
          TOOLBAR
      ===================================================== */}

      <div className="flex flex-wrap gap-2 p-2 bg-gray-50">
        {/* Bold */}
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            editor.chain().focus().toggleBold().run()
          }
          className={
            editor.isActive("bold")
              ? "font-bold text-purple-600"
              : ""
          }
        >
          B
        </button>

        {/* Italic */}
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            editor.chain().focus().toggleItalic().run()
          }
          className={
            editor.isActive("italic")
              ? "italic text-purple-600"
              : ""
          }
        >
          I
        </button>

        {/* Bullet List */}
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            editor.chain().focus().toggleBulletList().run()
          }
        >
          • List
        </button>

        {/* Ordered List */}
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            editor.chain().focus().toggleOrderedList().run()
          }
        >
          1. List
        </button>

        {/* H2 */}
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            editor
              .chain()
              .focus()
              .toggleHeading({ level: 2 })
              .run()
          }
          className={
            editor.isActive("heading", { level: 2 })
              ? "text-purple-600"
              : ""
          }
        >
          H2
        </button>

        {/* =====================================================
            SPACING / LINE BREAK
        ===================================================== */}

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            editor.chain().focus().setHardBreak().run();
          }}
          title="Insert spacing"
        >
          ↵ Space
        </button>
      </div>

      {/* =====================================================
          EDITOR
      ===================================================== */}

      <EditorContent
        editor={editor}
        className="
          p-4
          min-h-[200px]
          prose
          max-w-none

          [&_.ProseMirror]:outline-none

          [&_.ProseMirror_br]:content-['']
          [&_.ProseMirror_br]:block
          [&_.ProseMirror_br]:h-4

          [&_.ProseMirror_p]:mb-3
        "
      />
    </div>
  );
}