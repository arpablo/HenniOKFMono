---
type: Guide
title: The app for macOS
description: The OKF Viewer as an app on a Mac, for one person and one bundle, without an account, a server or a network port.
tags: [installation, desktop, macos, mcp]
generated: { by: claude-code/2.1.358, at: "2026-12-29T18:00:00Z" }
---

# What it is

The app shows one bundle, a folder or a zip file, to the person at the
Mac. No one signs in and no one comments. It opens no network port and
needs no server. Reading, the search, the graph, the maps with their
reader and e-book and the layouts work as in the web application.

The gear leads to the features of the viewer. Each can be switched on and
off there, as an admin does in [Extensions](../running/extensions.md).
Accounts, comments, sources, folders and the other settings are not part
of the app.

# Installing it

One line in the Terminal installs the latest build into the folder
Applications and opens it:

```bash
curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.sh | bash
```

The script takes the build for Apple silicon or for Intel, as the Mac
needs it. The app carries an ad-hoc signature, not one from Apple. A file
that curl downloads carries no mark of a download, so macOS opens the app
without asking. The protection of macOS stays as it is.

A dmg file downloaded in a browser carries that mark. macOS then opens the
app only after you allow it once under Privacy and Security in the system
settings.

# Opening a bundle

Drop a folder or a zip file on the window or on the icon of the app in the
Dock. The menu File opens one too, with **Open Bundle Folder** or **Open
Bundle Zip File**. At its next start the app opens the bundle shown last.

The app reads the bundle again when it changes, every few seconds. It never
changes the bundle.

# Connecting an agent

**Connect an Agent (MCP)** in the menu File shows the entry for the
configuration of an MCP client and copies it. The client starts the MCP
server of the app itself, over stdio, so no port is opened here either. It
reads the bundle opened last, with the reading tools of
[The tools](../agents/tools.md), and needs no key. It answers while the app
is closed.

# Where it keeps its data

The data directory is `~/Library/Application Support/OKF Viewer/data`. It
holds the index of the bundle, the features switched on and the layout
chosen.
