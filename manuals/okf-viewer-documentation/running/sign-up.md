---
type: Guide
title: Sign-up and e-mail
description: Letting people create their own accounts, sending e-mail for a forgotten password, and a check against bots.
tags: [accounts, sign-up, e-mail, smtp, captcha]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What needs a mail server

At first only an admin creates accounts, and the viewer sends no e-mail. With
a mail server it can do three more things.

- It sends a link for a forgotten password.
- A signed-in person can set or change their own address. The change applies
  once the link sent to the new address is opened.
- Visitors can sign up themselves at `/sign-up`, if you allow it.

# Connecting the mail server

Set these variables where the [settings](../reference/settings.md#where-the-settings-stand)
of your installation stand, and start the viewer again.

| Variable | Value |
| --- | --- |
| `OKF_SMTP_HOST` | the mail server |
| `OKF_SMTP_PORT` | `465` for a connection encrypted from the start (SSL), `587` for one that switches to TLS (STARTTLS). 587 by default |
| `OKF_SMTP_USER` | the user at the mail server, usually the full address of the mailbox |
| `OKF_SMTP_PASSWORD` | the password of the mailbox |
| `OKF_MAIL_FROM` | the sender, such as `OKF Viewer <viewer@<domain>>`. Without it, the user of the mail server |

A mailbox at the provider of your domain is the best sender. The sender must
be its address or an alias the provider allows. Set up SPF, DKIM and DMARC for
the domain, so that the messages do not land in spam. The links in the
messages lead to `OKF_URL`.

# With Gmail

A Gmail address works for a small viewer. Google asks for an app password,
which exists only with 2-Step Verification.

1. Turn on 2-Step Verification in the Google account.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. Set `OKF_SMTP_HOST=smtp.gmail.com`, `OKF_SMTP_PORT=587`, the address as
   `OKF_SMTP_USER` and the app password as `OKF_SMTP_PASSWORD`.

Gmail limits how many messages you send in a day. It writes the Gmail address
as the sender, unless `OKF_MAIL_FROM` names an alias set up in Gmail.

# Letting people sign up

| `OKF_SIGN_UP` | Who gets an account |
| --- | --- |
| `off` (the default) | only those an admin creates |
| `approval` | anyone who confirms an e-mail address, after an admin approves the account |
| `open` | anyone who confirms an e-mail address |

Without a mail server it stays `off`. With `approval`, the new account waits
under **Users**, and the person hears of your approval by e-mail.
`OKF_MAIL_NOTIFY` names an address that hears of every account that waits.

# A check against bots

`OKF_CAPTCHA` puts a check in front of signing up and a forgotten password.
The value is `turnstile` (Cloudflare) or `hcaptcha`. The service gives you two
keys for your address, `OKF_CAPTCHA_SITE_KEY` and `OKF_CAPTCHA_SECRET`. The
browser of a visitor then loads a script from that service.

For a public library, `approval` with a captcha is the careful choice.

# When no e-mail arrives

Read the log of the viewer for lines with "Mail (". A wrong password or port
shows there. Look into the spam folder, and check SPF and DKIM of the domain.
