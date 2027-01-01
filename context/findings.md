# Finding codes

## What a finding is

A finding says what an application cannot show of a bundle as it is meant,
or where a bundle does not follow a rule of OKF. Findings stop nothing: the
bundle is read anyway, and an application shows the findings (a status page,
an agent tool) so that they can be fixed at the source. The reading core
never guesses in their place.

Every code is a rule in the register `@okfmono/okf/rules`. A module of
`packages/okf/src/rules/` holds the rules of one topic, each with its code,
severity, source, labels in English and German and the versions of OKF that
have it, and says when they are checked (`at`). `FINDING_CODES` of
`@okfmono/okf/findings` and the label sets of `@okfmono/okf-react` are
derived from it. A new rule is an entry in a module, or a new module with its
line in `RULE_MODULES`, and its row below.
`manuals/developer-handbook/rules/write-a-rule-in-code.md` goes through it step
by step.

The rules with `at: "bundle"` are checked in the module of the same name in
`packages/okf/src/checks/`, a function that gets the bundle that was read
(`BundleView`) and reports. `packages/okf/src/checks.ts` lists them, and
`ReadOptions.modules` adds those of other packages, such as `scpModule` of
`@okfmono/okf-scp`. The rules with `at: "reading"` have no function: the
reader reports them itself (`bundle.ts`, `metadata.ts`). The severities are
`error`, `warning` and `info`. A bundle is **conformant** with the version it is checked against, OKF 0.3 by default, when
it has no finding whose code is marked "decides conformance"
(`conformance()`); other errors, such as `bundle-size`, concern what the
application could read, not the format.

"SCP 0.2" in the column "Rule" means the code belongs to the OKF
Structured Concept Profile, draft 0.2 (`@okfmono/okf-scp/scp`, the bundle
`manuals/okf-structured-concept-profile`); it is reported only in a
bundle whose root declares the profile and never decides conformance.
`scp-revision-diverged`, `scp-revision-decreased` and
`scp-translation-outdated` need more than one bundle or an earlier
reading. `buildIndex()` of `@okfmono/okf-index` reports them.

The bundles of `faulty-examples/` raise these codes on purpose, each
on a page that names it. They miss only `path-case-clash`,
`scp-revision-decreased` and the codes of the application
(`faulty-examples/README.md`).

"application" in the column "Rule" means the code belongs to the
application, not to OKF: `source-fetch` and `source-empty` come from
`@okfmono/okf-sources`; `sources-file` is meant for an application that
reports the errors of `parseSourceList()`.

`type-required` and `root-index-keys` occur only in a bundle that is checked
against OKF 0.1 or 0.2, the version it declares (`check` of `readBundle()`,
`@okfmono/okf/check-version`). There `type-required` stands in place of
`not-a-concept`, and `extension-unprefixed`, `path-fallback` and
`log-front-matter` are left out, since only 0.3 has their rules.

## The codes

| Code | Severity | Rule | Decides conformance | Label |
| --- | --- | --- | --- | --- |
| `front-matter` | error | §4, §11.1(1) | yes | Front matter not readable |
| `not-a-concept` | warning | §3.2(2) |  | Not an OKF concept |
| `type-required` | error | OKF 0.2 §11, OKF 0.1 §9 | yes | File without a type |
| `root-index-keys` | error | OKF 0.2 §8, OKF 0.1 §11 | yes | Root index with keys of a later version |
| `index-missing` | warning | §8.1, §11.2 |  | Bundle without root index |
| `index-front-matter` | error | §8, §11.1(2) | yes | Index with front matter |
| `log-front-matter` | error | §9, §11.1(2) | yes | Log with front matter |
| `log-date` | error | §9, §11.1(2) | yes | Log date not readable |
| `log-order` | warning | §9 |  | Log not newest first |
| `okf-version-missing` | warning | §8.1 |  | OKF version not declared |
| `okf-version-unknown` | info | §12 |  | OKF version unknown |
| `value-unquoted` | warning | §4 |  | Value not quoted |
| `legacy-key` | warning | §12.1, B.1 |  | Key of an earlier version |
| `tags-scalar` | warning | §4.1, §11.2(2) |  | Tags not a list |
| `entry-incomplete` | warning | §11.2(3) |  | Entry incomplete |
| `value-unknown` | warning | §11.2(4), §5.4 |  | Value outside its vocabulary |
| `timestamp-malformed` | warning | §5 |  | Time not readable |
| `timestamp-date-only` | warning | §5 |  | Time without time of day |
| `actor-malformed` | warning | §7 |  | Actor not readable |
| `superseded-not-deprecated` | warning | §5.4 |  | Replacement without deprecation |
| `source-id-duplicate` | warning | §5.1 |  | Source identifier twice |
| `usage-window-missing` | warning | §5.1 |  | Usage without window |
| `footnote-source` | info | §4.2, §5.1 |  | Footnote without source |
| `verification-outdated` | info | §5.3 |  | No current verification |
| `path-unresolved` | warning | §6.2, §8.1 |  | Path field without target |
| `path-fallback` | warning | §6.2, §12.1 |  | Path resolved from the root |
| `path-outside` | warning | §6 |  | Path leaves the bundle |
| `path-hidden` | warning | §3.2(4) |  | Path into a hidden folder |
| `path-case-clash` | warning | §6 |  | Paths differ only by case |
| `link-broken` | info | §6.1 |  | Link to a page not written yet |
| `link-scheme` | info | §6(1) |  | Link with another scheme |
| `media-missing` | warning | §3.2(3) |  | File missing |
| `media-type` | info | §3.2(3) |  | File of a type not served |
| `extension-unprefixed` | info | §4.1 |  | Extension key without x- |
| `runtime-missing` | warning | §10.2 |  | Computation without runtime |
| `computation-missing` | warning | §10.3 |  | Computation missing |
| `computation-twice` | warning | §10.3 |  | Computation given twice |
| `computation-blocks` | warning | §10.3 |  | Several computation blocks |
| `attester-missing` | info | §10.2 |  | Computation without attester |
| `stale` | info | §5.5 |  | Due for review |
| `map-empty` | warning | OKF-Map |  | Map without structure |
| `map-entry` | warning | OKF-Map |  | Map entry without target |
| `map-cycle` | warning | OKF-Map |  | Maps in a cycle |
| `hazard-level` | warning | OKF-Hazard |  | Hazard without a level |
| `hazard-image` | warning | OKF-Hazard |  | Hazard image not found |
| `hazard-block` | info | OKF-Hazard |  | Hazard block with an unknown key |
| `vocabulary-aliases` | warning | OKF-Typedef |  | Aliases that are no list of names |
| `vocabulary-duplicate` | warning | OKF-Typedef |  | Type or tag defined twice |
| `rule-invalid` | warning | OKF-Rule |  | Rule that cannot be applied |
| `embed-inline` | warning | Embeds |  | Embed in running text |
| `embed-target` | warning | Embeds |  | Embed leads to no concept |
| `embed-section` | warning | Embeds |  | Embedded section not found |
| `embed-cycle` | warning | Embeds |  | Embeds in a cycle |
| `embed-depth` | warning | Embeds |  | Embeds nested too deep |
| `scp-not-mapping` | error | SCP 0.2 |  | Profile block not readable |
| `scp-key-unknown` | info | SCP 0.2 |  | Profile key unknown |
| `scp-version-unknown` | warning | SCP 0.2 |  | Profile version unknown |
| `scp-id-invalid` | error | SCP 0.2 |  | Concept id not a URN |
| `scp-id-duplicate` | error | SCP 0.2 |  | Concept id twice |
| `scp-id-outside` | warning | SCP 0.2 |  | Concept id outside a concept |
| `scp-revision-invalid` | error | SCP 0.2 |  | Revision not readable |
| `scp-lang-invalid` | error | SCP 0.2 |  | Language not readable |
| `scp-role-retired` | info | SCP 0.2 |  | Role no longer part of the profile |
| `scp-relation-shape` | error | SCP 0.2 |  | Relations not readable |
| `scp-relation-unknown` | info | SCP 0.2 |  | Relation type unknown |
| `scp-relation-target` | warning | SCP 0.2 |  | Relation without target |
| `scp-relation-cycle` | warning | SCP 0.2 |  | Relations in a cycle |
| `scp-hazard-target` | info | SCP 0.2 |  | Hazard relation to a page of another type |
| `scp-embed-language` | warning | SCP 0.2 |  | Embed in another language |
| `scp-relation-superseded` | warning | SCP 0.2 |  | Replacement named twice |
| `scp-revision-diverged` | warning | SCP 0.2 |  | Copies differ |
| `scp-revision-decreased` | warning | SCP 0.2 |  | Revision went down |
| `scp-translation-outdated` | info | SCP 0.2 |  | Translation outdated |
| `bundle-size` | error | application |  | Bundle too large |
| `bundle-duplicate` | warning | application |  | Bundle twice |
| `sources-file` | error | application |  | List of sources faulty |
| `source-fetch` | error | application |  | Source not fetched |
| `source-empty` | warning | application |  | Source without bundle |
