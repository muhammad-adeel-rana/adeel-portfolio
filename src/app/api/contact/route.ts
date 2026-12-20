import { api } from "@/api";
import { contact } from "@/schema";
export const POST = api(
  contact,
  async (data) => {
    const { RESEND_API_KEY, CONTACT_EMAIL, CONTACT_FROM_EMAIL } = process.env;
    if (!RESEND_API_KEY || !CONTACT_EMAIL || !CONTACT_FROM_EMAIL) throw Error();
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_EMAIL],
        reply_to: data.email,
        subject: data.subject,
        text: data.name + "\n" + data.message,
      }),
    });
    if (!r.ok || !(await r.json()).id) throw Error();
    return { accepted: true };
  },
  true,
);
