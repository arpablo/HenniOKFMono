import path from "node:path";
import { SECRET_FILE, countAccounts } from "@okfmono/okf-accounts/users";
import { format } from "@okfmono/okf-react/i18n";
import type { Locale } from "@okfmono/okf-react/i18n";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import type { StatusRow } from "@okfmono/okf-react/status";
import { Instant } from "@okfmono/okf-react/time";
import { shippedStyle } from "@okfmono/okf-styles/style";
import { appliedStyle } from "@okfmono/okf-styles/store";
import { ENV, USERS_DIRECTORY, mainUrl, setupToken, syncToken } from "./instance";
import { BUILD_ENV, buildInfo } from "./version";

/**
 * The rows of a status page that every application shares: the data
 * directory, the accounts, the environment of the accounts, the style
 * variant, and the build. Never a value of a secret, only whether it is
 * set. The application adds the rows of its own sources.
 */

type T = Pick<OkfLabels, "status" | "styles">;
type Env = Record<string, string | undefined>;

export async function instanceRows({
  dataDirectory,
  fallbackUrl,
  t,
  env = process.env,
}: {
  dataDirectory: string;
  fallbackUrl: string;
  t: T;
  env?: Env;
}): Promise<StatusRow[]> {
  const S = t.status;
  const set = (name: string) => Boolean(env[name]?.trim());
  const accounts = await countAccounts();
  const style = appliedStyle();
  const base = shippedStyle(style.base).name;
  return [
    { name: S.data, value: dataDirectory, hint: "OKF_DATA" },
    {
      name: S.accounts,
      value: accounts > 0 ? format(S.accountsValue, { n: accounts }) : S.accountsNone,
      hint: `${USERS_DIRECTORY}/`,
    },
    { name: S.setupToken, value: setupToken(env) ? S.set : S.notSet, hint: ENV.setupToken },
    { name: S.syncToken, value: syncToken(env) ? S.set : S.notSet, hint: ENV.syncToken },
    {
      name: S.mainUrl,
      value: mainUrl(fallbackUrl, env).origin,
      hint: set(ENV.url) ? ENV.url : format(S.mainUrlDefault, { variable: ENV.url }),
    },
    {
      name: S.secret,
      value: set(ENV.authSecret)
        ? S.secretFromEnv
        : format(S.secretGenerated, { file: path.join(USERS_DIRECTORY, SECRET_FILE) }),
      hint: ENV.authSecret,
    },
    {
      name: S.signInLimit,
      value: format(S.signInLimitValue, {
        n: Number(env[ENV.signInLimit]) >= 1 ? Math.floor(Number(env[ENV.signInLimit])) : 30,
      }),
      hint: ENV.signInLimit,
    },
    {
      name: S.style,
      value: style.custom
        ? `${style.custom.name} (${style.id}, ${t.styles.base}: ${base})`
        : `${base} (${style.id})`,
      hint:
        style.origin === "chosen"
          ? S.styleChosen
          : style.origin === "environment"
            ? format(S.styleEnvironment, { variable: ENV.style })
            : format(S.styleDefault, { variable: ENV.style }),
    },
  ];
}

/** Which build runs. The version leads to its page below `releases`, the releases on GitHub. */
export function buildRows({
  releases,
  locale,
  t,
  env = process.env,
}: {
  releases: string;
  locale: Locale;
  t: T;
  env?: Env;
}): StatusRow[] {
  const S = t.status;
  const b = buildInfo(env);
  return [
    {
      name: S.versionLabel,
      value: b.version ? (
        <a
          href={`${releases}/tag/v${b.version}`}
          className="okf-link okf-link--external"
          rel="noopener noreferrer"
        >
          {b.version}
        </a>
      ) : (
        S.notKnown
      ),
      hint: b.version
        ? b.commitsSince > 0
          ? format(S.commitsSince, { n: b.commitsSince })
          : undefined
        : format(S.commitHint, { variable: BUILD_ENV.version }),
    },
    {
      name: S.commit,
      value: b.commit ?? S.notKnown,
      hint: b.commit
        ? b.dirty
          ? S.dirty
          : undefined
        : format(S.commitHint, { variable: BUILD_ENV.commit }),
    },
    {
      name: S.built,
      value: b.builtAt ? <Instant iso={b.builtAt} locale={locale} /> : S.notKnown,
      hint: b.builtAt ? undefined : format(S.commitHint, { variable: BUILD_ENV.builtAt }),
    },
  ];
}
