"use client";

import { useState } from "react";

export function FileField({
  id,
  name,
  accept,
  required,
}: {
  id: string;
  name: string;
  accept?: string;
  required?: boolean;
}) {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div className="row" style={{ gap: 10 }}>
      <input
        id={id}
        name={name}
        type="file"
        accept={accept}
        required={required}
        className="file-hidden"
        onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
      />
      <label htmlFor={id} className="btn btn--sm">
        اختار ملف
      </label>
      <span className="tiny muted">{fileName ?? "مفيش ملف مختار"}</span>
    </div>
  );
}
