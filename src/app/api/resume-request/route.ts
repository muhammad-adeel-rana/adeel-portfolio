import { api } from "@/api";
import { notifyOwner } from "@/email";
import { resumeRequest } from "@/schema";

export const POST = api(
  resumeRequest,
  ({ email }) =>
    notifyOwner({
      replyTo: email,
      subject: "Résumé request from your portfolio",
      text: [
        "Someone requested a copy of your résumé.",
        "",
        "Email: " + email,
        "",
        "Reply to this message to contact them. The address was supplied by the visitor and has not been verified.",
      ].join("\n"),
    }),
  true,
);
