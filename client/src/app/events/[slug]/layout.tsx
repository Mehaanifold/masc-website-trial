import React, { ReactNode } from "react";
import { Metadata } from "next";
import { getEventBySlug } from "@/lib/events";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;

  try {
    const event = await getEventBySlug(slug);

    if (!event) {
      return {
        title: "Event Not Found",
        description: "Events organized by MASC.",
      };
    }

    return {
      title: event.title,
      description: event.description,

      alternates: {
        canonical: `/events/${event.slug}`,
      },

      authors: event.speakers.map((author) => ({
        name: author,
      })),

      openGraph: {
        type: "website",
        title: event.title,
        description: event.description,
        url: `/events/${event.slug}`,
        images: [
          {
            url: event.banner,
            width: 1200,
            height: 630,
            alt: event.title,
          },
        ],
      },
    };
  } catch {
    return {
      title: "Events | MASC",
      description: "Events organized by MASC.",
    };
  }
}

const DynamicEventsLayout = ({ children }: { children: ReactNode }) => {
  return children;
};

export default DynamicEventsLayout;
