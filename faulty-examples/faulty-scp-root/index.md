---
okf_version: "0.3"
title: Faulty SCP bundle, unreadable root
description: A bundle whose root block x-okf-scp is a string, so that the profile is not read at all.
license: CC-BY-4.0
x-okf-scp: "0.1"
---

This bundle is broken on purpose. The block `x-okf-scp` of its root is a
string and not a mapping. The reader should report `scp-not-mapping` on
the root and read the bundle without the profile, so the id of the page
below raises nothing.

* [Grinding](grinding.md) - A page with an id that is not read.
