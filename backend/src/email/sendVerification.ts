import crypto from "crypto";
import { mailer, getNoReplyFrom } from "./transporter";

const appUrl = process.env.APP_URL || "http://localhost:5173";

export function generateVerificationToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function sendVerificationEmail(email: string, token: string) {
  const verifyLink = `${appUrl}/verify?token=${encodeURIComponent(token)}`;
  const from = getNoReplyFrom();

  await mailer.sendMail({
    from,
    to: email,
    subject: "Verify your Boxsploit account",
    html: `
      <p>Hi,</p>
      <p>Thanks for signing up to Boxsploit Training Labs. Please verify your email to activate your account:</p>
      <p><a href="${verifyLink}">${verifyLink}</a></p>
      <p>If you did not request this, you can ignore this email.</p>
      <p>- Boxsploit Training Labs</p>
    `,
  });
}
