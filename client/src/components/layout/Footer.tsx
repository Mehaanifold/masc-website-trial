"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type Lenis from "@studio-freight/lenis";
import { AnimatePresence, motion } from "motion/react";
import { useUserStore } from "@/store/user";

const baseNavs = [
  { name: "Home",     path: "/" },
  { name: "Events",   path: "/events" },
  { name: "Blogs",    path: "/blogs" },
  { name: "Register", path: "/register" },
];

const socials = [
  { name: "Instagram", link: "https://www.instagram.com/masc.apsit/" },
  { name: "LinkedIn",  link: "https://www.linkedin.com/company/maths-and-applied-sciences-club-apsit" },
  { name: "GitHub",    link: "https://github.com/mascteam" },
  { name: "WhatsApp",  link: "https://chat.whatsapp.com/DT6ANV9rdsP1888ZCVz47f?s=sw&p=a&mlu=4&ilr=4" },
];

const builders = [
  { name: "Shree Bavachikar", href: "https://ssb.is-a.dev" },
  { name: "Shreeyash Kulkarni", href: "https://www.linkedin.com/in/shreeyash-kulkarni-936b2236a/" },
  { name: "Mehaan Churi", href: "https://www.linkedin.com/in/mehaan-churi-/" },
];

const QUOTES = [
  {
    text: "Somewhere, something incredible is waiting to be known.",
    author: "Carl Sagan",
  },
  {
    text: "Mathematics is the language in which God has written the universe.",
    author: "Galileo Galilei",
  },
  {
    text: "I would rather have questions that can't be answered than answers that can't be questioned.",
    author: "Richard Feynman",
  },
  {
    text: "The best learning begins with a question.",
    author: "MASC · APSIT",
  },
] as const;

// Engineering-level daily facts — indexed by dayOfYear % entries.length
const SCIENCE_FACTS = [
  { type: "thermo",    text: "The Carnot efficiency η = 1 − T_cold/T_hot sets the absolute upper bound on any heat engine — no real engine can exceed it.", source: "https://en.wikipedia.org/wiki/Carnot_cycle" },
  { type: "signals",   text: "The Nyquist–Shannon theorem: to perfectly reconstruct a signal you must sample at strictly more than twice its highest frequency component.", source: "https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem" },
  { type: "materials", text: "Silicon's bandgap of 1.12 eV at 300 K is nearly ideal for solar cells — wide enough to block thermal noise, narrow enough to absorb visible light.", source: "https://en.wikipedia.org/wiki/Band_gap" },
  { type: "control",   text: "In a PID controller, integral windup occurs when the integrator accumulates error while the actuator is saturated, causing severe overshoot on recovery.", source: "https://en.wikipedia.org/wiki/Integral_windup" },
  { type: "structures",text: "Euler's critical buckling load P_cr = π²EI/(KL)² shows that doubling a column's effective length quarters its buckling resistance.", source: "https://en.wikipedia.org/wiki/Euler%27s_critical_load" },
  { type: "signals",   text: "A matched filter maximises SNR by correlating the received signal with a time-reversed copy of the expected waveform — it's the optimal linear receiver.", source: "https://en.wikipedia.org/wiki/Matched_filter" },
  { type: "thermo",    text: "Fourier's law q = −kA(dT/dx) states heat flux is proportional to the temperature gradient — the negative sign enforces flow from hot to cold.", source: "https://en.wikipedia.org/wiki/Thermal_conduction#Fourier's_law" },
  { type: "materials", text: "Hall-Petch relation: yield strength increases as grain size decreases (σ_y ∝ d^-½), which is why nanostructured metals are significantly stronger.", source: "https://en.wikipedia.org/wiki/Hall%E2%80%93Petch_relationship" },
  { type: "circuits",  text: "Kirchhoff's voltage law is a consequence of energy conservation; his current law is a consequence of charge conservation — both are exact.", source: "https://en.wikipedia.org/wiki/Kirchhoff%27s_circuit_laws" },
  { type: "control",   text: "Phase margin is the additional phase lag that would bring a system to marginal stability. 45–60° is a typical design target for good transient response.", source: "https://en.wikipedia.org/wiki/Phase_margin" },
  { type: "thermo",    text: "Entropy is not 'disorder' — it is precisely S = k_B ln(Ω), the logarithm of the number of accessible microstates of a system.", source: "https://en.wikipedia.org/wiki/Boltzmann%27s_entropy_formula" },
  { type: "signals",   text: "The DFT treats a finite-length signal as one period of an infinitely periodic sequence, introducing spectral leakage when the signal isn't periodic in the window.", source: "https://en.wikipedia.org/wiki/Spectral_leakage" },
  { type: "structures",text: "Stress concentration factor K_t quantifies how much a geometric discontinuity (hole, notch, fillet) amplifies local stress beyond the nominal value.", source: "https://en.wikipedia.org/wiki/Stress_concentration" },
  { type: "materials", text: "CFRP (carbon fibre reinforced polymer) has a specific stiffness (E/ρ) roughly five times greater than structural steel, which is why it dominates aerospace.", source: "https://en.wikipedia.org/wiki/Carbon-fiber-reinforced_polymers" },
  { type: "circuits",  text: "Op-amp virtual ground: with negative feedback and high open-loop gain, the inverting input is forced to track the non-inverting input — no current flows into the input terminals.", source: "https://en.wikipedia.org/wiki/Virtual_ground" },
  { type: "thermo",    text: "The Clausius inequality ∮ δQ/T ≤ 0 is the mathematical statement of the second law — equality holds only for reversible cycles.", source: "https://en.wikipedia.org/wiki/Clausius_theorem" },
  { type: "signals",   text: "Zero-padding an FFT interpolates the spectrum in frequency but does not improve frequency resolution — only a longer time-domain record does that.", source: "https://en.wikipedia.org/wiki/Zero-padding" },
  { type: "control",   text: "Bode's gain-phase relation: for a minimum-phase system, the phase at any frequency is uniquely determined by the slope of the gain curve over all frequencies.", source: "https://en.wikipedia.org/wiki/Minimum_phase" },
  { type: "materials", text: "Fatigue failure initiates at a surface defect under cyclic loading well below the static yield strength — the S-N (Wöhler) curve captures this.", source: "https://en.wikipedia.org/wiki/Fatigue_(material)" },
  { type: "circuits",  text: "Transmission line reflections occur when load impedance doesn't match line impedance. Reflection coefficient Γ = (Z_L − Z_0)/(Z_L + Z_0).", source: "https://en.wikipedia.org/wiki/Transmission_line#Impedance_mismatch" },
  { type: "structures",text: "Saint-Venant's principle: sufficiently far from a load application point, stresses depend only on the resultant force and moment, not the load distribution.", source: "https://en.wikipedia.org/wiki/Saint-Venant%27s_principle" },
  { type: "thermo",    text: "Specific impulse I_sp = F/(ṁg₀) is the rocket engineer's figure of merit — it measures thrust produced per unit weight flow rate of propellant.", source: "https://en.wikipedia.org/wiki/Specific_impulse" },
  { type: "signals",   text: "OFDM (used in Wi-Fi, 4G/5G, DVB) uses orthogonal subcarriers spaced at 1/T Hz to eliminate inter-carrier interference without guard bands.", source: "https://en.wikipedia.org/wiki/Orthogonal_frequency-division_multiplexing" },
  { type: "materials", text: "Piezoelectric materials generate a voltage under mechanical stress and deform under an applied voltage — the coupling is linear and reversible (e.g., PZT, quartz).", source: "https://en.wikipedia.org/wiki/Piezoelectricity" },
  { type: "control",   text: "Kalman filter is the minimum-variance unbiased estimator for linear Gaussian systems — it optimally fuses noisy measurements with a dynamic model.", source: "https://en.wikipedia.org/wiki/Kalman_filter" },
  { type: "structures",text: "The moment-area method: the change in slope between two points on an elastic curve equals the area under the M/EI diagram between them.", source: "https://en.wikipedia.org/wiki/Moment-area_method" },
  { type: "circuits",  text: "Johnson–Nyquist noise: every resistor at temperature T generates a voltage noise PSD of 4k_BTR — it sets the noise floor of any passive network.", source: "https://en.wikipedia.org/wiki/Johnson%E2%80%93Nyquist_noise" },
  { type: "thermo",    text: "Reynolds number Re = ρvL/μ predicts flow regime: laminar below ~2300 for pipe flow, turbulent above ~4000. The transition zone is chaotic and unpredictable.", source: "https://en.wikipedia.org/wiki/Reynolds_number" },
  { type: "signals",   text: "In radar, range resolution ΔR = c/(2B) depends only on signal bandwidth B — not peak power. Wider bandwidth gives finer range resolution.", source: "https://en.wikipedia.org/wiki/Radar_signal_characteristics" },
  { type: "materials", text: "The Hall effect: a magnetic field perpendicular to current flow deflects charge carriers, producing a transverse voltage. Used to measure magnetic fields and carrier density.", source: "https://en.wikipedia.org/wiki/Hall_effect" },
  { type: "control",   text: "Root locus: as gain K → ∞, closed-loop poles travel from open-loop poles to open-loop zeros. Poles in the RHP mean instability.", source: "https://en.wikipedia.org/wiki/Root_locus" },
  { type: "structures",text: "Thin-walled pressure vessel hoop stress σ_θ = pr/t is twice the longitudinal stress σ_L = pr/2t — which is why cylinders always burst along the axial seam.", source: "https://en.wikipedia.org/wiki/Pressure_vessel#Stress_in_thin-walled_pressure_vessels" },
  { type: "thermo",    text: "Convective heat transfer coefficient h depends strongly on flow velocity and geometry — the Nusselt number Nu = hL/k collapses this into a dimensionless correlation.", source: "https://en.wikipedia.org/wiki/Nusselt_number" },
  { type: "signals",   text: "The Hilbert transform shifts every frequency component of a signal by −90°. The analytic signal (original + jHilbert) gives instantaneous amplitude and phase.", source: "https://en.wikipedia.org/wiki/Hilbert_transform" },
  { type: "materials", text: "Dislocations are line defects in crystal lattices that allow plastic deformation at stresses far below the theoretical shear strength — work hardening blocks them.", source: "https://en.wikipedia.org/wiki/Dislocation" },
  { type: "circuits",  text: "A buck converter operates by switching a transistor at high frequency — energy is stored in an inductor during on-time and released during off-time. Efficiency can exceed 95%.", source: "https://en.wikipedia.org/wiki/Buck_converter" },
  { type: "control",   text: "Nyquist stability criterion: a feedback system is stable if the Nyquist plot of the open-loop transfer function doesn't encircle the −1 + 0j point.", source: "https://en.wikipedia.org/wiki/Nyquist_stability_criterion" },
  { type: "structures",text: "Finite Element Method subdivides a structure into elements, approximates displacement as polynomial functions, and minimises potential energy — the global stiffness matrix [K]{u} = {F}.", source: "https://en.wikipedia.org/wiki/Finite_element_method" },
  { type: "thermo",    text: "Exergy (available work) is destroyed in every irreversibility — a low entropy generation rate is equivalent to high exergetic efficiency in thermal systems.", source: "https://en.wikipedia.org/wiki/Exergy" },
  { type: "signals",   text: "Windowing (Hann, Blackman, Kaiser) reduces spectral leakage in FFT at the cost of main-lobe width — a fundamental time-frequency trade-off.", source: "https://en.wikipedia.org/wiki/Window_function" },
  { type: "materials", text: "Creep in metals occurs at temperatures above roughly 0.4 T_melt — atoms diffuse along grain boundaries, causing slow permanent deformation under constant stress.", source: "https://en.wikipedia.org/wiki/Creep_(deformation)" },
  { type: "circuits",  text: "Skin effect: at high frequency, AC current concentrates within a skin depth δ = √(2ρ/ωμ) of the conductor surface, increasing effective resistance.", source: "https://en.wikipedia.org/wiki/Skin_effect" },
  { type: "control",   text: "Deadbeat control uses full state feedback to drive system error to zero in exactly n steps — achievable in discrete systems but highly sensitive to model errors.", source: "https://en.wikipedia.org/wiki/Deadbeat_controller" },
  { type: "structures",text: "Mohr's circle graphically transforms stress components under coordinate rotation. The principal stresses are found at zero shear stress orientations.", source: "https://en.wikipedia.org/wiki/Mohr%27s_circle" },
  { type: "thermo",    text: "In combined cycle power plants, exhaust gas from a gas turbine drives a steam turbine — thermal efficiencies above 60% are commercially achievable.", source: "https://en.wikipedia.org/wiki/Combined_cycle_power_plant" },
  { type: "signals",   text: "Aliasing is not just about sampling rate — anti-aliasing filters must have transition bands narrow enough that out-of-band energy is below the noise floor before sampling.", source: "https://en.wikipedia.org/wiki/Aliasing" },
  { type: "materials", text: "Shape memory alloys (NiTi/Nitinol) exploit a reversible martensitic phase transformation — a deformed wire recovers its original shape on heating.", source: "https://en.wikipedia.org/wiki/Shape-memory_alloy" },
  { type: "circuits",  text: "Metastability in flip-flops occurs when setup or hold time is violated — the output voltage can remain indeterminate for an arbitrarily long (but statistically bounded) time.", source: "https://en.wikipedia.org/wiki/Metastability_(electronics)" },
  { type: "control",   text: "LQR (Linear Quadratic Regulator) minimises a weighted sum of state error and control effort: J = ∫(x'Qx + u'Ru)dt — solved via the algebraic Riccati equation.", source: "https://en.wikipedia.org/wiki/Linear%E2%80%93quadratic_regulator" },
  { type: "structures",text: "Pre-stressed concrete places the concrete in compression before loading so tensile loads only partially relieve the pre-compression, preventing cracking.", source: "https://en.wikipedia.org/wiki/Prestressed_concrete" },
  { type: "thermo",    text: "Mach number M = v/a. At M > 1, information cannot travel upstream. Normal shock waves form to decelerate supersonic flow, with sudden pressure and density jumps.", source: "https://en.wikipedia.org/wiki/Mach_number" },
  { type: "signals",   text: "CDMA spreads each user's signal across the full bandwidth using a unique pseudo-random code — receiver correlates to extract its signal while other users appear as noise.", source: "https://en.wikipedia.org/wiki/Code-division_multiple_access" },
  { type: "materials", text: "Electronegativity difference > 1.7 suggests ionic bonding; < 0.5 suggests covalent. The bond type determines electrical, thermal, and mechanical properties.", source: "https://en.wikipedia.org/wiki/Electronegativity#Electronegativity_and_bond_type" },
  { type: "circuits",  text: "In a Class-D amplifier, the audio signal modulates the duty cycle of a high-frequency PWM carrier — filtering recovers the audio. Efficiencies above 90% are typical.", source: "https://en.wikipedia.org/wiki/Class-D_amplifier" },
  { type: "control",   text: "Anti-windup compensators prevent integrator accumulation during actuator saturation by back-calculating a correction that keeps the integrator state consistent with actual output.", source: "https://en.wikipedia.org/wiki/Integral_windup#Anti-windup" },
  { type: "structures",text: "Composite beam theory: when two materials are bonded, the neutral axis shifts toward the stiffer material and the transformed section method normalises bending stiffness.", source: "https://en.wikipedia.org/wiki/Composite_beam" },
  { type: "thermo",    text: "Thermal boundary layer thickness δ_T ∝ x/√(Re·Pr^(1/3)) — the Prandtl number Pr = μc_p/k determines whether the velocity or thermal boundary layer is thicker.", source: "https://en.wikipedia.org/wiki/Prandtl_number" },
  { type: "signals",   text: "In phase-locked loops (PLLs), the VCO tracks an input frequency by continuously correcting its phase — used in clock recovery, frequency synthesis, and demodulation.", source: "https://en.wikipedia.org/wiki/Phase-locked_loop" },
  { type: "materials", text: "The Wiedemann-Franz law: thermal conductivity / electrical conductivity ≈ L₀T, where L₀ = 2.44 × 10⁻⁸ W·Ω/K² is the Lorenz number — metals follow this closely.", source: "https://en.wikipedia.org/wiki/Wiedemann%E2%80%93Franz_law" },
  { type: "circuits",  text: "Ground bounce in digital ICs is caused by simultaneous switching of output drivers causing transient currents through bond-wire inductance — mitigated by decoupling capacitors.", source: "https://en.wikipedia.org/wiki/Ground_bounce" },
  { type: "control",   text: "H∞ control minimises the worst-case gain from disturbance to output across all frequencies — robust to model uncertainty, unlike LQR which assumes exact plant knowledge.", source: "https://en.wikipedia.org/wiki/H-infinity_methods_in_control_theory" },
];

const getDailyFactIndex = () => {
  const now       = new Date();
  const start     = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
  return dayOfYear % SCIENCE_FACTS.length;
};

const MOON_PHASE_NAMES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
] as const;

let cachedMoonInfo: string | null = null;

async function computeMoonInfo(): Promise<string> {
  if (cachedMoonInfo !== null) return cachedMoonInfo;
  const { Body, Illumination, MoonPhase } = await import("astronomy-engine");
  const now = new Date();
  const phaseAngle = MoonPhase(now);
  const phaseName = MOON_PHASE_NAMES[Math.round(phaseAngle / 45) % 8];
  const { phase_fraction } = Illumination(Body.Moon, now);
  cachedMoonInfo = `${phaseName} · ${Math.round(phase_fraction * 100)}% lit`;
  return cachedMoonInfo;
}

const typeLabel: Record<string, string> = {
  thermo:    "⚡ Thermodynamics",
  signals:   "〜 Signals & Systems",
  materials: "◈ Materials",
  control:   "⊕ Control Theory",
  structures:"▲ Structures",
  circuits:  "⌁ Circuits",
};

const Footer = () => {
  const { isAuth } = useUserStore();
  const dailyIndex = getDailyFactIndex();
  const [factOffset, setFactOffset] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [showCoords, setShowCoords] = useState(false);
  const [moonSummary, setMoonSummary] = useState<string | null>(cachedMoonInfo);

  useEffect(() => {
    let active = true;
    computeMoonInfo()
      .then((summary) => {
        if (active) setMoonSummary(summary);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const factIndex = (dailyIndex + factOffset) % SCIENCE_FACTS.length;
  const fact = SCIENCE_FACTS[factIndex];
  const quote = QUOTES[quoteIndex];
  const navs = [
    ...baseNavs,
    isAuth ? { name: "Profile", path: "/profile" } : { name: "Login", path: "/login" },
  ];

  const scrollToTop = () => {
    if (typeof window === "undefined") return;
    const { lenis } = window as Window & { lenis?: Lenis };
    if (typeof lenis?.scrollTo === "function") {
      try {
        lenis.scrollTo(0);
        return;
      } catch {
        // Fall back to native smooth scroll
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    // Footer is always matte black — a clean visual terminus separate from page theme
    <footer className="relative w-screen bg-[#08080A] border-t border-white/10 text-neutral-100 cursor-auto overflow-hidden">

      {/* Interactive engineering fact bar */}
      <div className="border-b border-white/8 px-5 md:px-10 py-4 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-4">
        <div className="flex items-center justify-between sm:justify-start gap-3 shrink-0 pt-px">
          <span className="text-[10px] font-mono tracking-widest text-[#E5383B] uppercase whitespace-nowrap">
            {typeLabel[fact.type] ?? "⚛ Fact"} · {factOffset === 0 ? "Today" : `${factIndex + 1}/${SCIENCE_FACTS.length}`}
          </span>
        </div>
        <span className="hidden sm:block w-px self-stretch bg-white/10" />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4 flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.p
              key={factIndex}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.18 }}
              className="text-xs font-mono text-neutral-400 leading-relaxed flex-1"
            >
              {fact.text}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setFactOffset((n) => (n + 1) % SCIENCE_FACTS.length)}
              className="cursor-target text-[10px] font-mono tracking-widest text-neutral-400 hover:text-white transition-colors duration-200 uppercase whitespace-nowrap"
            >
              [ Next fact ↻ ]
            </button>
            {factOffset !== 0 && (
              <button
                type="button"
                onClick={() => setFactOffset(0)}
                className="cursor-target text-[10px] font-mono tracking-widest text-neutral-500 hover:text-[#E5383B] transition-colors duration-200 uppercase whitespace-nowrap"
              >
                Today
              </button>
            )}
            <a
              href={fact.source}
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-target text-[10px] font-mono tracking-widest text-neutral-400 hover:text-[#E5383B] transition-colors duration-200 uppercase whitespace-nowrap border-b border-neutral-700 hover:border-[#E5383B] pb-px"
            >
              Read more ↗
            </a>
          </div>
        </div>
      </div>

      {/* Main body: vertically matched 12-column matte-black layout */}
      <div className="px-5 md:px-10 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">

        {/* Col 1: Official MASC Logo + Quote */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 lg:pr-6 lg:border-r lg:border-white/8">
          <button
            type="button"
            onClick={() => setQuoteIndex((i) => (i + 1) % QUOTES.length)}
            title="Click to cycle quote"
            className="cursor-target group text-left flex flex-col items-start gap-3 w-full"
          >
            {/* Official MASC Lockup: M [Telescope] S C + MATHS AND APPLIED SCIENCES CLUB */}
            <div className="inline-flex flex-col items-start select-none">
              <div className="flex items-end gap-3.5 sm:gap-5">
                <span
                  className="text-3xl sm:text-4xl font-bold leading-[0.82] text-white/95 group-hover:text-white transition-colors"
                  style={{ fontFamily: "'TimesNR', serif" }}
                >
                  M
                </span>
                <svg
                  className="h-12 w-10 sm:h-14 sm:w-11 overflow-visible text-white/95 group-hover:text-[#E5383B] transition-colors duration-300"
                  viewBox="24 55 114 132"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="80" cy="95" r="7.5" fill="currentColor" />
                  <rect x="76" y="92" width="8" height="12" rx="2" fill="currentColor" />
                  <polygon points="78,100 82,100 83,184 77,184" fill="currentColor" />
                  <polygon points="76,98 79,102 46,186 42,184" fill="currentColor" />
                  <polygon points="84,98 81,102 118,186 122,184" fill="currentColor" />
                  <line x1="58" y1="146" x2="106" y2="146" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="80" cy="146" r="3" fill="currentColor" />
                  {/* Optical tube tilted up-right matching the official club emblem */}
                  <g transform="rotate(-26 80 95)">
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
                <span
                  className="text-3xl sm:text-4xl font-bold leading-[0.82] text-white/95 group-hover:text-white transition-colors"
                  style={{ fontFamily: "'TimesNR', serif" }}
                >
                  S
                </span>
                <span
                  className="text-3xl sm:text-4xl font-bold leading-[0.82] text-white/95 group-hover:text-white transition-colors"
                  style={{ fontFamily: "'TimesNR', serif" }}
                >
                  C
                </span>
              </div>
              <span
                className="mt-1.5 text-[10px] sm:text-[11px] tracking-[0.06em] uppercase text-neutral-300"
                style={{ fontFamily: "'TimesNR', serif" }}
              >
                Maths and Applied Sciences Club
              </span>
            </div>

            <span className="h-px w-10 bg-[#E5383B]/70 group-hover:w-16 transition-all duration-300" />

            <AnimatePresence mode="wait">
              <motion.div
                key={quoteIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-1 max-w-[380px]"
              >
                <p className="text-xs font-mono text-neutral-300 leading-relaxed">
                  “{quote.text}”
                </p>
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-neutral-500">
                  — {quote.author}
                </p>
              </motion.div>
            </AnimatePresence>
          </button>

          <p className="text-[11px] font-mono text-neutral-500 leading-relaxed max-w-[380px]">
            EST. 2024 · Bringing students together through mathematics, science, and curiosity.
          </p>
        </div>

        {/* Col 2: Built by + Department */}
        <div className="lg:col-span-3 flex flex-col justify-between gap-5">
          <div>
            <p className="text-[10px] uppercase font-mono tracking-[0.3em] text-neutral-500 mb-3">
              Built by
            </p>
            <div className="flex flex-col gap-2">
              {builders.map((builder) => (
                <Link
                  key={builder.name}
                  href={builder.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-target group w-fit"
                >
                  <span className="text-sm font-mono text-neutral-300 group-hover:text-white transition-colors duration-200">
                    {builder.name}
                  </span>
                  <span className="text-neutral-500 group-hover:text-[#E5383B] transition-colors duration-200 ml-1 text-xs">
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="border-t border-white/8 pt-3.5">
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Dept. of Humanities & Applied Sciences
            </p>
            <p className="mt-1 text-[11px] font-mono text-neutral-400">
              A. P. Shah Institute of Technology, Thane
            </p>
          </div>
        </div>

        {/* Col 3: Navigation */}
        <div className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono tracking-[0.25em] text-neutral-500 uppercase mb-3">
              Navigation
            </p>
            <div className="flex flex-col gap-2.5">
              {navs.map((nav) => (
                <Link
                  key={nav.name}
                  href={nav.path}
                  className="cursor-target w-fit text-sm font-display tracking-wide text-neutral-400 hover:text-[#E5383B] transition-colors duration-200"
                >
                  {nav.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Col 4: Socials */}
        <div className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono tracking-[0.25em] text-neutral-500 uppercase mb-3">
              Socials
            </p>
            <div className="flex flex-col gap-2.5">
              {socials.map((s) => (
                <Link
                  key={s.name}
                  href={s.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-target w-fit text-sm font-display tracking-wide text-neutral-400 hover:text-[#E5383B] transition-colors duration-200"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="px-5 md:px-10 py-4 border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase">
          © {new Date().getFullYear()} MASC · APSIT · All rights reserved
        </span>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setShowCoords((prev) => !prev)}
            title="Toggle Thane coordinates / lunar telemetry"
            className="cursor-target inline-flex items-center gap-2 min-w-[205px] min-h-[16px] text-left text-[10px] font-mono uppercase tracking-widest text-neutral-400 hover:text-neutral-200 transition-colors"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-[#E5383B]" />
            <span className="whitespace-nowrap">
              {showCoords || !moonSummary
                ? "19.22° N · 72.98° E · Thane"
                : `☾ ${moonSummary}`}
            </span>
          </button>

          <span className="hidden sm:inline text-white/15">·</span>

          <button
            type="button"
            onClick={scrollToTop}
            className="cursor-target text-[10px] font-mono tracking-widest text-neutral-400 hover:text-white transition-colors duration-200 uppercase"
          >
            ↑ Back to top
          </button>
        </div>
      </div>

    </footer>
  );
};

export default Footer;
