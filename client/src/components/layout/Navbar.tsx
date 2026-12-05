"use client";

import { usePathname } from "next/navigation";

const navs: {
  name: string;
  path: string;
}[] = [
  { name: "Home", path: "/" },
  { name: "Events", path: "/events" },
  { name: "Blogs", path: "/blogs" },
  { name: "Register", path: "/register" },
];

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IoMdAdd } from "react-icons/io";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useUserStore } from "@/store/user";
import { fetchHeroNotificationItem, HeroNotificationItem } from "@/lib/heroNotification";
import { useCoverStore } from "@/store/cover";
import { useThemeStore } from "@/store/theme";
import { useTelescopeSpotlightStore } from "@/store/telescope";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const { isAuth } = useUserStore();
  const { theme, toggleTheme, setTheme } = useThemeStore();
  const { spotlightTarget } = useTelescopeSpotlightStore();
  const isLight = theme === "light";

  const [notificationItem, setNotificationItem] = useState<HeroNotificationItem | null>(null);
  const { hovered, setHovered } = useCoverStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const saved = localStorage.getItem("masc-theme") as "dark" | "light" | null;
    if (saved && (saved === "dark" || saved === "light")) {
      setTheme(saved);
    }
  }, [setTheme]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let active = true;
    const loadNotification = async () => {
      const nextItem = await fetchHeroNotificationItem();
      if (active) {
        setNotificationItem(nextItem);
      }
    };

    loadNotification();
    return () => {
      active = false;
    };
  }, []);

  const handleNav = async (nav: string) => {
    setOpen(false);

    if (nav === "teams" || nav === "team" || nav === "#team") {
      if (pathname === "/") {
        const el = document.getElementById("team");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      return router.push("/#team");
    }

    if (nav === "about" || nav === "#about") {
      if (pathname === "/") {
        const el = document.getElementById("about");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      return router.push("/#about");
    }

    if (nav == "/login" && pathname != "/login") {
      return router.push(`/login?redirect=${pathname}`);
    }

    router.push(nav);
  };

  return (
    <>
      <nav
        className={`fixed select-none top-0 left-0 z-30 flex w-screen items-center justify-between transition-all duration-300 px-6 md:px-12 py-3 ${
          isLight
            ? scrolled
              ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-black/10 text-neutral-900"
              : "bg-white/80 backdrop-blur-md border-b border-black/5 md:bg-transparent md:border-transparent text-neutral-900"
            : scrolled
            ? "bg-[#030612]/95 backdrop-blur-md shadow-lg border-b border-white/10 text-white"
            : "bg-[#020512]/80 backdrop-blur-md border-b border-white/5 md:bg-transparent md:border-transparent text-white"
        }`}
      >
        {/* Left: Brand (MASC Telescope Logo) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="MASC Home"
            className={`cursor-target flex items-center justify-center p-1 cursor-pointer transition-colors ${
              isLight ? "text-neutral-900 hover:text-[var(--accent)]" : "text-white hover:text-[var(--accent-hover)]"
            }`}
          >
            <svg
              className="h-9 w-9 overflow-visible"
              viewBox="24 55 114 136"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Tripod Mount & Legs */}
              <circle cx="80" cy="95" r="7.5" fill="currentColor" />
              <rect x="76" y="92" width="8" height="12" rx="2" fill="currentColor" />
              <polygon points="78,100 82,100 83,184 77,184" fill="currentColor" />
              <polygon points="76,98 79,102 46,186 42,184" fill="currentColor" />
              <polygon points="84,98 81,102 118,186 122,184" fill="currentColor" />
              <line
                x1="58"
                y1="146"
                x2="106"
                y2="146"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="80" cy="146" r="3" fill="currentColor" />

              {/* Telescope Optical Tube (up-right ~-22 deg pose matching favicon.PNG) */}
              <g transform="rotate(-22 80 95)">
                <rect x="52" y="89" width="56" height="12" rx="1.5" fill="currentColor" />
                <rect x="76" y="87" width="8" height="16" rx="2" fill="currentColor" />
                <rect x="108" y="87" width="22" height="16" rx="2" fill="currentColor" />
                <rect x="130" y="86" width="3.5" height="18" rx="1" fill="currentColor" />
                <rect x="40" y="91" width="12" height="8" rx="1" fill="currentColor" />
                <rect x="32" y="89" width="8" height="12" rx="1.5" fill="currentColor" />
                <rect x="27" y="90" width="5" height="10" rx="1" fill="currentColor" />
                <rect x="72" y="81" width="24" height="4.5" rx="1" fill="currentColor" />
                <line x1="77" y1="85" x2="77" y2="89" stroke="currentColor" strokeWidth="2" />
                <line x1="91" y1="85" x2="91" y2="89" stroke="currentColor" strokeWidth="2" />
              </g>
            </svg>
          </button>
        </div>

        {/* Center: Shifted in Center Navbar Buttons */}
        <div
          id="masc-nav-center"
          className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center pointer-events-auto"
        >
          <div
            className={`relative flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-300 ${
              isLight
                ? "bg-white/85 border-black/10 shadow-[0_2px_12px_rgba(0,0,0,0.06)] backdrop-blur-md"
                : "bg-[#040816]/80 border-white/15 shadow-[0_4px_24px_rgba(0,0,0,0.5),0_0_20px_rgba(88,166,255,0.18)] backdrop-blur-md"
            }`}
          >
            {/* Subtle celestial beam illumination halo on center buttons */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none opacity-40 blur-sm"
              style={{
                background: isLight
                  ? "radial-gradient(ellipse at center, rgba(198,40,40,0.15), transparent 70%)"
                  : "radial-gradient(ellipse at center, rgba(88,166,255,0.25), transparent 70%)",
              }}
            />

            {navs.map((nav) => {
              const isActive = pathname === nav.path;
              const navKey = nav.name.toLowerCase();
              const isSpotlighted = spotlightTarget === navKey;
              return (
                <span
                  onClick={() => handleNav(nav.path)}
                  key={nav.name}
                  data-nav-spotlight={navKey}
                  className={`relative flex flex-row justify-center items-center cursor-target group px-3 py-1 rounded-full transition-all duration-300 ${
                    isSpotlighted
                      ? isLight
                        ? "bg-[var(--accent)]/12 ring-1 ring-[var(--accent)]/60 scale-105"
                        : "bg-sky-200/18 ring-1 ring-sky-200/60 shadow-[0_0_16px_rgba(186,230,253,0.45)] scale-105"
                      : isActive
                      ? isLight
                        ? "bg-black/5"
                        : "bg-white/10"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`text-xs lowercase font-display transition-colors duration-300 ${
                      isSpotlighted
                        ? isLight
                          ? "text-[var(--accent)] font-bold"
                          : "text-white font-bold"
                        : isActive
                        ? "text-[var(--accent-text)] font-bold"
                        : isLight
                        ? "text-neutral-700 group-hover:text-black font-medium"
                        : "text-neutral-300 group-hover:text-white"
                    }`}
                  >
                    {nav.name}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex flex-row flex-nowrap gap-3 lg:gap-4 items-center shrink-0">
          <Link
            href={isAuth ? "/profile" : pathname !== "/login" ? `/login?redirect=${encodeURIComponent(pathname)}` : "/login"}
            prefetch={true}
            className="flex flex-row justify-center items-center group cursor-target cursor-pointer px-2 py-1"
          >
            <div
              className={`size-1.5 transition-colors duration-200 mr-1.5 ${
                isLight ? "bg-neutral-300 group-hover:bg-[var(--accent)]" : "bg-neutral-600 group-hover:bg-[var(--accent)]"
              }`}
            />
            <span
              className={`text-xs lowercase font-display transition-colors duration-200 ${
                isLight ? "text-neutral-700 group-hover:text-black font-medium" : "text-neutral-300 group-hover:text-white"
              }`}
            >
              {isAuth ? "profile" : "login"}
            </span>
          </Link>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            title="Toggle Light / Dark Mode"
            className={`cursor-target flex items-center gap-1 px-3 py-1 text-[11px] font-display transition-all duration-200 rounded-sm ${
              isLight
                ? "border border-black/25 bg-black/5 text-neutral-900 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                : "border border-white/20 bg-white/5 text-neutral-300 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)]"
            }`}
          >
            <span>{isLight ? "☾ DARK" : "☼ LIGHT"}</span>
          </button>
        </div>

      {/* MOBILE HAMBURGER BUTTON */}
      <button
        type="button"
        data-nav-spotlight="menu"
        onClick={() => setOpen((prev) => !prev)}
        onTouchEnd={(e) => {
          e.preventDefault();
          setOpen((prev) => !prev);
        }}
        className={`md:hidden flex flex-col justify-center items-end gap-1.5 size-11 p-2.5 rounded-sm cursor-pointer touch-manipulation focus:outline-none transition-all duration-300 ${
          spotlightTarget === "menu"
            ? isLight
              ? "ring-1 ring-[var(--accent)]/60 bg-[var(--accent)]/10 scale-105"
              : "ring-1 ring-sky-200/60 bg-sky-200/15 shadow-[0_0_16px_rgba(186,230,253,0.45)] scale-105"
            : ""
        }`}
        aria-label="Toggle navigation menu"
        aria-expanded={open}
      >
        <span className={`w-6 h-[2px] rounded-full pointer-events-none transition-all duration-200 ${isLight ? "bg-black" : "bg-white"}`} />
        <span className={`w-4.5 h-[2px] rounded-full pointer-events-none transition-all duration-200 ${isLight ? "bg-black" : "bg-white"}`} />
        <span className={`w-3 h-[2px] rounded-full pointer-events-none transition-all duration-200 ${isLight ? "bg-black" : "bg-white"}`} />
      </button>
    </nav>

    {/* MOBILE DRAWER (Mounted via Portal directly on document.body for zero stacking context / overflow traps) */}
    {mounted &&
      createPortal(
        <div
          className={`fixed md:hidden inset-0 w-full h-[100dvh] z-[9999] flex flex-col p-6 overflow-y-auto transition-transform duration-300 ease-in-out ${
            open ? "translate-x-0 pointer-events-auto" : "translate-x-full pointer-events-none"
          } ${
            isLight ? "bg-white text-neutral-900" : "bg-[#050814] text-white"
          }`}
          style={{
            boxShadow: open ? "-8px 0 32px rgba(0,0,0,0.6)" : "none",
          }}
        >
          {/* HEADER WITH LOGO & CLOSE BUTTON */}
          <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
            <span
              onClick={() => handleNav("/")}
              className="font-display text-2xl font-bold tracking-tight cursor-pointer"
            >
              MASC
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              onTouchEnd={(e) => {
                e.preventDefault();
                setOpen(false);
              }}
              className="size-11 flex items-center justify-center p-2 rounded-sm cursor-pointer touch-manipulation hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all"
              aria-label="Close menu"
            >
              <IoMdAdd className={`${isLight ? "text-black" : "text-white"} rotate-45`} size={32} />
            </button>
          </div>

          {/* LINKS */}
          <div className="flex flex-col gap-5 mt-5 flex-1">
            {navs.map((nav) => (
              <span
                key={`${nav.name} mobile`}
                onClick={() => handleNav(nav.path)}
                className={`text-2xl font-display font-semibold tracking-tight capitalize cursor-pointer transition hover:translate-x-1 border-b pb-3 ${
                  isLight
                    ? "border-black/10 text-neutral-800 hover:text-[var(--accent)]"
                    : "border-white/10 text-neutral-200 hover:text-[var(--accent-hover)]"
                }`}
              >
                {nav.name}
              </span>
            ))}

            {/* In-page quick jumps */}
            <span
              onClick={() => handleNav("#about")}
              className={`text-2xl font-display font-semibold tracking-tight capitalize cursor-pointer transition hover:translate-x-1 border-b pb-3 ${
                isLight
                  ? "border-black/10 text-neutral-800 hover:text-[var(--accent)]"
                  : "border-white/10 text-neutral-200 hover:text-[var(--accent-hover)]"
              }`}
            >
              About / Explore
            </span>

            <span
              onClick={() => handleNav("#team")}
              className={`text-2xl font-display font-semibold tracking-tight capitalize cursor-pointer transition hover:translate-x-1 border-b pb-3 ${
                isLight
                  ? "border-black/10 text-neutral-800 hover:text-[var(--accent)]"
                  : "border-white/10 text-neutral-200 hover:text-[var(--accent-hover)]"
              }`}
            >
              Our Team
            </span>

            <Link
              href={isAuth ? "/profile" : pathname !== "/login" ? `/login?redirect=${encodeURIComponent(pathname)}` : "/login"}
              prefetch={true}
              onClick={() => setOpen(false)}
              className={`text-2xl font-display font-semibold tracking-tight cursor-pointer transition hover:translate-x-1 border-b pb-3 ${
                isLight
                  ? "border-black/10 text-neutral-800 hover:text-[var(--accent)]"
                  : "border-white/10 text-neutral-200 hover:text-[var(--accent-hover)]"
              }`}
            >
              {isAuth ? "Profile" : "Login"}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className={`self-start mt-2 px-3.5 py-2 text-xs font-display border rounded-sm transition-all duration-200 cursor-pointer touch-manipulation ${
                isLight
                  ? "border-black/30 bg-black/5 text-neutral-900 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  : "border-white/20 bg-white/5 text-neutral-200 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)]"
              }`}
            >
              {isLight ? "☾ Switch to Dark Mode" : "☼ Switch to Light Mode"}
            </button>

            {/* BOTTOM NOTIFICATION */}
            {notificationItem && (
              <div
                onClick={() => {
                  setOpen(false);
                  router.push(notificationItem.href);
                }}
                style={
                  notificationItem.kind === "blogOfMonth" && !isLight
                    ? {
                        backgroundImage:
                          "linear-gradient(135deg, rgba(232, 184, 75, 0.12), rgba(2, 5, 18, 0.9))",
                      }
                    : undefined
                }
                className={`cursor-pointer flex flex-row gap-x-3 justify-start items-center border rounded-md p-3 mt-auto transition-colors ${
                  notificationItem.kind === "blogOfMonth"
                    ? isLight
                      ? "border-[var(--feature-line)] bg-[#F8F1DF]"
                      : "border-[var(--feature-line)] bg-[#020512]/90"
                    : isLight
                    ? "border-black/20 bg-neutral-100"
                    : "border-white/15 bg-black/60"
                }`}
              >
                <div
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded ${
                    notificationItem.kind === "blogOfMonth"
                      ? isLight
                        ? "bg-[#efe5c9] border border-[var(--feature-line)]"
                        : "bg-neutral-900 border border-[var(--feature-line)]"
                      : isLight
                      ? "bg-neutral-200 border border-black/20"
                      : "bg-neutral-900 border border-white/10"
                  }`}
                >
                  <img
                    src={notificationItem.banner || "/hero-cosmos.jpeg"}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
                    }}
                    className="h-full w-full object-cover"
                    alt={notificationItem.title}
                  />
                </div>
                <div className="flex flex-col justify-center overflow-hidden">
                  <span
                    className="text-[10px] uppercase tracking-widest font-display font-bold"
                    style={{
                      color:
                        notificationItem.kind === "blogOfMonth"
                          ? "var(--feature-text)"
                          : "var(--accent-text)",
                    }}
                  >
                    {notificationItem.kind === "blogOfMonth" ? "★ Blog Of The Month" : "Upcoming"}
                  </span>
                  <span
                    className={`text-xs font-medium font-display truncate ${
                      isLight ? "text-neutral-900" : "text-white"
                    }`}
                  >
                    {notificationItem.title}
                  </span>
                  <span
                    className={`text-[10px] font-mono mt-0.5 ${
                      notificationItem.kind === "blogOfMonth"
                        ? isLight
                          ? "text-[#6b4f12]"
                          : "text-neutral-300"
                        : isLight
                        ? "text-neutral-600"
                        : "text-neutral-400"
                    }`}
                  >
                    {notificationItem.subtitle}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
  </>
);
};

export default Navbar;
