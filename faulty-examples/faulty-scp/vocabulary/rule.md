---
type: OKF-Rule
title: Definition without a description
description: Every definition says what it means.
tags: [vocabulary]
x-okf-rule:
  severity: serious
  for:
    tag: vocabulary
  require:
    - field: description
x-okf-scp:
  id: urn:example:faulty-scp:vocabulary-rule
  revision: 1
generated: { by: claude-code/2.1.358, at: "2027-01-01T16:00:00Z" }
---

The severity of this rule is none a finding can have. The reader should
report `rule-invalid` and apply the rule to no page.
