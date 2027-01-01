import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { baseAddress } from "@okfmono/okf-next/contract";
import { CountVisit } from "../../components/count-visit";
import { CopyPrompt } from "../../components/copy-prompt";
import { LayoutImage } from "../../components/layout-image";
import { WelcomeMotion } from "../../components/welcome-motion";
import { getTexts } from "../../i18n/server";
import { CONNECT_PATH, connectPrompt } from "../../lib/connect-guide";
import { INSTALL_PATH, installPrompt } from "../../lib/install-guide";
import { bundleAddress } from "../../lib/addresses";
import { loadLibrary } from "../../lib/load";
import { SHIPPED_LAYOUTS } from "../../lib/shipped-layouts";
import {
  CHAPTERS,
  CONNECT_SECTION,
  FIGURES,
  GROUPS,
  INSTALL_SECTION,
  INTRODUCTION,
  ROLES,
  TIERS,
  named,
  parts,
} from "../../lib/welcome";
import "./welcome.css";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.welcome.title, description: t.welcome.description };
}

/** Before the first paint: only with JavaScript are the chapters hidden to appear. */
const BEFORE_PAINT = `document.documentElement.classList.add("welcome-js")`;

/**
 * The welcome page, the landing page of the OKF Viewer, open without signing
 * in. The start page leads a browser here on its first visit (`src/proxy.ts`),
 * and the info sign in the header leads here. Fixed texts and images: the
 * stage, the choice of a role, the chapters as cards, the figures, the list
 * of every feature, the sentences with which a language model connects itself
 * to this viewer and installs one, and the end. Colours, fonts and corners come from the style variant that applies.
 * The motion comes from the styles and `WelcomeMotion` and is gone without
 * JavaScript or with `prefers-reduced-motion`.
 */
export default async function Welcome() {
  const { locale, t } = await getTexts();
  const w = t.welcome;
  // The page speaks of the application, not of the library it shows.
  const name = t.app.title;
  const band = parts(w.band);
  const looks = new Intl.ListFormat(locale === "en" ? "en-GB" : locale).format(
    SHIPPED_LAYOUTS.map((s) => s.name),
  );
  // Only when this library holds the bundle and shows it to the visitor.
  const loaded = await loadLibrary(locale);
  const introduced =
    loaded.state === "ready" && loaded.library.bundles.some((b) => b.slug === INTRODUCTION);
  const sent = await headers();
  const base = baseAddress(
    new Request(`http://${sent.get("host") ?? "localhost"}`, { headers: new Headers(sent) }),
  );

  return (
    <div className="welcome">
      <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      <WelcomeMotion />
      <CountVisit page="welcome" />
      <div className="welcome-progress" aria-hidden="true" />

      <section className="welcome-stage" aria-labelledby="welcome-title">
        <div className="welcome-stage__text">
          <a
            href="https://okf.md"
            className="welcome-news welcome-enter"
            style={{ "--welcome-i": 0 } as React.CSSProperties}
          >
            <span className="welcome-news__tag">{w.newsTag}</span>
            {w.news}
            <span aria-hidden="true">→</span>
          </a>
          <h1 id="welcome-title" className="welcome-title">
            <span className="sr-only">
              {w.roof} {name}:{" "}
            </span>
            {[w.line1, w.line2, w.line3].map((line, i) => (
              <span
                key={line}
                className="welcome-line welcome-enter"
                style={{ "--welcome-i": i + 1 } as React.CSSProperties}
              >
                {line}{" "}
              </span>
            ))}
          </h1>
          <p
            className="welcome-lead welcome-enter"
            style={{ "--welcome-i": 4 } as React.CSSProperties}
          >
            {w.intro.replace("{name}", name)}
          </p>
          <div
            className="welcome-buttons welcome-enter"
            style={{ "--welcome-i": 5 } as React.CSSProperties}
          >
            <Link href="/" className="welcome-button">
              <BookIcon />
              {w.toApp}
            </Link>
            <a href="#welcome-chapters" className="welcome-button welcome-button--quiet">
              <ArrowDownIcon />
              {w.tour}
            </a>
            <a href={`#${INSTALL_SECTION}`} className="welcome-button welcome-button--quiet">
              <DownloadIcon />
              {w.toInstall}
            </a>
            <a href={`#${CONNECT_SECTION}`} className="welcome-button welcome-button--quiet">
              <SparkIcon />
              {w.toConnect}
            </a>
          </div>
          <p
            className="welcome-meta welcome-enter"
            style={{ "--welcome-i": 6 } as React.CSSProperties}
          >
            {parts(w.meta).join(" · ")}
          </p>
          <ul
            className="welcome-facts welcome-enter"
            style={{ "--welcome-i": 7 } as React.CSSProperties}
          >
            {FIGURES.map((f) => (
              <li key={f.id}>
                <strong>{f.value}</strong> {w.facts[f.id]}
              </li>
            ))}
          </ul>
        </div>

        <div
          className="welcome-demo welcome-enter"
          style={{ "--welcome-i": 3 } as React.CSSProperties}
        >
          <div className="welcome-window">
            <div className="welcome-window__bar">
              <span className="welcome-window__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="welcome-window__name">{w.demo.window}</span>
              <span className="welcome-window__tag">OKF</span>
            </div>
            <div className="welcome-window__body">
              <p className="welcome-window__type">{w.demo.type}</p>
              <p className="welcome-window__title">{w.demo.title}</p>
              {TIERS.map((tier) => (
                <div key={tier} className="welcome-tier" data-tier={tier}>
                  <span className="welcome-badge" data-tier={tier}>
                    {w.demo.tiers[tier].badge}
                  </span>
                  <p className="welcome-window__label">{w.demo.says}</p>
                  <pre className="welcome-yaml">{w.demo.tiers[tier].yaml}</pre>
                  <p className="welcome-window__label welcome-window__label--accent">
                    {w.demo.shows}
                  </p>
                  <p className="welcome-verdict">
                    <span>{w.demo.tiers[tier].verdict}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
          <fieldset className="welcome-chips">
            <legend className="sr-only">{w.demo.legend}</legend>
            {TIERS.map((tier, i) => (
              <label key={tier} className="welcome-chip">
                <input type="radio" name="welcome-tier" value={tier} defaultChecked={i === 0} />
                <span>{w.demo.tiers[tier].badge}</span>
              </label>
            ))}
          </fieldset>
          <p className="welcome-hint">
            <span aria-hidden="true">ⓘ</span> {w.demo.hint}
          </p>
        </div>
      </section>

      <LayoutImage place="welcome-start" frame="welcome-start" loading="lazy" />

      <div className="welcome-band" aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul key={copy} className="welcome-band__row">
            {band.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        ))}
      </div>

      <section className="welcome-roles" aria-labelledby="welcome-roles-title">
        <header className="welcome-head" data-welcome-appear>
          <h2 id="welcome-roles-title" className="welcome-h2">
            {w.rolesTitle}
          </h2>
          <p className="welcome-sentence">{w.rolesText}</p>
          {introduced && (
            <Link href={bundleAddress(INTRODUCTION)} className="welcome-role-panel__guide">
              {w.toIntroduction}
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </header>
        <fieldset className="welcome-roles__choice" data-welcome-appear>
          <legend className="sr-only">{w.rolesLegend}</legend>
          {ROLES.map((r, i) => (
            <label key={r.id} className="welcome-role">
              <input type="radio" name="welcome-role" value={r.id} defaultChecked={i === 0} />
              <span>{w.roles[r.id].name}</span>
            </label>
          ))}
        </fieldset>
        <div className="welcome-roles__panels">
          {ROLES.map((r) => {
            const role = w.roles[r.id];
            return (
              <article
                key={r.id}
                className="welcome-role-panel"
                data-role={r.id}
                aria-labelledby={`welcome-role-${r.id}`}
              >
                <p className="welcome-roof">{role.name}</p>
                <h3 id={`welcome-role-${r.id}`} className="welcome-h3">
                  {role.title}
                </h3>
                <ul className="welcome-role-panel__tasks">
                  {parts(role.tasks).map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
                <a href={r.href} className="welcome-role-panel__guide">
                  {w.rolesGuide}: {role.name}
                  <span aria-hidden="true">→</span>
                </a>
              </article>
            );
          })}
        </div>
      </section>

      <section
        id="welcome-chapters"
        className="welcome-chapters"
        aria-labelledby="welcome-chapters-title"
      >
        <header className="welcome-head" data-welcome-appear>
          <h2 id="welcome-chapters-title" className="welcome-h2">
            {w.chaptersTitle}
          </h2>
          <p className="welcome-sentence">{w.chaptersText}</p>
        </header>
        {CHAPTERS.map((c, i) => {
          const text = w.chapters[c.id];
          return (
            <article
              key={c.id}
              id={`welcome-${c.id}`}
              className={`welcome-chapter ${i % 2 ? "welcome-chapter--right" : ""}`}
              style={{ "--welcome-n": i } as React.CSSProperties}
              aria-labelledby={`welcome-${c.id}-title`}
            >
              <div className="welcome-frame" data-welcome-appear data-welcome-light>
                <LayoutImage
                  place={`welcome-${c.id}`}
                  loading="lazy"
                  className="welcome-image"
                  data-welcome-depth="0.04"
                />
              </div>
              <div className="welcome-text" data-welcome-appear>
                <span className="welcome-number" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="welcome-roof">{text.roof}</p>
                <h3 id={`welcome-${c.id}-title`} className="welcome-h3">
                  {text.title}
                </h3>
                <p className="welcome-paragraph">{text.text.replace("{looks}", looks)}</p>
                <p className="welcome-where">
                  <span className="welcome-where__title">{w.where}</span>
                  {parts(text.where).map((place) => (
                    <span key={place} className="welcome-mark">
                      {place}
                    </span>
                  ))}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="welcome-all" aria-labelledby="welcome-all-title">
        <header className="welcome-head" data-welcome-appear>
          <h2 id="welcome-all-title" className="welcome-h2">
            {w.allTitle}
          </h2>
          <p className="welcome-sentence">{w.allText}</p>
        </header>
        {GROUPS.map((id) => {
          const group = w.groups[id];
          return (
            <section
              key={id}
              className="welcome-group"
              aria-labelledby={`welcome-group-${id}`}
              data-group={id}
            >
              <div>
                <h3 id={`welcome-group-${id}`} className="welcome-group__title">
                  {group.title}
                </h3>
                {"note" in group && <p className="welcome-group__note">{group.note}</p>}
              </div>
              <dl className="welcome-group__items">
                {named(group.items.replace("{looks}", looks)).map((item) => (
                  <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{item.text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </section>

      <PromptSection
        id={CONNECT_SECTION}
        t={w.connect}
        prompt={connectPrompt(w.connect.prompt, base)}
        guide={CONNECT_PATH}
      />

      <PromptSection
        id={INSTALL_SECTION}
        t={w.install}
        prompt={installPrompt(w.install.prompt, base)}
        guide={INSTALL_PATH}
      />

      <section className="welcome-end" aria-labelledby="welcome-end-title">
        <div className="welcome-end__image" data-welcome-appear>
          <LayoutImage place="welcome-end" loading="lazy" />
        </div>
        <div className="welcome-end__text" data-welcome-appear>
          <h2 id="welcome-end-title" className="welcome-h2">
            {w.endTitle}
          </h2>
          <p className="welcome-lead">{w.endText}</p>
          <div className="welcome-buttons">
            <Link href="/" className="welcome-button">
              {w.toApp}
              <span aria-hidden="true">→</span>
            </Link>
            {introduced && (
              <Link
                href={bundleAddress(INTRODUCTION)}
                className="welcome-button welcome-button--quiet"
              >
                {w.toNews}
              </Link>
            )}
            <Link href="/about" className="welcome-button welcome-button--quiet">
              {w.about}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/** A sentence for a language model: what it is for, the sentence to copy, what happens then. */
function PromptSection({
  id,
  t,
  prompt,
  guide,
}: {
  id: string;
  t: {
    title: string;
    text: string;
    label: string;
    copy: string;
    copied: string;
    manual: string;
    steps: string;
    guide: string;
  };
  prompt: string;
  /** The address of the instructions the sentence names. */
  guide: string;
}) {
  return (
    <section id={id} className="welcome-install" aria-labelledby={`${id}-title`}>
      <div className="welcome-install__card" data-welcome-appear>
        <div>
          <h2 id={`${id}-title`} className="welcome-h2">
            {t.title}
          </h2>
          <p className="welcome-sentence">{t.text}</p>
        </div>
        <CopyPrompt
          text={prompt}
          t={{ label: t.label, copy: t.copy, copied: t.copied, manual: t.manual }}
        />
        <ol className="welcome-install__steps">
          {named(t.steps).map((step) => (
            <li key={step.name}>
              <strong>{step.name}</strong> {step.text}
            </li>
          ))}
        </ol>
        <a href={guide} className="welcome-role-panel__guide">
          {t.guide}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

/** A book: to the bundles. Decoration, the word names the link. */
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...LINE}>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" />
      <path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" />
    </svg>
  );
}

/** An arrow down: to the tour on the same page. */
function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...LINE}>
      <path d="M12 4v16M6 14l6 6 6-6" />
    </svg>
  );
}

/** An arrow into a tray: to the section about installing. */
function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...LINE}>
      <path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3" />
    </svg>
  );
}

/** A spark: to the section about connecting an agent. */
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" {...LINE}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}

const LINE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
