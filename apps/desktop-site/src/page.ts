import type { Texts } from "./i18n/en.ts";

/** What differs from one installation of the website to the next. */
export interface Addresses {
  /** The address of this website, without a slash at the end. */
  site: string;
  /** The page of the web application that shows every feature. */
  viewer: string;
  /** The repository with the source code. */
  repository: string;
  /** The repository with the example bundles. */
  examples: string;
}

export const SYSTEMS = ["mac", "windows", "linux"] as const;
type System = (typeof SYSTEMS)[number];

/** The script each system installs from; `main.ts` copies them from `apps/desktop`. */
export const SCRIPTS: Record<System, string> = {
  mac: "install.sh",
  windows: "install.ps1",
  linux: "install-linux.sh",
};

/** The one line that installs the app. */
export function command(system: System, site: string): string {
  const script = `${site}/${SCRIPTS[system]}`;
  return system === "windows" ? `irm ${script} | iex` : `curl -fsSL ${script} | bash`;
}

/** The chapters of the tour in their order; `*` in a picture stands for the language. */
const CHAPTERS: { id: keyof Texts["chapters"]; picture: string }[] = [
  { id: "details", picture: "details-*" },
  { id: "graph", picture: "graph" },
  { id: "tags", picture: "tags-*" },
  { id: "search", picture: "search-*" },
  { id: "map", picture: "map-*" },
  { id: "layout", picture: "layout-*" },
  { id: "hazards", picture: "hazards-*" },
  { id: "agent", picture: "agents" },
];

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * The website in one language. The classes `welcome-*` are those of the
 * welcome page of the viewer, whose style sheet `main.ts` takes over; what
 * this page adds has classes `site-*` (`site.css`).
 */
export function page(locale: "en" | "de", t: Texts, a: Addresses, version: string): string {
  const e = escape;
  const image = (name: string, alt: string, more = "") =>
    `<img src="/images/${name}.webp" alt="${e(alt)}" ${more}>`;
  const language = (l: string) =>
    l === locale
      ? `<span aria-current="true">${l.toUpperCase()}</span>`
      : `<a href="/${l}/" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`;
  const chapter = (id: keyof Texts["chapters"], n: number, picture: string) => {
    const c = t.chapters[id];
    return `<article class="welcome-chapter ${n % 2 ? "" : "welcome-chapter--right"}" style="--welcome-n:${n - 1}">
  <div class="welcome-frame site-frame">${image(picture, c.alt, 'loading="lazy"')}</div>
  <div class="welcome-text">
    <span class="welcome-number" aria-hidden="true">0${n}</span>
    <p class="welcome-roof">${e(c.roof)}</p>
    <h3 class="welcome-h3">${e(c.title)}</h3>
    <p class="welcome-paragraph">${e(c.text)}</p>
  </div>
</article>`;
  };
  return `<!doctype html>
<html lang="${locale}" data-style="okf">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(t.title)}</title>
<meta name="description" content="${e(t.description)}">
<meta property="og:title" content="${e(t.title)}">
<meta property="og:description" content="${e(t.description)}">
<meta property="og:image" content="${e(a.site)}/images/reading-${locale}.webp">
<link rel="canonical" href="${e(a.site)}/${locale}/">
<link rel="alternate" hreflang="en" href="${e(a.site)}/en/">
<link rel="alternate" hreflang="de" href="${e(a.site)}/de/">
<link rel="icon" href="/images/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css?v=${version}">
<script src="/site.js" defer></script>
</head>
<body>
<header class="site-header">
  <a class="site-brand" href="/${locale}/"><img src="/images/mark.svg" alt="" width="28" height="28">OKF Viewer <span>${e(t.product)}</span></a>
  <nav class="site-languages" aria-label="${e(t.language)}">${language("en")}<i aria-hidden="true"></i>${language("de")}</nav>
</header>
<main class="welcome">
  <section class="welcome-stage" aria-labelledby="title">
    <div>
      <a class="welcome-news welcome-enter" href="#install"><span class="welcome-news__tag">${e(t.newsTag)}</span>${e(t.news)}</a>
      <h1 id="title" class="welcome-title">${[t.line1, t.line2, t.line3]
        .map(
          (line, i) =>
            `<span class="welcome-line welcome-enter" style="--welcome-i:${i + 1}">${e(line)} </span>`,
        )
        .join("")}</h1>
      <p class="welcome-lead welcome-enter" style="--welcome-i:4">${e(t.intro)}</p>
      <div class="welcome-buttons welcome-enter" style="--welcome-i:5">
        <a class="welcome-button" href="#install">${e(t.toInstall)}</a>
        <a class="welcome-button welcome-button--quiet" href="#tour">${e(t.toTour)}</a>
      </div>
      <p class="welcome-meta welcome-enter" style="--welcome-i:6">${t.meta.map(e).join(" · ")}</p>
    </div>
    <div class="welcome-window site-window welcome-enter" style="--welcome-i:3">
      <div class="welcome-window__bar">
        <span class="welcome-window__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="welcome-window__name">my-virtual-gallery</span>
        <span class="welcome-window__tag">OKF</span>
      </div>
      ${image(`reading-${locale}`, t.shotAlt, 'width="1800" height="1122"')}
    </div>
  </section>

  <section id="install" class="site-install" aria-labelledby="install-title">
    <header class="welcome-head">
      <h2 id="install-title" class="welcome-h2">${e(t.installTitle)}</h2>
      <p class="welcome-sentence">${e(t.installText)}</p>
    </header>
    <fieldset class="welcome-roles__choice">
      <legend class="site-hidden">${e(t.installLegend)}</legend>
      ${SYSTEMS.map(
        (s, i) =>
          `<label class="welcome-role"><input type="radio" name="system" value="${s}"${i ? "" : " checked"}><span>${e(t.systems[s].name)}</span></label>`,
      ).join("\n      ")}
    </fieldset>
    ${SYSTEMS.map((s) => {
      const system = t.systems[s];
      return `<article class="site-system" data-system="${s}" aria-label="${e(system.name)}">
      <div class="site-terminal">
        <p class="site-terminal__bar">${e(system.where)}</p>
        <pre tabindex="0"><code>${e(command(s, a.site))}</code></pre>
      </div>
      <div class="site-copy">
        <button type="button" class="welcome-button" data-copied="${e(t.copied)}" data-manual="${e(t.manual)}" hidden>${e(t.copy)}</button>
        <a href="/${SCRIPTS[s]}">${e(t.script)}</a>
        <span role="status"></span>
      </div>
      <ol class="welcome-role-panel__tasks">
        ${system.steps.map(([name, text]) => `<li><strong>${e(name)}</strong>${e(text)}</li>`).join("\n        ")}
      </ol>
      <p class="site-note">${e(system.note)}</p>
    </article>`;
    }).join("\n    ")}
    <p class="site-note">${e(t.preview)}</p>
  </section>

  <section id="tour" class="welcome-chapters" aria-labelledby="tour-title">
    <header class="welcome-head">
      <h2 id="tour-title" class="welcome-h2">${e(t.tourTitle)}</h2>
      <p class="welcome-sentence">${e(t.tourText)}</p>
    </header>
    ${CHAPTERS.map((c, i) => chapter(c.id, i + 1, c.picture.replace("*", locale))).join("\n    ")}
  </section>

  <section class="site-also" aria-labelledby="also-title">
    <h2 id="also-title" class="welcome-h3">${e(t.alsoTitle)}</h2>
    <dl class="welcome-group__items">
      ${t.also.map(([name, text]) => `<div><dt>${e(name!)}</dt><dd>${e(text!)}</dd></div>`).join("\n      ")}
    </dl>
  </section>

  <section class="site-example" aria-labelledby="example-title">
    <div>
      <h2 id="example-title" class="welcome-group__title">${e(t.exampleTitle)}</h2>
      <p>${e(t.exampleText)}</p>
    </div>
    <a class="welcome-button welcome-button--quiet" href="${e(a.examples)}">${e(t.example)}</a>
  </section>

  <section class="site-more" aria-labelledby="more-title">
    <div class="site-more__card">
      <p class="welcome-roof">${e(t.moreRoof)}</p>
      <h2 id="more-title" class="welcome-h2">${e(t.moreTitle)}</h2>
      <p class="welcome-sentence">${e(t.moreText)}</p>
      <dl>
        ${t.moreItems.map(([name, text]) => `<div><dt>${e(name)}</dt><dd>${e(text)}</dd></div>`).join("\n        ")}
      </dl>
      <a class="welcome-button" href="${e(a.viewer)}">${e(t.more)} <span aria-hidden="true">→</span></a>
    </div>
  </section>
</main>
<footer class="site-footer">
  <p><strong>OKF Viewer</strong> · ${e(t.footer)}</p>
  <p><a href="${e(a.repository)}">${e(t.source)}</a> <a href="https://okf.md">${e(t.format)}</a></p>
</footer>
</body>
</html>
`;
}
