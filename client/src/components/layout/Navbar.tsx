"use client";

import { usePathname } from "next/navigation";

const navs: { name: string; path: string; label: string }[] = [
  { name: "Home",     path: "/",         label: "00" },
  { name: "Events",   path: "/events",   label: "01" },
  { name: "Blogs",    path: "/blogs",    label: "02" },
  { name: "Register", path: "/register", label: "03" },
];

// Extra in-page jumps shown in the drawer
const secondaryNavs: { name: string; target: string; label: string }[] = [
  { name: "About",    target: "#about", label: "04" },
  { name: "Our Team", target: "#team",  label: "05" },
];

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useUserStore } from "@/store/user";
import { fetchHeroNotificationItem, HeroNotificationItem } from "@/lib/heroNotification";
import { useThemeStore } from "@/store/theme";

// --- small telescope SVG used inside the drawer ---
const DrawerTelescope = ({
  angleDeg,
  color,
  beamOn,
}: {
  angleDeg: number;
  color: string;
  beamOn: boolean;
}) => {
  // beam as a long wedge emanating from the aperture tip at SVG-local 0°
  // The whole <g> rotates to `angleDeg`
  return (
    <svg
      viewBox="0 0 160 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full overflow-visible"
    >
      {/* Tripod */}
      <circle cx="80" cy="95" r="7.5" fill={color} />
      <rect x="76" y="92" width="8" height="12" rx="2" fill={color} />
      <polygon points="78,100 82,100 83,184 77,184" fill={color} />
      <polygon points="76,98 79,102 46,186 42,184" fill={color} />
      <polygon points="84,98 81,102 118,186 122,184" fill={color} />
      <line x1="58" y1="146" x2="106" y2="146" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="80" cy="146" r="3" fill={color} />
      <circle id="drawer-telescope-pivot" cx="80" cy="95" r="0.1" opacity="0" pointerEvents="none" />

      {/* Rotating optical tube + beam */}
      <motion.g
        animate={{ rotate: angleDeg }}
        transition={{ type: "spring", stiffness: 180, damping: 18, mass: 0.8 }}
        style={{
          transformBox: "view-box",
          transformOrigin: "80px 95px",
        }}
      >
        <circle cx="133.5" cy="95" r="0.1" opacity="0" pointerEvents="none" />

        {/* Beam — only when beamOn */}
        {beamOn && (
          <polygon
            points="133.5,91 133.5,99 500,130 500,60"
            fill="url(#beamGrad)"
            opacity="0.55"
          />
        )}

        {/* Tube body */}
        <rect x="52" y="89" width="56" height="12" rx="1.5" fill={color} />
        <rect x="76" y="87" width="8"  height="16" rx="2"   fill={color} />
        <rect x="108" y="87" width="22" height="16" rx="2"  fill={color} />
        <rect x="130" y="86" width="3.5" height="18" rx="1" fill={color} />
        <rect x="40" y="91" width="12" height="8"  rx="1"   fill={color} />
        <rect x="32" y="89" width="8"  height="12" rx="1.5" fill={color} />
        <rect x="27" y="90" width="5"  height="10" rx="1"   fill={color} />
        <rect x="72" y="81" width="24" height="4.5" rx="1"  fill={color} />
        <line x1="77" y1="85" x2="77" y2="89" stroke={color} strokeWidth="2" />
        <line x1="91" y1="85" x2="91" y2="89" stroke={color} strokeWidth="2" />

        <defs>
          <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#E5383B" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#E5383B" stopOpacity="0" />
          </linearGradient>
        </defs>
      </motion.g>
    </svg>
  );
};

const adminQuickLinks: { name: string; path: string; adminOnly?: boolean }[] = [
  { name: "Events", path: "/admin/events" },
  { name: "Blogs", path: "/admin/blogs" },
  { name: "Team", path: "/admin/team" },
  { name: "Hero Sky", path: "/admin/hero-sky", adminOnly: true },
];

// Angles the telescope aims at each nav item in the drawer.
// The drawer telescope sits at the top-left; nav items are stacked below-right.
// Each angle points approximately right-and-downward, increasing per item.
const NAV_ANGLES = [-10, 2, 12, 22, 34, 44, 56];

const Navbar = () => {
  const [open, setOpen]         = useState(false);
  const [mounted, setMounted]   = useState(false);
  const router   = useRouter();
  const pathname = usePathname();

  useEffect(() => { setMounted(true); }, []);

  const { isAuth, user }                  = useUserStore();
  const { theme, toggleTheme, setTheme }  = useThemeStore();
  const isLight = theme === "light";
  const canAccessAdmin = mounted && isAuth && ["ORGANIZOR", "ADMIN"].includes(user?.role || "");
  const isStrictAdmin = mounted && isAuth && user?.role === "ADMIN";

  const [notificationItem, setNotificationItem] = useState<HeroNotificationItem | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Index of the nav item currently being spotlighted (-1 = none)
  const [spotlightIdx, setSpotlightIdx] = useState(-1);
  const spotlightTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const idleRepeatTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleAttentionRef = useRef(false);
  const [idleMenuAttention, setIdleMenuAttention] = useState(false);

  // Telescope angle inside the drawer
  const [drawerAngleDeg, setDrawerAngleDeg] = useState(-22);
  const [beamOn, setBeamOn]                 = useState(false);

  // Lock scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  // Close on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  // Persist theme
  useEffect(() => {
    const saved = localStorage.getItem("masc-theme") as "dark" | "light" | null;
    if (saved === "dark" || saved === "light") setTheme(saved);
  }, [setTheme]);

  // Scroll detection
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape key closes drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    let attentionTimer: ReturnType<typeof setTimeout> | null = null;

    const updateIdleAttention = (next: boolean) => {
      if (idleAttentionRef.current === next) return;
      idleAttentionRef.current = next;
      setIdleMenuAttention(next);
    };

    const startIdleAttention = () => {
      updateIdleAttention(true);
      attentionTimer = setTimeout(() => updateIdleAttention(false), 2200);
      idleTimer = setTimeout(startIdleAttention, 30000);
    };

    const resetIdleAttention = () => {
      if (idleTimer) clearTimeout(idleTimer);
      if (attentionTimer) clearTimeout(attentionTimer);
      updateIdleAttention(false);
      idleTimer = setTimeout(startIdleAttention, 30000);
    };

    idleTimer = setTimeout(startIdleAttention, 30000);
    window.addEventListener("mousemove", resetIdleAttention, { passive: true });
    window.addEventListener("mousedown", resetIdleAttention, { passive: true });
    window.addEventListener("touchstart", resetIdleAttention, { passive: true });
    window.addEventListener("keydown", resetIdleAttention);
    window.addEventListener("scroll", resetIdleAttention, { passive: true });

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      if (attentionTimer) clearTimeout(attentionTimer);
      window.removeEventListener("mousemove", resetIdleAttention);
      window.removeEventListener("mousedown", resetIdleAttention);
      window.removeEventListener("touchstart", resetIdleAttention);
      window.removeEventListener("keydown", resetIdleAttention);
      window.removeEventListener("scroll", resetIdleAttention);
    };
  }, []);

  // Notification
  useEffect(() => {
    let active = true;
    fetchHeroNotificationItem().then((item) => { if (active) setNotificationItem(item); });
    return () => { active = false; };
  }, []);

  // When drawer opens, run the spotlight sweep — then repeat on idle
  useEffect(() => {
    // clear any in-flight timers
    spotlightTimers.current.forEach(clearTimeout);
    spotlightTimers.current = [];
    if (idleRepeatTimer.current) clearTimeout(idleRepeatTimer.current);

    if (!open) {
      setSpotlightIdx(-1);
      setBeamOn(false);
      setDrawerAngleDeg(-22);
      return;
    }

    const allItems = canAccessAdmin
      ? [...navs, ...secondaryNavs, { name: "Admin", path: "/admin/nav", label: "06" }]
      : [...navs, ...secondaryNavs];
    const BASE_DELAY  = 320;   // wait for drawer spring to settle
    const STEP        = 480;   // ms between each item
    const IDLE_PAUSE  = 3500;  // ms quiet time before repeating

    const runSweep = (initialDelay: number) => {
      setBeamOn(true);

      allItems.forEach((_, i) => {
        const t = setTimeout(() => {
          setDrawerAngleDeg(NAV_ANGLES[i]);
          setSpotlightIdx(i);
        }, initialDelay + i * STEP);
        spotlightTimers.current.push(t);
      });

      // Return telescope to rest, kill beam, then schedule next sweep
      const sweepDuration = initialDelay + allItems.length * STEP + 300;
      const restT = setTimeout(() => {
        setSpotlightIdx(-1);
        setBeamOn(false);
        setDrawerAngleDeg(-22);

        // Schedule idle repeat
        idleRepeatTimer.current = setTimeout(() => {
          spotlightTimers.current.forEach(clearTimeout);
          spotlightTimers.current = [];
          runSweep(0);
        }, IDLE_PAUSE);
      }, sweepDuration);
      spotlightTimers.current.push(restT);
    };

    runSweep(BASE_DELAY);

    return () => {
      spotlightTimers.current.forEach(clearTimeout);
      if (idleRepeatTimer.current) clearTimeout(idleRepeatTimer.current);
    };
  }, [open, canAccessAdmin]);

  const clearDrawerSweep = () => {
    spotlightTimers.current.forEach(clearTimeout);
    spotlightTimers.current = [];
    if (idleRepeatTimer.current) clearTimeout(idleRepeatTimer.current);
  };

  const aimDrawerTelescopeAt = (element: HTMLElement, index: number) => {
    clearDrawerSweep();
    setSpotlightIdx(index);
    setBeamOn(true);

    const pivot = document.getElementById("drawer-telescope-pivot");
    if (!pivot) return;

    const pivotRect = pivot.getBoundingClientRect();
    const targetRect = element.getBoundingClientRect();
    const targetX = targetRect.left + targetRect.width * 0.5;
    const targetY = targetRect.top + targetRect.height * 0.5;
    const angle = (Math.atan2(
      targetY - (pivotRect.top + pivotRect.height * 0.5),
      targetX - (pivotRect.left + pivotRect.width * 0.5),
    ) * 180) / Math.PI;

    setDrawerAngleDeg(Math.max(-35, Math.min(75, angle)));
  };

  const restDrawerTelescope = () => {
    setSpotlightIdx(-1);
    setBeamOn(false);
    setDrawerAngleDeg(-22);
  };

  const handleNav = (nav: string) => {
    setOpen(false);
    if (nav === "#team") {
      if (pathname === "/") {
        document.getElementById("team")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      return router.push("/#team");
    }
    if (nav === "#about") {
      if (pathname === "/") {
        document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      return router.push("/#about");
    }
    if (nav === "/login" && pathname !== "/login") {
      return router.push(`/login?redirect=${pathname}`);
    }
    router.push(nav);
  };

  const telescopeColor = isLight ? "#0f172a" : "#ffffff";

  return (
    <>
      {/* ── Thin top bar: just the logo-trigger + right actions ── */}
      <nav
        className={`fixed select-none top-0 left-0 z-30 w-screen transition-all duration-300 ${
          isLight
            ? scrolled
              ? "bg-white/95 backdrop-blur-md border-b border-black/10 text-neutral-900"
              : "bg-transparent text-neutral-900"
            : scrolled
            ? "bg-[#030612]/95 backdrop-blur-md border-b border-white/10 text-white"
            : "bg-transparent text-white"
        }`}
      >
        <div className="flex items-center justify-between px-5 md:px-10 py-3">

          {/* Left: telescope logo — click to open drawer */}
          <motion.button
            type="button"
            onClick={() => setOpen((p) => !p)}
            data-nav-spotlight="menu"
            aria-label="Open navigation"
            aria-expanded={open}
            animate={idleMenuAttention ? {
              rotate: [0, -3, 3, -2, 2, 0],
              scale: [1, 1.025, 1.025, 1.015, 1.015, 1],
            } : { rotate: 0, scale: 1 }}
            transition={idleMenuAttention
              ? { duration: 1.1, repeat: 1, ease: "easeInOut" }
              : { type: "spring", stiffness: 260, damping: 20 }}
            className={`cursor-target group flex items-center gap-2.5 cursor-pointer transition-all duration-200 ${
              isLight ? "text-neutral-900" : "text-white"
            } ${idleMenuAttention ? "drop-shadow-[0_0_12px_rgba(229,56,59,0.75)]" : ""}`}
          >
            <svg
              className={`h-8 w-8 overflow-visible transition-all duration-300 ${
                open
                  ? "drop-shadow-[0_0_10px_rgba(229,56,59,0.8)]"
                  : isLight
                  ? "group-hover:drop-shadow-[0_0_6px_rgba(198,40,40,0.5)]"
                  : "group-hover:drop-shadow-[0_0_8px_rgba(229,56,59,0.7)]"
              }`}
              viewBox="24 55 114 136"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="80" cy="95" r="7.5" fill="currentColor" />
              <rect x="76" y="92" width="8" height="12" rx="2" fill="currentColor" />
              <polygon points="78,100 82,100 83,184 77,184" fill="currentColor" />
              <polygon points="76,98 79,102 46,186 42,184" fill="currentColor" />
              <polygon points="84,98 81,102 118,186 122,184" fill="currentColor" />
              <line x1="58" y1="146" x2="106" y2="146" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="80" cy="146" r="3" fill="currentColor" />
              <g transform="rotate(-22 80 95)">
                <rect x="52"  y="89" width="56"  height="12" rx="1.5" fill="currentColor" />
                <rect x="76"  y="87" width="8"   height="16" rx="2"   fill="currentColor" />
                <rect x="108" y="87" width="22"  height="16" rx="2"   fill="currentColor" />
                <rect x="130" y="86" width="3.5" height="18" rx="1"   fill="currentColor" />
                <rect x="40"  y="91" width="12"  height="8"  rx="1"   fill="currentColor" />
                <rect x="32"  y="89" width="8"   height="12" rx="1.5" fill="currentColor" />
                <rect x="27"  y="90" width="5"   height="10" rx="1"   fill="currentColor" />
                <rect x="72"  y="81" width="24"  height="4.5" rx="1"  fill="currentColor" />
                <line x1="77" y1="85" x2="77" y2="89" stroke="currentColor" strokeWidth="2" />
                <line x1="91" y1="85" x2="91" y2="89" stroke="currentColor" strokeWidth="2" />
              </g>
            </svg>

            <div className="flex flex-col leading-none">
              <span className="text-sm font-display font-bold tracking-[0.2em]">MASC</span>
              <span className="text-[9px] font-mono tracking-widest mt-0.5 text-neutral-500">
                {open ? "[ CLOSE ]" : "[ MENU ]"}
              </span>
            </div>
          </motion.button>

          {/* Right: admin (role-gated) + login/profile + theme */}
          <div className="flex flex-row gap-2 items-center">
            {canAccessAdmin && (
              <Link
                href="/admin/nav"
                prefetch={true}
                className={`cursor-target group flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-display tracking-widest transition-all duration-200 border ${
                  pathname.startsWith("/admin")
                    ? "border-[var(--accent)] text-[var(--accent-text)]"
                    : isLight
                    ? "border-black/15 text-neutral-700 hover:border-[var(--accent)] hover:text-[var(--accent)] bg-transparent"
                    : "border-white/15 text-neutral-300 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)] bg-transparent"
                }`}
              >
                <span
                  className="size-1 rounded-full transition-colors duration-200"
                  style={{ backgroundColor: "var(--accent, #E5383B)" }}
                />
                ADMIN
              </Link>
            )}

            <Link
              href={isAuth ? "/profile" : pathname !== "/login" ? `/login?redirect=${encodeURIComponent(pathname)}` : "/login"}
              prefetch={true}
              className={`cursor-target group flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-display tracking-widest transition-all duration-200 border ${
                isLight
                  ? "border-black/15 text-neutral-700 hover:border-[var(--accent)] hover:text-[var(--accent)] bg-transparent"
                  : "border-white/15 text-neutral-300 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)] bg-transparent"
              }`}
            >
              <span className={`size-1 rounded-full transition-colors duration-200 ${
                isAuth
                  ? "bg-green-500"
                  : isLight
                  ? "bg-neutral-400 group-hover:bg-[var(--accent)]"
                  : "bg-neutral-600 group-hover:bg-[var(--accent)]"
              }`} />
              {isAuth ? "PROFILE" : "LOGIN"}
            </Link>

            <button
              onClick={toggleTheme}
              title="Toggle Light / Dark Mode"
              className={`cursor-target px-3 py-1.5 text-[11px] font-mono tracking-widest transition-all duration-200 border ${
                isLight
                  ? "border-black/15 text-neutral-600 hover:border-[var(--accent)] hover:text-[var(--accent)] bg-transparent"
                  : "border-white/15 text-neutral-400 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)] bg-transparent"
              }`}
            >
              {isLight ? "☾" : "☼"}
            </button>
          </div>
        </div>

        {scrolled && (
          <div className={`absolute bottom-0 left-0 w-full h-px ${isLight ? "bg-black/8" : "bg-white/8"}`} />
        )}
      </nav>

      {/* ── Left-side navigation drawer ── */}
      {mounted && createPortal(
        <>
          {/* Backdrop */}
          <AnimatePresence>
            {open && (
              <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-[9998]"
                style={{
                  background: isLight
                    ? "rgba(248,250,252,0.55)"
                    : "rgba(2,5,18,0.75)",
                  backdropFilter: "blur(4px)",
                }}
              />
            )}
          </AnimatePresence>

          {/* Drawer panel */}
          <motion.div
            key="drawer"
            initial={{ x: "-100%" }}
            animate={{ x: open ? "0%" : "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className={`fixed top-0 left-0 z-[9999] h-[100dvh] w-[min(340px,88vw)] flex flex-col overflow-hidden ${
              isLight
                ? "bg-white/97 border-r border-black/10 text-neutral-900"
                : "bg-[#04081a]/97 border-r border-white/10 text-white"
            }`}
            style={{ backdropFilter: "blur(16px)" }}
          >
            {/* Top: logo row */}
            <div className={`flex items-center justify-between px-6 py-5 border-b ${
              isLight ? "border-black/8" : "border-white/8"
            }`}>
              <button
                onClick={() => handleNav("/")}
                className="cursor-target flex items-center gap-2.5"
              >
                <div className="flex flex-col leading-none">
                  <span className="text-sm font-display font-bold tracking-[0.25em]">MASC</span>
                  <span className="text-[9px] font-mono tracking-widest mt-0.5 text-neutral-500">
                    APSIT · EST. 2024
                  </span>
                </div>
              </button>

              <button
                onClick={() => setOpen(false)}
                className={`cursor-target flex items-center gap-1 px-2.5 py-1.5 font-mono text-[10px] tracking-widest border transition-all ${
                  isLight
                    ? "border-black/15 text-neutral-600 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    : "border-white/15 text-neutral-400 hover:border-[var(--accent-hover)] hover:text-white"
                }`}
                aria-label="Close navigation"
              >
                <span className="opacity-60">[</span>
                <span>ESC</span>
                <span className="opacity-60">]</span>
              </button>
            </div>

            {/* Middle: telescope + nav items side-by-side */}
            <div className="flex flex-1 overflow-hidden">

              {/* Telescope column */}
              <div className={`w-16 shrink-0 flex flex-col items-center pt-6 border-r ${
                isLight ? "border-black/8" : "border-white/8"
              }`}>
                <div className="w-12 h-16">
                  <DrawerTelescope
                    angleDeg={drawerAngleDeg}
                    color={telescopeColor}
                    beamOn={beamOn}
                  />
                </div>

                {/* Vertical coordinate line */}
                <div className={`mt-4 flex-1 w-px ${isLight ? "bg-black/8" : "bg-white/8"}`} />
              </div>

              {/* Nav items column */}
              <div className="flex-1 flex flex-col py-4 overflow-y-auto">

                {/* Primary nav */}
                {navs.map((nav, i) => {
                  const isActive      = pathname === nav.path;
                  const isSpotlighted = spotlightIdx === i;
                  return (
                    <motion.button
                      key={nav.name}
                      onClick={() => handleNav(nav.path)}
                      onMouseEnter={(event) => aimDrawerTelescopeAt(event.currentTarget, i)}
                      onMouseLeave={restDrawerTelescope}
                      data-nav-index={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: open ? 0.08 + i * 0.06 : 0, duration: 0.3 }}
                      className={`cursor-target group relative flex items-center gap-4 px-6 py-4 text-left transition-all duration-250 ${
                        isSpotlighted
                          ? isLight
                            ? "bg-[var(--accent)]/6"
                            : "bg-[var(--accent)]/8"
                          : isActive
                          ? isLight ? "bg-black/4" : "bg-white/5"
                          : isLight ? "hover:bg-black/3" : "hover:bg-white/4"
                      }`}
                    >
                      {/* Accent bar */}
                      <span className={`absolute left-0 top-0 h-full w-[2px] transition-all duration-300 ${
                        isSpotlighted || isActive ? "bg-[var(--accent)]" : "bg-transparent group-hover:bg-[var(--accent)]/40"
                      }`} />

                      <span className={`text-[10px] font-mono w-5 shrink-0 transition-colors duration-200 ${
                        isSpotlighted || isActive ? "text-[var(--accent)]" : "opacity-30"
                      }`}>
                        {nav.label}
                      </span>

                      <span className={`text-sm font-display tracking-[0.18em] uppercase transition-colors duration-200 ${
                        isSpotlighted
                          ? "text-[var(--accent)] font-bold"
                          : isActive
                          ? "text-[var(--accent-text)] font-bold"
                          : isLight
                          ? "text-neutral-700 group-hover:text-neutral-900"
                          : "text-neutral-300 group-hover:text-white"
                      }`}>
                        {nav.name}
                      </span>

                      {/* Beam-hit flash */}
                      <AnimatePresence>
                        {isSpotlighted && (
                          <motion.span
                            key="flash"
                            initial={{ opacity: 0.7, scaleX: 0, originX: 0 }}
                            animate={{ opacity: 0, scaleX: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45 }}
                            className="absolute inset-0 bg-[var(--accent)]/12 pointer-events-none"
                          />
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}

                {/* Divider */}
                <div className={`mx-6 my-3 h-px ${isLight ? "bg-black/8" : "bg-white/8"}`} />

                {/* Secondary nav (in-page jumps) */}
                {secondaryNavs.map((nav, i) => {
                  const idx = navs.length + i;
                  const isSpotlighted = spotlightIdx === idx;
                  return (
                    <motion.button
                      key={nav.name}
                      onClick={() => handleNav(nav.target)}
                      onMouseEnter={(event) => aimDrawerTelescopeAt(event.currentTarget, idx)}
                      onMouseLeave={restDrawerTelescope}
                      data-nav-index={idx}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: open ? 0.08 + idx * 0.06 : 0, duration: 0.3 }}
                      className={`cursor-target group relative flex items-center gap-4 px-6 py-3.5 text-left transition-all duration-250 ${
                        isSpotlighted
                          ? isLight ? "bg-[var(--accent)]/6" : "bg-[var(--accent)]/8"
                          : isLight ? "hover:bg-black/3" : "hover:bg-white/4"
                      }`}
                    >
                      <span className={`absolute left-0 top-0 h-full w-[2px] transition-all duration-300 ${
                        isSpotlighted ? "bg-[var(--accent)]" : "bg-transparent group-hover:bg-[var(--accent)]/40"
                      }`} />

                      <span className={`text-[10px] font-mono w-5 shrink-0 transition-colors duration-200 ${
                        isSpotlighted ? "text-[var(--accent)]" : "opacity-30"
                      }`}>
                        {nav.label}
                      </span>

                      <span className={`text-sm font-display tracking-[0.18em] uppercase transition-colors duration-200 ${
                        isSpotlighted
                          ? "text-[var(--accent)] font-bold"
                          : isLight
                          ? "text-neutral-500 group-hover:text-neutral-700"
                          : "text-neutral-500 group-hover:text-neutral-300"
                      }`}>
                        {nav.name}
                      </span>

                      <AnimatePresence>
                        {isSpotlighted && (
                          <motion.span
                            key="flash"
                            initial={{ opacity: 0.7, scaleX: 0, originX: 0 }}
                            animate={{ opacity: 0, scaleX: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45 }}
                            className="absolute inset-0 bg-[var(--accent)]/12 pointer-events-none"
                          />
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}

                {/* Admin section (visible only to ADMIN / ORGANIZOR) */}
                {canAccessAdmin && (() => {
                  const adminIdx = navs.length + secondaryNavs.length;
                  const isAdminActive = pathname.startsWith("/admin");
                  const isSpotlighted = spotlightIdx === adminIdx;
                  const visibleQuickLinks = adminQuickLinks.filter((q) => !q.adminOnly || isStrictAdmin);

                  return (
                    <>
                      <div className={`mx-6 my-3 h-px ${isLight ? "bg-black/8" : "bg-white/8"}`} />

                      <motion.button
                        onClick={() => handleNav("/admin/nav")}
                        onMouseEnter={(event) => aimDrawerTelescopeAt(event.currentTarget, adminIdx)}
                        onMouseLeave={restDrawerTelescope}
                        data-nav-index={adminIdx}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: open ? 0.08 + adminIdx * 0.06 : 0, duration: 0.3 }}
                        className={`cursor-target group relative flex items-center gap-4 px-6 py-3.5 text-left transition-all duration-250 ${
                          isSpotlighted
                            ? isLight ? "bg-[var(--accent)]/6" : "bg-[var(--accent)]/8"
                            : isAdminActive
                            ? isLight ? "bg-black/4" : "bg-white/5"
                            : isLight ? "hover:bg-black/3" : "hover:bg-white/4"
                        }`}
                      >
                        <span className={`absolute left-0 top-0 h-full w-[2px] transition-all duration-300 ${
                          isSpotlighted || isAdminActive ? "bg-[var(--accent)]" : "bg-transparent group-hover:bg-[var(--accent)]/40"
                        }`} />

                        <span className={`text-[10px] font-mono w-5 shrink-0 transition-colors duration-200 ${
                          isSpotlighted || isAdminActive ? "text-[var(--accent)]" : "opacity-30"
                        }`}>
                          06
                        </span>

                        <span className={`text-sm font-display tracking-[0.18em] uppercase transition-colors duration-200 ${
                          isSpotlighted
                            ? "text-[var(--accent)] font-bold"
                            : isAdminActive
                            ? "text-[var(--accent-text)] font-bold"
                            : isLight
                            ? "text-neutral-700 group-hover:text-neutral-900"
                            : "text-neutral-300 group-hover:text-white"
                        }`}>
                          Admin
                        </span>

                        <AnimatePresence>
                          {isSpotlighted && (
                            <motion.span
                              key="flash"
                              initial={{ opacity: 0.7, scaleX: 0, originX: 0 }}
                              animate={{ opacity: 0, scaleX: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.45 }}
                              className="absolute inset-0 bg-[var(--accent)]/12 pointer-events-none"
                            />
                          )}
                        </AnimatePresence>
                      </motion.button>

                      <div className="flex flex-wrap gap-1.5 px-6 pb-2 pt-1">
                        {visibleQuickLinks.map((item) => {
                          const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
                          return (
                            <button
                              key={item.path}
                              type="button"
                              onClick={() => handleNav(item.path)}
                              className={`cursor-target px-2 py-1 text-[10px] font-mono uppercase tracking-wider border transition-colors ${
                                active
                                  ? "border-[var(--accent)] text-[var(--accent-text)]"
                                  : isLight
                                  ? "border-black/12 text-neutral-600 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                                  : "border-white/12 text-neutral-400 hover:border-[var(--accent-hover)] hover:text-white"
                              }`}
                            >
                              {item.name}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Bottom: actions + notification */}
            <div className={`px-6 py-5 border-t ${isLight ? "border-black/8" : "border-white/8"} flex flex-col gap-4`}>

              {/* Login + Theme row */}
              <div className="flex items-center gap-2">
                <Link
                  href={isAuth ? "/profile" : pathname !== "/login" ? `/login?redirect=${encodeURIComponent(pathname)}` : "/login"}
                  prefetch={true}
                  onClick={() => setOpen(false)}
                  className={`cursor-target flex-1 flex items-center gap-2 px-4 py-2.5 text-xs font-display tracking-widest border transition-all duration-200 ${
                    isLight
                      ? "border-black/15 text-neutral-700 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      : "border-white/15 text-neutral-300 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)]"
                  }`}
                >
                  <span className={`size-1.5 rounded-full ${isAuth ? "bg-green-500" : isLight ? "bg-neutral-400" : "bg-neutral-600"}`} />
                  {isAuth ? "PROFILE" : "LOGIN"}
                </Link>

                <button
                  onClick={toggleTheme}
                  className={`cursor-target px-4 py-2.5 text-[11px] font-mono border transition-all duration-200 ${
                    isLight
                      ? "border-black/15 text-neutral-600 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      : "border-white/15 text-neutral-400 hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)]"
                  }`}
                >
                  {isLight ? "☾ DARK" : "☼ LIGHT"}
                </button>
              </div>

              {/* Notification */}
              {notificationItem && (
                <div
                  onClick={() => { setOpen(false); router.push(notificationItem.href); }}
                  style={
                    notificationItem.kind === "blogOfMonth" && !isLight
                      ? { backgroundImage: "linear-gradient(135deg, rgba(232,184,75,0.1), rgba(2,5,18,0.9))" }
                      : undefined
                  }
                  className={`cursor-pointer flex flex-row gap-x-3 items-center border p-3 transition-colors ${
                    notificationItem.kind === "blogOfMonth"
                      ? isLight
                        ? "border-[var(--feature-line)] bg-[#F8F1DF]"
                        : "border-[var(--feature-line)] bg-[#020512]/90"
                      : isLight
                      ? "border-black/15 bg-neutral-100"
                      : "border-white/12 bg-black/50"
                  }`}
                >
                  <div className={`h-12 w-12 shrink-0 overflow-hidden rounded-sm ${
                    notificationItem.kind === "blogOfMonth"
                      ? isLight ? "border border-[var(--feature-line)]" : "border border-[var(--feature-line)]"
                      : isLight ? "border border-black/15" : "border border-white/10"
                  }`}>
                    <img
                      src={notificationItem.banner || "/hero-cosmos.jpeg"}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg"; }}
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                      alt={notificationItem.title}
                    />
                  </div>
                  <div className="flex flex-col justify-center overflow-hidden">
                    <span
                      className="text-[10px] uppercase tracking-widest font-display font-bold"
                      style={{ color: notificationItem.kind === "blogOfMonth" ? "var(--feature-text)" : "var(--accent-text)" }}
                    >
                      {notificationItem.kind === "blogOfMonth" ? "★ Blog of the Month" : "Upcoming"}
                    </span>
                    <span className={`text-xs font-display truncate ${isLight ? "text-neutral-900" : "text-white"}`}>
                      {notificationItem.title}
                    </span>
                    <span className={`text-[10px] font-mono mt-0.5 ${
                      notificationItem.kind === "blogOfMonth"
                        ? isLight ? "text-[#6b4f12]" : "text-neutral-300"
                        : isLight ? "text-neutral-600" : "text-neutral-400"
                    }`}>
                      {notificationItem.subtitle}
                    </span>
                  </div>
                </div>
              )}

              {/* Footer watermark */}
              <p className="text-[9px] font-mono tracking-widest opacity-25 text-center">
                MASC · APSIT · {new Date().getFullYear()}
              </p>
            </div>
          </motion.div>
        </>,
        document.body
      )}
    </>
  );
};

export default Navbar;
