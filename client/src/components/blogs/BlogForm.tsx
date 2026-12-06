"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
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
    if (!blogContent.bannerUrl) {
      toasty("Upload or paste a banner image URL first");
      return;
    }

    try {
      setLoading(true);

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
        err.response.data.errors.forEach((e) => toasty(`${e.path}, ${e.message}`));
        return;
      }
      toasty(err.response?.data?.message ?? "Failed to save blog");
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

          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            Rich Text
          </span>
        </div>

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
          disabled={loading || uploadingImage || !blogContent.bannerUrl}
          className="cursor-target border border-black/20 dark:border-white/20 hover:border-[var(--accent)] hover:shadow-[var(--btn-glow)] px-6 py-2.5 text-xs md:text-sm uppercase font-display tracking-wider text-neutral-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/5 rounded-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Saving..." : mode === "create" ? "Publish Blog" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
