"use client";
import { useRef, useState } from "react";
import type { Texts } from "../i18n/en";
import type { PluginDescriptor } from "@okfmono/okf-next/plugin-release";

type Labels = Texts["pluginPage"];
export function SharePlugin({ url, t }: { url: string; t: Labels }) {
  const field = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(t.copied);
    } catch {
      field.current?.focus();
      field.current?.select();
      setMessage(t.manual);
    }
  }
  return (
    <div>
      <label htmlFor="plugin-address" className="text-sm font-medium">
        {t.share}
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="plugin-address"
          ref={field}
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-auto rounded-okf border border-okf-line bg-okf-canvas px-3 py-2 font-mono text-sm"
        />
        <button type="button" className="okf-button okf-button--primary" onClick={copy}>
          {t.copy}
        </button>
      </div>
      <p role="status" className="mt-1 text-sm">
        {message}
      </p>
    </div>
  );
}

function Command({ text }: { text: string }) {
  return (
    <pre className="mt-2 overflow-x-auto rounded-md bg-okf-code p-3 text-sm text-okf-code-ink">
      <code>{text}</code>
    </pre>
  );
}

export function PluginInstall({ d, t }: { d: PluginDescriptor; t: Labels }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const names = ["Claude Code", "Codex", t.other];
  const zip = d.artifacts.codexMarketplace;
  const entry = d.id + "@" + zip.name;
  return (
    <section className="min-w-0 rounded-okf border border-okf-line bg-okf-surface p-4 sm:p-6">
      <h2 className="text-xl font-semibold">{t.installation}</h2>
      <div
        role="tablist"
        aria-label={t.client}
        className="mt-3 flex flex-wrap gap-x-4 border-b border-okf-line"
      >
        {names.map((name, i) => (
          <button
            type="button"
            key={name}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={"client-" + i}
            aria-controls={"steps-" + i}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            className="cursor-pointer border-b-2 border-transparent py-3 text-sm font-medium aria-selected:border-okf-accent aria-selected:text-okf-accent"
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              const next = (
                { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 } as Record<
                  string,
                  number
                >
              )[e.key];
              if (next === undefined) return;
              e.preventDefault();
              setActive(next);
              tabs.current[next]?.focus();
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {names.map((name, i) => {
        const claude = i === 0;
        const cli = claude ? "claude" : "codex";
        return (
          <div
            key={name}
            role="tabpanel"
            id={"steps-" + i}
            aria-labelledby={"client-" + i}
            hidden={i !== active}
            tabIndex={0}
            className="mt-5 space-y-5"
          >
            {i === 2 ? (
              <p role="status">{t.unsupported}</p>
            ) : (
              <>
                <ol className="list-decimal space-y-5 ps-5 marker:text-okf-muted">
                  <li>
                    <h3 className="font-semibold">{t.download}</h3>
                    <a className="my-2 inline-block text-okf-accent underline" href={zip.url}>
                      {t.single} · {d.version}
                    </a>
                    <p className="text-sm">{t.verify}</p>
                  </li>
                  <li>
                    <h3 className="font-semibold">{t.register}</h3>
                    <p className="mt-1 text-sm">{t.directory}</p>
                    <Command text={cli + ' plugin marketplace add "$PWD"'} />
                  </li>
                  <li>
                    <h3 className="font-semibold">{t.install}</h3>
                    <Command
                      text={
                        cli +
                        " plugin " +
                        (claude ? "install " : "add ") +
                        entry +
                        "\n" +
                        cli +
                        " plugin list"
                      }
                    />
                    <p className="mt-2 text-sm">{t.check}</p>
                  </li>
                </ol>
                <details>
                  <summary className="cursor-pointer font-medium">{t.updates}</summary>
                  <p className="mt-2 text-sm">{t.restore}</p>
                  <Command
                    text={
                      cli +
                      " plugin " +
                      (claude ? "uninstall " : "remove ") +
                      entry +
                      "\n" +
                      cli +
                      " plugin marketplace remove " +
                      zip.name
                    }
                  />
                </details>
                {claude && (
                  <details>
                    <summary className="cursor-pointer font-medium">{t.online}</summary>
                    <p className="mt-2 text-sm">{t.trial}</p>
                    <Command
                      text={
                        "claude plugin marketplace add " +
                        d.claude.marketplace +
                        "\nclaude plugin install " +
                        d.claude.entry
                      }
                    />
                  </details>
                )}
              </>
            )}
          </div>
        );
      })}
    </section>
  );
}
