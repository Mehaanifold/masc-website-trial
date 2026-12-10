"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const TargetCursor = dynamic(() => import("./TargetCursor"), { ssr: false });

export default function TargetCursorLoader() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const hasTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0;

    setEnabled(finePointer && !hasTouch);
  }, []);

  if (!enabled) return null;

  return <TargetCursor />;
}
