# Security audit of the OKF Viewer

**Reviewed revision** `7eeba31` · **Date** 2026-12-12

This review covers selected source files and installation instructions in HenniOKFMono. It does not include penetration testing or verification of the deployed server, proxy or network. Priorities reflect recommended work. They do not establish exploitability.

Before publishing confidential bundles, restrict read access across all delivery paths. For a public library, start with trusted origins and request limits.

## Priorities

| Priority | Action | Estimated effort |
| --- | --- | --- |
| High | Configure trusted origins explicitly | Small |
| High for confidential content | Separate public and private access | Medium to large |
| High | Limit API and MCP requests | Small to medium |
| Medium | Strengthen administrator authentication | Medium |
| Medium | Add a Content Security Policy for HTML | Medium |
| Medium | Narrow agent permissions | Medium |
| Medium | Record security events | Medium |
| Lower | Automate security checks in CI | Small |

## Existing safeguards

The viewer uses Better Auth, supports passkeys, disables public registration and configures sign-in limits. It centralizes role permissions, separates users, administrators and agents, supports a first-admin setup token and generates a session secret when needed. The viewer sets several browser security headers and applies restrictive policies to media responses.

## Findings and recommendations

### 1. Configure trusted origins explicitly

[Account configuration](packages/okf-accounts/src/users.ts#L145) builds trusted origins from the Host and X-Forwarded-Host headers and accepts both HTTP and HTTPS. The effective protection depends on how the reverse proxy handles these headers.

Use the configured `OKF_URL` as the canonical HTTPS origin in production. For a single public address, use the following Better Auth setting.

```typescript
trustedOrigins: [url.origin],
```

List additional origins explicitly. Configure Traefik to reject unknown hosts and replace forwarded headers at the trusted boundary. Verify that sign-in and passkeys work under the production URL.

### 2. Make private access an explicit deployment choice

[Guest permissions](packages/okf-accounts/src/roles.ts#L51) intentionally grant read access. This suits a public library. Creating accounts alone does not make the library private.

Introduce an `OKF_ACCESS_MODE` setting with the following proposed values.

| Mode | Read access |
| --- | --- |
| `public` | Anyone |
| `private` | Authenticated accounts |
| `restricted` | Accounts authorized for the requested bundle |

Enforce the policy on the server for pages, search results, media, downloads, plugins and machine-readable endpoints. Include embedded content and cached responses in access tests. Check that guests and accounts without bundle access cannot retrieve private titles, snippets or files.

### 3. Limit API and MCP traffic

[API key configuration](packages/okf-accounts/src/users.ts#L180) disables the plugin's built-in request limit. Verify any independent proxy limits. Tune the following starting values against measured traffic.

| Operation | Suggested limit per minute |
| --- | --- |
| Sign-in | 5 attempts per account, alongside IP limits |
| MCP | 120 requests per key |
| Comments | 20 per user |
| Synchronization | 5 per instance |
| Uploads | 10 per user |

Also cap concurrent expensive MCP operations. Verify that normal traffic behind a shared proxy remains usable and that excess requests receive HTTP 429.

### 4. Strengthen administrator authentication

- Require a passkey for administrators and review recovery and fallback methods. Passkey support alone does not enforce multifactor authentication.
- Require fresh authentication for sensitive changes and shorten administrator sessions.
- Revoke other sessions after password changes.
- Remove `OKF_SETUP_TOKEN` after creating the first administrator, as described in [INSTALL.md](INSTALL.md).
- Raise the [minimum password length](packages/okf-accounts/src/roles.ts) from 10 to 15 characters for password-only authentication.

### 5. Add a Content Security Policy for HTML

The [Next.js configuration](apps/bundle-viewer/next.config.ts) sets X-Content-Type-Options, Referrer-Policy and X-Frame-Options. Media routes have separate policies. Start with the following directives in `Content-Security-Policy-Report-Only` for HTML.

```text
default-src 'self';
object-src 'none';
base-uri 'self';
frame-ancestors 'none';
form-action 'self';
```

Review reports and adapt script and style rules to Next.js, style variants and embeds before enforcement. Test sign-in and rendering. Configure HSTS at the HTTPS proxy once HTTPS coverage is confirmed. Restrict unused browser capabilities through Permissions-Policy.

### 6. Grant agents only the permissions they need

The [agent role](packages/okf-accounts/src/roles.ts) can comment and review other users' comments. Allow each key to carry a subset of its owner's permissions, restricted to selected bundles.

| Proposed scope | Permitted operation |
| --- | --- |
| `bundle:read` | Read authorized bundles |
| `search:read` | Search authorized content |
| `comment:write` | Create comments |
| `comment:review` | Read and reply to other users' comments |
| `plugin:download` | Download authorized plugins |

Support expiration, rotation and revocation. Treat imported documents and skills as untrusted input. Their instructions must never grant privileges or authorize actions.

### 7. Record security events

Log authentication outcomes, role changes, key issuance and revocation, source changes and synchronization results. Record the time, actor, action, target and outcome. Exclude credentials, tokens and document contents. Restrict log access and define a retention period.

## Additional checks

These items require further verification. The review did not establish defects in these areas.

| Area | Verification |
| --- | --- |
| Git sources | Restrict protocols and allowed destinations |
| ZIP imports | Bound archive size, entry count and expanded size |
| Markdown | Restrict raw HTML and external resources |
| Plugins | Record origin, version and integrity information |
| Docker | Run as a non-root user with minimal privileges |
| SQLite | Restrict file access, encrypt backups and test recovery |
| Secrets | Separate secrets by instance and rotate them regularly |
| GitHub | Check coverage of Dependabot, CodeQL and secret scanning |

## Implementation order

1. **Production configuration.** Validate trusted origins, request limits, security headers and proxy settings.
2. **Access control.** Complete private access before importing confidential content. Strengthen administrator authentication, scope agent keys and log security events.
3. **Ongoing verification.** Automate permission and dependency checks in CI, schedule backup restoration tests and review bundle imports and plugins.
