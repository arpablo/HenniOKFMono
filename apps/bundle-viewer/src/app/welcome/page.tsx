import type { Metadata } from "next";
import Link from "next/link";
import { WelcomeMotion } from "../../components/welcome-motion";
import { getTexts } from "../../i18n/server";
import { CHAPTERS, END_IMAGE, FIGURES, HERO_IMAGE, ROLES, parts } from "../../lib/welcome";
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
 * stage, the choice of a role, the chapters as cards, the figures and the
 * end. Colours, fonts and corners come from the style variant that applies.
 * The motion comes from the styles and `WelcomeMotion` and is gone without
 * JavaScript or with `prefers-reduced-motion`.
 */
export default async function Welcome() {
  const { t } = await getTexts();
  const w = t.welcome;
  // The page speaks of the application, not of the library it shows.
  const name = t.app.title;
  const band = parts(w.band);

  return (
    <div className="welcome">
      <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      <WelcomeMotion />
      <div className="welcome-progress" aria-hidden="true" />

      <section className="welcome-stage" aria-labelledby="welcome-title">
        <div className="welcome-stage__text">
          <p
            className="welcome-roof welcome-enter"
            style={{ "--welcome-i": 0 } as React.CSSProperties}
          >
            {w.roof} {name}
          </p>
          <h1 id="welcome-title" className="welcome-title">
            {[w.line1, w.line2, w.line3].map((line, i) => (
              <span
                key={line}
                className="welcome-line welcome-enter"
                style={{ "--welcome-i": i + 1 } as React.CSSProperties}
              >
                {line}
              </span>
            ))}
          </h1>
          <p
            className="welcome-lead welcome-enter"
            style={{ "--welcome-i": 4 } as React.CSSProperties}
          >
            {name} {w.intro}
          </p>
          <div
            className="welcome-buttons welcome-enter"
            style={{ "--welcome-i": 5 } as React.CSSProperties}
          >
            <Link href="/" className="welcome-button">
              {w.toApp}
              <span aria-hidden="true">→</span>
            </Link>
            <a href="#welcome-chapters" className="welcome-button welcome-button--quiet">
              {w.tour}
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <div className="welcome-stage__visual">
          <div className="welcome-stage__image">
            {/* Decoration: the text beside it says what the page is about. */}
            <img src={HERO_IMAGE} alt="" width={1024} height={765} data-welcome-depth="0.06" />
          </div>
        </div>
      </section>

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
                <img
                  src={c.image}
                  alt={text.alt}
                  width={720}
                  height={480}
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
                <p className="welcome-paragraph">{text.text}</p>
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

      <section className="welcome-figures" aria-labelledby="welcome-figures-title">
        <h2 id="welcome-figures-title" className="sr-only">
          {w.figuresTitle}
        </h2>
        <ul className="welcome-figures__list">
          {FIGURES.map((f) => (
            <li key={f.id} className="welcome-figure" data-welcome-appear>
              <span className="welcome-figure__value" data-welcome-count={f.value}>
                {f.value}
              </span>
              <span className="welcome-figure__text">{w.figures[f.id]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="welcome-end" aria-labelledby="welcome-end-title">
        <div className="welcome-end__image" data-welcome-appear>
          <img src={END_IMAGE} alt={w.endAlt} width={720} height={480} loading="lazy" />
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
            <Link href="/about" className="welcome-button welcome-button--quiet">
              {w.about}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
