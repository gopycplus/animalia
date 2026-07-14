import nodemailer from "nodemailer";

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

export async function sendEmail(options: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  const from = process.env.SMTP_FROM ?? "noreply@animalia.local";
  await transporter.sendMail({ from, ...options });
}
