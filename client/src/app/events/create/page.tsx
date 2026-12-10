"use client";

import { motion } from "framer-motion";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import axiosInstance from "@/services/axios";
import { toasty } from "@/components/ToastProvider";

import { useUserStore } from "@/store/user";
import NotFound from "@/app/not-found";
import { TrashIcon } from "lucide-react";
import { useLoadingStore } from "@/store/loading";
import { formatEventTimeRange } from "@/lib/eventTime";

export type EventType = {
  _id: string;
  title: string;
  date: string; // change to Date
  day: string; // change to Date

  time: string;
  banner: string;
  venue: string;
  speakers: string[];
  description: string;
  tags: string[];
  externalLinks: { name: string; link: string }[];
  slug: string;
  feedbackLink: string;

  // filters
  allowedYears: string[];
  allowedDepartments: string[];
  allowedDivisions: string[];

  // data handling of students
  registerdStudentsID: string[];

  //bools to hide/show certain action for the user
  canRegister: boolean;
  isPublic: boolean;

  //metadata
  createdAt?: string;
  updatedAt?: string;
};

export const initialEventState: EventType = {
  _id: "",
  title: "",
  slug: "",
  date: "",
  day: "",
  time: "",
  banner: "",
  venue: "",
  speakers: [],
  description: "",
  tags: ["example1", "example2"],
  externalLinks: [],
  feedbackLink: "",

  canRegister: false,
  isPublic: false,

  registerdStudentsID: [],

  allowedYears: [],
  allowedDepartments: [],
  allowedDivisions: [],
};

const CreateEvent = () => {
  const [editState, setEditState] = useState<EventType>(initialEventState);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [isAdmin, setAdmin] = useState(false);

  const [commaInputs, setCommaInputs] = useState<{ tags: string; speakers: string }>({ tags: "", speakers: "" });

  const { user } = useUserStore();
  const { loading, setLoading } = useLoadingStore();

  useEffect(() => {
    if (!user || user.role === "USER" || user.role === "ORGNIZOR") {
      return setAdmin(false);
    }

    setAdmin(true);
  }, [user]);

  const router = useRouter();

  const allowedYears = ["FE", "SE", "TE", "BE"];
  const allowedDepartments = ["COMP", "DS", "AIML", "CIVIL", "MECH", "IT"];
  const allowedDivisions = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"];

  const handleAllowedYears = (value: string, checked: boolean) => {
    if (!editState) return;
    if (checked) {
      setEditState(() => ({ ...editState, allowedYears: [...editState.allowedYears, value] }));
    } else {
      setEditState(() => ({ ...editState, allowedYears: editState.allowedYears.filter((v) => v !== value) }));
    }
  };

  const handleAllowedDepartments = (value: string, checked: boolean) => {
    if (!editState) return;
    if (checked) {
      setEditState(() => ({ ...editState, allowedDepartments: [...editState.allowedDepartments, value] }));
    } else {
      setEditState(() => ({
        ...editState,
        allowedDepartments: editState.allowedDepartments.filter((v) => v !== value),
      }));
    }
  };

  const handleAllowedDivisions = (value: string, checked: boolean) => {
    if (!editState) return;
    if (checked) {
      setEditState(() => ({ ...editState, allowedDivisions: [...editState.allowedDivisions, value] }));
    } else {
      setEditState(() => ({ ...editState, allowedDivisions: editState.allowedDivisions.filter((v) => v !== value) }));
    }
  };

  const hostEvent = async () => {
    if (!editState.date) {
      toasty("Please select an event date");
      return;
    }
    if (!startTime || !endTime || endTime <= startTime) {
      toasty("Please select valid start and end times (end must be after start)");
      return;
    }

    setLoading(true);
    try {
      // submit the data
      const { data }: { data: { event: EventType } } = await axiosInstance.post(
        `/events`,
        {
          ...editState,
          time: formatEventTimeRange(startTime, endTime),
          tags: commaInputs.tags.split(","),
          speakers: commaInputs.speakers.split(","),
        },
        {
          withCredentials: true,
        },
      );

      toasty("event created successfully");

      router.push(`/events/${data.event.slug}`);
    } catch (error: any) {
      const apiErrors = error?.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        return apiErrors.map((err: { path: string; message: string }) =>
          toasty(`${err.path}, ${err.message}`),
        );
      }

      toasty(error?.response?.data?.message || "failed to create event");
      return;
    } finally {
      setLoading(false);
    }
  };

  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File) => {
    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("path", "events");

      const { data } = await axiosInstance.post("/image-to-url", formData);

      return data.url;
    } catch {
      (error: any) => {
        toasty(error.message || "failed to upload image");
      };
    } finally {
      setUploading(false);
    }
  };

  if (!isAdmin) {
    return <NotFound />;
  }

  return (
    <section className="min-h-screen flex justify-center px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-5xl flex flex-col gap-12"
      >
        {/* Heading */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-50 font-mono mb-2">MASC / EVENTS</p>
          <h1 className="text-5xl font-bold uppercase">Host an Event</h1>
        </div>

        {/* Title */}
        <motion.div variants={{}} initial="hidden" animate="visible" className="flex flex-col gap-3">
          <input
            name="title"
            placeholder="Event Title"
            value={editState.title}
            onChange={(e) => setEditState({ ...editState, title: e.target.value })}
            className="w-full bg-transparent border-0 border-b border-black/30 dark:border-white/20 outline-none focus:border-[var(--accent)] transition-colors text-5xl font-bold cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
          />
          <label className="uppercase text-xs tracking-widest underline underline-offset-2 text-[var(--accent)] cursor-target font-display">
            Tap here to Upload New Banner image
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const url = await uploadImage(file);
                  setEditState((prev) => ({ ...prev, banner: url }));
                  toasty("Banner uploaded");
                } catch (error: any) {
                  toasty(error.response?.data?.message || "Upload failed");
                }
              }}
              className="hidden w-full mt-4 file:mr-4 file:border-0 file:bg-transparent cursor-target"
            />
          </label>
        </motion.div>

        {/* Meta */}
        <div className="flex flex-wrap gap-8 items-end">
          <label className="flex-1 min-w-[150px] flex flex-col gap-1">
            <span className="uppercase text-[10px] tracking-widest opacity-60 font-display">Date</span>
            <input
              type="date"
              className="w-full border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
              name="date"
              value={editState.date}
              onChange={(e) => setEditState({ ...editState, date: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="uppercase text-[10px] tracking-widest opacity-60 font-display">Start Time</span>
            <input
              type="time"
              className="w-36 border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target"
              name="startTime"
              value={startTime}
              onChange={(e) => {
                const nextStart = e.target.value;
                setStartTime(nextStart);
                setEditState((prev) => ({ ...prev, time: formatEventTimeRange(nextStart, endTime) }));
              }}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="uppercase text-[10px] tracking-widest opacity-60 font-display">End Time</span>
            <input
              type="time"
              className="w-36 border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target"
              name="endTime"
              value={endTime}
              onChange={(e) => {
                const nextEnd = e.target.value;
                setEndTime(nextEnd);
                setEditState((prev) => ({ ...prev, time: formatEventTimeRange(startTime, nextEnd) }));
              }}
            />
          </label>
          <input
            className="flex-1 min-w-[180px] border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
            placeholder="Venue"
            name="venue"
            value={editState.venue}
            onChange={(e) => setEditState({ ...editState, venue: e.target.value })}
          />
        </div>

        <div>
          <p className="uppercase text-xs tracking-widest opacity-60 font-display mb-1">Feedback Link</p>
          <input
            name="feedbackLink"
            placeholder="Feedback Link"
            value={editState.feedbackLink}
            onChange={(e) => setEditState({ ...editState, feedbackLink: e.target.value })}
            className="w-full bg-transparent border-0 border-b border-black/30 dark:border-white/20 outline-none focus:border-[var(--accent)] transition-colors font-mono text-sm cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
          />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-2">
          <p className="uppercase text-xs tracking-widest opacity-60 font-display">Description</p>
          <textarea
            name="description"
            value={editState.description}
            placeholder="Tell people about your event..."
            onChange={(e) => setEditState({ ...editState, description: e.target.value })}
            className="w-full min-h-20 resize-none bg-transparent border-0 border-b border-black/30 dark:border-white/20 outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
          />
        </div>

        {/* Tags & Speakers */}
        <div className="flex flex-wrap gap-10">
          <div className="flex-1 min-w-[250px]">
            <p className="uppercase text-xs tracking-widest opacity-60 font-display mb-2">Tags</p>
            <input
              name="tags"
              value={commaInputs.tags}
              onChange={(e) => setCommaInputs({ ...commaInputs, tags: e.target.value })}
              placeholder="ai, workshop, backend"
              className="w-full border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
            />
          </div>
          <div className="flex-1 min-w-[250px]">
            <p className="uppercase text-xs tracking-widest opacity-60 font-display mb-2">Speakers</p>
            <input
              name="speakers"
              value={commaInputs.speakers}
              onChange={(e) => setCommaInputs({ ...commaInputs, speakers: e.target.value })}
              placeholder="John, Jane..."
              className="w-full border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
            />
          </div>
        </div>

        {/* Departments */}
        <div className="flex flex-col gap-4">
          <h2 className="uppercase text-xs tracking-widest opacity-60 font-display">Allowed Departments</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {allowedDepartments.map((dept) => (
              <label key={dept} className="flex items-center gap-2 cursor-pointer cursor-target text-sm">
                <input
                  type="checkbox"
                  checked={editState.allowedDepartments.includes(dept)}
                  onChange={(e) => handleAllowedDepartments(dept, e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                {dept}
              </label>
            ))}
          </div>
        </div>

        {/* Years */}
        <div className="flex flex-col gap-4">
          <h2 className="uppercase text-xs tracking-widest opacity-60 font-display">Allowed Years</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {allowedYears.map((year) => (
              <label key={year} className="flex items-center gap-2 cursor-target text-sm">
                <input
                  type="checkbox"
                  checked={editState.allowedYears.includes(year)}
                  onChange={(e) => handleAllowedYears(year, e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                {year}
              </label>
            ))}
          </div>
        </div>

        {/* Divisions */}
        <div className="flex flex-col gap-4">
          <h2 className="uppercase text-xs tracking-widest opacity-60 font-display">Allowed Divisions</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {allowedDivisions.map((div) => (
              <label key={div} className="flex items-center gap-2 cursor-target text-sm">
                <input
                  type="checkbox"
                  checked={editState.allowedDivisions.includes(div)}
                  onChange={(e) => handleAllowedDivisions(div, e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                {div}
              </label>
            ))}
          </div>
        </div>

        {/* External Links */}
        <div className="flex flex-col gap-4">
          <h2 className="uppercase text-xs tracking-widest opacity-60 font-display">Helpful Links</h2>
          <div className="flex flex-col gap-6">
            {editState.externalLinks.map((item, index) => (
              <div key={index} className="flex items-end gap-4">
                <input
                  type="text"
                  placeholder="Name"
                  value={item.name}
                  onChange={(e) => {
                    const updated = [...editState.externalLinks];
                    updated[index] = { ...updated[index], name: e.target.value };
                    setEditState({ ...editState, externalLinks: updated });
                  }}
                  className="flex-1 border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                />
                <input
                  type="text"
                  placeholder="https://..."
                  value={item.link}
                  onChange={(e) => {
                    const updated = [...editState.externalLinks];
                    updated[index] = { ...updated[index], link: e.target.value };
                    setEditState({ ...editState, externalLinks: updated });
                  }}
                  className="flex-[2] border-0 border-b border-black/30 dark:border-white/20 bg-transparent outline-none focus:border-[var(--accent)] transition-colors cursor-target placeholder:text-neutral-400 dark:placeholder:text-neutral-600"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditState({ ...editState, externalLinks: editState.externalLinks.filter((_, i) => i !== index) })
                  }
                  className="opacity-50 hover:opacity-100 hover:text-[var(--accent)] transition pb-1"
                >
                  <TrashIcon className="cursor-target" size={16} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-start pt-2">
            <button
              type="button"
              onClick={() =>
                setEditState({ ...editState, externalLinks: [...editState.externalLinks, { name: "", link: "" }] })
              }
              className="border-b border-black/30 dark:border-white/20 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors uppercase tracking-wide text-sm cursor-target"
            >
              + Add Link
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-6 border-t border-black/10 dark:border-white/10">
          <motion.button
            whileHover={{ x: 6 }}
            whileTap={{ scale: 0.97 }}
            disabled={loading}
            onClick={hostEvent}
            className="border-b border-black/30 dark:border-white/20 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors text-xl uppercase tracking-wide cursor-target disabled:opacity-40"
          >
            Publish →
          </motion.button>
        </div>
      </motion.div>
    </section>
  );
};

export default CreateEvent;
