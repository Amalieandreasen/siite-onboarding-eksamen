import type { Mail } from "../services/mailService";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function button(link: string, label: string): string {
  return `<a href="${link}" style="display:inline-block;background:#ef5a28;color:#ffffff;font-family:Arial,sans-serif;font-size:19px;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:999px;">${label}</a>`;
}

export function invitationMail(to: string, name: string, link: string): Mail {
  return {
    to,
    subject: "You're invited to Siite onboarding",
    text: `Hi ${name},\n\nYou have been invited to Siite onboarding. Open the link below to choose your password and get started:\n\n${link}\n\nThe link is valid for 7 days. If you were not expecting this email, you can ignore it.`,
    html: `<p>Hi ${escapeHtml(name)},</p>
<p>You have been invited to Siite onboarding. Choose your password to get started.</p>
<p>${button(link, "Choose password")}</p>
<p>The link is valid for 7 days. If you were not expecting this email, you can ignore it.</p>`,
  };
}

export function resetPasswordMail(to: string, link: string): Mail {
  return {
    to,
    subject: "Reset your password",
    text: `We received a request to reset your password for Siite onboarding. Open the link below to choose a new password:\n\n${link}\n\nThe link is valid for 1 hour. If you did not ask to reset your password, you can ignore this email.`,
    html: `<p>We received a request to reset your password for Siite onboarding.</p>
<p>${button(link, "Reset password")}</p>
<p>The link is valid for 1 hour. If you did not ask to reset your password, you can ignore this email.</p>`,
  };
}

export function missingEmail(
  to: string,
  systemName: string,
  employeeName: string,
): Mail {
  return {
    to,
    subject: `Missing system access: ${systemName}`,
    text: `Hi,\n\n${employeeName} has reported that they do not have access to ${systemName} yet.\n\nPlease make sure the access is set up, so they can continue their onboarding.\n\nThis email was sent automatically from Siite onboarding.`,
    html: `<p>Hi,</p>
<p><strong>${escapeHtml(employeeName)}</strong> has reported that they do not have access to <strong>${escapeHtml(systemName)}</strong> yet.</p>
<p>Please make sure the access is set up, so they can continue their onboarding.</p>
<p>This email was sent automatically from Siite onboarding.</p>`,
  };
}
