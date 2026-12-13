"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/routes";
import { api, type ApiUser } from "@/lib/account/api";
import { notifySessionChange, useSignedIn } from "@/lib/account/session-store";
import {
  errorNotice,
  Field,
  formValues,
  StatusMessage,
  type AccountTexts,
  type Notice,
} from "./shared";

type Mode = "signIn" | "signUp" | "forgot";

/**
 * /cuenta: sign in, create an account or ask for a reset link; once signed
 * in, the account itself. Everything is fetched in the browser, so the
 * exported HTML is the same for every visitor.
 */
export function AccountPage({
  lang,
  t,
  privacyHref,
}: {
  lang: Locale;
  t: AccountTexts;
  privacyHref: string;
}) {
  // Without the session cookie there is nothing to fetch: the sign-in forms
  // show at once. With it, the account is loaded from /api/me.
  const hinted = useSignedIn();
  const [fetched, setFetched] = useState<ApiUser | null | undefined>(undefined);
  const [notice, setNotice] = useState<Notice>(null);
  const user = hinted ? fetched : null;

  useEffect(() => {
    if (!hinted) return;
    let live = true;
    api<{ user: ApiUser }>("GET", "/api/me").then((result) => {
      if (!live) return;
      if (result.ok) setFetched(result.data.user);
      else {
        setFetched(null);
        if (result.error !== "not_signed_in") setNotice(errorNotice(t, result));
        notifySessionChange();
      }
    });
    return () => {
      live = false;
    };
  }, [hinted, t]);

  const signedIn = (next: ApiUser | null, message?: string) => {
    setFetched(next);
    setNotice(message ? { tone: "info", text: message } : null);
    notifySessionChange();
  };

  return (
    <article className="container account-page">
      <h1>{t.pages.account.title}</h1>
      {user === undefined ? (
        <p className="account-loading">{t.messages.loading}</p>
      ) : user ? (
        <AccountPanel lang={lang} t={t} user={user} onChange={signedIn} />
      ) : (
        <GuestForms
          lang={lang}
          t={t}
          privacyHref={privacyHref}
          onSignedIn={(next) => signedIn(next)}
          initialNotice={notice}
        />
      )}
    </article>
  );
}

function GuestForms({
  lang,
  t,
  privacyHref,
  onSignedIn,
  initialNotice,
}: {
  lang: Locale;
  t: AccountTexts;
  privacyHref: string;
  onSignedIn: (user: ApiUser) => void;
  initialNotice: Notice;
}) {
  const [mode, setMode] = useState<Mode>("signIn");
  const [notice, setNotice] = useState<Notice>(initialNotice);
  const [busy, setBusy] = useState(false);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<string | undefined>();

  const switchTo = (next: Mode) => {
    setMode(next);
    setNotice(null);
    setInvalid(undefined);
    setUnverified(null);
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Read before awaiting: React clears currentTarget once the handler returns.
    const form = event.currentTarget;
    const values = formValues(
      form,
      "email",
      "password",
      "displayName",
      "acceptPrivacy",
      "ageConfirmed",
    );
    setBusy(true);
    setNotice(null);
    setInvalid(undefined);
    setUnverified(null);
    if (mode === "signIn") {
      const result = await api<{ user: ApiUser }>("POST", "/api/auth/login", {
        email: values.email,
        password: values.password,
      });
      setBusy(false);
      if (result.ok) return onSignedIn(result.data.user);
      if (result.error === "email_not_verified") setUnverified(values.email);
      setNotice(errorNotice(t, result));
      return;
    }
    if (mode === "signUp") {
      const result = await api("POST", "/api/auth/register", {
        email: values.email,
        password: values.password,
        displayName: values.displayName,
        locale: lang,
        acceptPrivacy: values.acceptPrivacy === "on",
        ageConfirmed: values.ageConfirmed === "on",
      });
      setBusy(false);
      if (result.ok) {
        form.reset();
        setNotice({ tone: "info", text: t.messages.checkEmail });
      } else {
        setInvalid(result.field);
        setNotice(errorNotice(t, result));
      }
      return;
    }
    const result = await api("POST", "/api/auth/forgot", {
      email: values.email,
    });
    setBusy(false);
    setNotice(
      result.ok
        ? { tone: "info", text: t.messages.resetSent }
        : errorNotice(t, result),
    );
  }

  async function resend() {
    if (!unverified) return;
    const result = await api("POST", "/api/auth/resend", {
      email: unverified,
    });
    setNotice(
      result.ok
        ? { tone: "info", text: t.messages.resent }
        : errorNotice(t, result),
    );
    setUnverified(null);
  }

  return (
    <div className="account-guest">
      <p className="account-intro">{t.intro}</p>
      {mode !== "forgot" && (
        <div className="account-tabs" role="group" aria-label={t.tabs.label}>
          {(["signIn", "signUp"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => switchTo(key)}
            >
              {t.tabs[key]}
            </button>
          ))}
        </div>
      )}
      <form className="account-form" onSubmit={submit} key={mode}>
        {mode === "signUp" && (
          <Field
            label={t.fields.displayName}
            name="displayName"
            autoComplete="nickname"
            required
            maxLength={40}
            invalid={invalid === "displayName"}
          />
        )}
        <Field
          label={t.fields.email}
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          maxLength={254}
          invalid={invalid === "email"}
        />
        {mode !== "forgot" && (
          <Field
            label={t.fields.password}
            hint={mode === "signUp" ? t.fields.passwordHint : undefined}
            name="password"
            type="password"
            autoComplete={
              mode === "signUp" ? "new-password" : "current-password"
            }
            required
            minLength={mode === "signUp" ? 10 : undefined}
            maxLength={200}
            invalid={invalid === "password"}
          />
        )}
        {mode === "signUp" && (
          <div className="privacy-field">
            <label className="checkbox-line">
              <input type="checkbox" name="acceptPrivacy" required />
              <span>
                {t.consent.privacyBefore}
                <a className="text-link" href={privacyHref}>
                  {t.consent.privacyLink}
                </a>
                {t.consent.privacyAfter}
              </span>
            </label>
            <label className="checkbox-line">
              <input type="checkbox" name="ageConfirmed" required />
              <span>{t.consent.age}</span>
            </label>
          </div>
        )}
        <button className="button submit-button" type="submit" disabled={busy}>
          {mode === "forgot" ? t.actions.sendReset : t.actions[mode]}
        </button>
        <StatusMessage notice={notice} />
        {unverified && (
          <button type="button" className="text-button" onClick={resend}>
            {t.actions.resend}
          </button>
        )}
      </form>
      {mode === "signIn" && (
        <button
          type="button"
          className="text-button"
          onClick={() => switchTo("forgot")}
        >
          {t.actions.forgot}
        </button>
      )}
      {mode === "forgot" && (
        <button
          type="button"
          className="text-button"
          onClick={() => switchTo("signIn")}
        >
          {t.actions.backToSignIn}
        </button>
      )}
    </div>
  );
}

function AccountPanel({
  lang,
  t,
  user,
  onChange,
}: {
  lang: Locale;
  t: AccountTexts;
  user: ApiUser;
  onChange: (user: ApiUser | null, message?: string) => void;
}) {
  const [notice, setNotice] = useState<Notice>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const created = new Date(user.createdAt * 1000).toLocaleDateString(lang, {
    dateStyle: "long",
  });

  async function patch(
    body: Record<string, string>,
    form: HTMLFormElement,
    message: string,
  ) {
    setBusy(true);
    const result = await api<{ user: ApiUser }>("PATCH", "/api/me", body);
    setBusy(false);
    if (result.ok) {
      onChange(result.data.user);
      setNotice({ tone: "info", text: message });
      if (body.newPassword) form.reset();
    } else setNotice(errorNotice(t, result));
  }

  async function signOut() {
    await api("POST", "/api/auth/logout");
    onChange(null, t.messages.signedOut);
  }

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { currentPassword } = formValues(
      event.currentTarget,
      "currentPassword",
    );
    setBusy(true);
    const result = await api("DELETE", "/api/me", { currentPassword });
    setBusy(false);
    if (result.ok) onChange(null, t.messages.deleted);
    else setNotice(errorNotice(t, result));
  }

  return (
    <div className="account-panel">
      <p className="account-greeting">
        {t.panel.greeting.replace("{name}", user.displayName)}
        <span>{t.panel.since.replace("{date}", created)}</span>
      </p>
      <a className="button" href={href(lang, "pet")}>
        {t.nav.pet}
      </a>
      <StatusMessage notice={notice} />

      <section aria-labelledby="account-profile">
        <h2 id="account-profile">{t.panel.profile}</h2>
        <form
          className="account-form"
          onSubmit={(event) => {
            event.preventDefault();
            patch(
              {
                displayName: formValues(event.currentTarget, "displayName")
                  .displayName,
              },
              event.currentTarget,
              t.messages.saved,
            );
          }}
        >
          <Field
            label={t.fields.displayName}
            name="displayName"
            autoComplete="nickname"
            required
            maxLength={40}
            defaultValue={user.displayName}
          />
          <Field label={t.fields.email} value={user.email} readOnly />
          <button className="button button-secondary" disabled={busy}>
            {t.actions.save}
          </button>
        </form>
      </section>

      <section aria-labelledby="account-security">
        <h2 id="account-security">{t.panel.security}</h2>
        <form
          className="account-form"
          onSubmit={(event) => {
            event.preventDefault();
            const values = formValues(
              event.currentTarget,
              "currentPassword",
              "newPassword",
            );
            patch(
              {
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
              },
              event.currentTarget,
              t.messages.passwordChanged,
            );
          }}
        >
          <Field
            label={t.fields.currentPassword}
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
          <Field
            label={t.fields.newPassword}
            hint={t.fields.passwordHint}
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={200}
          />
          <button className="button button-secondary" disabled={busy}>
            {t.actions.changePassword}
          </button>
        </form>
      </section>

      <div className="account-actions">
        <button className="button" type="button" onClick={signOut}>
          {t.actions.signOut}
        </button>
      </div>

      <section aria-labelledby="account-danger" className="account-danger">
        <h2 id="account-danger">{t.panel.danger}</h2>
        {confirmDelete ? (
          <form className="account-form" onSubmit={remove}>
            <p>{t.messages.deleteWarning}</p>
            <Field
              label={t.fields.currentPassword}
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
            />
            <div className="account-actions">
              <button className="button button-danger" disabled={busy}>
                {t.actions.confirmDelete}
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setConfirmDelete(false)}
              >
                {t.actions.cancel}
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => setConfirmDelete(true)}
          >
            {t.actions.deleteAccount}
          </button>
        )}
      </section>
    </div>
  );
}
