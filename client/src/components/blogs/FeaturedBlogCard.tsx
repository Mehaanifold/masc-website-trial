"use client";

import dynamic from "next/dynamic";
import React, { useState } from "react";
import Link from "next/link";
import { Blog } from "@/app/blogs/[slug]/page";
import { Share2 } from "lucide-react";
import { useThemeStore } from "@/store/theme";

const SocialShareModal = dynamic(() => import("./SocialShareModal"), { ssr: false });

interface FeaturedBlogCardProps {
  blog: Blog;
}

export const FeaturedBlogCard: React.FC<FeaturedBlogCardProps> = ({ blog }) => {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  const formattedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <>
      <div className="featured-blog-card group relative block w-full p-6 sm:p-8 md:p-10 rounded-sm">
        <Link href={`/blogs/${blog.slug}`} className="absolute inset-0 z-0 cursor-target" />

        <div className="relative z-10 flex flex-col gap-4 pointer-events-none">
          {/* Header row: Tag & Date & Story Share Button */}
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-mono font-semibold tracking-widest uppercase text-[var(--feature-text)] border border-[var(--feature-line)] px-2.5 py-0.5 rounded-sm">
              <span>★</span>
              <span>FEATURED</span>
            </span>

            <div className="flex items-center gap-3">
              {formattedDate && (
                <span className={`font-mono text-xs ${isLight ? "text-neutral-500" : "text-neutral-400"}`}>
                  {formattedDate}
                </span>
              )}

              {/* Story / Share Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsShareOpen(true);
                }}
                className={`pointer-events-auto cursor-target p-1.5 rounded-sm hover:text-[var(--feature-text)] hover:bg-[var(--feature-bg)] transition-colors border border-transparent hover:border-[var(--feature-line)] flex items-center gap-1 text-[11px] font-mono ${
                  isLight ? "text-neutral-600" : "text-neutral-300"
                }`}
                title="Create Instagram Story / Social Card"
              >
                <Share2 size={13} />
                <span className="hidden sm:inline">Share Story</span>
              </button>
            </div>
          </div>

          {/* Sci-fi Display Title matching the rest of the site */}
          <h2
            className={`font-display text-xl sm:text-2xl md:text-3xl font-bold tracking-tight transition-colors leading-[1.25] ${
              isLight
                ? "text-neutral-900 group-hover:text-[var(--accent-text)]"
                : "text-white group-hover:text-[var(--accent-text)]"
            }`}
          >
            {blog.title}
          </h2>

          {/* Description */}
          {blog.description && (
            <p
              className={`font-body text-sm sm:text-base leading-relaxed max-w-[70ch] line-clamp-3 ${
                isLight ? "text-neutral-600" : "text-neutral-300"
              }`}
            >
              {blog.description}
            </p>
          )}

          {/* Footer row: Author & Read CTA */}
          <div className="flex items-center justify-between pt-3 mt-2 border-t border-[var(--feature-line)] text-xs">
            <span className={`font-mono ${isLight ? "text-neutral-600" : "text-neutral-400"}`}>
              By{" "}
              <span className={`font-semibold ${isLight ? "text-neutral-800" : "text-neutral-200"}`}>
                {blog.writtenBy || "MASC Member"}
              </span>
            </span>

            {/* Read Article CTA */}
            <span className="font-display uppercase tracking-wider text-[var(--accent)] group-hover:text-[var(--accent-hover)] transition-colors flex items-center gap-1">
              Read Article <span>→</span>
            </span>
          </div>
        </div>
      </div>

      {/* Social Media & Instagram Story Share Modal */}
      {isShareOpen && (
        <SocialShareModal
          blog={blog}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      )}
    </>
  );
};

export default FeaturedBlogCard;
