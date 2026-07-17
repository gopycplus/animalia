import { Resend } from "resend";
import nodemailer from "nodemailer";

export async function sendEmail(options: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.EMAIL_FROM ?? process.env.SMTP_FROM ?? "onboarding@resend.dev";
    await resend.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html ?? options.text,
    });
    return;
  }

  const smtpUser = process.env.SMTP_USER || "";
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT ?? "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    ...(smtpUser ? {
      auth: {
        user: smtpUser,
        pass: process.env.SMTP_PASS || "",
      },
    } : {}),
  });

  const from = process.env.EMAIL_FROM ?? process.env.SMTP_FROM ?? "noreply@animalia.local";
  await transporter.sendMail({ from, ...options });
}
