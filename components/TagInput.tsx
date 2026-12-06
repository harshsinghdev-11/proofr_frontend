"use client";

import React, { useState } from "react";
import { CloseIcon, PlusIcon } from "./Icons";

type TagInputProps = {
  id: string;
  label: string;
  placeholder: string;
  values: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  helperText?: string;
};

export function TagInput({
  id,
  label,
  placeholder,
  values,
  onChange,
  suggestions = [],
  helperText,
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const addItem = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    const exists = values.some((v) => v.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      onChange([...values, cleaned]);
    }
    setDraft("");
  };

  const removeItem = (idx: number) => {
    onChange(values.filter((_, i) => i !== idx));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addItem(draft);
    } else if (e.key === "Backspace" && !draft && values.length > 0) {
      removeItem(values.length - 1);
    }
  };

  const unusedSuggestions = suggestions.filter(
    (s) => !values.some((v) => v.toLowerCase() === s.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-body text-body-sm font-medium text-text-primary">
          {label}
        </label>
        {helperText && (
          <span className="font-body text-label-sm text-text-muted">{helperText}</span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-surface border border-border rounded-lg px-4 py-2 font-body text-body-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
        />
        <button
          type="button"
          onClick={() => addItem(draft)}
          disabled={!draft.trim()}
          className="px-4 py-2 rounded-lg border border-border bg-surface-container text-text-primary font-body text-body-sm font-medium hover:bg-border disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1 cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral text-surface font-body text-label-sm"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove ${item}`}
                className="hover:opacity-75 focus:outline-none cursor-pointer"
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="font-body text-label-sm text-text-muted">Quick add:</span>
          {unusedSuggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addItem(s)}
              className="px-2.5 py-0.5 rounded-full bg-surface-container hover:bg-border text-text-secondary font-body text-label-sm transition-colors cursor-pointer"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
