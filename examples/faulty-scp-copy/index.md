---
okf_version: "0.3"
title: Faulty SCP bundle, second copy
description: The second bundle for the findings of the OKF Structured Concept Profile that need more than one bundle, and a root language that cannot be read.
license: CC-BY-4.0
x-okf-scp:
  profile: "0.1"
  lang: english language
---

This bundle is broken on purpose. Its root declares the language
`english language`, which is no BCP 47 tag, so the reader should report
`scp-lang-invalid` on the root.

* [Descaling interval](shared.md) - The same concept as in faulty-scp, with another text.

`scp-revision-decreased` needs an earlier reading. Raise the revision of
`shared.md` to 2, let the index read the bundle, then set it back to 1.
The next build of the index reports the finding once. The build after
it takes the lower revision over.
