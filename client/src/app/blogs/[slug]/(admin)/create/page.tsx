"use client";

import BlogForm from "@/components/blogs/BlogForm";

export default function CreateBlogPage() {
  return (
    <main className="min-h-screen px-4 sm:px-6 py-20 text-neutral-900 dark:text-white">
      <BlogForm mode="create" />
    </main>
  );
}
