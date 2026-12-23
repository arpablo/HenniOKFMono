import Link from "next/link";
import type { ReactNode } from "react";
import { getBundle, getPage } from "@okfmono/okf-index/read";
import type { Plugin, PluginPage } from "@okfmono/okf-plugins/plugins";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import { bundleAddress, pageAddress } from "../lib/addresses";

const link = "text-okf-accent underline underline-offset-4";

/** The page as it stands in the index now: an older release may name one that is gone. */
function IndexedLink({ page, children }: { page: PluginPage; children: ReactNode }) {
  const now = getPage(page.bundle, page.pageId);
  return now ? (
    <Link href={pageAddress(now.bundle, now.route)} className={link}>
      {children}
    </Link>
  ) : (
    <span>{children}</span>
  );
}

/**
 * What a plugin of the releases holds, for the admin: the way to its own
 * page once it is published, to the bundle or the concept it is made from,
 * and to every skill as it stands in its bundle.
 */
export function PluginContents({
  plugin,
  published,
  t,
}: {
  plugin: Plugin;
  published: boolean;
  t: Texts;
}) {
  const source = format(plugin.page ? t.plugins.fromPlugin : t.plugins.fromBundle, {
    bundle: plugin.bundleTitle,
  });
  /** To the concept of the plugin, or to the bundle whose skills it holds. */
  const toSource = (text: string) =>
    plugin.page ? (
      <IndexedLink page={plugin.page}>{text}</IndexedLink>
    ) : getBundle(plugin.bundle) ? (
      <Link href={bundleAddress(plugin.bundle)} className={link}>
        {text}
      </Link>
    ) : (
      text
    );
  return (
    <div className="space-y-3" data-plugin-contents={plugin.name}>
      <p>
        <span className="font-medium">
          {published ? (
            <Link href={`/plugins/${plugin.name}`} className={link}>
              {plugin.title}
            </Link>
          ) : (
            toSource(plugin.title)
          )}
        </span>
        {" · "}
        {/* Before the approval the title leads to the source already. */}
        {published ? toSource(source) : source}
      </p>
      {plugin.skills.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-okf-muted">{t.releases.skills}</h4>
          <ul className="mt-1 space-y-1">
            {plugin.skills.map((skill) => (
              <li key={skill.name} data-skill={skill.name}>
                <IndexedLink page={skill}>{skill.title}</IndexedLink>{" "}
                <code className="text-sm text-okf-muted">{skill.name}</code>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
