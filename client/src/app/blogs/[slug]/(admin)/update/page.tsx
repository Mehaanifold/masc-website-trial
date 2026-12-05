"use client";

import LoadingPage from "@/app/loading";
import NotFound from "@/app/not-found";
import BlogForm, { BlogData } from "@/components/blogs/BlogForm";
import axiosInstance from "@/services/axios";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const UpdateBlogPage = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState<BlogData | null>(null);
  const [fetching, setFetching] = useState(Boolean(slug));

  useEffect(() => {
    if (!slug) return;

    const getBlogData = async () => {
      try {
        const { data } = await axiosInstance.get(`/blogs/${slug}`);
        setBlog(data.blog);
      } catch (error: unknown) {
        console.error(error);
        setBlog(null);
      } finally {
        setFetching(false);
      }
    };

    getBlogData();
  }, [slug]);

  if (fetching) {
    return <LoadingPage />;
  }

  if (!blog) {
    return <NotFound />;
  }

  return (
    <main className="min-h-screen px-4 sm:px-6 py-20 text-neutral-900 dark:text-white">
      <BlogForm mode="update" initialData={blog} blogId={blog.slug} />
    </main>
  );
};

export default UpdateBlogPage;
