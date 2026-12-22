import { profile } from "./data";

// Both forms share a server-controlled sender and destination.
type Notification = {
  replyTo: string;
  subject: string;
  text: string;
};

export async function notifyOwner(message: Notification) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) throw new Error("Email delivery is not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL?.trim() || "onboarding@resend.dev",
      to: [process.env.CONTACT_EMAIL?.trim() || profile.email],
      reply_to: message.replyTo,
      subject: message.subject,
      text: message.text,
    }),
  });
  if (!response.ok || !(await response.json()).id)
    throw new Error("Email submission failed");
  return { accepted: true };
}
