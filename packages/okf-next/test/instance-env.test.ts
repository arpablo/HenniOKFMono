import { describe, expect, it } from "vitest";
import { okfDe } from "@okfmono/okf-react/labels-de";
import { okfEn } from "@okfmono/okf-react/labels-en";
import { captchaFromEnv, extraOrigins, limitsFromEnv, signUpFromEnv } from "../src/instance";
import { composeMail, smtpFromEnv } from "../src/mail";

/** The trusted origins and the request limits from the environment. */

describe("the environment of trusted origins and limits", () => {
  it("splits the further origins at commas", () => {
    expect(extraOrigins({})).toEqual([]);
    expect(
      extraOrigins({ OKF_TRUSTED_ORIGINS: " http://192.168.1.20:3382 , ,https://b.example " }),
    ).toEqual(["http://192.168.1.20:3382", "https://b.example"]);
  });

  it("reads each limit as a whole number of at least 1, else leaves it out", () => {
    expect(
      limitsFromEnv({
        OKF_ACCOUNT_SIGN_IN_LIMIT: "8",
        OKF_MCP_LIMIT: "300",
        OKF_MCP_GUEST_LIMIT: "12",
        OKF_COMMENT_LIMIT: "0",
        OKF_SYNC_LIMIT: "two",
        OKF_UPLOAD_LIMIT: "1.5",
      }),
    ).toEqual({
      accountSignIn: 8,
      mcp: 300,
      mcpGuest: 12,
      comments: undefined,
      sync: undefined,
      uploads: undefined,
    });
  });
});

describe("the environment of signing up, mail and captcha", () => {
  it("reads the mode of signing up; anything unknown is off", () => {
    expect(signUpFromEnv({})).toBe("off");
    expect(signUpFromEnv({ OKF_SIGN_UP: " Approval " })).toBe("approval");
    expect(signUpFromEnv({ OKF_SIGN_UP: "open" })).toBe("open");
    expect(signUpFromEnv({ OKF_SIGN_UP: "yes" })).toBe("off");
  });

  it("reads the mail server: 587 with STARTTLS, 465 encrypted, the sender", () => {
    expect(smtpFromEnv({})).toBeNull();
    // Without a sender and without a user nothing can be sent.
    expect(smtpFromEnv({ OKF_SMTP_HOST: "smtp.example.org" })).toBeNull();
    expect(
      smtpFromEnv({
        OKF_SMTP_HOST: "smtp.gmail.com",
        OKF_SMTP_USER: "name@gmail.com",
        OKF_SMTP_PASSWORD: "abcd efgh ijkl mnop",
      }),
    ).toEqual({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
      auth: { user: "name@gmail.com", pass: "abcdefghijklmnop" },
      from: "name@gmail.com",
      notify: null,
    });
    expect(
      smtpFromEnv({
        OKF_SMTP_HOST: "smtp.example.org",
        OKF_SMTP_PORT: "465",
        OKF_SMTP_USER: "box@example.org",
        OKF_SMTP_PASSWORD: "secret",
        OKF_MAIL_FROM: "OKF Viewer <box@example.org>",
        OKF_MAIL_NOTIFY: "admin@example.org",
      }),
    ).toMatchObject({
      port: 465,
      secure: true,
      requireTLS: false,
      from: "OKF Viewer <box@example.org>",
      notify: "admin@example.org",
    });
    expect(
      smtpFromEnv({
        OKF_SMTP_HOST: "localhost",
        OKF_SMTP_PORT: "1025",
        OKF_MAIL_FROM: "a@b.c",
      }),
    ).toMatchObject({ port: 1025, requireTLS: false, auth: null });
  });

  it("reads the captcha only with service and both keys", () => {
    expect(captchaFromEnv({ OKF_CAPTCHA: "turnstile", OKF_CAPTCHA_SITE_KEY: "s" })).toBeNull();
    expect(
      captchaFromEnv({
        OKF_CAPTCHA: "hCaptcha",
        OKF_CAPTCHA_SITE_KEY: "site",
        OKF_CAPTCHA_SECRET: "secret",
      }),
    ).toEqual({ provider: "hcaptcha", siteKey: "site", secretKey: "secret" });
    expect(
      captchaFromEnv({
        OKF_CAPTCHA: "recaptcha",
        OKF_CAPTCHA_SITE_KEY: "a",
        OKF_CAPTCHA_SECRET: "b",
      }),
    ).toBeNull();
  });

  it("writes the messages in the language of the labels", () => {
    const values = {
      name: "Eve",
      username: "eve",
      url: "https://x.example/l",
      app: "OKF Viewer",
    };
    const de = composeMail(okfDe, "approved", values);
    expect(de.subject).toBe("OKF Viewer: dein Konto ist freigegeben");
    expect(de.text).toContain("eve");
    expect(composeMail(okfEn, "reset", values).text).toContain("https://x.example/l");
  });
});
