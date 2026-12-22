"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ArrowUpRight, Check, Send, X } from "lucide-react";
import { profile } from "./data";

const ResumeContext = createContext<(() => void) | null>(null);

export function useResume() {
  const open = useContext(ResumeContext);
  if (!open) throw new Error("Missing résumé provider");
  return open;
}

export function ResumeProvider({
  children,
  canNotify,
}: {
  children: ReactNode;
  canNotify: boolean;
}) {
  const [active, setActive] = useState(false);
  return (
    <ResumeContext.Provider value={() => setActive(true)}>
      {children}
      {active && (
        <ResumeDialog canNotify={canNotify} onClose={() => setActive(false)} />
      )}
    </ResumeContext.Provider>
  );
}

export function ResumeButton({
  children,
  className,
  label,
  beforeOpen,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
  beforeOpen?: () => void;
}) {
  const open = useResume();
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      onClick={() => {
        beforeOpen?.();
        open();
      }}
    >
      {children}
    </button>
  );
}

function Envelope({ sent }: { sent: boolean }) {
  return (
    <svg
      className="letter-art"
      viewBox="0 0 152 110"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g transform="rotate(-8 75 58)">
        <path fill="var(--ink)" d="M29 47 74 13 123 47V99H29Z" />
        <path fill="var(--sun)" d="M27 44 73 10 120 44V95H27Z" />
        <g className="letter-paper">
          <path fill="var(--card)" d="M40 68V10H93L107 24V68Z" />
          <path fill="var(--soft)" d="M93 10V24H107" />
          {sent ? (
            <path
              stroke="var(--accent)"
              strokeWidth="6"
              d="m56 38 11 11 20-22"
            />
          ) : (
            <>
              <circle
                fill="var(--accent)"
                stroke="none"
                cx="58"
                cy="28"
                r="6"
              />
              <path
                fill="var(--accent)"
                stroke="none"
                d="M48 45Q48 34 58 35T68 45Z"
              />
              <path stroke="var(--accent)" d="M76 34H97M76 42H91M51 54H96" />
            </>
          )}
        </g>
        <path fill="var(--sun)" d="M27 44 73 73 120 44V95H27Z" />
        <path d="m27 95 36-28m57 28L84 67" />
      </g>
      <path
        fill="var(--sun)"
        strokeWidth="2"
        d="M17 15q1 13 12 13-11 2-12 14-1-12-12-14 11 0 12-13Z"
      />
      <path
        stroke="var(--accent)"
        strokeWidth="4"
        d="m124 17 4-9m3 15 10-8m-5 15 10-2"
      />
    </svg>
  );
}

type Status =
  "draft" | "ready" | "sending" | "sent" | "invalid" | "limited" | "failed";

function ResumeDialog({
  canNotify,
  onClose,
}: {
  canNotify: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("ready");
  const sending = status === "sending";
  const sent = status === "sent";
  const close = () => dialog.current?.close();
  useEffect(() => {
    dialog.current?.showModal();
    field.current?.focus();
  }, []);
  useEffect(() => {
    if (sent) done.current?.focus();
  }, [sent]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    if (!field.current?.validity.valid) {
      setStatus("invalid");
      field.current?.focus();
      return;
    }
    if (!canNotify) {
      setStatus("draft");
      window.location.href = draft;
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/resume-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 400) {
        setStatus("invalid");
        field.current?.focus();
      } else if (response.status === 429) {
        setStatus("limited");
      } else if (response.ok && (await response.json()).accepted === true) {
        setStatus("sent");
      } else {
        setStatus("failed");
      }
    } catch {
      setStatus("failed");
    }
  }
  const draft =
    "mailto:" +
    profile.email +
    "?subject=" +
    encodeURIComponent("Résumé request") +
    "&body=" +
    encodeURIComponent(
      "Hi Adeel,\r\n\r\nCould you please send your résumé to " +
        email.trim() +
        "?\r\n\r\nThank you!",
    );

  return (
    <dialog
      ref={dialog}
      className="resume-card"
      aria-labelledby="resume-title"
      aria-describedby="resume-note"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="resume-sheet">
        <button
          type="button"
          className="resume-close"
          aria-label="Close résumé request"
          onClick={close}
        >
          <X size={21} />
        </button>
        <Envelope key={sent ? "sent" : "request"} sent={sent} />
        <h2 id="resume-title">{sent ? "Request sent" : "Request my résumé"}</h2>
        {sent ? (
          <>
            <p id="resume-note" role="status">
              Thanks for reaching out! I’ll reply to{" "}
              <strong>{email.trim()}</strong> with my résumé.
            </p>
            <button
              type="button"
              ref={done}
              className="btn blue"
              onClick={close}
            >
              Done <Check size={18} />
            </button>
          </>
        ) : (
          <>
            <p id="resume-note">Where should I send a copy?</p>
            <form method="post" onSubmit={submit} noValidate>
              <label htmlFor="resume-email">Your email</label>
              <input
                id="resume-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={254}
                ref={field}
                placeholder="you@example.com"
                readOnly={sending}
                value={email}
                aria-invalid={status === "invalid"}
                aria-describedby={
                  status === "invalid" ? "resume-error" : undefined
                }
                onChange={(event) => {
                  setEmail(event.target.value);
                  setStatus("ready");
                }}
              />
              <input name="website" hidden autoComplete="off" tabIndex={-1} />
              {status === "invalid" && (
                <p role="alert" id="resume-error">
                  Enter a valid email address.
                </p>
              )}
              {status === "limited" && (
                <p role="alert">
                  Too many requests. Please wait a minute and try again.
                </p>
              )}
              {status === "draft" && (
                <p role="status" className="resume-draft">
                  Send the draft in your email app. If it didn’t open, write to{" "}
                  <a href={draft}>{profile.email}</a>.
                </p>
              )}
              {status === "failed" && (
                <p role="alert">
                  I couldn’t confirm your request. Try again or{" "}
                  <a href={draft}>
                    email me directly <ArrowUpRight size={14} />
                  </a>
                  .
                </p>
              )}
              <button className="btn blue" type="submit" disabled={sending}>
                {!canNotify
                  ? "Open email draft"
                  : sending
                    ? "Sending…"
                    : "Send request"}{" "}
                <Send size={18} />
              </button>
              <small>I’ll only use your email to reply to this request.</small>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
