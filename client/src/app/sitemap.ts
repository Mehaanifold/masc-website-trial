import axiosInstance from "@/services/axios";
import type { MetadataRoute } from "next";
import { Blog } from "./blogs/[slug]/page";
import { EventType } from "./events/create/page";

const BASE_URL = process.env.NEXT_PUBLIC_CLIENT_URL || "https://masc-apsit.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let blogs: Blog[] = [];
  let events: EventType[] = [];

  try {
    const [b, e] = await Promise.all([
      axiosInstance.get("/blogs").then((res) => res.data?.blogs || []),
      axiosInstance.get("/events").then((res) => res.data?.events || []),
    ]);
    blogs = Array.isArray(b) ? b : [];
    events = Array.isArray(e) ? e : [];
  } catch {
    blogs = [];
    events = [];
  }

  const blogUrls: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${BASE_URL}/blogs/${blog.slug}`,
    lastModified: blog.updatedAt,
    images: [blog.bannerUrl],
  }));

  const eventUrls: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${BASE_URL}/events/${event.slug}`,
    lastModified: event.updatedAt,
    images: [event.banner],
  }));

  return [
    // STATIC PAGES
    {
      url: BASE_URL,
      lastModified: new Date(),
    },

    {
      url: `${BASE_URL}/blogs`,
      lastModified: new Date(),
    },
    {
      url: `${BASE_URL}/blogs`,
      lastModified: new Date(),
    },
    {
      url: `${BASE_URL}/events`,
      lastModified: new Date(),
    },

    {
      url: `${BASE_URL}/events`,
      lastModified: new Date(),
    },

    // DYNAMIC PAGES
    ...blogUrls,
    ...eventUrls,
  ];
}
