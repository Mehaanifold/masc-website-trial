"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import * as motion from "motion/react-client";
import { Blog } from "@/app/blogs/[slug]/page";
import { Share2 } from "lucide-react";
import { useThemeStore } from "@/store/theme";

const SocialShareModal = dynamic(() => import("./SocialShareModal"), { ssr: false });

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

const rowVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const BlogPreview = ({ blogContent }: { blogContent: Blog }) => {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  return (
    <>
      <section className="w-[95%] border-black my-2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="w-full"
        >
          <motion.div
            key={blogContent.createdAt}
            variants={rowVariants}
            whileHover="hover"
            className="group relative w-full border-b border-black/15 dark:border-white/15 "
          >
            <motion.div
              variants={{
                hover: {
                  x: 8,
                  transition: {
                    duration: 0.66,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
              className="flex items-center gap-4 py-4"
            >
              {/* TITLE */}
              <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                <Link href={`/blogs/${blogContent.slug}`}>
                  <h1
                    className={`text-lg md:text-2xl font-display select-none cursor-target md:px-3 transition-colors ${
                      isLight
                        ? "text-neutral-900 group-hover:text-[var(--accent-text)]"
                        : "text-white group-hover:text-[var(--accent-text)]"
                    }`}
                  >
                    {blogContent.title}
                  </h1>
                </Link>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col justify-start items-start md:items-end">
                    <span className={`text-xs font-mono ${isLight ? "text-neutral-600" : "text-neutral-400"}`}>
                      {blogContent.writtenBy}
                    </span>
                    <span className={`hidden md:flex text-xs font-mono ${isLight ? "text-neutral-500" : "text-neutral-400"}`}>
                      {new Date(blogContent.createdAt!).toDateString()}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsShareOpen(true);
                    }}
                    className={`cursor-target p-1.5 rounded-sm hover:text-[var(--accent-text)] transition-colors ${
                      isLight
                        ? "text-neutral-500 hover:bg-neutral-100"
                        : "text-neutral-400 hover:bg-neutral-800"
                    }`}
                    title="Share Instagram Story Template"
                  >
                    <Share2 size={15} />
                  </button>
                </div>
              </div>
            </motion.div>

            {blogContent.bannerUrl && (
              <Link
                href={`/blogs/${blogContent.slug}`}
                className={`mb-4 block overflow-hidden rounded-sm border ${
                  isLight ? "border-black/10" : "border-white/10"
                }`}
              >
                <img
                  src={blogContent.bannerUrl}
                  alt={blogContent.title}
                  width={1200}
                  height={525}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/7] max-h-[360px] w-full object-cover"
                />
              </Link>
            )}

            <p
              className={`font-body text-wrap mb-3 text-xs md:text-sm leading-relaxed md:px-3 max-w-[65ch] ${
                isLight ? "text-neutral-600" : "text-neutral-300"
              }`}
            >
              {blogContent.description.length > 500
                ? blogContent.description.slice(0, 500) + "..."
                : blogContent.description}
            </p>

            {/* HOVER LINE */}
            <motion.div
              initial={{ scaleX: 0 }}
              variants={{
                hover: {
                  scaleX: 1,
                  transition: {
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  },
                },
              }}
              className="absolute bottom-0 left-0 h-[2px] w-full origin-left"
              style={{ backgroundColor: "var(--accent, #E5383B)" }}
            />
          </motion.div>
        </motion.div>
      </section>

      {isShareOpen && (
        <SocialShareModal
          blog={blogContent}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      )}
    </>
  );
};

export default BlogPreview;
