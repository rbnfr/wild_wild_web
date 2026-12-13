"use client";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import type { Dictionary } from "@/content/dictionaries";
import type { ApiResult } from "@/lib/account/api";

export type AccountTexts = Dictionary["account"];

// Field names the API reports, mapped to the message shown under the field.
const fieldMessages = {
  email: "emailInvalid",
  displayName: "nameRequired",
  password: "password_too_short",
  newPassword: "password_too_short",
  acceptPrivacy: "privacyRequired",
  ageConfirmed: "ageRequired",
} as const satisfies Record<string, keyof AccountTexts["errors"]>;

export type Notice = { tone: "info" | "error"; text: string } | null;

/** The message for a failed API call, in the page language. */
export function errorNotice(
  t: AccountTexts,
  result: Extract<ApiResult<unknown>, { ok: false }>,
): Notice {
  const { error, field, retryAfter } = result;
  if (error === "too_many_attempts")
    return {
      tone: "error",
      text: t.errors.too_many_attempts.replace(
        "{minutes}",
        String(Math.max(1, Math.ceil((retryAfter ?? 60) / 60))),
      ),
    };
  if (field && field in fieldMessages)
    return {
      tone: "error",
      text: t.errors[fieldMessages[field as keyof typeof fieldMessages]],
    };
  const text = (t.errors as Record<string, string>)[error];
  return { tone: "error", text: text ?? t.errors.server_error };
}

export function StatusMessage({ notice }: { notice: Notice }) {
  // Always rendered, so screen readers announce changes to its text.
  return (
    <p
      className={`form-status${notice?.tone === "error" ? " is-error" : ""}`}
      role={notice?.tone === "error" ? "alert" : "status"}
    >
      {notice?.text}
    </p>
  );
}

export function Field({
  label,
  hint,
  invalid,
  ...input
}: {
  label: string;
  hint?: ReactNode;
  invalid?: boolean;
} & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <span className="field-help" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        aria-invalid={invalid || undefined}
        {...input}
      />
    </div>
  );
}

/** The named values of a submitted form, as strings ("" when absent). */
export function formValues<K extends string>(
  form: HTMLFormElement,
  ...names: K[]
): Record<K, string> {
  const data = new FormData(form);
  return Object.fromEntries(
    names.map((name) => [name, String(data.get(name) ?? "")]),
  ) as Record<K, string>;
}
