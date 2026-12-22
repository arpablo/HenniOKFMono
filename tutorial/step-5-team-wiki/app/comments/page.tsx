import { CommentsPage } from "@okfmono/okf-next/pages";
import { okfEn } from "@okfmono/okf-react/labels-en";
import { openAccounts } from "../accounts.ts";
import { bundleView, getBundle, pageByRoute, pageHref } from "../library.ts";

export const metadata = { title: "Comments" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const titleOf = (slug: string) => getBundle(slug)?.title ?? slug;

export default async function Page({ searchParams }: Props) {
  await openAccounts();
  return (
    <CommentsPage
      searchParams={searchParams}
      place={(comment) => {
        const bundle = getBundle(comment.bundle);
        const page = bundle && pageByRoute(comment.bundle, comment.route);
        return {
          href: page ? pageHref(bundleView(bundle), page.file) : null,
          context: titleOf(comment.bundle),
        };
      }}
      bundleTitle={titleOf}
      locale="en"
      t={okfEn}
    />
  );
}
