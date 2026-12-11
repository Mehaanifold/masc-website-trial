"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import NotFound from "@/app/not-found";
import axiosInstance from "@/services/axios";

import AdminBlogOptions from "@/components/blogs/AdminBlogOptions";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toasty } from "@/components/ToastProvider";
import { useLoadingStore } from "@/store/loading";
import LoadingPage from "@/app/loading";
import { useUserStore } from "@/store/user";
import { CiStar } from "react-icons/ci";
import { FaStar } from "react-icons/fa";
import { Share2 } from "lucide-react";

const SocialShareModal = dynamic(() => import("@/components/blogs/SocialShareModal"), { ssr: false });

const BlogReadOnly = dynamic(
  () => import("@/components/blogs/BlogReadOnly").then((module) => module.BlogReadOnly),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-32 text-xs font-mono text-neutral-500" aria-live="polite">
        Loading blog content...
      </div>
    ),
  },
);

export type Blog = {
  _id: string;
  title: string;
  slug: string;
  likes: number;
  likedBy: string[];
  blogOfMonth: boolean;
  content: string;
  bannerUrl: string;
  description: string;
  writtenBy: string;
  createdAt: string;
  updatedAt: string;
};

const BlogPage = () => {
  const params = useParams();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const { loading, setLoading } = useLoadingStore();

  const { user, isAuth } = useUserStore();

  useEffect(() => {
    const fetchBlog = async () => {
      setLoading(true);
      try {
        const { data } = await axiosInstance.get(`/blogs/${params.slug}`);
        setBlog(data.blog);
      } catch (error: any) {
        toasty(error.response?.data?.message || "Failed to Fetch Blog");
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [params.slug]);

  const likeBlog = async () => {
    if (!isAuth || !user) {
      toasty("Login to like this blog");
      return;
    }

    try {
      const { data } = await axiosInstance.post(`/blogs/${blog?.slug}/like`, {}, { withCredentials: true });
      setBlog(data.blog);
      toasty(data.message);
    } catch {
      toasty("failed to like blog");
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  if (!blog) {
    return <NotFound />;
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden">
      {/* Header */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-16 md:px-10 md:pt-24">
        <div className="mb-4 flex text-sm items-center justify-between w-full gap-3 text-[10px] uppercase tracking-[0.3em] text-slate-500">
          <h3>
            <span>MASC</span>
            <span>/</span>
            <span>Blog</span>
          </h3>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Story / Share Button */}
            <button
              type="button"
              onClick={() => setIsShareOpen(true)}
              className="cursor-target flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-black/15 dark:border-white/15 hover:border-[var(--accent)] hover:text-[var(--accent-text)] dark:hover:text-[var(--accent-hover)] text-xs font-display uppercase tracking-wider transition-all"
              title="Share to Instagram Story or Social Media"
            >
              <Share2 size={13} />
              <span className="hidden sm:inline">Share Story</span>
            </button>

            <span onClick={likeBlog} className="flex justify-center items-center gap-x-1 cursor-target">
              {blog.likedBy.some((id) => id.toString() === user?._id) ? (
                <FaStar size={26} fill="gold" />
              ) : (
                <CiStar size={28} />
              )}
              <span className="w-6 shrink-0 text-base text-gray-400">{blog.likes || 0}</span>
            </span>
          </div>
        </div>

        <h1 className="max-w-6xl text-lg md:text-5xl font-medium leading-[1.2] tracking-tight">{blog.title}</h1>

        <div className="mt-4 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-slate-500">
          <span>
            {new Date(blog.createdAt!).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "2-digit",
            })}
          </span>

          <span className="h-1 w-1 rounded-full bg-neutral-400 dark:bg-neutral-600" />

          <span>{blog.writtenBy}</span>
        </div>

        {blog.bannerUrl && (
          <Image
            src={blog.bannerUrl}
            alt={blog.title}
            width={1200}
            height={630}
            unoptimized
            className="mt-6 h-auto w-full rounded-sm"
          />
        )}
      </section>

      {/* Content */}
      <section className="mx-auto w-full max-w-6xl p-6 text-xs md:text-lg">
        <BlogReadOnly value={blog.content} />
      </section>

      {/* Footer metadata */}
      <section className="mx-auto w-full max-w-6xl border-t border-black/15 dark:border-white/15 px-6 py-8 md:px-10">
        <div className="hidden md:flex flex-row gap-3 justify-between text-xs md:text-[10px] uppercase tracking-[0.25em] text-slate-500">
          <span>MASC / BLOG</span>
          <span>{blog.slug}</span>
        </div>
        <AdminBlogOptions slug={params.slug as string} />
      </section>

      {/* Social Media & Instagram Story Share Modal */}
      {blog && isShareOpen && (
        <SocialShareModal
          blog={blog}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      )}
    </main>
  );
};

export default BlogPage;
