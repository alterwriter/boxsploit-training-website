import nodemailer from "nodemailer";

const host = process.env.SMTP_HOST || "localhost";
const port = Number(process.env.SMTP_PORT || 1025);
const user = process.env.SMTP_USER || "";
const pass = process.env.SMTP_PASS || "";
const from = process.env.EMAIL_FROM || "no-reply@boxsploitlabs.com";

export const mailer = nodemailer.createTransport({
  host,
  port,
  secure: false,
  auth: user && pass ? { user, pass } : undefined,
});

export function getNoReplyFrom() {
  return from;
}
