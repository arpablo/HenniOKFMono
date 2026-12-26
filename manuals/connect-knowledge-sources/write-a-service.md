---
type: Tutorial
title: Write a service
description: A web service in one file that delivers a folder as a bundle, checked and connected step by step.
tags: [tutorial, sources, http]
generated: { by: claude-code/2.1.358, at: "2026-12-26T13:45:00Z" }
---

# What you build

You build a service that delivers one folder with OKF files. It has about
fifty lines and uses nothing but Node.js. The same steps work in any
language that can answer an HTTP request.

# Step 1, a bundle to deliver

Make a folder `notes` with two files. The first is `notes/index.md`.

```markdown
---
okf_version: "0.3"
title: Workshop notes
---

* [Lathe](lathe.md) - How to start the lathe.
```

The second is `notes/lathe.md`.

```markdown
---
type: Note
title: Lathe
description: How to start the lathe.
---

Close the guard first. Then press the green button.
```

# Step 2, the service

Save this as `service.mjs` beside the folder.

```js
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const FOLDER = path.resolve("notes");
const PORT = Number(process.env.PORT ?? 3390);
const HOST = process.env.HOST ?? "127.0.0.1";
const TOKEN = process.env.NOTES_TOKEN;

const sha256 = (content) => createHash("sha256").update(content).digest("hex");

/** Every file of the folder with its size and hash. */
function files() {
  return fs
    .readdirSync(FOLDER, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      const content = fs.readFileSync(file);
      const name = path.relative(FOLDER, file).replaceAll("\\", "/");
      return { path: name, size: content.length, sha256: sha256(content) };
    })
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

const server = http.createServer((request, response) => {
  if (TOKEN && request.headers.authorization !== `Bearer ${TOKEN}`) {
    return response.writeHead(401).end();
  }
  const json = (value) => {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(value));
  };
  const address = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const list = files();

  if (address === "/bundles") {
    const version = sha256(JSON.stringify(list));
    const bundle = { id: "workshop", version, format: "directory", url: "workshop/files" };
    return json({ interface: 1, producer: "my-service/1.0", bundles: [bundle] });
  }
  if (address === "/workshop/files") return json({ files: list, base: "content/" });

  // Only a file of the list is delivered, so no path leads out of the folder.
  const file = list.find((f) => address === `/workshop/content/${f.path}`);
  if (!file) return response.writeHead(404).end();
  response.writeHead(200).end(fs.readFileSync(path.join(FOLDER, file.path)));
});

server.listen(PORT, HOST, () => {
  console.log(`http://${HOST}:${server.address().port}/bundles`);
});
```

Three kinds of answers are all there is.

1. `/bundles` lists the bundles, each with a version.
2. `/workshop/files` lists the files of one bundle.
3. Everything below `/workshop/content/` is a file.

The addresses are your choice. The viewer knows only the first one and
follows what the answers name.

# Step 3, start and check it

```bash
node service.mjs
```

Open a second terminal in a clone of the repository of the viewer and let it
read your service.

```bash
npm run check-source -- http://127.0.0.1:3390/bundles
```

The check lists what is wrong with the pages. It also fetches everything
twice and compares. A service whose version changes at each request would
make every viewer fetch without end, and this check finds it.

# Step 4, connect it

In the viewer, open **Sources** and fill in **New web service** with a name
and the address `http://127.0.0.1:3390/bundles`. Change a file, wait a minute
and load the page again. The change is there.

# From here to your own data

Replace `files()`. Read your database or call another program, and make the
text of each page from it. Keep three rules in mind.

- **Same data, same text.** Do not write the current time into a page.
- **Answer 503 when your data cannot be read.** The viewer then keeps the
  last state. An empty list would remove every bundle.
- **Set a token** as soon as others can reach the service. This one reads it
  from `NOTES_TOKEN`.

The service answers only your own computer. `HOST=0.0.0.0` opens it for others,
and [Prepare a converter for Docker](converter-for-docker.md#a-service-without-the-framework)
puts it into a container.

[The interface](the-interface.md) has every field and limit.
