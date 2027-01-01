import { isImage } from "../media.ts";
import { linksRules } from "../rules/links.ts";
import { checkModule } from "./module.ts";

/** The links and images in the text of a page that cannot be followed or shown. */
export const links = checkModule(
  linksRules,
  ({ pages }, report) => {
    for (const p of pages) {
      for (const link of p.links) {
        const d = link.decision;
        if (d.render !== "text") continue;
        const at = link.line;
        if (d.reason === "scheme") {
          report(
            "link-scheme",
            p.file,
            `The link ${link.value} uses another scheme; it is shown as text.`,
            at,
          );
        } else if (d.reason === "broken") {
          report(
            "link-broken",
            p.file,
            `The link ${link.value} leads to no page or file of the bundle.`,
            at,
          );
        } else if (d.reason === "outside") {
          report("path-outside", p.file, `The link ${link.value} leads out of the bundle.`, at);
        } else if (d.reason === "hidden") {
          report(
            "path-hidden",
            p.file,
            `The link ${link.value} leads to a name starting with a dot.`,
            at,
          );
        } else if (d.reason === "type") {
          report(
            "media-type",
            p.file,
            `The link ${link.value} leads to a file of a type that is not served.`,
            at,
          );
        }
      }
      for (const image of p.images) checkImage(p.file, image);
    }

    /** An image is a served image of the bundle, never loaded from outside. */
    function checkImage(
      file: string,
      { value, line, target: r }: (typeof pages)[number]["images"][number],
    ) {
      switch (r.kind) {
        case "url":
          if (r.scheme !== "http" && r.scheme !== "https") {
            report(
              "link-scheme",
              file,
              `The image ${value} uses another scheme; it is not shown.`,
              line,
            );
          }
          return;
        case "asset":
          if (!isImage(r.file)) {
            report(
              "media-type",
              file,
              `The image ${value} is no image type that is served.`,
              line,
            );
          }
          return;
        case "page":
          report(
            "media-type",
            file,
            `The image ${value} is a Markdown file, not an image.`,
            line,
          );
          return;
        case "external":
          report("path-outside", file, `The image ${value} leads out of the bundle.`, line);
          return;
        case "hidden":
          report(
            "path-hidden",
            file,
            `The image ${value} leads to a name starting with a dot.`,
            line,
          );
          return;
        default:
          report(
            "media-missing",
            file,
            `The image ${value} does not exist in the bundle.`,
            line,
          );
          return;
      }
    }
  },
  ["path-outside", "path-hidden"],
);
