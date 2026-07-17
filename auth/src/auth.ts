import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db.js";
import { sendEmail } from "./send-email.js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  emailVerification: {
    sendOnSignUp: false,
    autoSignInAfterVerification: false,
    sendVerificationEmail: async ({ user, url }) => {
      const origin = new URL(url).origin;
      const logoUrl = process.env.EMAIL_LOGO_URL || `${origin}/Logo.png`;
      await sendEmail({
        to: user.email,
        subject: "Verify your email — Animalia",
        text: `Verify your Animalia account: ${url}`,
        html: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0">
<tr><td align="center">
<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td align="center" style="padding:40px 40px 0">
<img src="${logoUrl}" alt="Animalia" width="64" height="64" style="border-radius:12px;display:block">
<h1 style="margin:16px 0 0;font-size:20px;font-weight:600;color:#1a1a1a;letter-spacing:-0.3px">Verify your email</h1>
<p style="margin:8px 0 0;font-size:14px;line-height:1.6;color:#666">Hi ${user.name || "there"},<br>click the button below to verify your Animalia account.</p>
</td></tr>
<tr><td align="center" style="padding:28px 40px">
<table role="presentation" cellpadding="0" cellspacing="0">
<tr><td align="center" style="background:#6c5a93;border-radius:8px;padding:0">
<a href="${url}" style="display:inline-block;padding:12px 32px;font-size:14px;font-weight:600;color:#fff;text-decoration:none;letter-spacing:0.2px">Verify email</a>
</td></tr></table>
</td></tr>
<tr><td align="center" style="padding:0 40px 32px">
<p style="margin:0;font-size:12px;line-height:1.5;color:#999">If you didn't create this account, you can safely ignore this email.<br>This link expires in 24 hours.</p>
</td></tr>
<tr><td style="padding:20px 40px;background:#fafafa;border-top:1px solid #eee">
<p style="margin:0;font-size:12px;color:#aaa;text-align:center">Animalia — Chat with AI-powered animals</p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>`,
      });
    },
  },
  socialProviders: (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  } : {}),
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh every 24 hours
    freshAge: 60 * 5, // consider fresh for 5 minutes
  },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost",
  trustedOrigins: (process.env.TRUSTED_ORIGINS ?? "http://localhost,http://localhost:5173,http://localhost:80").split(",").map(s => s.trim()),
  advanced: {
    crossSubDomainEnabled: false,
    defaultCookieAttributes: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
    },
  },
  rateLimit: {
    window: 60,
    max: 30,
  },
});
