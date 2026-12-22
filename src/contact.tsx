"use client";
import { useState } from "react";
export default function Contact({
  canDeliver,
  address,
}: {
  canDeliver: boolean;
  address: string;
}) {
  const [state, set] = useState("");
  return (
    <form
      className="contact"
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        if (state === "Sending…") return;
        const form = e.currentTarget;
        set(canDeliver ? "Sending…" : "Preparing draft…");
        try {
          const { contact } = await import("./schema");
          const result = contact.safeParse(
            Object.fromEntries(new FormData(form)),
          );
          if (!result.success) {
            const issue = result.error.issues[0];
            return set(issue.path.join(" ") + ": " + issue.message);
          }
          if (!canDeliver) {
            const { subject, message, name, email } = result.data;
            const body = message + "\r\n\r\n" + name + "\r\n" + email;
            set(
              "Send the draft in your email app. If it didn’t open, email " +
                address +
                " directly.",
            );
            window.location.href =
              "mailto:" +
              address +
              "?subject=" +
              encodeURIComponent(subject) +
              "&body=" +
              encodeURIComponent(body);
            return;
          }
          const r = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result.data),
            signal: AbortSignal.timeout(15000),
          });
          if (r.status === 429)
            return set("Too many messages. Please try again in a minute.");
          if (!r.ok || (await r.json()).accepted !== true) throw Error();
          set("Accepted for delivery. Thank you!");
          form.reset();
        } catch {
          set(
            "I couldn’t confirm your message. Please use the email link instead.",
          );
        }
      }}
    >
      {["name", "email", "subject", "message"].map((name) => (
        <label key={name}>
          {name}
          {name === "message" ? (
            <textarea name={name} required minLength={10} maxLength={3000} />
          ) : (
            <input
              name={name}
              type={name === "email" ? "email" : "text"}
              required
              minLength={2}
              maxLength={name === "email" ? 254 : 120}
            />
          )}
        </label>
      ))}
      <input hidden name="website" tabIndex={-1} autoComplete="off" />
      <button disabled={state === "Sending…"} className="btn blue">
        {canDeliver ? "Send message ↗" : "Send message via email app ↗"}
      </button>
      <p role="status">{state}</p>
    </form>
  );
}
