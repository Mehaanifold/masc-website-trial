import toast from "react-hot-toast";

const toasty = (message: string) => {
  return toast.custom((t) => (
    <div
      className={`
      flex items-center gap-2.5
      rounded-sm
      bg-white/95 dark:bg-[#070d1e]/95
      text-neutral-900 dark:text-white
      backdrop-blur-md
      px-4 py-2.5
      border border-black/15 dark:border-white/15
      shadow-lg
      transition-all duration-200
      font-mono text-xs sm:text-[13px] tracking-wide
      ${t.visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}
    `}
      style={{
        borderLeft: "3px solid var(--accent, #E5383B)",
      }}
    >
      <span
        className="size-1.5 rounded-full shrink-0 animate-pulse"
        style={{ backgroundColor: "var(--accent, #E5383B)" }}
      />
      <span>{message}</span>
    </div>
  ));
};

export { toasty };
