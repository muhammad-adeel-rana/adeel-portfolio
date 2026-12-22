import { api } from "@/api";
import { notifyOwner } from "@/email";
import { contact } from "@/schema";

export const POST = api(
  contact,
  ({ email, name, subject, message }) =>
    notifyOwner({
      replyTo: email,
      subject: "[Portfolio] " + subject,
      text: [
        "Name: " + name,
        "Email: " + email,
        "Subject: " + subject,
        "",
        message,
      ].join("\n"),
    }),
  true,
);
