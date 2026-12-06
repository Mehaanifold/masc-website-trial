import katex from "katex";

if (typeof window !== "undefined") {
  Object.defineProperty(window, "katex", {
    configurable: true,
    value: katex,
  });
}
