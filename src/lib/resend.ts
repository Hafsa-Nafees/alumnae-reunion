import "server-only";

import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
  console.warn("RESEND_API_KEY is not configured.");
}

export const resend = resendApiKey ? new Resend(resendApiKey) : null;
