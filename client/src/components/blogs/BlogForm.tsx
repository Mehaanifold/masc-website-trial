"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import axiosInstance from "@/services/axios";
import { toasty } from "../ToastProvider";
import { safeCopyToClipboard } from "@/lib/utils";
import { useUserStore } from "@/store/user";
import NotFound from "@/app/not-found";
import LoadingPage from "@/app/loading";

const BlogEditor = dynamic(() => import("./BlogEditor").then((module) => module.BlogEditor), {
  ssr: false,
  loading: () => (
    <div className="min-h-40 p-4 text-xs font-mono text-neutral-500" aria-live="polite">
      Loading editor...
    </div>
  ),
});

export type BlogData = {
  title: string;
  bannerUrl: string;
  content: string;
  description: string;
  writtenBy: string;
  slug: string;
  createdAt?: string;
};

const DOCX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MAX_DOCX_SIZE = 10 * 1024 * 1024;
const DOCX_ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "p",
  "strong",
  "em",
  "u",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "br",
  "blockquote",
  "table",
  "tbody",
  "tr",
  "td",
];

const getUrlProtocol = (value: string) => {
  try {
    return new URL(value).protocol.toLowerCase();
  } catch {
    return "";
  }
};

const sanitizeImportedDocxHtml = async (html: string) => {
  const sourceDocument = new DOMParser().parseFromString(html, "text/html");
  const droppedMergedCells = Boolean(sourceDocument.querySelector("td[rowspan], td[colspan]"));
  const allowedTags = new Set(DOCX_ALLOWED_TAGS);
  const unsupportedTags = Array.from(
    new Set(
      Array.from(sourceDocument.body.querySelectorAll("*"))
        .map((element) => element.tagName.toLowerCase())
        .filter((tagName) => !allowedTags.has(tagName)),
    ),
  );
  const { default: DOMPurify } = await import("dompurify");
  const sanitizedHtml = DOMPurify.sanitize(sourceDocument.body.innerHTML, {
    ALLOWED_TAGS: DOCX_ALLOWED_TAGS,
    ALLOWED_ATTR: ["href", "src", "alt"],
    ALLOWED_URI_REGEXP: /^(?:(?:https?):|mailto:)/i,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
  const safeDocument = new DOMParser().parseFromString(sanitizedHtml, "text/html");

  safeDocument.querySelectorAll("*").forEach((element) => {
    const allowedAttributes =
      element.tagName === "A" ? ["href"] : element.tagName === "IMG" ? ["src", "alt"] : [];
    Array.from(element.attributes).forEach((attribute) => {
      if (!allowedAttributes.includes(attribute.name)) {
        element.removeAttribute(attribute.name);
      }
    });

    if (element.tagName === "A") {
      const href = element.getAttribute("href");
      if (href && !["http:", "https:", "mailto:"].includes(getUrlProtocol(href))) {
        element.removeAttribute("href");
      }
    }

    if (element.tagName === "IMG") {
      const src = element.getAttribute("src");
      if (!src || getUrlProtocol(src) !== "https:") {
        element.remove();
      }
    }
  });

  return {
    html: safeDocument.body.innerHTML,
    unsupportedTags,
    droppedMergedCells,
  };
};

type BlogFormProps = {
  mode: "create" | "update";
  initialData?: BlogData;
  blogId?: string;
};

export default function BlogForm({ mode, initialData, blogId }: BlogFormProps) {
  const router = useRouter();
  const { user } = useUserStore();

  const [blogContent, setBlogContent] = useState<BlogData>({
    title: initialData?.title ?? "",
    bannerUrl: initialData?.bannerUrl ?? "",
    content: initialData?.content ?? "",
    description: initialData?.description ?? "",
    writtenBy: initialData?.writtenBy ?? "",
    slug: initialData?.slug ?? "",
  });

  const [preview, setPreview] = useState(initialData?.bannerUrl ?? "");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [importingDocx, setImportingDocx] = useState(false);
  const [docxImportNotice, setDocxImportNotice] = useState("");
  const [submitError, setSubmitError] = useState("");
  const docxInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const updateField = <K extends keyof BlogData>(field: K, value: BlogData[K]) => {
    setBlogContent((prev) => ({
      ...prev,
      [field]: value,
    }));
    setSubmitError("");
  };

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setPreview(URL.createObjectURL(file));
    updateField("bannerUrl", "");

    try {
      setUploadingImage(true);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("path", "blogs");

      const { data } = await axiosInstance.post("/image-to-url", formData, { withCredentials: true });

      updateField("bannerUrl", data.url);
      setPreview(data.url);

      const copied = await safeCopyToClipboard(data.url);
      toasty(copied ? "Uploaded & copied to clipboard" : "Uploaded successfully!");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toasty(err.response?.data?.message ?? "Upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async () => {
    const validationErrors: string[] = [];
    if (!blogContent.title.trim()) validationErrors.push("Title is required.");
    if (blogContent.title.length > 255) validationErrors.push("Title must be 255 characters or fewer.");
    if (!blogContent.description.trim()) validationErrors.push("Description is required.");
    if (!blogContent.writtenBy.trim()) validationErrors.push("Author name is required.");
    if (!blogContent.bannerUrl.trim()) {
      validationErrors.push("Banner image is required.");
    } else {
      try {
        new URL(blogContent.bannerUrl);
      } catch {
        validationErrors.push("Banner image must be a valid URL.");
      }
    }

    const contentDocument = new DOMParser().parseFromString(blogContent.content, "text/html");
    const hasContent =
      Boolean(contentDocument.body.textContent?.replace(/\u00a0/g, " ").trim()) ||
      Boolean(contentDocument.body.querySelector("img, .ql-formula, table"));
    if (!hasContent) validationErrors.push("Blog content is required.");

    if (validationErrors.length > 0) {
      setSubmitError(`Please complete the form before publishing: ${validationErrors.join(" ")}`);
      return;
    }

    try {
      setLoading(true);
      setSubmitError("");

      const response =
        mode === "create"
          ? await axiosInstance.post("/blogs", blogContent, {
              withCredentials: true,
            })
          : await axiosInstance.patch(`/blogs/${blogId}`, blogContent, { withCredentials: true });

      toasty(mode === "create" ? "Blog published!" : "Blog updated!");
      router.push(`/blogs/${response.data.blog.slug}`);
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string; errors?: { path: string; message: string }[] } };
      };
      if (err.response?.data?.errors && err.response.data.errors.length > 0) {
        setSubmitError(
          `Please correct the following: ${err.response.data.errors
            .map((item) => `${item.path}: ${item.message}`)
            .join(" ")}`,
        );
        return;
      }
      setSubmitError(err.response?.data?.message ?? "Failed to save blog. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRichTextImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("path", "blogs");

    try {
      const { data } = await axiosInstance.post("/image-to-url", formData, {
        withCredentials: true,
      });

      return data.url;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toasty(err.response?.data?.message ?? "Image upload failed");
      throw error;
    }
  };

  const handleDocxImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";

    if (!file) return;
    setDocxImportNotice("");

    if (!file.name.toLowerCase().endsWith(".docx")) {
      setDocxImportNotice("Choose a .docx file. Older .doc files are not supported.");
      return;
    }

    if (file.type.toLowerCase() !== DOCX_MIME_TYPE) {
      setDocxImportNotice("This file has an unexpected type. Choose a valid .docx document.");
      return;
    }

    if (file.size > MAX_DOCX_SIZE) {
      setDocxImportNotice("The .docx file must be 10 MB or smaller.");
      return;
    }

    setImportingDocx(true);
    setDocxImportNotice("Checking document...");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const signature = new Uint8Array(arrayBuffer, 0, Math.min(arrayBuffer.byteLength, 4));
      const isZip =
        signature.length === 4 &&
        signature[0] === 0x50 &&
        signature[1] === 0x4b &&
        signature[2] === 0x03 &&
        signature[3] === 0x04;

      if (!isZip) {
        setDocxImportNotice("This file is not a valid .docx document.");
        return;
      }

      if (blogContent.content.trim() && !window.confirm("Replace the current blog content with this document?")) {
        setDocxImportNotice("Import cancelled; your current content was kept.");
        return;
      }

      setDocxImportNotice("Converting document and uploading embedded images...");
      const { default: mammoth } = await import("mammoth");
      let failedImageUploads = 0;
      let imageCount = 0;

      const result = await mammoth.convertToHtml(
        { arrayBuffer },
        {
          externalFileAccess: false,
          styleMap: [
            "p[style-name='Heading 1'] => h1:fresh",
            "p[style-name='Heading 2'] => h2:fresh",
            "p[style-name='Heading 3'] => h3:fresh",
            "u => u",
          ],
          convertImage: mammoth.images.imgElement(async (image) => {
            try {
              if (!image.contentType.startsWith("image/")) {
                throw new Error("Unsupported embedded image type");
              }

              const imageBuffer = await image.readAsArrayBuffer();
              const extension = image.contentType.split("/")[1]?.split("+")[0]?.replace(/[^a-z0-9]/gi, "") || "bin";
              const imageFile = new File([imageBuffer], `docx-image-${++imageCount}.${extension}`, {
                type: image.contentType,
              });
              const formData = new FormData();
              formData.append("image", imageFile);
              formData.append("path", "blogs");

              const { data } = await axiosInstance.post<{ url?: string }>("/image-to-url", formData, {
                withCredentials: true,
              });
              if (!data.url || getUrlProtocol(data.url) !== "https:") {
                throw new Error("Image upload did not return an HTTPS URL");
              }

              return { src: data.url };
            } catch {
              failedImageUploads += 1;
              return { src: "" };
            }
          }),
        },
      );

      const sanitized = await sanitizeImportedDocxHtml(result.value);
      if (sanitized.html.includes("data:image/")) {
        throw new Error("Converted content still contains an embedded image instead of an uploaded URL.");
      }

      updateField("content", sanitized.html);
      const notices = result.messages.map((message) => message.message);
      if (sanitized.unsupportedTags.length > 0) {
        notices.push(`Unsupported elements were stripped: ${sanitized.unsupportedTags.join(", ")}.`);
      }
      if (failedImageUploads > 0) {
        notices.push(`${failedImageUploads} embedded image(s) could not be uploaded and were skipped.`);
      }
      if (sanitized.droppedMergedCells) {
        notices.push("Merged table cells were imported as regular cells.");
      }

      setDocxImportNotice(
        notices.length > 0
          ? `Imported with notes: ${notices.join(" ")}`
          : "DOCX imported. Review the content before publishing.",
      );
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An unexpected error occurred.";
      setDocxImportNotice(`Could not import this .docx file: ${message}`);
    } finally {
      setImportingDocx(false);
    }
  };

  if (!user) {
    return <LoadingPage />;
  }

  if (!["ADMIN", "ORGANIZOR"].includes(user.role)) {
    return <NotFound />;
  }

  const inputBaseClass =
    "w-full bg-transparent border-b-2 border-black/20 dark:border-white/20 focus:border-[var(--accent)] py-1.5 outline-none text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 transition-colors";

  const labelBaseClass = "mb-2 block text-xs uppercase tracking-widest text-neutral-600 dark:text-neutral-400 font-display";

  return (
    <div className="mx-auto mt-6 w-full max-w-5xl space-y-8 text-neutral-900 dark:text-white">
      <header className="flex items-end justify-between gap-6 border-b border-black/15 dark:border-white/15 pb-6">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.3em] text-neutral-500 dark:text-neutral-400 font-mono">
            MASC / BLOG
          </p>

          <h1 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight text-neutral-900 dark:text-white">
            {mode === "create" ? "Create New Blog" : "Edit Blog"}
          </h1>

          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {mode === "create" ? "Share something worth knowing." : "Update your article."}
          </p>
        </div>
      </header>

      <section className="space-y-6">
        <div>
          <label className={labelBaseClass}>Title</label>

          <input
            value={blogContent.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="Enter your blog title..."
            className={`${inputBaseClass} text-xl md:text-2xl font-display`}
          />
        </div>

        {/* WRITTEN BY */}
        <div>
          <label className={labelBaseClass}>Written By</label>

          <input
            value={blogContent.writtenBy}
            onChange={(event) => updateField("writtenBy", event.target.value)}
            placeholder="Enter Author Name..."
            className={`${inputBaseClass} text-base md:text-lg`}
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className={labelBaseClass}>Description</label>

          <textarea
            rows={3}
            value={blogContent.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="Enter your blog description..."
            className={`${inputBaseClass} text-base md:text-lg resize-y`}
          />
        </div>

        {/* BANNER IMAGE */}
        <div className="space-y-4 border-b border-black/15 dark:border-white/15 pb-6">
          <label className={labelBaseClass}>Banner Image</label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              disabled={uploadingImage}
              className="w-full flex-1 cursor-pointer text-sm text-neutral-700 dark:text-neutral-300 file:mr-4 file:py-1.5 file:px-4 file:rounded-sm file:border file:border-black/20 dark:file:border-white/20 file:text-xs file:font-display file:uppercase file:tracking-wider file:bg-black/5 dark:file:bg-white/10 file:text-neutral-900 dark:file:text-white hover:file:border-[var(--accent)]"
            />
            {uploadingImage && (
              <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent-text)]">
                Uploading...
              </span>
            )}
          </div>

          <input
            name="bannerUrl"
            placeholder="Paste Banner URL here"
            value={blogContent.bannerUrl}
            onChange={(e) => {
              const val = e.target.value;
              updateField("bannerUrl", val);
              setPreview(val);
            }}
            className={`${inputBaseClass} text-sm md:text-base font-mono`}
          />

          {preview && (
            <div className="overflow-hidden rounded-sm border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5">
              <img
                src={preview}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
                }}
                alt="Banner preview"
                className="h-64 w-full object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <label className={labelBaseClass}>Content</label>

          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
              Rich Text
            </span>
            <button
              type="button"
              onClick={() => docxInputRef.current?.click()}
              disabled={importingDocx}
              className="cursor-target border border-black/20 dark:border-white/20 px-3 py-1.5 text-[10px] uppercase font-display tracking-wider text-neutral-700 dark:text-neutral-300 hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importingDocx ? "Importing..." : "Import .docx"}
            </button>
            <input
              ref={docxInputRef}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleDocxImport}
              disabled={importingDocx}
              className="sr-only"
            />
          </div>
        </div>

        {docxImportNotice && (
          <p className="mb-3 text-xs text-neutral-600 dark:text-neutral-400" role="status" aria-live="polite">
            {docxImportNotice}
          </p>
        )}

        <div className="masc-blog-editor relative rounded-sm border border-black/20 dark:border-white/20 bg-white/70 dark:bg-[#040816]/80">
          <BlogEditor
            value={blogContent.content}
            onChange={(value) => updateField("content", value)}
            onImageUpload={handleRichTextImageUpload}
          />
        </div>
      </section>

      <div className="flex items-center justify-between border-t border-black/15 dark:border-white/15 pt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="cursor-target px-4 py-2 text-xs md:text-sm uppercase font-display tracking-wider text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || uploadingImage || importingDocx}
          className="cursor-target border border-black/20 dark:border-white/20 hover:border-[var(--accent)] hover:shadow-[var(--btn-glow)] px-6 py-2.5 text-xs md:text-sm uppercase font-display tracking-wider text-neutral-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Saving..." : mode === "create" ? "Publish Blog" : "Save Changes"}
        </button>
      </div>

      {submitError && (
        <p
          className="border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          role="alert"
          aria-live="assertive"
        >
          {submitError}
        </p>
      )}
    </div>
  );
}
