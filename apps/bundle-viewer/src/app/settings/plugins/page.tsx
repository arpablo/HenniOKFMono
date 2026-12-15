import { notFound } from "next/navigation";
import { pageRequires } from "@okfmono/okf-next/session";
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
  const base = releaseOrigin(true);
  if (!base) notFound();
  const { t } = await getTexts();
  const T = t.releases;
  const { view, reviews, market, managed, migration } = await reviewPage(base);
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
      <p>{managed ? T.notice : T.dryRun}</p>
      <code>{market?.name}</code>
      {result && <p role="status">{result === "saved" ? T.saved : T.failed}</p>}
      {migration && (
        <section className="space-y-3 rounded-okf border border-okf-line p-4 wrap-anywhere">
          <h2 className="text-xl font-medium">{T.inventory}</h2>
          <p>{T.consumers}</p>
          {migration.token && (
            <p className="text-sm">
              SHA-256 <code>{migration.token}</code>
            </p>
          )}
          {migration.inventory.map((row) => (
            <details key={row.id}>
              <summary className="cursor-pointer">
                /plugins/{row.id}.zip · {row.version} → {row.eligible ? "1.0.0" : T.excluded}
              </summary>
              <p>{row.source}</p>
              <ul>
                {row.dependencies.map((file) => (
                  <li key={file}>
                    <code>{file}</code>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          {migration.problem && <p role="alert">{T[migration.problem]}</p>}
          {managed && migration.token && (
            <form action={editRelease} className="space-y-3">
              {fields("")}
              <input type="hidden" name="token" value={migration.token} />
              <label className="block">
                <input type="checkbox" name="backup" value="confirmed" required /> {T.backup}
              </label>
              <button className="okf-button okf-button--primary" name="kind" value="migrate">
                {T.migrate} ({migration.approved.length})
              </button>
            </form>
          )}
        </section>
      )}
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
                {managed && (
                  <form action={editRelease}>
                    {fields(r.id)}
                    <input type="hidden" name="token" value={approvalToken(r)} />
                    <button className="okf-button" name="kind" value="approve">
                      {T.approve}
                    </button>
                  </form>
                )}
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
