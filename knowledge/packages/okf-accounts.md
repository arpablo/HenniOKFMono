---
type: Package
title: "@okfmono/okf-accounts"
description: Accounts with the roles user, admin and agent on Better Auth - username and password, passkeys, sessions, the API keys of agents - the first admin, the rule for the last admin and who sends a request, in one SQLite file in a directory the application names.
tags: [package, accounts, roles, security, sqlite, better-auth]
generated: { by: claude-code/2.1.345, at: "2026-12-13T10:00:00Z" }
---

# What it is for

`@okfmono/okf-accounts` keeps the accounts of an application: who may
comment, who manages accounts, and which agent may read over MCP.
Signing in, sessions, password hashes, passkeys and API keys are the work
of the library Better Auth 1.7.26 with its plugins `username`, `admin`,
`passkey` (`@better-auth/passkey`) and `apiKey` (`@better-auth/api-key`);
the package sets the library up and adds the rules of the roles. It knows
no framework; [@okfmono/okf-next](okf-next.md) joins it to Next.js, and
[Accounts, comments and MCP](../concepts/accounts-and-mcp.md) explains the
whole. It imports no other package of the workspace.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `roles` | the three roles, the thirteen permissions and which role has which; what the admin may also allow a guest; who is signed in; the limits of an account. Pure, also for the browser | `ROLES`, `Role`, `DEFAULT_ROLE`, `isRole()`, `Permission`, `can()`, `GUEST_OPTIONS`, `GuestOption`, `isGuestOption()`, `configureGuests()`, `guestPermissions()`, `SignedIn`, `API_KEY_PREFIX`, `API_KEY_ROLE`, `USERNAME`, `LIMITS`, `emailFor()`, `isPlaceholderEmail()`, `EMAIL`, `SIGN_UP_MODES`, `SignUpMode`, `isSignUpMode()`, `PENDING_REASON`, `PENDING_MESSAGE`, `CAPTCHA_PROVIDERS`, `CaptchaWidget`, `CAPTCHA_HEADER` |
| `http` | a secret compared in constant time, the token of `Authorization: Bearer` | `secretEquals()`, `bearerToken()` |
| `limits` | the request limits per minute in a sliding window, kept in the memory of the process on `globalThis`, the MCP requests an account runs at the same time, and the answer 429 with `Retry-After` | `LimitName`, `LIMIT_DEFAULTS`, `LIMIT_WINDOW_MS`, `MCP_CONCURRENT_DEFAULT`, `LimitsConfig`, `configureLimits()`, `limitOf()`, `clearLimits()`, `hit()`, `LimitResult`, `enterMcp()`, `tooManyRequests()` |
| `users` | the configuration, Better Auth with its tables, the first admin, accounts, the last admin, API keys, who sends a request, signing up, the approval, e-mail | `configureAccounts()`, `AccountsConfig`, `clearAccountsConfig()`, `auth()`, `accountsDb()`, `setUpUsers()`, `closeUsers()`, `identify()`, `countAccounts()`, `createAccount()`, `createFirstAdmin()`, `listAccounts()`, `Account`, `protectLastAdmin()`, `createApiKey()`, `deleteApiKey()`, `AccountRejected`, `REJECTION_CODES`, `passkeyHost()`, `mainOrigin()`, `trustedOrigins()`, `isTrustedOrigin()`, `signUpMode()`, `selfService()`, `approveAccount()`, `accountEmail()`, `AccountMail`, `MailKind`, `MailMessage`, `MailValues`, `CaptchaConfig` |

# Configuration

`configureAccounts()` takes the directory of `users.sqlite` (it belongs
in the backup), the main address, further trusted origins, the session secret (null: one is
generated into the file `secret` of the directory, readable only by the
owner), the limit of sign-ins per minute and address (30 by default),
the name of the application and, optionally, the mode of signing up
(`off`, `approval`, `open`), the delivery of e-mail (`AccountMail`, a
function that sends and one that writes subject and text in the language
of a request) and a captcha (`turnstile` or `hcaptcha` with its keys). Configuration and open database live on
`globalThis`. Until it is configured nobody is signed in.

# Behaviour

- **Roles and permissions.**

  | Permission | guest | user | admin | agent |
  | --- | --- | --- | --- | --- |
  | `read` | yes | yes | yes | yes |
  | `account` (own account) | | yes | yes | yes |
  | `readComments` (see every comment and its replies) | if allowed | yes | yes | yes |
  | `comment` (write comments, answer the own) | | yes | yes | yes |
  | `rate` (stars on a page, the own favorites) | | yes | yes | |
  | `review` (answer every comment) | | | yes | yes |
  | `moderate` (archive and reopen comments) | | | yes | |
  | `users` (user management) | | | yes | |
  | `chooseStyle` (a style variant for oneself) | if allowed | yes | yes | |
  | `styles` (choose and edit the style variants for everyone) | | | yes | |
  | `status` (the state of the instance, read again now) | | | yes | |
  | `sources` (change the sources of a library) | | | yes | |
  | `folders` (keep the folders of a library) | | | yes | |
  | `extensions` (switch the extensions on and off) | | | yes | |
  | `mcp` | | | | yes |

  A guest always reads. `readComments` and `chooseStyle` are the
  `GUEST_OPTIONS`: the admin may allow them to guests too. The
  application hands a function to `configureGuests()` that names the
  allowed ones, and `can(null, …)` asks it at every check. Without it,
  and in the browser, a guest has neither. A function that throws allows
  nothing.

- **Signing up** is off unless the application gives a mode and the
  delivery of e-mail. Then `/sign-up/email` of the library takes name,
  username, e-mail address and password, checked by a hook before it
  (`NAME_INVALID`, `USERNAME_INVALID`, `EMAIL_INVALID`). The account
  becomes a user and must confirm its address before it signs in
  (`EMAIL_NOT_VERIFIED`). The answer is the same whether the address is
  known or not. With `approval` the account is banned with the reason
  `PENDING_REASON` until `approveAccount()` lifts it and writes to the
  person. Signing in then fails with `BANNED_USER` and the text
  `PENDING_MESSAGE`. Once the address is confirmed, the address of
  `notify` hears of an account that waits. Otherwise accounts are made by
  `createFirstAdmin()` and `createAccount()`, optionally with an address
  that counts as confirmed, else a placeholder (`emailFor()`). A username
  has 3 to 30 characters (lowercase letters, digits, dot, underscore), a
  password at least 10.
- **E-mail.** With the delivery of e-mail a forgotten password gets a link
  that is valid for one hour, and setting the new one signs out every
  session. An account sets or changes its address by confirming the new
  one. A placeholder address is never written to. Messages go out in the
  background, so the answer does not tell by its time whether an address
  exists, and a failed delivery is only logged. Signing up, asking for a
  new password, sending a confirmation again and changing the address
  are limited to 5 per minute and address. A captcha covers signing up
  and asking for a new password, with the answer in `CAPTCHA_HEADER`.
- **The first admin** comes only while there is no account; the
  application guards it with a setup token.
- **The last admin** who is not banned can be neither deleted nor banned
  nor demoted (`protectLastAdmin()`).
- **API keys** exist only for the role agent, with the prefix `okfa_`;
  the library stores their hash and the first characters; the key is
  shown once. Without a label a key gets the fallback name.
- **Who sends a request** (`identify()`): an `okfa_` key in
  `Authorization: Bearer` first, otherwise the session cookie; a banned
  account counts as nobody. The answer names the way (`via: "session"`
  or `"apiKey"`).
- **Passkeys** are bound to the host of the main address; at another
  address the password remains.
- **Origins.** Requests to the library with a cookie must come from the
  origin of the main address or from an origin the application names
  (`trustedOrigins()`). The headers `Host` and `X-Forwarded-Host` add
  none, so the check does not depend on the proxy. While the main
  address names the own computer (`localhost`, `127.0.0.1` or `[::1]`),
  every port of these three hosts with its protocol is trusted too, so a
  clone runs locally without any setting. `isTrustedOrigin()` answers for
  one origin.
- **Request limits.** `hit()` counts the requests of one key per minute
  and refuses one over the limit with the seconds to wait. The defaults
  are 5 sign-in attempts per user name, 120 MCP requests per agent
  account, 20 comments written or changed per account, 5 readings of the
  sources per instance and 10 uploads per account. An account runs at
  most 4 MCP requests at the same time. The sign-in limit per user name
  is a hook before `/sign-in/username` and adds to the limit per
  address of the library. The counts live in one process and start anew
  with it.
- **Rejections** are `AccountRejected` with a code of `REJECTION_CODES`
  (`passwordMismatch` for a password whose repetition differs) and its
  values, which the labels of [@okfmono/okf-react](okf-react.md)
  name.

# Tests

`packages/okf-accounts/test/accounts.test.ts`: the permissions of the
roles; a guest gets only the allowed `GUEST_OPTIONS`; the first admin only once; name, username and password checked,
upper and lower case the same; every role assignable; passwords only as a
hash; the last admin; API keys only for agents, with their prefix, as a
hash, with the fallback name; who sends a request by session or key,
banned and revoked; nobody without configuration; no self-registration;
the generated secret and the given one; the host of passkeys.
`packages/okf-accounts/test/self-service.test.ts`: signing up off without
mode or e-mail; open and with approval, confirming the address, the
message to the admin and the approval; the rules of name, username and
address; the same answer for a known address; the captcha asked for; a
forgotten password with a real address and none for a placeholder; a new
address only after its link; an address given by the admin.
