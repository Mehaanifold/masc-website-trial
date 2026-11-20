"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/services/axios";
import { toasty } from "@/components/ToastProvider";
import { safeCopyToClipboard } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

import { useUserStore } from "@/store/user";
import NotFound from "@/app/not-found";

const ImageToUrlTool = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [path, setPath] = useState<string>("misc");

  const allowedPaths = ["teams", "blogs", "events", "misc"];

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setUrl("");
  };

  const handleUpload = async () => {
    if (!image) {
      return toasty("Select an image first");
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("image", image);
      formData.append("path", path);

      const { data } = await axiosInstance.post("/image-to-url", formData);

      setUrl(data.url);

      const copied = await safeCopyToClipboard(data.url);
      toasty(copied ? "Uploaded & copied to clipboard" : "Uploaded successfully!");
    } catch (error: any) {
      toasty(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const { user } = useUserStore();

  if (user && user.role === "USER") {
    return <NotFound />;
  }

  return (
    <section className="w-[90vw] max-w-5xl mx-auto py-10 flex flex-col gap-8 mt-10 text-neutral-900 dark:text-white">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold uppercase text-neutral-900 dark:text-white">Image → URL</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">Upload an image and instantly get a public URL.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Preview */}
        <div className="cursor-target w-full md:w-64 h-64 border border-black/20 dark:border-white/20 rounded-sm overflow-hidden flex items-center justify-center shrink-0 bg-black/5 dark:bg-white/5">
          {preview ? (
            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm text-neutral-500 dark:text-neutral-400">No Image Selected</span>
          )}
        </div>

        {/* Controls */}
        <div className="flex-1 flex flex-col gap-5 w-full">
          <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            className="cursor-target border border-black/20 dark:border-white/20 rounded-sm p-2 text-sm text-neutral-900 dark:text-white file:mr-4 file:border-0 file:bg-transparent file:text-neutral-900 dark:file:text-white file:font-medium"
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Where Should This Image be Stored?
            </label>
            <div className="relative cursor-target group border border-black/20 dark:border-white/20 rounded-sm bg-black/5 dark:bg-white/5 focus-within:border-[var(--accent)] transition-colors">
              <select
                value={path}
                onChange={(e) => setPath(e.target.value)}
                name="path"
                id="path"
                className="w-full bg-transparent p-2.5 text-sm uppercase outline-none cursor-pointer text-neutral-900 dark:text-white appearance-none pr-8 font-mono"
              >
                {allowedPaths.map((paths) => (
                  <option key={paths} value={paths} className="bg-white dark:bg-[#090e1c] text-neutral-900 dark:text-white py-2">
                    {paths}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-neutral-500 dark:text-neutral-400 pointer-events-none group-hover:text-[var(--accent)] transition-colors" />
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={loading || !image}
            className="cursor-target px-8 py-2.5 bg-[var(--accent,#E5383B)] hover:bg-[var(--accent-hover)] text-white text-sm rounded-sm font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors shadow-sm"
          >
            {loading ? "Uploading..." : "Upload Image"}
          </button>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Generated URL</span>

            <input
              readOnly
              value={url}
              placeholder="URL will appear here..."
              className="border border-black/20 dark:border-white/20 rounded-sm p-2.5 bg-black/5 dark:bg-white/5 text-neutral-900 dark:text-white placeholder:text-neutral-500 outline-none text-sm font-mono"
            />
          </div>

          <button
            onClick={async () => {
              const copied = await safeCopyToClipboard(url);
              toasty(copied ? "Copied to clipboard!" : "Could not copy automatically");
            }}
            disabled={!url}
            className="cursor-target px-8 py-2.5 border border-black/20 dark:border-white/20 bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-neutral-900 dark:text-white text-sm rounded-sm font-semibold uppercase tracking-wider disabled:opacity-50 transition-colors"
          >
            Copy URL
          </button>
        </div>
      </div>
    </section>
  );
};

export default ImageToUrlTool;
