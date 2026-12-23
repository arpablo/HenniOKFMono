import Link from "next/link";
import type { ReactNode } from "react";
import { getTexts } from "../i18n/server";
import { WELCOME_PATH } from "../lib/welcome";
import { PlayArt } from "./play-art";

/**
 * The stage of the pages for signing in, signing up and a password: a
 * picture from edge to edge between header and footer, and before it the form
 * as a card. Each shipped variant has a picture of its own; the rules of
 * `auth.css` show one of the three, and the others are not fetched.
 */
export async function AuthStage({ children }: { children: ReactNode }) {
  const { t } = await getTexts();
  return (
    <div className="auth-stage">
      {/* Decoration, unchanged, without an optimizer. */}
      <img
        src="/illustrations/sign-in.webp"
        alt=""
        width={2000}
        height={1131}
        loading="lazy"
        className="auth-stage__photo"
      />
      <PlayArt name="sign-in" />
      <div className="auth-stage__front">
        {children}
        <Link href={WELCOME_PATH} className="auth-stage__welcome">
          {t.app.welcome}
          <span aria-hidden="true"> →</span>
        </Link>
      </div>
    </div>
  );
}
