---
okf_version: "0.3"
title: Connect Your Knowledge Sources
description: How knowledge in another format gets into the OKF Viewer. For administrators who connect an existing converter, and for developers who write their own.
license: Apache-2.0
---

# Connect Your Knowledge Sources

![A steel notebook, a card box and a cube with cables of the same plug. The cube is plugged into a steel block beside a panel shaped like a web page.](images/one-socket.jpg)

Your knowledge may lie in notes, tables or a program that has never heard of
OKF. The viewer does not learn those formats. Something in between turns
them into OKF. This bundle shows how to connect what exists, and how to build
what is missing.

# Start here

* [OKF as an interface](okf-as-an-interface.md) - The idea, what each side does, and which way fits your source.

# For administrators

You run a viewer and bring in a converter that exists. You need a terminal and
no programming.

* [For administrators](for-administrators.md) - The reading path through this part, with contents of its own.
* [Connect a converter](connect-a-converter.md) - Six steps from the first try to the release for readers.
* [Bring in an Obsidian vault](obsidian-vault.md) - Use the converter for Obsidian that comes with the source code.
* [The file obsidian-okf.json](obsidian-configuration.md) - Every key that says how a vault is converted, each with an example.
* [Bring in a CSV file](csv-table.md) - Turn a table into a bundle with a page for each row.
* [Converters in Docker](converters-in-docker.md) - Run converters beside the viewer, with a folder that is converted whenever it changes.
* [Keep a converter running](keep-a-converter-running.md) - Schedules, updates, changes that cost comments, and what to do when a change does not arrive.

# For developers

You have a format for which there is no converter yet.

* [For developers](for-developers.md) - The reading path through this part, with contents of its own.
* [Write a converter](write-a-converter.md) - Turn a table into a bundle with the framework of the repository.
* [Make better pages](better-pages.md) - Folders, links, pictures and provenance, with a complete example.
* [Test a converter](test-a-converter.md) - Three tests every converter should have, and a list before others use it.
* [Prepare a converter for Docker](converter-for-docker.md) - A Dockerfile, a health check and the entry for Compose.
* [The framework for converters](converter-reference.md) - Every field, option and rule of the framework.
* [Write a service](write-a-service.md) - A complete web service in one file, without any package.
* [The interface](the-interface.md) - Every field, rule and limit for those who build a service.

# About this bundle

* [Update Log](log.md) - What changed in this bundle.
