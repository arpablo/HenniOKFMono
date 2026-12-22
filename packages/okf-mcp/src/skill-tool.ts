import type { McpServer } from "@modelcontextprotocol/server";
import { SKILLS_EXTENSION_ID, type Skill } from "@modelcontextprotocol/server/ext/skills";
import * as z from "zod/v4";

/**
 * The tool `read_skill`: the skills of the server for every client. A client
 * that knows the Skills extension loads them by itself, one that reads
 * resources can take the files from there, and one that has only tools reads
 * them here. Without arguments the tool names the skills and every way to
 * them, so that the client chooses the one that fits it best.
 */

export type SkillToolParts = {
  /** The skills as the catalog serves them. */
  entries: readonly Skill[];
  /** The text of every file of the skills, by its path below `skill://`. */
  files: Readonly<Record<string, string>>;
  /** The address of the instructions for installing the skills as plugins; null when there are none. */
  pluginsUrl: string | null;
  result: (data: unknown) => {
    content: { type: "text"; text: string }[];
    structuredContent: Record<string, unknown>;
  };
  failure: (text: string) => { content: { type: "text"; text: string }[]; isError: boolean };
};

/** The most skills the description of the tool names, and the longest text it gives for each. */
export const SKILL_VOCABULARY = { skills: 20, description: 160 } as const;

const SCHEME = "skill://";
const MANIFEST = "SKILL.md";
const rootOf = (skill: Skill) => skill.uri.slice(0, -MANIFEST.length);
const filesOf = (skill: Skill) =>
  skill.resources === "dynamic"
    ? [MANIFEST]
    : skill.resources.map((r) => decodeURI(r.uri.slice(rootOf(skill).length)));

const short = (text: string) =>
  text.length > SKILL_VOCABULARY.description
    ? `${text.slice(0, SKILL_VOCABULARY.description - 1).trimEnd()}…`
    : text;

export function registerSkillTool(server: McpServer, parts: SkillToolParts): void {
  const { entries, files, pluginsUrl, result, failure } = parts;
  const named = entries
    .slice(0, SKILL_VOCABULARY.skills)
    .map((s) => `${s.frontmatter.name} (${short(s.frontmatter.description)})`)
    .join("; ");
  const more = entries.length - SKILL_VOCABULARY.skills;

  const ways = () => [
    {
      way: "extension",
      name: SKILLS_EXTENSION_ID,
      how: "Your program loads the skills by itself with skills/list and skills/get. The best way where it can, since it then lists them beside its own skills.",
    },
    {
      way: "resources",
      how: "Read the uri of a skill as an MCP resource, and its other files at their path below the same folder.",
    },
    {
      way: "tool",
      name: "read_skill",
      how: "Call this tool with skill, and with file for a reference. Works in every client that has tools.",
    },
    ...(pluginsUrl
      ? [
          {
            way: "plugin",
            url: pluginsUrl,
            how: "Install the skills of the bundles as a plugin in Claude Code or Codex, so that they stay without this server. The page at url says how. Ask the user before you install anything.",
          },
        ]
      : []),
  ];

  server.registerTool(
    "read_skill",
    {
      title: "Read a skill",
      description: [
        "The skills of this server: instructions for an agent, each for one kind of task. Without skill, all of them and the ways to take them (as skills of your program, as resources, with this tool, as a plugin): choose the one that fits your program best. With skill its instructions, with file one of its references. Read a skill before a task that its description fits. When your program lists the skills of this server already, use them there.",
        named ? `Skills: ${named}${more > 0 ? `; and ${more} more` : ""}.` : "",
      ]
        .filter(Boolean)
        .join(" "),
      inputSchema: z.object({
        skill: z
          .string()
          .min(1)
          .max(500)
          .optional()
          .describe("The name of a skill, or its uri where two have the same name."),
        file: z
          .string()
          .min(1)
          .max(500)
          .optional()
          .describe("A file of the skill, as files names it; SKILL.md when absent."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ skill, file }) => {
      if (skill === undefined) {
        if (file !== undefined) return failure("Give the skill the file belongs to.");
        return result({
          skills: entries.map((s) => ({
            name: s.frontmatter.name,
            description: s.frontmatter.description,
            uri: s.uri,
            files: filesOf(s),
          })),
          ways: ways(),
        });
      }
      const found = entries.filter((s) => s.uri === skill || s.frontmatter.name === skill);
      if (found.length === 0) {
        return failure(
          `There is no skill "${skill}". The skills: ${entries.map((s) => s.frontmatter.name).join(", ")}.`,
        );
      }
      if (found.length > 1) {
        return failure(
          `Several skills are named "${skill}". Give one of these uris: ${found.map((s) => s.uri).join(", ")}.`,
        );
      }
      const [one] = found;
      const own = filesOf(one);
      const wanted = file ?? MANIFEST;
      const path = decodeURI(rootOf(one).slice(SCHEME.length)) + wanted;
      if (!own.includes(wanted) || !Object.hasOwn(files, path)) {
        return failure(
          `There is no file "${wanted}" in "${skill}". Its files: ${own.join(", ")}.`,
        );
      }
      return result({
        name: one.frontmatter.name,
        uri: one.uri,
        file: wanted,
        files: own,
        text: files[path],
      });
    },
  );
}
