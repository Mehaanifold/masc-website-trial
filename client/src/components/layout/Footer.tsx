"use client";

import Link from "next/link";

const navs = [
  { name: "Home",     path: "/" },
  { name: "Events",   path: "/events" },
  { name: "Blogs",    path: "/blogs" },
  { name: "Register", path: "/register" },
  { name: "Login",    path: "/login" },
];

const socials = [
  { name: "Instagram", link: "https://www.instagram.com/masc.apsit/" },
  { name: "LinkedIn",  link: "https://www.linkedin.com/company/maths-and-applied-sciences-club-apsit" },
  { name: "GitHub",    link: "https://github.com/mascteam" },
  { name: "WhatsApp",  link: "https://chat.whatsapp.com/DT6ANV9rdsP1888ZCVz47f?s=sw&p=a&mlu=4&ilr=4" },
];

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

const getDailyFact = () => {
  const now       = new Date();
  const start     = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
  return SCIENCE_FACTS[dayOfYear % SCIENCE_FACTS.length];
};

const typeLabel: Record<string, string> = {
  thermo:    "⚡ Thermodynamics",
  signals:   "〜 Signals & Systems",
  materials: "◈ Materials",
  control:   "⊕ Control Theory",
  structures:"▲ Structures",
  circuits:  "⌁ Circuits",
};

const Footer = () => {
  const fact = getDailyFact();

  return (
    // Footer is always dark — a visual terminus separate from the page theme
    <footer className="w-screen bg-[#020512] border-t border-white/10 text-white cursor-auto">

      {/* Daily engineering fact bar */}
      <div className="border-b border-white/8 px-5 md:px-10 py-4 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
        <span className="shrink-0 text-[10px] font-mono tracking-widest text-[#E5383B] uppercase whitespace-nowrap pt-px">
          {typeLabel[fact.type] ?? "⚛ Fact"} · Today
        </span>
        <span className="hidden sm:block w-px self-stretch bg-white/10" />
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4 flex-1">
          <p className="text-xs font-mono text-neutral-400 leading-relaxed flex-1">
            {fact.text}
          </p>
          <a
            href={fact.source}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-[10px] font-mono tracking-widest text-neutral-600 hover:text-[#E5383B] transition-colors duration-200 uppercase whitespace-nowrap border-b border-neutral-700 hover:border-[#E5383B] pb-px"
          >
            Read more ↗
          </a>
        </div>
      </div>

      {/* Main body */}
      <div className="px-5 md:px-10 pt-10 pb-6 flex flex-col md:flex-row justify-between gap-10">

        {/* Brand / CTA */}
        <div className="flex flex-col gap-6">
          <div>
            <p className="text-[10px] uppercase font-mono tracking-[0.3em] text-neutral-600 mb-3">
              Built by
            </p>
            <div className="flex flex-col gap-1">
              <Link
                href="https://ssb.is-a.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-target group w-fit"
              >
                <span className="text-sm font-mono text-neutral-300 group-hover:text-white transition-colors duration-200">
                  Shree Bavachikar
                </span>
                <span className="text-neutral-600 group-hover:text-[#E5383B] transition-colors duration-200 ml-1 text-xs">↗</span>
              </Link>
              <Link
                href="https://www.linkedin.com/in/shreeyash-kulkarni-936b2236a/"
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-target group w-fit"
              >
                <span className="text-sm font-mono text-neutral-300 group-hover:text-white transition-colors duration-200">
                  Shreeyash Kulkarni
                </span>
                <span className="text-neutral-600 group-hover:text-[#E5383B] transition-colors duration-200 ml-1 text-xs">↗</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12 md:py-4">

          <div>
            <p className="text-[10px] font-mono tracking-[0.25em] text-neutral-600 uppercase mb-4">
              Navigation
            </p>
            <div className="flex flex-col gap-2">
              {navs.map((nav) => (
                <Link
                  key={nav.name}
                  href={nav.path}
                  className="cursor-target text-sm font-display tracking-wide text-neutral-400 hover:text-[#E5383B] transition-colors duration-200"
                >
                  {nav.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-mono tracking-[0.25em] text-neutral-600 uppercase mb-4">
              Socials
            </p>
            <div className="flex flex-col gap-2">
              {socials.map((s) => (
                <Link
                  key={s.name}
                  href={s.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cursor-target text-sm font-display tracking-wide text-neutral-400 hover:text-[#E5383B] transition-colors duration-200"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="col-span-2 md:col-span-1">
            <p className="text-[10px] font-mono tracking-[0.25em] text-neutral-600 uppercase mb-4">
              About
            </p>
            <p className="text-xs font-mono text-neutral-500 leading-relaxed max-w-[220px]">
              Maths & Applied Sciences Club at APSIT — bringing students together through mathematics, science, and curiosity.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="px-5 md:px-10 py-4 border-t border-white/8">
        <span className="text-[10px] font-mono tracking-widest text-neutral-700 uppercase">
          © {new Date().getFullYear()} MASC · APSIT · All rights reserved
        </span>
      </div>

    </footer>
  );
};

export default Footer;
