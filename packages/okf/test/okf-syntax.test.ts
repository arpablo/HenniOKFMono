import { describe, expect, it } from "vitest";
import { parseActor } from "@okfmono/okf/actor";
import {
  FRONT_MATTER_LIMITS,
  parseFrontMatter,
  splitFrontMatter,
} from "@okfmono/okf/front-matter";
import { parseTimestamp } from "@okfmono/okf/timestamp";

/**
 * The syntax of OKF v0.3 that every file meets: the split and the parse of
 * the front matter (§4), the timestamps (§5) and the actors (§7). The rule
 * numbers are those of the page "Consumer rules" of the knowledge bundle (`knowledge/reference/consumer-rules.md`).
 */

describe("front matter split (§4)", () => {
  it("rule 11: exists only if the first line is exactly ---", () => {
    expect(parseFrontMatter("---\ntype: A\n---\nbody").state).toBe("ok");
    expect(parseFrontMatter("--- \ntype: A\n---\nbody").state).toBe("none");
    expect(parseFrontMatter("\n---\ntype: A\n---\n").state).toBe("none");
    expect(parseFrontMatter("# Heading\n").state).toBe("none");
    // A byte order mark is dropped first; CRLF line breaks are fine.
    expect(parseFrontMatter("﻿---\r\ntype: A\r\n---\r\nbody").state).toBe("ok");
  });

  it("rule 12: ends at the next line that is exactly ---", () => {
    const s = splitFrontMatter("---\ntitle: foo ---\n----\n--- \nkey: x\n---\nbody\n---\n");
    expect(s.block).toBe("title: foo ---\n----\n--- \nkey: x");
    expect(s.body).toBe("body\n---\n");
    expect(s.bodyLine).toBe(7);
    // --- directly followed by --- is an empty mapping.
    const empty = parseFrontMatter("---\n---\nbody");
    expect(empty.state === "ok" && empty.data).toEqual({});
    // Without a closing line the front matter is unreadable and the body is the whole file.
    const open = parseFrontMatter("---\ntype: A\nbody");
    expect(open.state).toBe("unreadable");
    expect(open.body).toBe("---\ntype: A\nbody");
  });

  it("rule 13: YAML 1.2 core schema; something other than a mapping is unreadable", () => {
    const fm = parseFrontMatter(
      "---\ntype: A\nyes_value: yes\ndate: 2026-06-30\nwhen: 2026-06-30T14:00:00Z\nn: 3\nflag: true\nnothing: null\nlist: [a, b]\n---\n",
    );
    expect(fm.state).toBe("ok");
    if (fm.state !== "ok") return;
    expect(fm.data).toEqual({
      type: "A",
      yes_value: "yes",
      date: "2026-06-30",
      when: "2026-06-30T14:00:00Z",
      n: 3,
      flag: true,
      nothing: null,
      list: ["a", "b"],
    });
    expect(parseFrontMatter("---\n- a\n- b\n---\n").state).toBe("unreadable");
    expect(parseFrontMatter("---\njust a string\n---\n").state).toBe("unreadable");
    expect(parseFrontMatter("---\ntype: [unclosed\n---\n").state).toBe("unreadable");
  });

  it("rule 14: a duplicate key makes the block unreadable (open question 17)", () => {
    const fm = parseFrontMatter("---\ntype: A\ntype: B\n---\n");
    expect(fm.state).toBe("unreadable");
    expect(fm.state === "unreadable" && fm.reason).toMatch(/duplicate|duplicated/i);
  });

  it("rule 16: an unknown tag makes the block unreadable", () => {
    expect(parseFrontMatter("---\ntype: !custom A\n---\n").state).toBe("unreadable");
    expect(parseFrontMatter("---\nat: !!timestamp 2026-01-01\n---\n").state).toBe("unreadable");
  });

  it("limits: at most 64 KB and 20 levels, no alias bombs", () => {
    const big = `---\ntype: A\nx: "${"a".repeat(FRONT_MATTER_LIMITS.bytes)}"\n---\n`;
    expect(parseFrontMatter(big).state).toBe("unreadable");
    const deep = `---\nv: ${"[".repeat(25)}${"]".repeat(25)}\n---\n`;
    expect(parseFrontMatter(deep).state).toBe("unreadable");
    const lines = ["a: &a [x, x, x, x, x, x, x, x, x, x]"];
    for (let i = 0; i < 8; i++) {
      const p = String.fromCharCode(97 + i);
      const n = String.fromCharCode(98 + i);
      lines.push(
        `${n}: &${n} [*${p}, *${p}, *${p}, *${p}, *${p}, *${p}, *${p}, *${p}, *${p}, *${p}]`,
      );
    }
    expect(parseFrontMatter(`---\n${lines.join("\n")}\n---\n`).state).toBe("unreadable");
  });
});

describe("timestamps (§5)", () => {
  it("rule 29: accepts the two RFC 3339 forms and nothing else", () => {
    const at = (v: unknown) => parseTimestamp(v);
    expect(at("2026-06-30T14:00:00Z")).toMatchObject({ state: "instant", dateOnly: false });
    expect(at("2026-06-30T14:00:00.123+02:00")).toMatchObject({
      state: "instant",
      iso: "2026-06-30T12:00:00.123Z",
    });
    expect(at("2026-06-30")).toMatchObject({
      state: "instant",
      iso: "2026-06-30T00:00:00.000Z",
      dateOnly: true,
    });
    // Lowercase t and z (RFC 3339 §5.6); a leap second is the following second.
    expect(at("2026-06-30t14:00:00z")).toMatchObject({ state: "instant" });
    expect(at("2026-12-31T23:59:60Z")).toMatchObject({ iso: "2027-01-01T00:00:00.000Z" });
    for (const wrong of [
      "2026-06-30T14:00:00",
      "2026-06-30 14:00:00Z",
      "2026-13-01",
      "2026-02-30",
      "next year",
      "2026-06-30T25:00:00Z",
      "2026-06-30T14:00:00+24:00",
      "",
    ]) {
      expect(at(wrong).state, wrong).toBe("malformed");
    }
  });

  it("rule 30: a quoted and a YAML-native timestamp arrive alike", () => {
    const fm = parseFrontMatter(
      '---\na: 2026-06-30T14:00:00Z\nb: "2026-06-30T14:00:00Z"\nc: 2026-06-30\n---\n',
    );
    if (fm.state !== "ok") throw new Error("unreadable");
    expect(parseTimestamp(fm.data.a)).toEqual({ ...parseTimestamp(fm.data.b), raw: fm.data.a });
    expect(parseTimestamp(fm.data.c)).toMatchObject({ iso: "2026-06-30T00:00:00.000Z" });
    // A value that is not a string (a number) is malformed.
    expect(parseTimestamp(2026).state).toBe("malformed");
  });
});

describe("actors (§7)", () => {
  it("rule 62: <producer>/<version> and <scheme>:<id> with human, team and process", () => {
    expect(parseActor("human:jsmith@acme")).toMatchObject({
      form: "human",
      id: "jsmith@acme",
      human: true,
    });
    expect(parseActor("team:finance-fpa")).toMatchObject({ form: "team", human: false });
    expect(parseActor("process:finance-nightly")).toMatchObject({
      form: "process",
      human: false,
    });
    expect(parseActor("reference_agent/gemini-2.5-pro")).toMatchObject({
      form: "tool",
      producer: "reference_agent",
      version: "gemini-2.5-pro",
      human: false,
    });
  });

  it("rule 63: other schemes are accepted and non-human; Human: is another scheme", () => {
    expect(parseActor("bot:nightly")).toMatchObject({
      form: "scheme",
      scheme: "bot",
      human: false,
    });
    expect(parseActor("Human:x")).toMatchObject({ form: "scheme", human: false });
    for (const wrong of ["human:", "human: x", "plain", "", "a b/c"]) {
      expect(parseActor(wrong).form, wrong).toBe("malformed");
      expect(parseActor(wrong).human, wrong).toBe(false);
    }
  });
});
