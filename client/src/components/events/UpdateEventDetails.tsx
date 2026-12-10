"use client";

import { motion } from "framer-motion";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import axiosInstance from "@/services/axios";
import { toasty } from "@/components/ToastProvider";

import { useUserStore } from "@/store/user";
import NotFound from "@/app/not-found";
import { TrashIcon } from "lucide-react";
import Link from "next/link";

import download from "downloadjs";

import { EventType } from "@/app/events/create/page";
import { formatEventTimeRange, parseEventTimeRange } from "@/lib/eventTime";

const UpdateEventDetails = ({ event }: { event: EventType }) => {
  const initialTimes = parseEventTimeRange(event.time);
  const [editState, setEditState] = useState<EventType>({ ...event });
  const [startTime, setStartTime] = useState(initialTimes.start);
  const [endTime, setEndTime] = useState(initialTimes.end);
  const [eventStat, setEventStat] = useState<{ registerdStudentsID: number; attendedStudentsID: number }>({
    registerdStudentsID: 0,
    attendedStudentsID: 0,
  });

  const [disable, setDisable] = useState(false);

  const [isAdmin, setAdmin] = useState(false);

  const [commaInputs, setCommaInputs] = useState<{ tags: string; speakers: string }>({
    tags: event.tags.join(","),
    speakers: event.speakers.join(","),
  });

  const { user } = useUserStore();

  useEffect(() => {
    if (!user) {
      return setAdmin(false);
    }
    setAdmin(["ADMIN", "ORGANIZOR"].includes(user.role));
  }, [user]);

  useEffect(() => {
    const fetchEventStat = async () => {
      try {
        const { data } = await axiosInstance.get(`/events/${editState.slug}/stat`, { withCredentials: true });

        setEventStat({
          registerdStudentsID: data.event.registerdStudentsID.length,
          attendedStudentsID: data.event.attendedStudentsID.length,
        });
      } catch (error: any) {
        console.log(error.response);
        toasty(error.response.data.message);
      }
    };

    fetchEventStat();
  }, []);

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

  const [uploading, setUploading] = useState(false);

  const uploadImage = async (file: File) => {
    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);
      formData.append("path", "events");

      const { data } = await axiosInstance.post("/image-to-url", formData);

      setEditState((p) => ({ ...p, banner: data.url }));
    } catch {
      (error: any) => {
        toasty(error.message || "failed to upload image");
      };
    } finally {
      setUploading(false);
    }
  };

  const updateEvents = async () => {
    if (!editState.date) {
      toasty("Please select an event date");
      return;
    }
    if (!startTime || !endTime || endTime <= startTime) {
      toasty("Please select valid start and end times (end must be after start)");
      return;
    }

    setDisable(true);
    try {
      // submit the data
      const { data }: { data: { event: EventType } } = await axiosInstance.patch(
        `/events/${event._id}`,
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

      toasty("event updated successfully");

      router.push(`/events/${data.event.slug}`);
    } catch (error: any) {
      const apiErrors = error?.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        return apiErrors.map((err: { path: string; message: string }) =>
          toasty(`${err.path}, ${err.message}`),
        );
      }

      toasty(error?.response?.data?.message || "failed to update event");
      return;
    } finally {
      setDisable(false);
    }
  };

  const downloadAttendanceList = async () => {
    try {
      if (!editState?._id) throw new Error("try again, failed to get event id");

      const res = await axiosInstance.get(`/events/${editState._id}/attended`, {
        withCredentials: true,
        responseType: "blob",
      });
      download(
        res.data,
        `attendance-list-${editState.slug}.xlsx`,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
    } catch (error: any) {
      toasty("Failed to get your list");
    }
  };

  const downloadRegistrationList = async () => {
    try {
      if (!editState?._id) {
        throw new Error("try again, failed to get event id");
      }

      const res = await axiosInstance.get(`/events/${editState._id}/register`, {
        withCredentials: true,
        responseType: "blob",
      });

      download(
        res.data,
        `registration-list-${editState.slug}.xlsx`,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
    } catch (error: any) {
      toasty("Failed to get your list");
    }
  };

  const registrationToggle = async () => {
    try {
      if (!user) {
        throw new Error("user is not logged in");
      }

      const { data }: { data: { event: EventType } } = await axiosInstance.patch(
        `/events/${event._id}`,
        {
          canRegister: !editState.canRegister,
        },
        {
          withCredentials: true,
        },
      );

      toasty("event updated successfully");

      setEditState((p) => ({ ...p, canRegister: data.event.canRegister }));
    } catch (error: any) {
      toasty(error.message);
    }
  };

  if (!isAdmin) {
    return <NotFound />;
  }

  const inputClass = "cursor-target w-full bg-transparent border-0 border-b border-black/30 dark:border-white/20 outline-none focus:border-[var(--accent)] transition-colors placeholder:text-neutral-400 dark:placeholder:text-neutral-500";
  const labelClass = "uppercase text-xs tracking-widest opacity-60 font-display mb-1 block";
  const actionBtnClass = "cursor-target border-b border-black/30 dark:border-white/20 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors text-sm uppercase tracking-wide";

  return (
    <section className="min-h-screen w-screen flex justify-center px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full flex flex-col gap-12"
      >
        {/* Heading */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-50 font-mono mb-2">MASC / EVENTS</p>
          <h1 className="text-xl md:text-5xl font-bold uppercase">Update an Event</h1>
        </div>

        {/* Title */}
        <motion.div variants={{}} initial="hidden" animate="visible" className="flex flex-col gap-4">
          <div>
            <label className={labelClass}>Title</label>
            <input
              name="title"
              placeholder="Event Title"
              value={editState.title}
              onChange={(e) => setEditState((p) => ({ ...p, title: e.target.value }))}
              className={`${inputClass} text-lg font-bold`}
            />
          </div>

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
                  await uploadImage(file);
                  toasty("Banner uploaded");
                } catch (error: any) {
                  toasty(error.response?.data?.message || "Upload failed");
                }
              }}
              className="hidden"
            />
          </label>

          <div>
            <label className={labelClass}>Banner Image URL</label>
            <input
              name="banner"
              placeholder="Banner Link"
              value={editState.banner}
              onChange={(e) => setEditState((p) => ({ ...p, banner: e.target.value }))}
              className={`${inputClass} font-mono text-sm`}
            />
          </div>
        </motion.div>

        {/* Meta */}
        <div className="flex flex-wrap gap-8">
          <div className="flex-1 min-w-[150px]">
            <label className={labelClass}>Date</label>
            <input
              type="date"
              className={inputClass}
              placeholder="YYYY-MM-DD"
              name="date"
              value={editState.date}
              onChange={(e) => setEditState((p) => ({ ...p, date: e.target.value }))}
            />
          </div>

          <div className="w-36">
            <label className={labelClass}>Start Time</label>
            <input
              type="time"
              className={inputClass}
              name="startTime"
              value={startTime}
              onChange={(e) => {
                const nextStart = e.target.value;
                setStartTime(nextStart);
                setEditState((p) => ({ ...p, time: formatEventTimeRange(nextStart, endTime) }));
              }}
            />
          </div>

          <div className="w-36">
            <label className={labelClass}>End Time</label>
            <input
              type="time"
              className={inputClass}
              name="endTime"
              value={endTime}
              onChange={(e) => {
                const nextEnd = e.target.value;
                setEndTime(nextEnd);
                setEditState((p) => ({ ...p, time: formatEventTimeRange(startTime, nextEnd) }));
              }}
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <label className={labelClass}>Venue</label>
            <input
              className={inputClass}
              placeholder="Venue"
              name="venue"
              value={editState.venue}
              onChange={(e) => setEditState((p) => ({ ...p, venue: e.target.value }))}
            />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Description</label>
          <textarea
            name="description"
            value={editState.description}
            placeholder="Tell people about your event..."
            onChange={(e) => setEditState((p) => ({ ...p, description: e.target.value }))}
            className={`${inputClass} min-h-20 resize-none`}
          />
        </div>

        {/* Tags & Speakers */}
        <div className="flex flex-wrap gap-10">
          <div className="flex-1 min-w-[250px]">
            <label className={labelClass}>Tags</label>
            <input
              name="tags"
              value={commaInputs.tags}
              onChange={(e) => setCommaInputs({ ...commaInputs, tags: e.target.value })}
              placeholder="ai, workshop, backend"
              className={inputClass}
            />
          </div>

          <div className="flex-1 min-w-[250px]">
            <label className={labelClass}>Speakers</label>
            <input
              name="speakers"
              value={commaInputs.speakers}
              onChange={(e) => setCommaInputs({ ...commaInputs, speakers: e.target.value })}
              placeholder="John, Jane..."
              className={inputClass}
            />
          </div>
        </div>

        {/* Feedback Link */}
        <div>
          <label className={labelClass}>Feedback Link</label>
          <input
            name="feedbackLink"
            placeholder="Feedback Link"
            value={editState.feedbackLink}
            onChange={(e) => setEditState({ ...editState, feedbackLink: e.target.value })}
            className={`${inputClass} font-mono text-sm`}
          />
        </div>

        {/* Departments */}
        <div className="flex flex-col gap-4">
          <h2 className={labelClass}>Allowed Departments</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {allowedDepartments.map((dept) => (
              <label key={dept} className="flex items-center gap-2 cursor-pointer text-sm">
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
          <h2 className={labelClass}>Allowed Years</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {allowedYears.map((year) => (
              <label key={year} className="flex items-center gap-2 cursor-pointer text-sm">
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
          <h2 className={labelClass}>Allowed Divisions</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {allowedDivisions.map((div) => (
              <label key={div} className="flex items-center gap-2 cursor-pointer text-sm">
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
        <div className="flex flex-col gap-6">
          {editState.externalLinks.map((item, index) => (
            <div key={index} className="flex flex-col md:flex-row gap-3 md:items-end">
              <input
                type="text"
                placeholder="Name"
                value={item.name}
                onChange={(e) => {
                  const updated = [...editState.externalLinks];
                  updated[index] = { ...updated[index], name: e.target.value };
                  setEditState((p) => ({ ...p, externalLinks: updated }));
                }}
                className={`${inputClass} md:flex-1`}
              />
              <div className="flex items-end gap-3 w-full md:flex-[2]">
                <input
                  type="text"
                  placeholder="https://..."
                  value={item.link}
                  onChange={(e) => {
                    const updated = [...editState.externalLinks];
                    updated[index] = { ...updated[index], link: e.target.value };
                    setEditState((p) => ({ ...p, externalLinks: updated }));
                  }}
                  className={`${inputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditState({ ...editState, externalLinks: editState.externalLinks.filter((_, i) => i !== index) })
                  }
                  className="cursor-target opacity-50 hover:opacity-100 hover:text-[var(--accent)] transition shrink-0 pb-1"
                >
                  <TrashIcon size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Submit */}
        <div className="flex gap-2 justify-end pt-6 border-t border-black/10 dark:border-white/10">
          <motion.button
            whileHover={{ x: 6 }}
            whileTap={{ scale: 0.97 }}
            disabled={disable}
            onClick={updateEvents}
            className="cursor-target border-b border-black/30 dark:border-white/20 hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors text-xl uppercase tracking-wide disabled:opacity-40"
          >
            Update →
          </motion.button>
        </div>

        {/* Event Actions */}
        <div className="mt-5 pt-6 border-t border-black/10 dark:border-white/10">
          <h2 className="text-xs uppercase tracking-widest opacity-60 mb-8 font-display">Event Actions</h2>

          <div className="flex flex-wrap gap-x-10 gap-y-6">
            <button onClick={downloadRegistrationList} className={actionBtnClass}>
              Download Registration List
            </button>

            <button onClick={downloadAttendanceList} className={actionBtnClass}>
              Download Attendance List
            </button>

            <button
              onClick={registrationToggle}
              className={`${actionBtnClass} text-[var(--accent)] hover:border-[var(--accent)]`}
            >
              {editState.canRegister ? "Close" : "Open"} Registration
            </button>

            <Link href="attendance" className={actionBtnClass}>
              Mark Attendance
            </Link>

            <Link href={`feedback?link=${editState.feedbackLink}`} className={actionBtnClass}>
              Start Feedback
            </Link>

            <div className="border-b border-black/30 dark:border-white/20 pb-1">
              <p className="text-xs uppercase tracking-widest opacity-60 font-display">Registered</p>
              <p className="text-xl font-bold">{eventStat.registerdStudentsID}</p>
            </div>

            <div className="border-b border-black/30 dark:border-white/20 pb-1">
              <p className="text-xs uppercase tracking-widest opacity-60 font-display">Attended</p>
              <p className="text-xl font-bold">{eventStat.attendedStudentsID}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default UpdateEventDetails;
