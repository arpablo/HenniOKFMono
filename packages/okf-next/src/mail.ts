import nodemailer from "nodemailer";
import type { AccountMail, MailKind, MailValues } from "@okfmono/okf-accounts/users";
import { format } from "@okfmono/okf-react/i18n";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";

/**
 * The delivery of e-mail over SMTP for the accounts, configured from the
 * environment:
 *
 * - `OKF_SMTP_HOST`: the mail server, such as `smtp.gmail.com`. Without it
 *   no message is sent.
 * - `OKF_SMTP_PORT`: 587 when missing. On 465 the connection is encrypted
 *   from the start; on every other port it must switch to TLS (STARTTLS),
 *   except on the own computer.
 * - `OKF_SMTP_USER`, `OKF_SMTP_PASSWORD`: the sign-in at the mail server;
 *   for Gmail the address and an app password.
 * - `OKF_MAIL_FROM`: the sender, such as `OKF Viewer <name@example.org>`;
 *   without it the user of the mail server.
 * - `OKF_MAIL_NOTIFY`: the address that hears of an account waiting for
 *   approval; without it nobody hears.
 */

type Env = Record<string, string | undefined>;

export const MAIL_ENV = {
  host: "OKF_SMTP_HOST",
  port: "OKF_SMTP_PORT",
  user: "OKF_SMTP_USER",
  password: "OKF_SMTP_PASSWORD",
  from: "OKF_MAIL_FROM",
  notify: "OKF_MAIL_NOTIFY",
} as const;

/** The port of SMTP for submission with STARTTLS. */
export const SMTP_PORT_DEFAULT = 587;

export type SmtpSettings = {
  host: string;
  port: number;
  /** Encrypted from the start (port 465). */
  secure: boolean;
  /** Must switch to TLS before signing in. */
  requireTLS: boolean;
  auth: { user: string; pass: string } | null;
  from: string;
  notify: string | null;
};

const value = (env: Env, name: string) => {
  const v = env[name]?.trim();
  return v ? v : null;
};

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1"];

/**
 * The settings of the mail server from the environment, or null while
 * `OKF_SMTP_HOST` or a sender is missing. An app password of Google is shown
 * in groups of four; its blanks are dropped.
 */
export function smtpFromEnv(env: Env = process.env): SmtpSettings | null {
  const host = value(env, MAIL_ENV.host);
  if (!host) return null;
  const n = Number(value(env, MAIL_ENV.port));
  const port = Number.isInteger(n) && n > 0 && n < 65536 ? n : SMTP_PORT_DEFAULT;
  const user = value(env, MAIL_ENV.user);
  const password = value(env, MAIL_ENV.password)?.replace(/\s+/g, "") ?? null;
  const from = value(env, MAIL_ENV.from) ?? user;
  if (!from) return null;
  const secure = port === 465;
  return {
    host,
    port,
    secure,
    requireTLS: !secure && !LOCAL_HOSTS.includes(host),
    auth: user && password ? { user, pass: password } : null,
    from,
    notify: value(env, MAIL_ENV.notify),
  };
}

/** What the texts of a message come from: the accounts labels of a language. */
export type MailLabels = Pick<OkfLabels, "accounts">;

/** Subject and text of a message from the labels. */
export function composeMail(
  labels: MailLabels,
  kind: MailKind,
  values: MailValues & { app: string },
): { subject: string; text: string } {
  const texts = labels.accounts.mail[kind];
  return { subject: format(texts.subject, values), text: format(texts.text, values) };
}

/**
 * The delivery for the accounts: a connection pool to the mail server and
 * the texts in the language the application finds for a request.
 */
export function smtpMail(
  settings: SmtpSettings,
  options: { appName: string; labels: (headers: Headers | null) => MailLabels },
): AccountMail {
  const transport = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    requireTLS: settings.requireTLS,
    ...(settings.auth ? { auth: settings.auth } : {}),
    // A slow mail server must not hold requests for long.
    connectionTimeout: 15_000,
    socketTimeout: 30_000,
  });
  return {
    send: async (message) => {
      await transport.sendMail({ from: settings.from, ...message });
    },
    compose: (kind, values, headers) =>
      composeMail(options.labels(headers), kind, { ...values, app: options.appName }),
    notify: settings.notify,
  };
}
