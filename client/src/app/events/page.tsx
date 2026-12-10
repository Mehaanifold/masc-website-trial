"use client";
import axiosInstance from "@/services/axios";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EventType } from '@/app/events/create/page';
import { useRouter } from "next/navigation";
import LoadingPage from "../loading";
const EventsPage = () => {
  const [eventData, setEventData] = useState<EventType[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const { data } = await axiosInstance.get("/events");
      setEventData(data.events || []);
    } catch (error: any) {
      setEventData([]);
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    fetchEvents();
  }, []);

  if (isLoading && (!eventData || eventData.length < 1)) {
    return <LoadingPage />;
  }

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-20 pb-16">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4 sm:gap-6">
        {eventData &&
          eventData.map((event, i) => (
            <div
              key={i}
              className="aspect-[3/4] border border-black/15 dark:border-white/12 flex flex-col justify-between overflow-hidden rounded-sm hover:border-[var(--accent)] hover:-translate-y-1 transition-all duration-200 group bg-white dark:bg-[#020512]"
            >
              <Link className="flex-1 min-h-0 w-full overflow-hidden block relative" href={`/events/${event.slug}`}>
                <img
                  src={event.banner || "/hero-cosmos.jpeg"}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
                  }}
                  width={600}
                  height={800}
                  loading={i < 4 ? undefined : "lazy"}
                  fetchPriority={i < 4 ? "high" : undefined}
                  decoding="async"
                  alt={`${event.title}`}
                  className="h-full w-full object-cover cursor-target transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
              <button
                onClick={() => router.push(`/events/${event.slug}`)}
                className="shrink-0 text-center w-full bg-white dark:bg-black text-neutral-900 dark:text-white py-2.5 text-xs font-display tracking-wider uppercase hover:text-[var(--accent-text)] dark:hover:text-[var(--accent-hover)] hover:shadow-[var(--btn-glow)] transition-all cursor-target border-t border-black/15 dark:border-white/10"
              >
                Check Out
              </button>
            </div>
          ))}
      </div>
    </main>
  );
};

export default EventsPage;
