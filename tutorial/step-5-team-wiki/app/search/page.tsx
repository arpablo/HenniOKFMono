import { okfEn } from "@okfmono/okf-react/labels-en";
import { ResultCount, SearchHits } from "@okfmono/okf-react/search-results";
import { member } from "../accounts.ts";
import { search } from "../library.ts";

export const metadata = { title: "Search" };

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function Search({ searchParams }: Props) {
  const { q } = await searchParams;
  const words = typeof q === "string" ? q.trim() : "";
  await member(`/search?q=${encodeURIComponent(words)}`);
  const result = words ? search(words, {}, 30, 0, new Date(), { correct: true }) : null;
  return (
    <main className="mx-auto max-w-okf-prose px-6 py-12">
      <h1 className="mb-6 text-3xl font-medium">
        {words ? `Search for “${words}”` : "Search"}
      </h1>
      {result && (
        <>
          <ResultCount
            q={words}
            total={result.total}
            from={1}
            to={result.hits.length}
            t={okfEn}
          />
          <SearchHits hits={result.hits} t={okfEn} />
        </>
      )}
    </main>
  );
}
