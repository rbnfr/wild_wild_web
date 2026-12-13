"use client";
import { useEffect, useState, type FormEvent } from "react";
import { api, takeFragmentToken, type ApiUser } from "@/lib/account/api";

/**
 * Hands the link's one-time token to `use` once, after mount. The read is
 * deferred to a microtask and skipped if the effect was already cleaned up,
 * so Strict Mode's double effect in development cannot spend the token twice.
 */
function onFragmentToken(use: (token: string | undefined) => void) {
  let live = true;
  queueMicrotask(() => {
    if (live) use(takeFragmentToken());
  });
  return () => {
    live = false;
  };
}
import { notifySessionChange } from "@/lib/account/session-store";
import {
  errorNotice,
  Field,
  formValues,
  StatusMessage,
  type AccountTexts,
  type Notice,
} from "./shared";

/** /verificar/#t=...: confirms the email from the link and signs in. */
export function VerifyPage({
  t,
  accountHref,
}: {
  t: AccountTexts;
  accountHref: string;
}) {
  const [notice, setNotice] = useState<Notice>({
    tone: "info",
    text: t.messages.verifying,
  });
  const [done, setDone] = useState(false);

  useEffect(
    () =>
      onFragmentToken(async (token) => {
        if (!token) {
          setNotice({ tone: "error", text: t.errors.missingToken });
          return;
        }
        const result = await api<{ user: ApiUser }>(
          "POST",
          "/api/auth/verify",
          { token },
        );
        if (result.ok) {
          setDone(true);
          setNotice({ tone: "info", text: t.messages.verified });
          notifySessionChange();
        } else setNotice(errorNotice(t, result));
      }),
    [t],
  );

  return (
    <article className="container account-page">
      <h1>{t.pages.verify.title}</h1>
      <StatusMessage notice={notice} />
      {(done || notice?.tone === "error") && (
        <a className="button" href={accountHref}>
          {t.actions.goToAccount}
        </a>
      )}
    </article>
  );
}

/** /recuperar/#t=...: sets a new password from the emailed link. */
export function ResetPage({
  t,
  accountHref,
}: {
  t: AccountTexts;
  accountHref: string;
}) {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(
    () =>
      onFragmentToken((found) => {
        setToken(found ?? null);
        if (!found) setNotice({ tone: "error", text: t.errors.missingToken });
      }),
    [t],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { password } = formValues(event.currentTarget, "password");
    setBusy(true);
    const result = await api("POST", "/api/auth/reset", { token, password });
    setBusy(false);
    if (result.ok) {
      setDone(true);
      setNotice({ tone: "info", text: t.messages.resetDone });
      notifySessionChange();
    } else setNotice(errorNotice(t, result));
  }

  return (
    <article className="container account-page">
      <h1>{t.pages.reset.title}</h1>
      {token && !done && (
        <form className="account-form" onSubmit={submit}>
          <Field
            label={t.fields.newPassword}
            hint={t.fields.passwordHint}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={200}
          />
          <button className="button submit-button" disabled={busy}>
            {t.actions.setPassword}
          </button>
        </form>
      )}
      <StatusMessage notice={notice} />
      {(done || token === null) && (
        <a className="button" href={accountHref}>
          {t.actions.goToAccount}
        </a>
      )}
    </article>
  );
}
