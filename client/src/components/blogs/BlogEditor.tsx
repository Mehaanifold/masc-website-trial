"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ensureKatexRegistered } from "./registerKatex";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "katex/dist/katex.min.css";

ensureKatexRegistered();

type BlogEditorProps = {
  value: string;
  onChange: (value: string) => void;
  onImageUpload: (file: File) => Promise<string>;
  placeholder?: string;
};

const formats = [
  "header",
  "bold",
  "italic",
  "underline",
  "list",
  "blockquote",
  "code-block",
  "link",
  "image",
  "align",
  "formula",
  "table",
];

export function BlogEditor({ value, onChange, onImageUpload, placeholder = "Write something..." }: BlogEditorProps) {
  const quillRef = useRef<ReactQuill>(null);

  const [imageDialog, setImageDialog] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  // Clean pasted external website styles (inline colors, backgrounds, fonts, sizes)
  // so pasted articles seamlessly inherit MASC light/dark theme styling.
  useEffect(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const clipboard = editor.getModule("clipboard") as {
      addMatcher?: (
        selector: number | string,
        matcher: (node: Node, delta: { ops: Array<{ attributes?: Record<string, unknown> }> }) => unknown,
      ) => void;
    };

    if (!clipboard?.addMatcher) return;

    const stripExternalStyles = (
      _node: Node,
      delta: { ops: Array<{ attributes?: Record<string, unknown> }> },
    ) => {
      if (Array.isArray(delta?.ops)) {
        for (const op of delta.ops) {
          if (op.attributes) {
            delete op.attributes.color;
            delete op.attributes.background;
            delete op.attributes.font;
            delete op.attributes.size;
          }
        }
      }
      return delta;
    };

    clipboard.addMatcher(Node.ELEMENT_NODE, stripExternalStyles);
  }, []);

  const insertImage = (url: string) => {
    const editor = quillRef.current?.getEditor();

    if (!editor || !url.trim()) return;

    const range = editor.getSelection(true);

    editor.insertEmbed(range.index, "image", url.trim());
    editor.setSelection(range.index + 1);

    setImageUrl("");
    setImageDialog(false);
  };

  const handleImageUrl = () => {
    insertImage(imageUrl);
  };

  const handleImageUpload = () => {
    const input = document.createElement("input");

    input.type = "file";
    input.accept = "image/*";

    input.onchange = async () => {
      const file = input.files?.[0];

      if (!file) return;

      try {
        setUploading(true);

        const url = await onImageUpload(file);

        insertImage(url);
      } catch (error: unknown) {
        console.error("Image upload failed:", error);
      } finally {
        setUploading(false);
      }
    };

    input.click();
  };

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["blockquote", "code-block", "formula"],
          ["link", "image"],
          [{ align: [] }],
          ["clean"],
        ],
        handlers: {
          image: () => setImageDialog(true),
        },
      },
      table: true,
      clipboard: {
        matchVisual: false,
      },
    }),
    [],
  );

  return (
    <>
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
      />

      {imageDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-md border border-black/15 dark:border-white/15 bg-white dark:bg-[#0b1020] text-neutral-900 dark:text-white p-6 shadow-xl">
            <h2 className="mb-5 text-lg font-display font-semibold uppercase tracking-wide">Insert Image</h2>

            <div className="space-y-3">
              {/* Upload */}
              <button
                type="button"
                onClick={handleImageUpload}
                disabled={uploading}
                className="w-full rounded-sm border border-black/15 dark:border-white/15 p-4 text-left transition hover:bg-black/5 dark:hover:bg-white/5 hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <p className="font-medium">{uploading ? "Uploading..." : "Upload Image"}</p>

                <p className="text-sm text-neutral-500 dark:text-neutral-400">Choose an image from your device</p>
              </button>

              {/* URL */}
              <div className="rounded-sm border border-black/15 dark:border-white/15 p-4">
                <p className="mb-2 font-medium">Insert from URL</p>

                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleImageUrl();
                    }
                  }}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-sm border border-black/20 dark:border-white/20 bg-transparent px-3 py-2 text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 outline-none focus:border-[var(--accent)]"
                />

                <button
                  type="button"
                  onClick={handleImageUrl}
                  disabled={!imageUrl.trim()}
                  className="mt-3 rounded-sm border border-black/20 dark:border-white/20 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-4 py-2 text-xs font-display uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Insert Image
                </button>
              </div>

              {/* Cancel */}
              <button
                type="button"
                onClick={() => {
                  setImageDialog(false);
                  setImageUrl("");
                }}
                className="w-full py-2 text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
