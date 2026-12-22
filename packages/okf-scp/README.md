# @okfmono/okf-scp

Reads the OKF Structured Concept Profile of a bundle, which gives concepts
an id, a revision, a language and relations. It is an extension of
`@okfmono/okf` and is handed to its `readBundle()`.

```ts
import { readBundle } from "@okfmono/okf/bundle";
import { profileOf, scpReader } from "@okfmono/okf-scp/scp";

const bundle = readBundle("path/to/bundle", "my-bundle", { readers: [scpReader] });
const profile = profileOf(bundle);
if (profile) {
  console.log(profile.lang, profile.concepts.length, profile.relations.length);
} else {
  console.log("The bundle does not declare the profile.");
}
```

## Modules

The package has one module, `scp`. Applications use `scpReader` and
`profileOf()` with the types of their results. `@okfmono/okf-index` applies
the reader by itself.

Needs Node.js 22 or newer.
