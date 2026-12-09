"use client";

type BlogReadOnlyProps = {
  value: string;
};

import { ensureKatexRegistered } from "./registerKatex";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import "katex/dist/katex.min.css";

ensureKatexRegistered();

export function BlogReadOnly({ value }: BlogReadOnlyProps) {
  return (
    <div className="masc-blog-content">
      <ReactQuill theme="snow" value={value} readOnly={true} modules={{ toolbar: false }} />
    </div>
  );
}
