"use client";
import { EventType } from "@/app/events/create/page";
import { Link2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useUserStore } from "@/store/user";

import { toasty } from "../ToastProvider";
import { safeCopyToClipboard } from "@/lib/utils";
import axiosInstance from "@/services/axios";
import { useLoadingStore } from "@/store/loading";

const EventsDetails = ({ event }: { event: EventType }) => {
  const { user, isAuth } = useUserStore();

  const { loading, setLoading } = useLoadingStore();

  const handleRegister = async () => {
    setLoading(true);
    try {
      if (!user || !isAuth) {
        throw Error("log in to register");
      }

      const { data } = await axiosInstance.post(
        `/events/register`,
        { eventID: event._id, moodleID: user.moodleID },
        { withCredentials: true },
      );

      toasty("registered successfully");
    } catch (error: any) {
      toasty(error.response?.data.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center px-6 py-20 text-neutral-900 dark:text-white">
      <section className="min-h-[80vh] w-[90vw]">
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          {/* Left */}
          {/* Banner */}
          <div className="w-full sm:w-[70%] md:w-[50%] lg:w-[30%] aspect-[3/4] border border-black/15 dark:border-white/10 rounded-sm overflow-hidden">
            <img
              src={event.banner || "/hero-cosmos.jpeg"}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
              }}
              width={800}
              height={1067}
              fetchPriority="high"
              decoding="async"
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right */}
          <div className="lg:w-[70%] flex flex-col gap-8">
            <div>
              <h1 className="text-xl md:text-4xl font-display font-bold uppercase tracking-tight text-neutral-900 dark:text-white">{event.title}</h1>
            </div>

            <div className="flex flex-col md:flex-row gap-6 font-display">
              <div>
                <span className="text-xs uppercase text-neutral-500">Date</span>
                <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">{event.date}</p>
              </div>

              <div>
                <span className="text-xs uppercase text-neutral-500">Time</span>
                <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">{event.time}</p>
              </div>

              <div>
                <span className="text-xs uppercase text-neutral-500">Venue</span>
                <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">{event.venue}</p>
              </div>
            </div>

            <div>
              <h2 className="uppercase text-xs font-display text-neutral-500 mb-2">Speakers</h2>

              {event.speakers.map((speaker, index) => (
                <p key={`${speaker} ${index}`} className="font-body text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                  {index > event.speakers.length ? `${speaker},` : `${speaker}`}
                </p>
              ))}
            </div>

            <div>
              <h2 className="uppercase text-xs font-display text-neutral-500 mb-2">About</h2>

              <p className="font-body text-sm md:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed max-w-[65ch] whitespace-pre-line">{event.description}</p>
            </div>

            <div>
              <h2 className="uppercase text-xs font-display text-neutral-500 mb-2">Tags</h2>

              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag, index) => (
                  <span key={`${tag}-${index}`} className="bg-black/5 dark:bg-white/10 text-neutral-800 dark:text-neutral-200 border border-black/15 dark:border-white/15 px-3 py-1 text-xs font-mono uppercase tracking-wider rounded-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {event.externalLinks.length > 0 && (
              <div>
                <h2 className="uppercase text-xs font-display text-neutral-500 mb-2">Helpful Links</h2>

                <div className="flex flex-col gap-2">
                  {event.externalLinks.length > 0 &&
                    event.externalLinks.map((link, index) => (
                      <Link
                        key={`${link.link}-${link.name}-${index}`}
                        href={link.link}
                        className="flex items-center cursor-target gap-2 border-b border-black/20 dark:border-white/20 hover:border-[var(--accent)] w-fit pb-1 text-sm font-display"
                      >
                        <Link2 size={16} />
                        {link.name}
                      </Link>
                    ))}
                </div>
              </div>
            )}

            <div className="flex justify-end pt-6">
              <button
                disabled={loading}
                onClick={handleRegister}
                className="border border-black/30 dark:border-white/30 hover:border-[var(--accent-hover)] hover:text-[var(--accent-hover)] hover:shadow-[var(--btn-glow)] text-sm md:text-base font-display uppercase tracking-wider px-5 py-2.5 rounded-sm cursor-target transition-all"
              >
                {user && event.registerdStudentsID.includes(user._id) ? "Already registered" : "register →"}
              </button>
            </div>
          </div>
        </div>
        {["ORGANIZOR", "ADMIN"].includes(user?.role || "") && (
          <div className="mt-20 w- pt-8 border-t border-white/10">
            <h2 className="text-sm uppercase tracking-widest textgray-600 mb-8">Admin Actions</h2>
            <div className=" flex flex-col md:flex-row justify-start items-start gap-2 md:gap-x-5">
              <div className="flex flex-wrap gap-x-10 gap-y-6">
                <Link
                  href={`/events/${event.slug}/update`}
                  className="cursor-target border-b-2 border-black hover:opacity-70 transition text-red-400"
                >
                  Update Event Details
                </Link>
              </div>
              <div className="flex flex-wrap gap-x-10 gap-y-6">
                <Link
                  onClick={async () => {
                    await safeCopyToClipboard(event.slug);
                    toasty("event slug has been copied");
                  }}
                  href={`/admin/events`}
                  className="cursor-target border-b-2 border-black hover:opacity-70 transition text-red-400"
                >
                  Delete This Event
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default EventsDetails;
