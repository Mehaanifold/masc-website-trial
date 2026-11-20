"use client";

import BlogPreview from "@/components/blogs/BlogPreview";
import FeaturedBlogCard from "@/components/blogs/FeaturedBlogCard";
import LoadingPage from "../loading";
import axiosInstance from "@/services/axios";
import { Blog } from "./[slug]/page";
import { useEffect, useState } from "react";
import { useLoadingStore } from "@/store/loading";

const BlogPage = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [blogsOfMonth, setBlogsOfMonth] = useState<Blog[]>([]);

  const { loading, setLoading } = useLoadingStore();

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const { data } = await axiosInstance.get("/blogs");
        setBlogs(data.blogs || []);
        setBlogsOfMonth(data.blogOfTheMonth || []);
      } catch (error: any) {
        setBlogs([]);
        setBlogsOfMonth([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <main className="min-h-[80vh] flex flex-col justify-center items-center md:px-10 mt-10">
      {/* Blog of the Month Featured Section */}
      {blogsOfMonth && blogsOfMonth.length > 0 ? (
        <section className="w-full flex flex-col justify-center items-center mt-8 mb-10">
          {/* Top Thin Strip with Display Tracked Heading */}
          <div
            className="w-full border-y px-6 py-3.5 flex items-center justify-between"
            style={{
              backgroundColor: "var(--feature-bg)",
              borderColor: "var(--feature-line)",
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="text-xs sm:text-sm font-display font-bold tracking-[0.2em] uppercase"
                style={{ color: "var(--feature-text)" }}
              >
                Blog Of The Month
              </span>
            </div>

            <span
              className="text-[11px] font-mono tracking-widest uppercase opacity-75 hidden sm:inline"
              style={{ color: "var(--feature-text)" }}
            >
              Curated Selection
            </span>
          </div>

          {/* Featured Cards Container Below the Strip */}
          <div className="w-full max-w-5xl px-4 sm:px-6 pt-6 flex flex-col gap-6">
            {blogsOfMonth.map((blog) => (
              <FeaturedBlogCard key={blog._id} blog={blog} />
            ))}
          </div>
        </section>
      ) : null}

      {/* All Blogs Feed */}
      <section className="w-full flex flex-col items-center">
        {blogs && blogs.length > 0 ? (
          blogs.map((blog) => (
            <BlogPreview key={blog._id} blogContent={blog} />
          ))
        ) : (
          <div className="py-16 text-center">
            <p className="text-sm font-mono text-neutral-500 uppercase tracking-widest">No blogs published yet</p>
          </div>
        )}
      </section>
    </main>
  );
};

export default BlogPage;
