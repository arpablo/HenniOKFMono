# The skills used by agents

2026-12-23, 15 runs with agents of Claude Code on the model Sonnet, each
run once. One run per case shows whether something works. It does not
measure a rate. The bundles and notes were made for the trial, except the
example `fina-s1-scp`. `npm run check-bundle` gave the findings to compare
with. The agents did not have this command.

## With the skill as a file

| Task | With the skill | Without, or with the skill as it was before |
| --- | --- | --- |
| Check a bundle with 12 findings of OKF, hazards and embeds | 12 of 12, no wrong one | the skill before: 6 of 12. No skill: 7 of 12, none with its code, and one finding declared valid |
| Check the profile of the same bundle, 6 kinds of finding | 6 of 6, no wrong one | the skill before: 4 of 6, and the valid relation `has-hazard` reported as unknown on two pages |
| Make a bundle from three notes | no finding | no skill: 16 warnings, from a key of OKF 0.1 and sources outside the bundle |
| Add notes to `fina-s1-scp` | no new error or warning | no skill: the same, since the bundle shows its ways |
| Check a page against the writing rules, 9 breaches | all 9, code and warning block left alone | not tried |

Both agents that wrote from the notes left out a password in them and
named the contradiction between two notes.

## Over MCP

The agents had a small command that called `/mcp` of a local viewer with
the approved plugin `okf-review-skills`. The tasks named no skill. The
instructions of the server say that it has some.

| Task | What happened |
| --- | --- |
| Make a bundle from the notes | read `write-okf-bundle` and its references with `read_skill`. The bundle has no finding |
| "Is this bundle all right?" about a folder on the disk | read the checks against OKF and the profile. All 18 kinds of finding |
| A question the bundle answers | read `okf-reading`. The answer linked its pages and named hazards, trust and lifecycle |
| The same question, without the instructions and the skill | nearly the same answer, with fewer links |

## Choosing by the description

One agent saw the names and descriptions of the five skills and of two
others, and named a skill for each of twelve requests. All twelve fit.

## What it does not show

- Another model, a second run of a case, or a client that loads the skills
  by itself, as a plugin or over the Skills extension of MCP.
- For a bundle that already shows its ways, and for a plain question over
  MCP, these runs show no clear gain from the skill.
