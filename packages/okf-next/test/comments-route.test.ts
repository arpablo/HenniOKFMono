import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { configureLimits } from "@okfmono/okf-accounts/limits";
import { configureGuests } from "@okfmono/okf-accounts/roles";
import type { CommentList } from "@okfmono/okf-comments/model";
import { commentRoute, commentsRoute } from "../src/comments-route";
import { cleanUp, setAccounts, signInAs, tempDir } from "../../../test-support/helpers";

/** `GET`, `POST /api/comments` and `PATCH /api/comments/<id>` with real sessions. */

const title = (bundle: string, route: string) =>
  bundle === "shop" && route === "metrics" ? "Metrics" : null;
const list = commentsRoute(title);
const one = commentRoute();
let forget: () => void = () => {};

beforeEach(async () => {
  forget = await setAccounts(tempDir("comments-route"));
});
afterEach(() => {
  configureGuests(null);
  forget();
  cleanUp();
});

const at = "http://localhost/api/comments";
const send = (headers: Record<string, string>, body: unknown, method = "POST", address = at) =>
  new Request(address, {
    method,
    headers: { ...headers, "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const params = (id: string) => ({ params: Promise.resolve({ id }) });

describe("the routes of the comments", () => {
  it("write, list, answer and archive by role", async () => {
    const ada = await signInAs("user", "ada");
    const root = await signInAs("admin", "root");
    const created = await list.POST(
      send(ada, { bundle: "shop", route: "metrics", element: "okf-1", text: "Hm" }),
    );
    expect(created.status).toBe(201);
    const { id } = (await created.json()) as { id: number };

    const read = async (who: Record<string, string>) =>
      (await (
        await list.GET(new Request(`${at}?bundle=shop&route=metrics`, { headers: who }))
      ).json()) as CommentList;
    expect(await read(ada)).toMatchObject({
      canWrite: true,
      canAnswerAll: false,
      canArchive: false,
    });
    expect((await read(root)).comments.map((c) => c.pageTitle)).toEqual(["Metrics"]);

    const archived = await one.PATCH(
      send(root, { state: "archived" }, "PATCH", `${at}/${id}`),
      params(String(id)),
    );
    expect(archived.status).toBe(200);
    const refused = await one.PATCH(
      send(ada, { state: "open" }, "PATCH", `${at}/${id}`),
      params(String(id)),
    );
    expect(refused.status).toBe(403);
    expect((await refused.json()).reason).toBe("forbidden");
  });

  it("refuse guests, unknown pages, bad input and foreign comments", async () => {
    const guest = await list.GET(new Request(at));
    expect(guest.status).toBe(401);
    const bot = await signInAs("agent", "bot");
    expect(await (await list.GET(new Request(at, { headers: bot }))).json()).toMatchObject({
      canWrite: true,
      canAnswerAll: true,
      canArchive: false,
    });

    const ada = await signInAs("user", "ada");
    const bob = await signInAs("user", "bob");
    const gone = await list.POST(send(ada, { bundle: "shop", route: "x", text: "Hm" }));
    expect([gone.status, (await gone.json()).reason]).toEqual([404, "pageGone"]);
    expect((await list.POST(send(ada, "{"))).status).toBe(400);
    const extra = await list.POST(
      send(ada, { bundle: "shop", route: "metrics", text: "x", id: 1 }),
    );
    expect((await extra.json()).reason).toBe("schema");
    const big = await list.POST(send(ada, { text: "x".repeat(40_000) }));
    expect(big.status).toBe(413);
    expect((await list.GET(new Request(`${at}?state=done`, { headers: ada }))).status).toBe(
      400,
    );

    const mine = await list.POST(send(ada, { bundle: "shop", route: "metrics", text: "Mine" }));
    const { id } = (await mine.json()) as { id: number };
    const foreign = await one.PATCH(
      send(bob, { text: "Me too" }, "PATCH", `${at}/${id}`),
      params(String(id)),
    );
    expect(foreign.status).toBe(403);
    // Bob reads Ada's comment, but does not answer it.
    const seen = (await (
      await list.GET(new Request(`${at}?bundle=shop&route=metrics`, { headers: bob }))
    ).json()) as CommentList;
    expect(seen.comments.map((c) => c.text)).toEqual(["Mine"]);
    expect(seen.account).not.toBe(seen.comments[0].account);
    expect((await one.PATCH(send(ada, { text: "x" }, "PATCH"), params("abc"))).status).toBe(
      404,
    );
  });

  it("let guests read when the admin allows it, and never write", async () => {
    const ada = await signInAs("user", "ada");
    await list.POST(send(ada, { bundle: "shop", route: "metrics", text: "Hm" }));
    const page = `${at}?bundle=shop&route=metrics`;
    expect((await list.GET(new Request(page))).status).toBe(401);
    configureGuests(() => ["readComments"]);
    const answer = await list.GET(new Request(page));
    expect(answer.status).toBe(200);
    expect(await answer.json()).toMatchObject({
      canWrite: false,
      canAnswerAll: false,
      canArchive: false,
      account: null,
      comments: [{ text: "Hm" }],
    });
    const write = await list.POST(send({}, { bundle: "shop", route: "metrics", text: "Me" }));
    expect(write.status).toBe(401);
  });

  it("refuse more writes per minute than the limit with 429 and the reason tooMany", async () => {
    configureLimits({ comments: 2 });
    const ada = await signInAs("user", "ada");
    const bob = await signInAs("user", "bob");
    const write = (who: Record<string, string>) =>
      list.POST(send(who, { bundle: "shop", route: "metrics", text: "Hm" }));
    const first = await write(ada);
    expect(first.status).toBe(201);
    const { id } = (await first.json()) as { id: number };
    const reply = await one.PATCH(
      send(ada, { text: "More" }, "PATCH", `${at}/${id}`),
      params(String(id)),
    );
    expect(reply.status).toBe(200);
    const third = await write(ada);
    expect(third.status).toBe(429);
    expect(third.headers.get("retry-after")).toMatch(/^[1-9][0-9]*$/);
    expect((await third.json()).reason).toBe("tooMany");
    expect((await write(bob)).status).toBe(201);
    // Reading is not limited.
    expect((await list.GET(new Request(at, { headers: ada }))).status).toBe(200);
  });
});
