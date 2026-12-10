"use client";

import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toasty } from "../ToastProvider";
import axiosInstance from "@/services/axios";
import { TypingAnimation } from "../ui/typing-animation";
import { Blog } from "@/app/blogs/[slug]/page";
import { useThemeStore } from "@/store/theme";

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

const elements = [
  "Blogs for Nerds",
  "Read something worth thinking about.",
  "Feed your curiosity, one article at a time.",
  "There's always something new to read?",
];

const BlogSection = () => {
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const { data } = await axiosInstance.get("/blogs");
        setBlogs(data?.blogs?.slice(0, 5) || []);
      } catch (error: any) {
        setBlogs([]);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <section
      className={`min-h-0 pt-8 pb-12 md:py-14 md:min-h-[75vh] w-screen px-5 md:px-10 flex flex-col bg-transparent transition-colors duration-300 ${isLight ? "text-neutral-900" : "text-white"
        }`}
    >
      <div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold">
          <TypingAnimation
            words={elements}
            blinkCursor={true}
            pauseDelay={2000}
            as="span"
            loop
            className={`uppercase text-2xl md:text-4xl select-none font-display font-bold tracking-tight ${isLight ? "text-neutral-900" : "text-white"
              }`}
          />
        </h1>

        <p
          className={`hidden md:block mt-2 text-sm max-w-[65ch] font-body leading-relaxed ${isLight ? "text-neutral-600" : "text-neutral-400"
            }`}
        >
          Ideas, insights, and stories from MASC. Explore what we're learning, building, and thinking about.
        </p>
      </div>

      {/* BLOG LIST */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="w-full mt-8"
      >
        {blogs.map((blog, index) => (
          <motion.div
            onClick={() => router.push(`/blogs/${blog.slug}`)}
            key={blog._id}
            variants={rowVariants}
            whileHover="hover"
            className={`group relative w-full overflow-hidden cursor-pointer border-b transition-colors ${isLight ? "border-black/10 hover:bg-black/[0.02]" : "border-white/10 hover:bg-white/[0.02]"
              }`}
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
              className="flex items-center gap-4 py-5 px-3 md:py-6"
            >
              {/* NUMBER */}
              <span
                className={`w-8 shrink-0 text-sm md:text-base font-mono transition-colors text-neutral-500 group-hover:text-[var(--accent-text)]`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              {blog.bannerUrl && (
                <img
                  src={blog.bannerUrl}
                  alt={blog.title}
                  width={160}
                  height={90}
                  loading="lazy"
                  decoding="async"
                  className={`h-12 w-20 shrink-0 rounded-sm border object-cover md:h-16 md:w-28 ${
                    isLight ? "border-black/10" : "border-white/10"
                  }`}
                />
              )}

              {/* TITLE */}
              <h2
                className={`cursor-target w-full leading-tight text-sm md:text-xl font-display select-none transition-colors ${isLight
                  ? "text-neutral-900 group-hover:text-[var(--accent-text)]"
                  : "text-white group-hover:text-[var(--accent)]"
                  }`}
              >
                {blog.title}
              </h2>

              {/* ARROW */}
              <motion.span
                variants={{
                  hover: {
                    rotate: 180,
                    transition: {
                      duration: 0.3,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  },
                }}
                className={`text-xl md:text-2xl transition-colors ${isLight
                  ? "text-neutral-500 group-hover:text-neutral-900"
                  : "text-neutral-400 group-hover:text-white"
                  }`}
              >
                <ArrowLeft size={28} />
              </motion.span>
            </motion.div>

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
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8 flex justify-end"
      >
        <Link
          href="/blogs"
          className={`cursor-target flex items-center gap-2 text-xs sm:text-sm font-display tracking-wider uppercase transition-colors ${isLight ? "text-neutral-700 hover:text-black" : "text-neutral-300 hover:text-white"
            }`}
        >
          <span
            className={`border-b pb-1 transition-colors ${isLight ? "border-black/20 hover:border-black" : "border-white/20 hover:border-white"
              }`}
          >
            Read our catalogue →
          </span>
        </Link>
      </motion.div>
    </section>
  );
};

export default BlogSection;
