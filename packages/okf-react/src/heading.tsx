import type { ReactNode } from "react";

/**
 * A heading of any level. HTML has six; a deeper one is an `h6` that says
 * its level with `aria-level`, so that the outline of a page stays right
 * below the sixth.
 */
export function Heading({
  level,
  id,
  className,
  children,
}: {
  level: number;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const Tag = `h${Math.min(6, level)}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  return (
    <Tag id={id} className={className} aria-level={level > 6 ? level : undefined}>
      {children}
    </Tag>
  );
}
