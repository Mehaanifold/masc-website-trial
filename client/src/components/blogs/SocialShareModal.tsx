"use client";

import React, { useRef, useState } from "react";
import QRCode from "react-qr-code";
import { toPng } from "html-to-image";
import download from "downloadjs";
import { Blog } from "@/app/blogs/[slug]/page";
import { toasty } from "../ToastProvider";
import { safeCopyToClipboard } from "@/lib/utils";
import {
  X,
  Download,
  Share2,
  Copy,
  Smartphone,
  Square,
  Check,
  Award,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";

interface SocialShareModalProps {
  blog: Blog;
  isOpen: boolean;
  onClose: () => void;
}

// 1x1 transparent PNG fallback for crossOrigin images
const TRANSPARENT_PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

export const SocialShareModal: React.FC<SocialShareModalProps> = ({
  blog,
  isOpen,
  onClose,
}) => {
  const previewCardRef = useRef<HTMLDivElement>(null);

  const [format, setFormat] = useState<"story" | "square">("story");
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTips, setShowTips] = useState(false);

  if (!isOpen) return null;

  // The template theme is 100% automated: Blog of the Month receives the prestigious Gold edition
  const isGold = Boolean(blog.blogOfMonth);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://masc-apsit.vercel.app";
  const blogUrl = `${origin}/blogs/${blog.slug}`;

  const formattedDate = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Recent Article";

  // Auto copy link helper with safe fallback & permission handling
  const copyLinkToClipboard = async (notify = true) => {
    const success = await safeCopyToClipboard(blogUrl);
    if (success) {
      setCopied(true);
      if (notify) {
        toasty("Blog link copied to clipboard!");
      }
      setTimeout(() => setCopied(false), 2500);
    } else if (notify) {
      toasty("Could not access clipboard. Please copy manually.");
    }
  };

  // Helper to reliably trigger a file download from a data URL on mobile & desktop
  const triggerDownload = async (dataUrl: string, filename: string) => {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
    } catch {
      // Fallback to downloadjs if blob creation has any issue
      download(dataUrl, filename, "image/png");
    }
  };

  // Download high-resolution PNG directly from the preview card
  const handleDownload = async () => {
    setIsExporting(true);
    try {
      // Auto-copy the link so user has it ready in clipboard for Instagram's Link sticker
      copyLinkToClipboard(false);

      if (typeof document !== "undefined" && document.fonts) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore font readiness errors
        }
      }

      if (!previewCardRef.current) throw new Error("Target node not available");

      const filename = `MASC-${blog.slug}-${format}-${isGold ? "gold-edition" : "editorial"}.png`;

      const dataUrl = await toPng(previewCardRef.current, {
        pixelRatio: 3,
        skipFonts: true,
        cacheBust: false,
        imagePlaceholder: TRANSPARENT_PIXEL,
        quality: 1,
      });

      await triggerDownload(dataUrl, filename);
      toasty("Story card downloaded & link copied to clipboard!");
    } catch (err) {
      console.error("Export failed:", err);
      toasty("Failed to generate image. Please try copying the link instead.");
    } finally {
      setIsExporting(false);
    }
  };

  // Mobile Web Share API support
  const handleNativeShare = async () => {
    copyLinkToClipboard(false);

    if (typeof navigator === "undefined" || !navigator.share) {
      copyLinkToClipboard(true);
      toasty("Link copied! Web sharing is not supported on this browser.");
      return;
    }

    setIsExporting(true);
    try {
      let fileToShare: File | null = null;
      try {
        if (previewCardRef.current) {
          if (typeof document !== "undefined" && document.fonts) {
            try {
              await document.fonts.ready;
            } catch {}
          }
          const dataUrl = await toPng(previewCardRef.current, {
            pixelRatio: 2.5,
            skipFonts: true,
            cacheBust: false,
            imagePlaceholder: TRANSPARENT_PIXEL,
          });
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          fileToShare = new File(
            [blob],
            `MASC-${blog.slug}-${format}-${isGold ? "gold" : "story"}.png`,
            { type: "image/png" }
          );
        }
      } catch (genErr) {
        console.warn("Could not generate image file for sharing, falling back to URL share:", genErr);
      }

      // If mobile device supports sharing image files directly
      if (fileToShare && navigator.canShare && navigator.canShare({ files: [fileToShare] })) {
        await navigator.share({
          title: blog.title,
          text: `${blog.title}\nPublished by MASC · Department of Humanities & Applied Sciences, APSIT\nRead here:`,
          url: blogUrl,
          files: [fileToShare],
        });
        return;
      }

      // Fallback: share text and URL natively
      await navigator.share({
        title: blog.title,
        text: `${blog.title}\nMaths and Applied Sciences Club · APSIT\nRead here:`,
        url: blogUrl,
      });
    } catch (err: any) {
      if (err.name === "AbortError") {
        // User closed or dismissed the share drawer - do nothing
        return;
      }
      console.error("Native share error:", err);
      copyLinkToClipboard(true);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      data-cursor-white="true"
      data-dark-bg="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Container: streamlined for mobile & expansive on desktop */}
      <div className="relative z-10 w-full max-w-4xl max-h-[96vh] sm:max-h-[92vh] flex flex-col lg:flex-row bg-[#080d1a] border border-white/15 rounded-xl shadow-2xl overflow-hidden text-white">
        
        {/* MOBILE TOP BAR (Hidden on desktop) */}
        <div className="flex lg:hidden items-center justify-between px-3.5 py-2.5 border-b border-white/10 shrink-0 bg-[#080d1a]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-white shrink-0">
              Story Card
            </span>
            {isGold ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-display font-bold uppercase tracking-wider bg-[#D4AF37]/20 border border-[#D4AF37]/60 text-[#D4AF37] truncate">
                <Award size={10} className="shrink-0" />
                <span>Gold Edition</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider bg-white/10 border border-white/20 text-neutral-300">
                Editorial
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Format Switcher */}
            <div className="flex items-center bg-white/5 border border-white/10 rounded p-0.5">
              <button
                type="button"
                onClick={() => setFormat("story")}
                className={`px-2 py-1 rounded text-[10px] font-display uppercase tracking-wider flex items-center gap-1 transition-all ${
                  format === "story"
                    ? "bg-white/20 text-white font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Smartphone size={11} />
                <span>9:16</span>
              </button>
              <button
                type="button"
                onClick={() => setFormat("square")}
                className={`px-2 py-1 rounded text-[10px] font-display uppercase tracking-wider flex items-center gap-1 transition-all ${
                  format === "square"
                    ? "bg-white/20 text-white font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Square size={11} />
                <span>1:1</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* LEFT / CENTER COLUMN: Authentic Editorial Card Preview */}
        <div className="flex-1 min-h-0 p-3 sm:p-6 flex flex-col items-center justify-center bg-[#020510] overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10 relative">
          
          {/* Desktop Subtitle Info */}
          <div className="hidden lg:flex text-[11px] font-mono uppercase tracking-widest text-neutral-400 mb-3 items-center gap-2">
            <span>Direct Social Story Card</span>
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: isGold ? "#D4AF37" : "#E5383B" }}
            />
            <span className="text-[10px] text-neutral-500">
              {format === "story" ? "9:16 Vertical Story" : "1:1 Square Post"}
            </span>
          </div>

          {/* THE INTERACTIVE PREVIEW CARD (Scales responsively on mobile so full card is always 100% visible) */}
          <div
            ref={previewCardRef}
            onClick={() => window.open(blogUrl, "_blank")}
            title="Tap to preview blog link"
            className={`relative select-none cursor-pointer transition-all duration-300 flex flex-col justify-between overflow-hidden ${
              format === "story"
                ? "h-full max-h-[50vh] sm:max-h-[56vh] lg:max-h-none lg:w-[330px] aspect-[9/16] w-auto p-3.5 sm:p-5 rounded-md"
                : "h-full max-h-[42vh] sm:max-h-[50vh] lg:max-h-none lg:w-[330px] aspect-square w-auto p-3.5 sm:p-5 rounded-md"
            }`}
            style={{
              backgroundColor: isGold ? "#0b0904" : "#040714",
              border: isGold
                ? "1.5px solid rgba(212, 175, 55, 0.55)"
                : "1.5px solid rgba(255, 255, 255, 0.15)",
              boxShadow: isGold
                ? "0 0 35px rgba(212, 175, 55, 0.15), inset 0 0 40px rgba(212, 175, 55, 0.04)"
                : "0 0 30px rgba(0, 0, 0, 0.6), inset 0 0 30px rgba(229, 56, 59, 0.03)",
            }}
          >
            {/* Subtle Editorial Header Accent Line */}
            <div
              className="absolute top-0 inset-x-0 h-1 pointer-events-none"
              style={{
                background: isGold
                  ? "linear-gradient(90deg, transparent, #D4AF37, transparent)"
                  : "linear-gradient(90deg, transparent, #E5383B, transparent)",
              }}
            />

            {/* CARD HEADER: Official MASC Club Identity & Department Details */}
            <div
              className="relative z-10 w-full flex flex-col gap-1.5 sm:gap-2 border-b pb-2 sm:pb-2.5 shrink-0"
              style={{
                borderColor: isGold
                  ? "rgba(212, 175, 55, 0.25)"
                  : "rgba(255, 255, 255, 0.1)",
              }}
            >
              <div className="flex items-center justify-between w-full gap-1.5">
                {/* Official Club Logo + Institutional Details */}
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="size-7 sm:size-8 rounded-sm overflow-hidden shrink-0 flex items-center justify-center p-0.5 bg-black/60"
                    style={{
                      border: isGold
                        ? "1px solid rgba(212, 175, 55, 0.4)"
                        : "1px solid rgba(255, 255, 255, 0.2)",
                    }}
                  >
                    <img
                      src="/favicon.PNG"
                      alt="MASC Logo"
                      className="size-full object-contain"
                    />
                  </div>

                  <div className="flex flex-col text-left min-w-0">
                    <span className="font-display text-[9px] sm:text-[11px] font-bold tracking-wider text-white uppercase leading-tight truncate">
                      Maths & Applied Sciences Club
                    </span>
                    <span className="text-[7.5px] sm:text-[8.5px] font-mono text-neutral-400 tracking-wide leading-tight truncate">
                      Dept. of Humanities & Applied Sciences
                    </span>
                    <span className="text-[7px] sm:text-[8px] font-mono text-neutral-500 tracking-wider uppercase leading-tight truncate">
                      A. P. Shah Institute of Technology
                    </span>
                  </div>
                </div>

                {/* Official Distinction Badge */}
                {isGold ? (
                  <div className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#D4AF37]">
                    <Award size={9} className="shrink-0" />
                    <span className="text-[6.5px] sm:text-[7.5px] font-display font-bold uppercase tracking-wider">
                      BOTM
                    </span>
                  </div>
                ) : (
                  <div className="shrink-0 flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-white/5 border border-white/10 text-neutral-300">
                    <BookOpen
                      size={8}
                      className="shrink-0 text-[var(--accent,#E5383B)]"
                    />
                    <span className="text-[6.5px] sm:text-[7.5px] font-mono font-medium uppercase tracking-wider">
                      Article
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* CARD BODY: Cover Banner, Title & Synopsis */}
            <div className="relative z-10 w-full my-auto py-1.5 sm:py-2 flex flex-col gap-1.5 sm:gap-2 min-h-0 overflow-hidden">
              {/* Optional Cover Banner for Story format */}
              {blog.bannerUrl && format === "story" && (
                <div
                  className="w-full h-16 sm:h-24 lg:h-28 rounded-sm overflow-hidden bg-black/40 shrink-0"
                  style={{
                    border: isGold
                      ? "1px solid rgba(212, 175, 55, 0.25)"
                      : "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <img
                    src={blog.bannerUrl}
                    alt={blog.title}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                </div>
              )}

              {/* Author & Publication Date */}
              <div className="flex items-center justify-between text-[8px] sm:text-[9.5px] font-mono text-neutral-400 shrink-0">
                <span className="truncate max-w-[65%]">
                  By{" "}
                  <strong className="text-neutral-200">
                    {blog.writtenBy || "MASC Editorial"}
                  </strong>
                </span>
                <span>{formattedDate}</span>
              </div>

              {/* Headline */}
              <h2
                className={`font-display font-bold tracking-tight leading-[1.2] line-clamp-2 sm:line-clamp-3 ${
                  format === "story"
                    ? "text-[12px] sm:text-base lg:text-lg"
                    : "text-[11px] sm:text-sm lg:text-base"
                }`}
                style={{
                  color: isGold ? "#FFF6DF" : "#FFFFFF",
                }}
              >
                {blog.title}
              </h2>

              {/* Description Synopsis */}
              {blog.description && (
                <p
                  className={`font-body text-[9.5px] sm:text-[11px] leading-relaxed text-neutral-300/90 ${
                    format === "story"
                      ? blog.bannerUrl
                        ? "line-clamp-2 sm:line-clamp-3"
                        : "line-clamp-3 sm:line-clamp-4"
                      : "line-clamp-2"
                  }`}
                >
                  {blog.description}
                </p>
              )}
            </div>

            {/* CARD FOOTER: Scannable QR Code, Direct URL & Official Social Tag */}
            <div
              className="relative z-10 w-full flex flex-col gap-1.5 pt-1.5 sm:pt-2 border-t shrink-0"
              style={{
                borderColor: isGold
                  ? "rgba(212, 175, 55, 0.25)"
                  : "rgba(255, 255, 255, 0.1)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                {/* Clean QR Code Container */}
                <div
                  className="p-1 rounded-sm bg-white shrink-0 shadow-md"
                  style={{
                    border: isGold
                      ? "1.5px solid #D4AF37"
                      : "1.5px solid #E5383B",
                  }}
                >
                  <QRCode
                    value={blogUrl}
                    size={format === "story" ? 40 : 34}
                    bgColor="#FFFFFF"
                    fgColor="#000000"
                  />
                </div>

                {/* Scan Callout & Direct Link URL */}
                <div className="flex-1 flex flex-col justify-center gap-0.5 min-w-0">
                  <span
                    className="text-[7.5px] sm:text-[8.5px] font-mono font-bold uppercase tracking-wider truncate"
                    style={{
                      color: isGold
                        ? "#D4AF37"
                        : "var(--accent-hover,#FF5A5F)",
                    }}
                  >
                    Scan to read article
                  </span>

                  <div
                    className="px-2 py-0.5 rounded-sm flex items-center justify-between gap-1 overflow-hidden"
                    style={{
                      backgroundColor: isGold
                        ? "rgba(212, 175, 55, 0.08)"
                        : "rgba(255, 255, 255, 0.06)",
                      border: isGold
                        ? "1px solid rgba(212, 175, 55, 0.3)"
                        : "1px solid rgba(255, 255, 255, 0.12)",
                    }}
                  >
                    <span className="text-[7.5px] sm:text-[8.5px] font-mono text-neutral-200 truncate">
                      masc-apsit/blogs/{blog.slug}
                    </span>
                  </div>

                  <span className="text-[7px] sm:text-[8px] font-mono text-neutral-400 truncate">
                    IG: <strong className="text-neutral-300">@masc.apsit</strong>
                  </span>
                </div>
              </div>

              {/* Official Academic Verification Footnote */}
              <div className="text-[6.5px] sm:text-[7.5px] font-mono text-center text-neutral-500 uppercase tracking-wider">
                Official Publication · MASC APSIT
              </div>
            </div>
          </div>

          <div className="text-[9.5px] sm:text-[10px] text-neutral-400 mt-2 text-center shrink-0">
            Tap preview to test link · Ready for Instagram Stories
          </div>
        </div>

        {/* RIGHT COLUMN / BOTTOM CONTROLS: Format & Actions */}
        <div className="w-full lg:w-[340px] p-3.5 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 bg-[#080d1a] shrink-0">
          {/* Top Close Button for Desktop */}
          <button
            onClick={onClose}
            className="cursor-target hidden lg:block absolute top-3 right-3 z-30 p-2 text-neutral-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>

          {/* Desktop Description & Aspect Ratio Controls */}
          <div className="flex flex-col gap-3">
            {/* Desktop Header */}
            <div className="hidden lg:block">
              <div className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{
                    backgroundColor: isGold
                      ? "#D4AF37"
                      : "var(--accent, #E5383B)",
                  }}
                />
                <h3 className="text-sm font-display font-bold uppercase tracking-wider text-white">
                  {isGold ? "Blog of the Month Edition" : "Official Story Template"}
                </h3>
              </div>
              <p className="text-xs text-neutral-400 mt-1 font-body leading-relaxed">
                {isGold
                  ? "This article is featured as Blog of the Month. The prestigious Gold Edition has been automatically generated for official club distribution."
                  : "Automatically branded with official MASC, Department of Humanities & Applied Sciences, and APSIT publication credentials."}
              </p>
            </div>

            {/* Desktop Aspect Ratio Buttons */}
            <div className="hidden lg:flex flex-col gap-1.5">
              <label className="text-[10.5px] font-mono uppercase tracking-wider text-neutral-400">
                Aspect Ratio
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat("story")}
                  className={`cursor-target p-2 rounded-sm border text-xs font-display uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                    format === "story"
                      ? "border-white bg-white/10 text-white"
                      : "border-white/10 text-neutral-400 hover:text-white"
                  }`}
                >
                  <Smartphone size={14} />
                  <span>Story (9:16)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormat("square")}
                  className={`cursor-target p-2 rounded-sm border text-xs font-display uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                    format === "square"
                      ? "border-white bg-white/10 text-white"
                      : "border-white/10 text-neutral-400 hover:text-white"
                  }`}
                >
                  <Square size={14} />
                  <span>Square (1:1)</span>
                </button>
              </div>
            </div>

            {/* Concise Seamless Flow Highlight (Always visible on mobile & desktop) */}
            <div className="p-2.5 rounded-sm bg-white/5 border border-white/10 text-[11px] font-body text-neutral-300 leading-snug">
              <div className="flex items-center gap-1.5 text-white font-medium mb-1">
                <Sparkles size={13} className="text-[#D4AF37] shrink-0" />
                <span>Automatic Instagram Flow</span>
              </div>
              <p className="text-[10.5px] text-neutral-400">
                Tapping <strong>Download</strong> auto-copies the link to your clipboard so you can immediately paste Instagram's <strong>🔗 Link sticker</strong>!
              </p>

              {/* Expandable detailed tips toggle */}
              <button
                type="button"
                onClick={() => setShowTips(!showTips)}
                className="mt-1.5 text-[10px] text-neutral-400 hover:text-white flex items-center gap-1 font-mono uppercase tracking-wider transition-colors"
              >
                <span>{showTips ? "Hide posting tips" : "How to post on Instagram"}</span>
                {showTips ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
              </button>

              {showTips && (
                <ul className="mt-2 space-y-1 text-neutral-300 text-[10px] list-disc list-inside border-t border-white/10 pt-1.5">
                  <li>Open Instagram Stories and choose this downloaded image.</li>
                  <li>Tap the sticker tray at the top, select <strong>Link</strong>, and paste.</li>
                  <li>Followers can also scan the built-in QR Code directly!</li>
                </ul>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2 pt-1 sm:pt-2 border-t border-white/10">
            {/* Primary Action: Download Pristine 1080x1920 Story Image */}
            <button
              onClick={handleDownload}
              disabled={isExporting}
              className="cursor-target w-full py-2.5 sm:py-3 px-4 rounded-md font-display text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 text-white"
              style={{
                backgroundColor: isGold ? "#8A6212" : "var(--accent, #E5383B)",
                boxShadow: isGold
                  ? "0 0 20px rgba(212, 175, 55, 0.4)"
                  : "0 0 20px rgba(229, 56, 59, 0.4)",
              }}
            >
              {isExporting ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Generating 1080p Story...</span>
                </>
              ) : (
                <>
                  <Download size={15} />
                  <span>Download Story PNG</span>
                </>
              )}
            </button>

            {/* Secondary Actions: Share & Copy Link */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleNativeShare}
                disabled={isExporting}
                className="cursor-target w-full py-2 px-2.5 rounded border border-white/20 bg-white/5 hover:bg-white/10 text-white font-display text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <Share2 size={13} />
                <span>Share</span>
              </button>

              <button
                onClick={() => copyLinkToClipboard(true)}
                className="cursor-target w-full py-2 px-2.5 rounded border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white font-mono text-[10.5px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={12} className="text-green-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialShareModal;
