import katex from "katex";
import { Quill } from "react-quill-new";
import type FormulaBlot from "quill/formats/formula";

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

let registered = false;

export function ensureKatexRegistered() {
  if (typeof window === "undefined") return;

  Object.defineProperty(window, "katex", {
    configurable: true,
    value: katex,
  });

  if (registered) return;

  // Quill 2's built-in Formula.html() returns `<span>${formula}</span>`, stripping
  // `class="ql-formula"` and `data-value` during `getSemanticHTML()`. Preserve them so
  // saved blogs rehydrate as KaTeX formulas in BlogReadOnly and BlogEditor.
  const BaseFormula = Quill.import("formats/formula") as typeof FormulaBlot;

  class PreservedFormula extends BaseFormula {
    html() {
      const value = this.value() as { formula?: string } | undefined;
      const formula = typeof value?.formula === "string" ? value.formula : "";
      const escaped = escapeHtml(formula);
      return `<span class="ql-formula" data-value="${escaped}">${escaped}</span>`;
    }
  }

  Quill.register("formats/formula", PreservedFormula, true);
  registered = true;
}

ensureKatexRegistered();
