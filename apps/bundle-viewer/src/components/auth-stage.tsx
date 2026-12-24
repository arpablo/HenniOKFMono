import Link from "next/link";
import type { ReactNode } from "react";
import { getTexts } from "../i18n/server";
import { WELCOME_PATH } from "../lib/welcome";
import { LayoutImage } from "./layout-image";

/**
 * The stage of the pages for signing in, signing up and a password: a
 * picture from edge to edge between header and footer, and before it the form
 * as a card.
 */
export async function AuthStage({ children }: { children: ReactNode }) {
  const { t } = await getTexts();
  return (
    <div className="auth-stage">
      <LayoutImage place="sign-in" />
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
