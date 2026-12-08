import { env } from "../config/env";

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

// Mails sendes til Mailtrap Email Sandbox. Mailen fanges i en testindbakke og
// sendes ikke videre til modtageren, så der hverken bruges et rigtigt
// afsenderdomæne eller en rigtig mailbox. Kaldes via HTTP, fordi Render free
// blokerer SMTP.
export async function sendMail(mail: Mail): Promise<void> {
  if (!env.mailApiKey || !env.mailFrom || !env.mailInboxId) {
    if (!env.isProduction) {
      console.log(
        `\n--- Mail (ikke sendt) ---\nTil: ${mail.to}\nEmne: ${mail.subject}\n\n${mail.text}\n-------------------------\n`,
      );
      return;
    }
    throw new Error(
      "Mail kan ikke sendes: MAIL_API_KEY, MAIL_FROM eller MAIL_INBOX_ID mangler",
    );
  }

  const res = await fetch(
    `https://sandbox.api.mailtrap.io/api/send/${env.mailInboxId}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.mailApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: parseFrom(env.mailFrom),
        to: [{ email: mail.to }],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    },
  );

  if (!res.ok) {
    throw new Error(`Mailtrap svarede med status ${res.status}`);
  }
}

// Mailtrap vil have afsenderen som { name, email }, ikke "Navn <email>"
function parseFrom(from: string) {
  const match = from.match(/^(.*)<(.+)>$/);
  return match
    ? { name: match[1].trim(), email: match[2].trim() }
    : { email: from.trim() };
}
