"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from "@zxing/library";
import axiosInstance from "@/services/axios";
import { EventType } from "@/app/events/create/page";
import { toasty } from "@/components/ToastProvider";
import { Flashlight, Pause, Play, RefreshCw, Search, SendHorizonal, Volume2, VolumeX } from "lucide-react";

export type markedAttendanceType = {
  _id: string;
  studentID: {
    _id: string;
    name: string;
    year: string;
    department: string;
    division: string;
    moodleID: string;
  };
  eventID: string;
  createdAt: string;
  updatedAt: string;
};

type attendanceSearchStudentType = {
  _id: string;
  name: string;
  moodleID: string;
  department: string;
  year: string;
  division: string;
  isMarked: boolean;
};

type NativeBarcodeDetection = { rawValue?: string };
type NativeBarcodeDetectorInstance = {
  detect: (source: HTMLVideoElement) => Promise<NativeBarcodeDetection[]>;
};
type NativeBarcodeDetectorConstructor = {
  new (options?: { formats?: string[] }): NativeBarcodeDetectorInstance;
  getSupportedFormats?: () => Promise<string[]>;
};

const MOODLE_ID_REGEX = /^\d{8}$/;
const CONSENSUS_REQUIRED_READS = 2;
const CONSENSUS_WINDOW_MS = 1000;
const SAME_ID_COOLDOWN_MS = 2500;
const POST_SUCCESS_COOLDOWN_MS = 1500;
const POST_ERROR_COOLDOWN_MS = 1200;

const ZXING_FORMATS = [
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.CODE_93,
  BarcodeFormat.ITF,
  BarcodeFormat.EAN_8,
  BarcodeFormat.CODABAR,
];

const NATIVE_FORMATS = ["code_128", "code_39", "code_93", "itf", "ean_8", "codabar"];

const STATUS_LIST = {
  ready: "Ready to scan Moodle ID barcode",
  success: "Marked attendance",
  failure: "Failed to mark attendance",
};

const getErrorMessage = (error: unknown, fallback: string) => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err?.response?.data?.message || err?.message || fallback;
};

const playScanBeep = () => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    osc.onended = () => {
      ctx.close().catch(() => {});
    };
  } catch {
    // Ignore audio context restrictions
  }
};

const AttendancePage = ({ params }: { params: Promise<{ slug: string }> }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const isProcessingRef = useRef(false);
  const scannerPausedRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const consensusRef = useRef<{ code: string; count: number; timestamp: number } | null>(null);
  const lastAttemptRef = useRef<{ code: string; timestamp: number } | null>(null);

  const eventRef = useRef<EventType | null>(null);
  const markedIDsRef = useRef<markedAttendanceType[]>([]);

  const [status, setStatus] = useState<string>(STATUS_LIST.ready);
  const [statusTone, setStatusTone] = useState<"neutral" | "confirming" | "success" | "error">("neutral");

  const [eventID, setEventID] = useState<string | null>(null);
  const [markedIDs, setMarkedIDs] = useState<markedAttendanceType[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<attendanceSearchStudentType[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scannerPaused, setScannerPaused] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [torchSupported, setTorchSupported] = useState<boolean>(false);
  const [torchEnabled, setTorchEnabled] = useState<boolean>(false);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [scannerRetryKey, setScannerRetryKey] = useState<number>(0);
  const [scannerEngine, setScannerEngine] = useState<"native" | "zxing">("zxing");

  useEffect(() => {
    markedIDsRef.current = markedIDs;
  }, [markedIDs]);

  useEffect(() => {
    scannerPausedRef.current = scannerPaused;
    if (scannerPaused) {
      consensusRef.current = null;
    }
  }, [scannerPaused]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      try {
        const { slug } = await params;
        const { data: eventData }: { data: { event: EventType } } = await axiosInstance.get(`/events/${slug}`);
        if (!active) return;

        eventRef.current = eventData.event;
        setEventID(eventData.event._id);

        const {
          data: attendanceData,
        }: {
          data: { markedStudentList: markedAttendanceType[] };
        } = await axiosInstance.get(`/events/${eventData.event._id}/attendance-preview`);
        if (!active) return;

        setMarkedIDs(attendanceData.markedStudentList);
      } catch (error: unknown) {
        if (!active) return;
        toasty(getErrorMessage(error, "failed to fetch event"));
        eventRef.current = null;
        setEventID(null);
      }
    };

    void loadEvent();
    return () => {
      active = false;
    };
  }, [params]);

  const submitScannedMoodleID = useCallback(async (moodleID: string) => {
    try {
      const { data } = await axiosInstance.post<{ markedStudentList: markedAttendanceType[] }>(
        `/events/attended`,
        { eventID: eventRef.current?._id, moodleID },
        { withCredentials: true },
      );

      const updatedList = data.markedStudentList || [];
      setMarkedIDs(updatedList);

      const matchedRecord = updatedList.find((record) => record.studentID?.moodleID === moodleID);
      const label = matchedRecord?.studentID?.name ? `${matchedRecord.studentID.name} (${moodleID})` : moodleID;

      setStatusTone("success");
      setStatus(`${STATUS_LIST.success} for ${label}`);
      if (soundEnabledRef.current) playScanBeep();
      toasty(`Marked ${label}`);

      setTimeout(() => {
        isProcessingRef.current = false;
        setStatusTone("neutral");
        setStatus(STATUS_LIST.ready);
      }, POST_SUCCESS_COOLDOWN_MS);
    } catch (error: unknown) {
      const message = getErrorMessage(error, `${STATUS_LIST.failure} for ${moodleID}`);
      setStatusTone("error");
      setStatus(message);
      toasty(message);

      setTimeout(() => {
        isProcessingRef.current = false;
      }, POST_ERROR_COOLDOWN_MS);
    }
  }, []);

  const handleDetectedText = useCallback(
    (rawText: string) => {
      if (isProcessingRef.current || scannerPausedRef.current) return;

      const candidate = rawText.trim();
      if (!MOODLE_ID_REGEX.test(candidate)) return;

      if (!eventRef.current?._id) {
        setStatusTone("neutral");
        setStatus("Loading event details...");
        return;
      }

      const now = Date.now();
      if (lastAttemptRef.current?.code === candidate && now - lastAttemptRef.current.timestamp < SAME_ID_COOLDOWN_MS) {
        return;
      }

      const existing = markedIDsRef.current.find((record) => record.studentID?.moodleID === candidate);
      if (existing) {
        lastAttemptRef.current = { code: candidate, timestamp: now };
        consensusRef.current = null;
        const label = existing.studentID?.name ? `${existing.studentID.name} (${candidate})` : candidate;
        setStatusTone("error");
        setStatus(`Already marked for ${label}`);
        toasty(`Attendance already marked for ${label}`);
        return;
      }

      if (consensusRef.current && consensusRef.current.code === candidate && now - consensusRef.current.timestamp <= CONSENSUS_WINDOW_MS) {
        consensusRef.current = {
          code: candidate,
          count: consensusRef.current.count + 1,
          timestamp: now,
        };
      } else {
        consensusRef.current = { code: candidate, count: 1, timestamp: now };
      }

      if (consensusRef.current.count < CONSENSUS_REQUIRED_READS) {
        setStatusTone("confirming");
        setStatus(`Hold steady — confirming ${candidate}...`);
        return;
      }

      consensusRef.current = null;
      lastAttemptRef.current = { code: candidate, timestamp: now };
      isProcessingRef.current = true;
      void submitScannedMoodleID(candidate);
    },
    [submitScannedMoodleID],
  );

  useEffect(() => {
    if (scannerPaused) return;

    let cancelled = false;
    let activeStream: MediaStream | null = null;
    let nativeTimer: ReturnType<typeof setTimeout> | null = null;

    const startScanner = async () => {
      setCameraError(null);
      setTorchSupported(false);
      setTorchEnabled(false);
      videoTrackRef.current = null;

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera API is not supported in this browser. Use name or Moodle ID search below.");
        return;
      }

      try {
        const videoConstraints: MediaTrackConstraints = selectedDeviceId
          ? {
              deviceId: { exact: selectedDeviceId },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            }
          : {
              facingMode: { ideal: "environment" },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            };

        activeStream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        if (cancelled) {
          activeStream.getTracks().forEach((track) => track.stop());
          return;
        }

        const videoEl = videoRef.current;
        if (!videoEl) {
          activeStream.getTracks().forEach((track) => track.stop());
          return;
        }

        videoEl.srcObject = activeStream;
        await videoEl.play().catch(() => {});

        const [track] = activeStream.getVideoTracks();
        if (track) {
          videoTrackRef.current = track;
          const capabilities = (track.getCapabilities?.() ?? {}) as {
            torch?: boolean;
            focusMode?: string[];
          };

          if (Array.isArray(capabilities.focusMode) && capabilities.focusMode.includes("continuous")) {
            track
              .applyConstraints({
                advanced: [{ focusMode: "continuous" } as unknown as MediaTrackConstraintSet],
              })
              .catch(() => {});
          }

          setTorchSupported(Boolean(capabilities.torch));

          const activeId = track.getSettings?.().deviceId;
          if (activeId && !selectedDeviceId) {
            setSelectedDeviceId(activeId);
          }
        }

        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (!cancelled) {
          setVideoDevices(devices.filter((d) => d.kind === "videoinput"));
        }

        const NativeDetector = (window as unknown as { BarcodeDetector?: NativeBarcodeDetectorConstructor }).BarcodeDetector;
        if (NativeDetector) {
          try {
            const supported = NativeDetector.getSupportedFormats
              ? await NativeDetector.getSupportedFormats()
              : NATIVE_FORMATS;
            const usableFormats = NATIVE_FORMATS.filter((fmt) => supported.includes(fmt));

            if (usableFormats.length > 0 && !cancelled) {
              const detector = new NativeDetector({ formats: usableFormats });
              setScannerEngine("native");

              const pollNative = async () => {
                if (cancelled) return;
                if (videoEl.readyState >= 2 && !isProcessingRef.current && !scannerPausedRef.current) {
                  try {
                    const detections = await detector.detect(videoEl);
                    for (const item of detections) {
                      if (item.rawValue) {
                        handleDetectedText(item.rawValue);
                        break;
                      }
                    }
                  } catch {
                    // Ignore transient frame decode errors
                  }
                }
                if (!cancelled) {
                  nativeTimer = setTimeout(pollNative, 85);
                }
              };

              void pollNative();
              return;
            }
          } catch {
            // Fall through to ZXing
          }
        }

        if (cancelled) return;

        setScannerEngine("zxing");
        const hints = new Map<DecodeHintType, unknown>();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, ZXING_FORMATS);
        hints.set(DecodeHintType.TRY_HARDER, true);
        hints.set(DecodeHintType.ALLOWED_LENGTHS, [8]);

        const reader = new BrowserMultiFormatReader(hints, 80);
        reader.timeBetweenDecodingAttempts = 80;
        readerRef.current = reader;

        await reader.decodeFromStream(activeStream, videoEl, (result) => {
          if (result) {
            handleDetectedText(result.getText());
          }
        });
      } catch (error: unknown) {
        if (cancelled) return;
        const errName = (error as { name?: string })?.name;
        const message =
          errName === "NotAllowedError"
            ? "Camera permission denied. Allow camera access or use name/Moodle ID search below."
            : errName === "NotFoundError"
              ? "No camera found. Use name or Moodle ID search below."
              : "Could not start camera scanner. Use name or Moodle ID search below.";
        setCameraError(message);
      }
    };

    void startScanner();

    return () => {
      cancelled = true;
      if (nativeTimer) clearTimeout(nativeTimer);
      if (readerRef.current) {
        readerRef.current.reset();
        readerRef.current = null;
      }
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
      videoTrackRef.current = null;
    };
  }, [scannerPaused, selectedDeviceId, scannerRetryKey, handleDetectedText]);

  const toggleTorch = async () => {
    const track = videoTrackRef.current;
    if (!track || !torchSupported) return;

    const nextTorch = !torchEnabled;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextTorch } as unknown as MediaTrackConstraintSet],
      });
      setTorchEnabled(nextTorch);
    } catch {
      toasty("Flashlight is unavailable on this camera");
    }
  };

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!eventID || !trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const { data } = await axiosInstance.get<{ students?: attendanceSearchStudentType[] }>(
          `/events/${eventID}/attendance-search?q=${encodeURIComponent(trimmed)}`,
          { withCredentials: true, signal: controller.signal },
        );
        setSearchResults(data?.students || []);
        setHasSearched(true);
      } catch (error: unknown) {
        const err = error as { name?: string; code?: string };
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          setSearchResults([]);
        }
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [eventID, searchQuery]);

  const markAttendanceByMoodleID = async (moodleID: string, displayLabel?: string) => {
    const targetLabel = displayLabel || moodleID;

    try {
      if (!eventRef.current?._id) throw new Error("Event not loaded yet");
      if (!MOODLE_ID_REGEX.test(moodleID)) throw new Error("Moodle ID must be 8 digits");

      setIsSubmitting(true);

      const { data } = await axiosInstance.post(
        `/events/attended`,
        { eventID: eventRef.current._id, moodleID },
        { withCredentials: true },
      );

      setStatusTone("success");
      setStatus(`${STATUS_LIST.success} for ${targetLabel}`);
      if (soundEnabledRef.current) playScanBeep();
      toasty("marked successfully");
      setMarkedIDs(data.markedStudentList);
      setSearchQuery("");
      setSearchResults([]);
      setHasSearched(false);
    } catch (error: unknown) {
      const errorMessage = getErrorMessage(error, `${STATUS_LIST.failure} for ${targetLabel}`);
      setStatusTone("error");
      setStatus(errorMessage);
      toasty(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const manualMark = async () => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      toasty("Enter a student name or Moodle ID");
      return;
    }

    if (MOODLE_ID_REGEX.test(trimmed)) {
      await markAttendanceByMoodleID(trimmed);
      return;
    }

    if (!eventID) {
      toasty("Event not loaded yet");
      return;
    }

    try {
      setIsSearching(true);
      const { data } = await axiosInstance.get<{ students?: attendanceSearchStudentType[] }>(
        `/events/${eventID}/attendance-search?q=${encodeURIComponent(trimmed)}`,
        { withCredentials: true },
      );
      const matches = data?.students || [];
      setSearchResults(matches);
      setHasSearched(true);

      if (matches.length === 0) {
        toasty(`No registered student found for "${trimmed}"`);
      }
    } catch (error: unknown) {
      toasty(getErrorMessage(error, "Failed to search students"));
    } finally {
      setIsSearching(false);
    }
  };

  const statusToneClass =
    statusTone === "success"
      ? "text-emerald-600 dark:text-emerald-400"
      : statusTone === "error"
        ? "text-red-600 dark:text-red-400"
        : statusTone === "confirming"
          ? "text-amber-600 dark:text-amber-400"
          : "";

  return (
    <section className="w-[90vw] min-h-[80vh] py-10 mx-auto">
      <div className="flex flex-col lg:flex-row gap-16">
        {/* LEFT - Scanner */}
        <div className="w-full lg:w-[35%] flex flex-col gap-6">
          <div className="relative aspect-[4/3] border overflow-hidden bg-black">
            <video ref={videoRef} muted playsInline className="w-full h-full object-cover" />

            {!cameraError && !scannerPaused && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6">
                <div className="relative w-full max-w-[260px] h-24 border border-white/60 bg-black/10">
                  <span className="absolute -top-0.5 -left-0.5 w-3 h-3 border-t-2 border-l-2 border-white" />
                  <span className="absolute -top-0.5 -right-0.5 w-3 h-3 border-t-2 border-r-2 border-white" />
                  <span className="absolute -bottom-0.5 -left-0.5 w-3 h-3 border-b-2 border-l-2 border-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 border-b-2 border-r-2 border-white" />
                  <div className="absolute inset-x-3 top-1/2 h-px bg-red-500/80" />
                </div>
                <p className="mt-3 text-[11px] uppercase tracking-wider text-white/85 bg-black/50 px-2 py-0.5">
                  Align barcode horizontally
                </p>
              </div>
            )}

            {scannerPaused && !cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 text-white p-4 text-center">
                <p className="text-xs uppercase tracking-wider opacity-80">Scanner Paused</p>
                <button
                  type="button"
                  onClick={() => setScannerPaused(false)}
                  className="px-3 py-1.5 text-xs uppercase border border-white/50 hover:bg-white/10 transition"
                >
                  Resume Camera
                </button>
              </div>
            )}

            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 text-white p-5 text-center">
                <p className="text-xs leading-relaxed opacity-90">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => setScannerRetryKey((k) => k + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase border border-white/50 hover:bg-white/10 transition"
                >
                  <RefreshCw size={13} />
                  Retry Camera
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScannerPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border hover:opacity-75 transition"
              >
                {scannerPaused ? <Play size={13} /> : <Pause size={13} />}
                {scannerPaused ? "Resume" : "Pause"}
              </button>

              {torchSupported && (
                <button
                  type="button"
                  onClick={toggleTorch}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 border hover:opacity-75 transition ${
                    torchEnabled ? "bg-amber-500/20 border-amber-500" : ""
                  }`}
                >
                  <Flashlight size={13} />
                  {torchEnabled ? "Light On" : "Light"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border hover:opacity-75 transition"
                title={soundEnabled ? "Mute scan beep" : "Enable scan beep"}
              >
                {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              </button>
            </div>

            {videoDevices.length > 1 && (
              <select
                aria-label="Select camera"
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="max-w-[180px] border bg-transparent px-2 py-1 text-xs outline-none"
              >
                {videoDevices.map((device, idx) => (
                  <option key={device.deviceId} value={device.deviceId} className="text-black">
                    {device.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase opacity-50">Scanner Status</p>
              <span className="text-[10px] uppercase opacity-40">{scannerEngine} · 2-frame verify</span>
            </div>

            <p className={`text-sm font-medium ${statusToneClass}`}>{status}</p>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase opacity-50">Search Name or Moodle ID</p>

            <div className="flex items-center gap-3">
              <Search size={16} className="shrink-0 opacity-50" />

              <input
                type="text"
                placeholder="Search by Name or Moodle ID"
                value={searchQuery}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearchQuery(next);
                  if (!next.trim()) {
                    setSearchResults([]);
                    setHasSearched(false);
                    setIsSearching(false);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    manualMark();
                  }
                }}
                disabled={isSubmitting}
                className="flex-1 border-0 border-b bg-transparent pb-1 outline-none"
              />

              <button
                type="button"
                onClick={manualMark}
                disabled={isSubmitting || isSearching}
                className="border-b pb-1 hover:opacity-70 transition disabled:opacity-40"
                title="Search or Post Moodle ID"
              >
                <SendHorizonal size={18} />
              </button>
            </div>

            {isSearching && <p className="text-xs opacity-50">Searching registered students...</p>}

            {!isSearching && searchResults.length > 0 && (
              <div className="border divide-y max-h-60 overflow-y-auto">
                {searchResults.map((student) => (
                  <button
                    key={student._id}
                    type="button"
                    disabled={student.isMarked || isSubmitting}
                    onClick={() =>
                      markAttendanceByMoodleID(student.moodleID, `${student.name} (${student.moodleID})`)
                    }
                    className="w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-3 hover:bg-black/5 dark:hover:bg-white/5 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{student.name}</p>
                      <p className="opacity-60">
                        {student.moodleID} · {student.department} · {student.year} {student.division}
                      </p>
                    </div>

                    <span className="shrink-0 uppercase text-[10px] px-2 py-0.5 border">
                      {student.isMarked ? "Marked" : "Mark"}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {!isSearching && hasSearched && searchQuery.trim() && searchResults.length === 0 && (
              <p className="text-xs opacity-50">No registered students found matching &ldquo;{searchQuery.trim()}&rdquo;.</p>
            )}
          </div>
        </div>

        {/* RIGHT - Attendance */}
        <div className="w-full lg:flex-1 flex flex-col gap-10">
          <div>
            <h1 className="text-xl md:text-5xl font-bold uppercase">Attendance</h1>

            <p className="mt-3 text-xs uppercase opacity-50">{markedIDs.length} Students Marked</p>
          </div>

          {markedIDs.length > 0 ? (
            <div className="w-full overflow-x-auto border-t">
              <table className="w-full text-left text-xs">
                <thead className="border-b">
                  <tr>
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">Moodle ID</th>
                    <th className="px-3 py-2 font-medium">Department</th>
                    <th className="px-3 py-2 font-medium">Year</th>
                  </tr>
                </thead>

                <tbody>
                  {markedIDs.map((record) => (
                    <tr key={record._id} className="border-b last:border-b-0">
                      <td className="px-3 py-2 whitespace-nowrap">{record.studentID.name}</td>

                      <td className="px-3 py-2 whitespace-nowrap">{record.studentID.moodleID}</td>

                      <td className="px-3 py-2 whitespace-nowrap">{record.studentID.department}</td>

                      <td className="px-3 py-2 whitespace-nowrap">{record.studentID.year}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border-t pt-4">
              <span className="text-xs opacity-50">No attendance marked yet.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AttendancePage;
