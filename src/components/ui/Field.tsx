"use client";

import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

/**
 * Campi di modulo accessibili: etichetta sempre collegata all'input,
 * messaggio d'errore annunciato dagli screen reader.
 */

type BaseProps = {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children?: ReactNode;
};

function FieldShell({
  label,
  error,
  hint,
  required,
  htmlFor,
  errorId,
  hintId,
  children,
}: BaseProps & { htmlFor: string; errorId: string; hintId: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-brand"> *</span>}
        {!required && <span className="font-normal text-faint"> (facoltativo)</span>}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-[#b91c1c]">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  [
    "w-full rounded-xl border bg-surface px-3.5 py-3 text-[16px] text-ink",
    "placeholder:text-faint transition-colors",
    hasError ? "border-[#dc2626]" : "border-line focus:border-brand",
  ].join(" ");

export function TextField({
  label,
  error,
  hint,
  required,
  ...rest
}: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={required}
      htmlFor={id}
      errorId={errorId}
      hintId={hintId}
    >
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={[error ? errorId : null, hint ? hintId : null]
          .filter(Boolean)
          .join(" ") || undefined}
        className={inputClass(Boolean(error))}
        {...rest}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  required,
  ...rest
}: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <FieldShell
      label={label}
      error={error}
      hint={hint}
      required={required}
      htmlFor={id}
      errorId={errorId}
      hintId={hintId}
    >
      <textarea
        id={id}
        rows={3}
        aria-invalid={Boolean(error)}
        aria-describedby={[error ? errorId : null, hint ? hintId : null]
          .filter(Boolean)
          .join(" ") || undefined}
        className={`${inputClass(Boolean(error))} resize-y min-h-[84px]`}
        {...rest}
      />
    </FieldShell>
  );
}
