---
type: Guide
title: The viewer as a desktop app
description: The OKF Viewer as an app for macOS, for one person on one computer, without a server, an account or a network port.
tags: [installation, desktop, macos, agents, mcp]
generated: { by: claude-code/2.1.353, at: "2026-12-21T16:00:00Z" }
---

# What it is

The desktop app shows the same pages as the web application, for the
person at one computer. It opens no network port and needs no server.
You are its owner and always its admin, without signing in. There is no
page to sign in, sign up or reset a password.

The app is built for macOS first, for Apple silicon and for Intel. It is
not signed yet.

# Getting the app

The workflow **Desktop** of the repository builds the app on a macOS
runner and keeps a dmg file as an artifact of its run. Download the
artifact `okf-viewer-macos`, open the dmg and drag **OKF Viewer** into
the folder Applications.

To build it yourself, check out the repository on a Mac and run:

```bash
npm ci
cd apps/desktop
npm ci
npm run dist
```

The dmg files then lie in `apps/desktop/release/`.

macOS opens an unsigned app only after you allow it once. Open the app,
close the warning, then choose **Open Anyway** under Privacy and Security
in the system settings.

# The first start

The library is empty at first. The start page offers three buttons.

* **Add a folder** opens the file dialog for a bundle or a folder of bundles.
* **Add a zip file** opens it for a zip file with one bundle or several.
* **Load the examples** adds the example bundles and this documentation, which ship inside the app.

The same buttons stand on the page of the sources in the settings. Every
other setting works as in the web application.

# Where it keeps its data

The data directory lies in the directory of the application, on macOS
`~/Library/Application Support/OKF Viewer/data`. It holds the library,
the index, the accounts of the agents and the comments, as in
[Settings](settings.md).

# Agents

The page **Agents** takes the place of the users. It creates agents and
their API keys and shows the configuration an MCP client needs. The
client starts the MCP server of the app itself, over stdio, so no port
is opened here either.

```json
{
  "mcpServers": {
    "okf-viewer": {
      "command": "/Applications/OKF Viewer.app/Contents/MacOS/OKF Viewer",
      "args": ["/Applications/OKF Viewer.app/Contents/Resources/server/mcp-stdio.cjs"],
      "env": { "ELECTRON_RUN_AS_NODE": "1", "OKF_API_KEY": "<key>" }
    }
  }
}
```

With `OKF_API_KEY` the client acts as that agent and may comment on
pages. Without a key it may only read, and sees the bundles that are
visible to everyone. The server reads the index the app built, so it
answers while the app is closed. Bundles change in its answers only
after the app has read them again.

The page **Agents** shows this configuration with the paths of your
installation. Copy it from there.

# What is missing

The semantic search is not part of the app yet. The page of the plugins
does not work yet either. It asks for `OKF_URL`, because agents install a
plugin from an address, and the app serves none. A download of the
plugins as zip files is planned in its place.
