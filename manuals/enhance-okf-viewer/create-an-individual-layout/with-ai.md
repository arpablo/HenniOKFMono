---
type: Tutorial
title: Create a layout with AI
description: A coding agent builds the layout Greenhouse from one request, and you check what it made.
tags: [tutorial, layouts, agents, skill]
generated: { by: claude-code/2.1.358, at: "2026-12-25T12:00:00Z" }
---

# What you get

You describe a look in your own words, and a coding agent builds the layout.
This chapter shows a real run with Claude Code. The agent that wrote this page
also carried out the request below. The result is Greenhouse, a layout for the
handbook of a botanical garden.

![The start page in Greenhouse with palms and ferns in the head, a dark green header and a green folder on every tile](../images/greenhouse-start.jpg)

Your result will look different, because an agent never builds the same thing
twice.

# What the agent knows

The repository holds a **skill** for this work, a page of instructions for
agents in `.claude/skills/layout-building/`. It tells the agent where the keys
and places are explained, in which order to work, what goes wrong often and
how to look at the result. You only have to say how it should look.

[Claude Code](https://code.claude.com) finds the skill by itself when a request
fits. To be sure, begin your request with `/layout-building`. Tell another
agent to read the file `SKILL.md` in that folder first.

# Prepare the ground

Get the viewer as in step 1 of [Create a layout by hand](by-hand.md). Then
begin a branch and start the agent in the folder of the repository:

```bash
git switch -c layout-greenhouse
claude
```

Decide where the pictures come from:

- **You have some.** Put them into a folder outside the repository and name
  the folder in the request.
- **The agent makes them.** Some agents can make pictures themselves, such as
  Codex. Any other agent needs a tool for it, usually the MCP server of an image
  service. [Higgsfield](https://higgsfield.ai/mcp) and
  [Magnific](https://www.magnific.com/mcp) are two of many, and none of them comes
  with the viewer. Connect one first and ask the agent whether it can make a
  picture. This often costs money or credits, so say how many it may make.
- **None.** The layout then shows the pictures of OKF, which suit a light and
  neutral look.

# Write the request

```text
/layout-building Make a layout with the identifier greenhouse and the name
Greenhouse.

- It is for the handbook of a botanical garden. It should feel like a
  glasshouse in the morning: light, leafy, friendly.
- Titles in a serif, round corners, a dark green header. One warm accent
  of terracotta, used sparingly.
- Tiles lift a little under the pointer.
- Make three pictures with the image tool you have: the head of the
  start page, the folders without an image, and the sign-in. All others
  stay as in OKF. If you have no such tool, tell me before you start and
  build the layout with the pictures of OKF.
- Look at the result at 1280, 1220 and 390 pixels before you report. Tell
  me what you decided yourself and what you did not check.

Change nothing outside layouts/greenhouse except the two files that npm
run layouts writes, and do not commit.
```

Each part has its reason:

- **For whom and which feeling.** The agent has to choose a dozen colours. It
  chooses better when it knows the mood.
- **A few fixed points.** Name what matters to you and leave the rest open.
- **The pictures and their number.** Three pictures at the places seen most
  change the look more than any colour. The request names no service, so it works
  with any image tool. If you have several, name the one you want.
- **The proof.** The check of the viewer finds faults in the files, but it
  cannot see. The agent has to take pictures of the pages and look at them.
- **The border.** The rules of the repository ask an agent to record its work
  in other files too. For a layout of your own you do not need that.

# What came back

The values are in `layout.json`:

```json
{
  "interface": 1,
  "id": "greenhouse",
  "name": "Greenhouse",
  "description": {
    "en": "Light and leafy like a glasshouse in the morning, with round corners and a dark green header.",
    "de": "Hell und grün wie ein Gewächshaus am Morgen, mit runden Ecken und dunkelgrüner Kopfzeile."
  },
  "credits": "Made with Magnific for this layout and free to publish.",
  "colors": {
    "canvas": "#fafcf7",
    "surface": "#eef4e8",
    "line": "#d3dfca",
    "ink": "#17352a",
    "text": "#2c4238",
    "muted": "#55695f",
    "faint": "#7d8f85",
    "accent": "#2c6e3f",
    "accentHover": "#20552f",
    "accentSoft": "#dfeedd",
    "machine": "#2c6e3f",
    "header": "#17352a",
    "headerInk": "#ffffff",
    "headerMuted": "#bcd0c2",
    "headerAccent": "#b7d98b"
  },
  "ownColors": {
    "terracotta": "#b5603c"
  },
  "fonts": {
    "heading": "iowan"
  },
  "measures": {
    "radius": 20
  },
  "presets": {
    "buttonShape": "pill"
  },
  "images": {
    "library-head": { "file": "library-head.webp", "focus": "70% 60%" },
    "folder-tile": { "file": "folder.webp" },
    "sign-in": { "file": "sign-in.webp", "focus": "100% 80%" }
  }
}
```

The style sheet has a few rules for the tiles and the terracotta line:

```css
/*
 * The rules of the layout Greenhouse: tiles that lift like a leaf, and a
 * terracotta line under every title.
 */
:root[data-style="greenhouse"] .accent-rule {
  width: 3rem;
  border-radius: 999px;
  background: var(--color-okf-greenhouse-terracotta);
}
:root[data-style="greenhouse"] .okf-tile .okf-cover {
  border-radius: var(--radius-okf-lg);
  box-shadow: 0 18px 32px -24px color-mix(in srgb, var(--color-okf-ink) 60%, transparent);
}

@media (prefers-reduced-motion: no-preference) {
  :root[data-style="greenhouse"] .okf-tile .okf-cover {
    transition: transform 250ms ease-out;
  }
  :root[data-style="greenhouse"] .okf-tile:hover .okf-cover {
    transform: translateY(-4px) rotate(-0.4deg);
  }
}
```

In this run the MCP server of Magnific was connected and the request named it. The
request above is worded for any tool. That is why `credits` names Magnific here.
With another tool that line names yours. The terms of the service have to allow
you to publish the pictures.

The three pictures were made with short descriptions. The one for the sign-in
asked for the open door at the bottom right and calm glass at the left, since
the form stands there.

![The sign-in in Greenhouse, with the form on the left over pale glass and an open door with leaves on the right](../images/greenhouse-sign-in.jpg)

The check stopped the first version:

```text
greenhouse: images/sign-in.webp has 416 KB, at most 300
```

The agent saved the picture again with a lower quality, and the check passed.

# Check it yourself

The report of an agent is a claim. Four looks tell you whether it holds:

1. **What changed?** `git status --short` shows the new folder and two changed
   files, `layouts.css` and `layout-files.ts`. Nothing else.
2. **Does the check pass?** Run `npm run layouts`.
3. **How does it look?** Start the viewer and click through it:

   ```bash
   OKF_STYLE=greenhouse npm run viewer
   ```

4. **What did it decide for you?** Read that part of the report first.

In this run the agent decided three things that the request did not name. It
gave the badge for machine-confirmed pages the green of the links, because the
blue of OKF looked foreign. It chose the font Iowan Old Style, which comes with
Apple devices. Other computers show Georgia or a similar font, as on the
pictures here. And it made the ground of the pages slightly green. If you see
one of these differently, say so.

It also named a limit. It looked at the pages in Chromium only, not in Safari.

# Ask for a change

Say what you see and what you want instead. You need no names from the code.

- "The head of the start page is too dark. Let more of the picture through."
- "On my phone the picture behind the sign-in shows only the door. Show more
  of the leaves."
- "Use Georgia for the titles, so that it looks the same on Windows."

After each change let the agent run the check and look again. When you are
happy, go on with [Check it and bring it to your readers](check-and-publish.md).

# When something goes wrong

| What you see | What to say |
| --- | --- |
| The agent wants to change a component of the viewer | A layout must work with values, pictures and rules alone. |
| It wants to loosen the check | The check stays as it is. Mend the layout. |
| It edits `layouts.css` or `layout-files.ts` by hand | `npm run layouts` writes both. |
| It has no tool for pictures | Go on with the pictures of OKF. I add my own later. |
| You asked for dark pages | They are not possible. Ask for a dark header and dark heads, as Rhino has them. |
