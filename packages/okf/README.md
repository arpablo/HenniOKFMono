# @okfmono/okf

The reading core for bundles in the [Open Knowledge Format](https://okf.md)
(OKF). It reads the folder of a bundle, checks it against the consumer rules
of OKF v0.3 and gives its pages, its outline and its findings. It never
changes a bundle and never rejects one. What does not follow OKF becomes a
finding.

```ts
import { readBundle } from "@okfmono/okf/bundle";
import { compareFindings, conformance, severityOf } from "@okfmono/okf/findings";

const bundle = readBundle("path/to/bundle", "my-bundle");
console.log(bundle.title, bundle.pages.length);

const findings = bundle.findings.map((f) => ({
  ...f,
  line: f.line ?? null,
  severity: severityOf(f.code),
  bundle: null,
  scope: "my-bundle",
}));
for (const f of findings.sort(compareFindings)) {
  console.log(f.severity, f.file, f.line, f.text);
}
console.log(conformance(findings).conformant);
```

## Modules

Every module is imported by its own path. There is no import of the package
as a whole. These modules are meant for applications:

| Module | What it gives |
| --- | --- |
| `bundle` | `readBundle()`, and `findBundles()` for a folder with several bundles |
| `findings` | the codes and severities of the findings, `conformance()` |
| `metadata` | the front matter of a concept as normalized values |
| `trust` | the trust tier, the staleness and the lifecycle of a page |
| `extensions` | the extensions beyond plain OKF, to switch them on and off |
| `media` | the file types of a bundle that are safe to serve |
| `addresses` | the default addresses of bundles, pages and media |

The other modules serve the packages above this one. They can change
without notice.

Needs Node.js 22 or newer.
