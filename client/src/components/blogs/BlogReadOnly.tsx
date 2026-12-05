"use client";

type BlogReadOnlyProps = {
  value: string;
};

import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

export function BlogReadOnly({ value }: BlogReadOnlyProps) {
  return (
    <div className="masc-blog-content">
      <ReactQuill theme="snow" value={value} readOnly={true} modules={{ toolbar: false }} />
    </div>
  );
}
