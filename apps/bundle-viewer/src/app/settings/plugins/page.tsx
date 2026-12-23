import Link from "next/link";
import { notFound } from "next/navigation";
import { pageRequires } from "@okfmono/okf-next/session";
import type { Plugin } from "@okfmono/okf-plugins/plugins";
import { PluginContents } from "../../../components/plugin-contents";
import { ensureInstance } from "../../../lib/instance";
import { approvalToken, releaseOrigin, reviewPage } from "../../../lib/release-admin";
import { getTexts } from "../../../i18n/server";
import { editRelease } from "./actions";

export const dynamic = "force-dynamic";
export default async function ReleasePage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  await ensureInstance();
  await pageRequires("extensions", "/settings/plugins");
  const base = releaseOrigin();
  if (!base) notFound();
  const { t } = await getTexts();
  const T = t.releases;
  const { view, reviews, market } = await reviewPage(base);
  const result = (await searchParams).result;
  const fields = (id: string) => (
    <>
      <input type="hidden" name="revision" value={view.revision} />
      <input type="hidden" name="id" value={id} />
    </>
  );
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <h1 className="okf-title">{T.title}</h1>
      <p>{T.notice}</p>
      <p>
        <Link href="/plugins" className="okf-link">
          {T.publicPage}
        </Link>
      </p>
      <code>{market?.name}</code>
      {result && <p role="status">{result === "saved" ? T.saved : T.failed}</p>}
      <h2 className="text-xl font-medium">{T.pending}</h2>
      {reviews.map((r, i) => {
        const current = view.rows.find((row) => row.id === r.id);
        if (
          r.ok &&
          (current?.fingerprint === r.fingerprint ||
            current?.state === "withdrawn" ||
            current?.state === "renamed")
        )
          return null;
        return (
          <article
            className="rounded-okf border border-okf-line p-4 space-y-3 wrap-anywhere"
            key={i}
          >
            <h3 className="font-semibold">
              {r.id} · {r.version}
            </h3>
            <PluginContents
              plugin={r.definition}
              published={current?.state === "published" || current?.state === "deprecated"}
              t={t}
            />
            {r.hints.map((h) => (
              <p key={h.file} role="note">
                {h.bundle}/{h.file} · {T.hints[h.code]}
              </p>
            ))}
            {r.ok ? (
              <>
                <p>{r.sources.join(", ")}</p>
                <details>
                  <summary>{T.inspect}</summary>
                  <p>ZIP SHA-256 · {r.plugin.sha256}</p>
                  <p>Marketplace SHA-256 · {r.marketplace.sha256}</p>
                  {Object.entries(r.files).map(([file, body]) => (
                    <details key={file}>
                      <summary>{file}</summary>
                      <pre className="whitespace-pre-wrap">{body}</pre>
                    </details>
                  ))}
                </details>
                <form action={editRelease}>
                  {fields(r.id)}
                  <input type="hidden" name="token" value={approvalToken(r)} />
                  <button className="okf-button" name="kind" value="approve">
                    {T.approve}
                  </button>
                </form>
              </>
            ) : (
              r.findings.map((f, j) => (
                <p key={j}>
                  {f.bundle}/{f.file} · {f.detail}
                </p>
              ))
            )}
          </article>
        );
      })}
      <h2 className="text-xl font-medium">{T.current}</h2>
      {view.rows.map((row) => {
        const others = view.rows.filter((p) => p.id !== row.id && p.state === "published");
        const older = view.history.filter((r) => r.id === row.id && r.version !== row.version);
        return (
          <article className="rounded-okf border border-okf-line p-4 space-y-4" key={row.id}>
            <h3 className="font-semibold">
              {row.id} · {row.version} · {T[row.state]} {row.successor}
            </h3>
            <PluginContents
              plugin={JSON.parse(row.definition) as Plugin}
              published={row.state === "published" || row.state === "deprecated"}
              t={t}
            />
            {(row.state === "published" || row.state === "deprecated") && (
              <>
                {older.length > 0 && (
                  <form action={editRelease} className="flex flex-wrap gap-3">
                    {fields(row.id)}
                    <select name="version" aria-label={T.rollback}>
                      {older.map((v) => (
                        <option key={v.version}>{v.version}</option>
                      ))}
                    </select>
                    <button className="okf-button" name="kind" value="rollback">
                      {T.rollback}
                    </button>
                  </form>
                )}
                {older.length > 0 && (
                  <details>
                    <summary>{T.block}</summary>
                    <form action={editRelease} className="flex flex-wrap gap-3">
                      {fields(row.id)}
                      <p className="basis-full">{T.blockWarning}</p>
                      <select name="version" aria-label={T.block}>
                        {older.map((v) => (
                          <option key={v.version}>{v.version}</option>
                        ))}
                      </select>
                      <button className="okf-button" name="kind" value="block">
                        {T.block}
                      </button>
                    </form>
                  </details>
                )}
                {others.length > 0 && (
                  <form action={editRelease} className="flex flex-wrap gap-3">
                    {fields(row.id)}
                    <select name="successor" aria-label={T.successor}>
                      {others.map((p) => (
                        <option key={p.id}>{p.id}</option>
                      ))}
                    </select>
                    <button className="okf-button" name="kind" value="deprecate">
                      {T.deprecate}
                    </button>
                    <button className="okf-button" name="kind" value="rename">
                      {T.rename}
                    </button>
                  </form>
                )}
                <details>
                  <summary>{T.withdraw}</summary>
                  <form action={editRelease}>
                    {fields(row.id)}
                    <p>{T.warning}</p>
                    <button className="okf-button" name="kind" value="withdraw">
                      {T.withdraw}
                    </button>
                  </form>
                </details>
              </>
            )}
          </article>
        );
      })}
      {view.market && (
        <form action={editRelease} className="space-y-3">
          {fields("")}
          <label className="block">
            <input name="force" value="1" type="checkbox" defaultChecked={view.force} />{" "}
            {T.force}
          </label>
          <button className="okf-button" name="kind" value="removal-policy">
            {T.save}
          </button>
        </form>
      )}
    </section>
  );
}
