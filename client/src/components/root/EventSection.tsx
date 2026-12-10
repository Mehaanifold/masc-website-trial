"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { EventType } from "@/app/events/create/page";
import axiosInstance from "@/services/axios";
import { TypingAnimation } from "../ui/typing-animation";
import { useThemeStore } from "@/store/theme";
const EventSection = () => {
  const [events, setEvents] = useState<EventType[]>([]);
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  useEffect(() => {
    const getEvents = async () => {
      try {
        const { data }: { data: { events: EventType[] } } = await axiosInstance.get(`/events`);
        setEvents(data?.events?.slice(0, 5) || []);
      } catch {
        setEvents([]);
      }
    };

    getEvents();
  }, []);

  const elements = [
    "Upcoming Events!!",
    "Discover what's happening next.",
    "Workshops, competitions, and experiments.",
    "Learn something. Build something.",
    "Your next curiosity starts here.",
  ];

  return (
    <section
      className={`min-h-0 md:min-h-[75vh] w-screen flex flex-col justify-start items-start px-5 md:px-10 pt-8 pb-6 md:py-12 bg-transparent transition-colors duration-300 border-b ${
        isLight ? "border-black/12 text-neutral-900" : "border-white/10 text-white"
      }`}
    >
      <TypingAnimation
        words={elements}
        startOnView={false}
        blinkCursor={true}
        pauseDelay={2000}
        as="h1"
        loop
        className={`text-2xl sm:text-3xl md:text-4xl font-display font-bold uppercase tracking-tight min-h-[1.5em] ${
          isLight ? "text-neutral-900" : "text-white"
        }`}
      />
      <p
        className={`hidden md:flex mt-2 text-sm max-w-[65ch] font-body leading-relaxed ${
          isLight ? "text-neutral-600" : "text-neutral-400"
        }`}
      >
        Workshops, competitions, talks, and more. See what's happening at MASC and find something worth being part of.
      </p>
      <section className="h-full w-full">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 lg:grid-cols-4 xl:grid-cols-5 pt-8">
          {events &&
            events.map((event, i) => (
              <div
                key={i}
                className={`aspect-[3/4] overflow-hidden transition-all duration-250 h-full w-full items-center justify-center flex flex-col rounded-sm border ${
                  i == 4 ? "md:hidden" : ""
                } ${
                  isLight
                    ? "border-black/15 bg-white hover:border-[var(--accent-border)] hover:-translate-y-1"
                    : "border-white/12 bg-[#020512]/90 hover:border-[var(--accent)] hover:-translate-y-1"
                }`}
              >
                <Link className="h-full w-full" href={`/events/${event.slug}`}>
                  <img
                    src={event.banner || "/hero-cosmos.jpeg"}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
                    }}
                    width={600}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    alt={`${event.title}`}
                    className="cursor-target h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </Link>
              </div>
            ))}
        </div>
      </section>
    </section>
  );
};

export default EventSection;
