type Raw = Record<string, string | string[] | undefined>;

/** Entries on one page of a list of pages, as many as hits in the search. */
export const PER_PAGE = 20;

/**
 * One page of a list: the entries of the page `?page=` names, the number
 * of that page and of all pages, and the address of another page, which
 * keeps the query `keep` (with its leading `?`, or ""). A page below one
 * or no number is the first, a page past the end the last.
 */
export function pageOfList<T>(
  entries: T[],
  raw: Raw,
  keep = "",
  perPage = PER_PAGE,
): { entries: T[]; page: number; pages: number; href: (page: number) => string } {
  const value = Array.isArray(raw.page) ? raw.page[0] : raw.page;
  const pages = Math.max(1, Math.ceil(entries.length / perPage));
  const page = Math.min(pages, Math.max(1, Number.parseInt(value ?? "1", 10) || 1));
  return {
    entries: entries.slice((page - 1) * perPage, page * perPage),
    page,
    pages,
    href: (n) => {
      const query = new URLSearchParams(keep);
      if (n > 1) query.set("page", String(n));
      const text = query.toString();
      return text ? `?${text}` : "?";
    },
  };
}
