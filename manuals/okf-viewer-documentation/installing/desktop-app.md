---
type: Guide
title: The desktop app
description: The OKF Viewer as an app for macOS, Windows and Linux, for one person and one bundle, without an account, a server or a network port.
tags: [installation, desktop, macos, windows, linux, mcp]
generated: { by: claude-code/2.1.358, at: "2027-01-02T10:45:00Z" }
---

# What it is

The app shows one bundle, a folder or a zip file, to the person at the
computer. It runs on macOS, Windows and Linux. No one signs in and no one comments. It opens no network port and
needs no server. Reading, the search, the graph, the maps with their
reader, e-book and PDF and the layouts work as in the web application. A
map is saved as a PDF file directly, without the dialog to print.

The gear leads to the features of the viewer. Each can be switched on and
off there, as an admin does in [Extensions](../running/extensions.md). **Set
up** beside the extension for PDFs leads to [the layout of
PDFs](../running/pdf-layout.md).
Images that a page takes from another server show from the start. The switch
[Images from the internet](../running/extensions.md#when-to-switch-on-the-images-from-the-internet)
turns them off.
Accounts, comments, ratings, a shared vocabulary, sources, folders and the
other settings are not part of the app.

# Installing it

On a **Mac**, one line in the Terminal installs the latest build into the
folder Applications and opens it:

```bash
curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.sh | bash
```

The script takes the build for Apple silicon or for Intel, as the Mac
needs it. The app carries an ad-hoc signature, not one from Apple. A file
that curl downloads carries no mark of a download, so macOS opens the app
without asking. The protection of macOS stays as it is. A dmg file
downloaded in a browser carries that mark. macOS then opens the app only
after you allow it once under Privacy and Security in the system settings.

On **Windows**, one line in PowerShell installs the app for your user and
opens it:

```powershell
irm https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install.ps1 | iex
```

The installer is not signed. Downloaded in a browser, it makes SmartScreen
warn once, and **More info** then **Run anyway** goes on.

On **Linux**, one line in a terminal puts the AppImage into `~/.local/bin`,
adds the app to the menu and opens it:

```bash
curl -fsSL https://raw.githubusercontent.com/arpablo/HenniOKFMono/main/apps/desktop/install-linux.sh | bash
```

An AppImage needs FUSE 2, on Ubuntu the package `libfuse2t64`. The script
says so when it is missing.

# Opening a bundle

Drop a folder or a zip file on the window, or on the Mac on the icon of the
app in the Dock. The menu File opens one too, with **Open Bundle Folder** or **Open
Bundle Zip File**. At its next start the app opens the bundle shown last.
**Close Bundle** in the menu File leads back to the start page, whose
picture belongs to the layout you chose.

The app reads the bundle again when it changes, every few seconds. It never
changes the bundle.

# Going back and forward

The app goes back and forward through the pages you visited, as a browser
does.

- The two arrows stand at the left of the header. An arrow is pale when there is no page in its direction.
- The menu **Go** has **Back** and **Forward**.
- On a Mac, press Cmd with the left or the right arrow key. On Windows and Linux, press Alt with one of them.
- A mouse with side buttons goes back and forward with them.

In a text field on a Mac, Cmd with an arrow key moves the cursor, as everywhere else.
The pages visited are forgotten when you open or close a bundle and when you
choose or remove a rule bundle.

# Rules for the bundle

Rules a bundle states itself, in pages of the type `OKF-Rule`, count in the
app as they do in the web application. [Rules of your
own](../writing/findings.md#rules-of-your-own) shows how to write one.

The app can also load a second bundle, the rule bundle. Its rules then count for
every bundle you open, beside the bundle's own.

1. Open **Rule Bundle** in the menu File and choose a folder or a zip file.
   The page **Rules** offers the same. The gear leads there, with **Set up**
   beside the extension for rules.
2. Look at the page **Rules**, which opens when a bundle is shown. It lists
   every rule with the number of pages that break it.

The findings of the open bundle name what it misses and link to the page of each
rule. The rule bundle stands in no list and no search of the app. The app
keeps it for its next start, until you choose **Remove Rule Bundle**.

The page **Rules in the desktop app** in the bundle **OKF Viewer Developer
Handbook** says more about how the rules work here, and what to do when one finds
nothing.

# Connecting an agent

**Connect an Agent (MCP)** in the menu File shows a prompt and copies it.
Give it to your agent, such as Claude Code or Codex. The agent adds the MCP
server to its configuration and checks that it answers. The agent starts the
MCP server of the app itself, over stdio, so no port is opened here either. It
reads the bundle opened last and the rule bundle, with the reading tools of
[The tools](../agents/tools.md), and needs no key. It answers while the app
is closed.

# Where it keeps its data

The data directory is `data` in the directory of the app, on macOS
`~/Library/Application Support/OKF Viewer/data`, on Windows
`%APPDATA%\OKF Viewer\data` and on Linux `~/.config/OKF Viewer/data`. It
holds the index of the bundle, the features switched on and the layout
chosen. Which bundles the app opens at its next start stands beside it in
`state.json`.
