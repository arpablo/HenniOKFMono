"use client";

import { usePathname } from "next/navigation";
import { useCallback, useId, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  type Comment,
  type CommentKind,
  type CommentList,
  COMMENT_LIMITS,
  UNDONE,
} from "@okfmono/okf-comments/model";
import { type Locale, format } from "./i18n";
import { type PlaceCandidate, relocate } from "./comment-place";
import { CloseIcon, SpeechIcon } from "./icons";
import { PAGE_PANEL_THREAD_ID } from "./page-panel";
import { closeThread, openThread, threadAt, usePagePanel } from "./page-panel-state";
import type { OkfLabels } from "./labels-en";
import {
  OPEN_PAGE_COMMENTS,
  openPageComments,
  rememberedCommentMode,
  setCommentMode,
  setConceptCommentCount,
  setPageComments,
  useCommentMode,
  usePageComments,
} from "./comment-mode-state";
import { formatInstant } from "./time";

/**
 * The comments of a reading page and the comment mode. A place with open
 * comments carries a speech bubble with their number beside it, in the
 * mode and outside it; a click shows the thread of the place in the panel
 * of the page (`page-panel`), in place of its views until it closes, or in
 * the dialog where the page has no panel.
 *
 * The comment mode. While it is on, every paragraph, list item, table,
 * heading and image in the body of a reading page is a place: a click or
 * Enter opens the dialog of the place with its comments and the field for
 * a new one. Links and the image viewer do not react in the mode; this
 * component catches the click before they see it. A comment whose element ID is
 * gone, because the text of its place changed, is found again by its
 * excerpt (`comment-place`). Comments on the page as a whole, and those
 * whose place is not found, with the excerpt they were written on, stand
 * behind the button "Comments on this page" in the bar of the mode.
 *
 * The renderer stays unchanged: it gives every place its element ID. The
 * body is the element with `data-comment-body` the application puts around
 * the rendered Markdown. The panel "Concept" of a page under the OKF
 * Structured Concept Profile is a second area (`data-comment-concept`):
 * there only the elements with `data-comment-place` are places, of the kind
 * `concept`, with the element ID and the excerpt (`data-comment-excerpt`)
 * the panel gives them; they carry bubbles and open the same dialog. The component talks to `/api/comments` and is
 * rendered for whoever may read comments; the fields to write and to reply
 * appear only where the answer of the route allows them.
 */

const BODY = "[data-comment-body]";
/** The panel "Concept", where only the fields it marks are places. */
const CONCEPT = "[data-comment-concept]";
/** Every area that holds places. */
const AREAS = `${BODY}, ${CONCEPT}`;
/** What counts as a place in the body; the innermost one wins. */
const PLACES = "p, li, table, h2, h3, h4, h5, h6, img.okf-image";
/** What counts as a place in the panel "Concept". */
const CONCEPT_PLACES = "[data-comment-place]";
/** Every place of every area, to mark them in the mode. */
const ALL_PLACES = `${BODY} :is(${PLACES}), ${CONCEPT} ${CONCEPT_PLACES}`;
const MARK = "data-commentable";
/** Set where this component gave the place its tab stop, so that it takes back only those. */
const OWN_TAB = "data-comment-tab";

/** The address of the comments; an application serves the routes of `@okfmono/okf-next`. */
export const COMMENTS_API = "/api/comments";

/**
 * The parameter of an address that names a comment: on its page the mode
 * switches on and opens the dialog of its place, as the list of all
 * comments links it.
 */
export const COMMENT_PARAM = "comment";

type Place = { element: string; kind: CommentKind; excerpt: string };
/** A bubble: its place, the number of open comments, its area and its position there. */
type Spot = { place: string; n: number; layer: number; x: number; y: number };
type T = { t: Pick<OkfLabels, "comments"> };

/** The place for a target of a click or a key, or null. */
function placeOf(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;
  const area = target.closest(AREAS);
  if (!area) return null;
  const element = target.closest(area.matches(CONCEPT) ? CONCEPT_PLACES : PLACES);
  if (!element || !area.contains(element) || element.closest(".sr-only")) return null;
  return element;
}

function describe(element: Element): Place {
  if (element.matches(CONCEPT_PLACES) && element.id) {
    const text = element.getAttribute("data-comment-excerpt") ?? element.textContent ?? "";
    const excerpt = text.replace(/\s+/g, " ").trim();
    return {
      element: element.id,
      kind: "concept",
      excerpt: [...excerpt].slice(0, COMMENT_LIMITS.excerpt).join(""),
    };
  }
  const body = element.closest(BODY);
  // The ID of the place, else that of the nearest enclosing one in the body.
  let carrier: Element | null = element;
  while (carrier && carrier !== body && !carrier.id) carrier = carrier.parentElement;
  const id = carrier && carrier !== body ? carrier.id : "";
  const tag = element.tagName;
  const kind: CommentKind = !id
    ? "page"
    : tag === "IMG"
      ? "image"
      : tag === "TABLE"
        ? "table"
        : /^H[2-6]$/.test(tag)
          ? "heading"
          : "paragraph";
  let excerpt = (element.textContent ?? "").replace(/\s+/g, " ").trim();
  if (tag === "IMG") {
    // For an image the excerpt is its file name.
    const src = element.getAttribute("src") ?? "";
    try {
      excerpt = decodeURIComponent(src.split("?")[0].split("/").pop() ?? "");
    } catch {
      excerpt = src.split("?")[0].split("/").pop() ?? "";
    }
  }
  return { element: id, kind, excerpt: [...excerpt].slice(0, COMMENT_LIMITS.excerpt).join("") };
}

/** The element of a stored place on this page, or null when it is no longer found. */
function find(element: string): Element | null {
  if (!element) return null;
  const found = document.getElementById(element);
  return found?.closest(AREAS) ? found : null;
}

const WHOLE_PAGE: Place = { element: "", kind: "page", excerpt: "" };

/** Every place of the areas that has an element ID of its own, described as a comment keeps it. */
function placesOfPage(): PlaceCandidate[] {
  return [...document.querySelectorAll(ALL_PLACES)]
    .filter((e) => e.id && placeOf(e) === e)
    .map((e) => describe(e));
}

export function CommentMode({
  bundle,
  route,
  locale,
  t,
}: {
  /** The slug of the bundle and the route of the page that is read. */
  bundle: string;
  route: string;
  locale: Locale;
} & T) {
  const C = t.comments;
  const formId = useId();
  const active = useCommentMode();
  const [ready, setReady] = useState(false);
  const [list, setList] = useState<Comment[]>([]);
  const [rights, setRights] = useState<
    Pick<CommentList, "canWrite" | "canAnswerAll" | "canArchive" | "account">
  >({ canWrite: false, canAnswerAll: false, canArchive: false, account: null });
  const [place, setPlace] = useState<Place | null>(null);
  // The caller keys this component by account and page. Strings identify
  // paragraphs (including the page itself), numbers identify replies.
  const [drafts, setDrafts] = useState(new Map<string | number, string>());
  function writeDraft(key: string | number, value: string) {
    setDrafts((previous) => {
      const next = new Map(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }
  const [replyTo, setReplyTo] = useState<number | null>(null);

  const [showDone, setShowDone] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const chosen = useRef<Element | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // On loading, what held at the last visit holds; a comment named in the
  // address switches the mode on for this visit.
  const named = useRef<number | null>(null);
  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get(COMMENT_PARAM));
    if (Number.isInteger(id) && id > 0) {
      named.current = id;
      setCommentMode(true, false);
    } else if (rememberedCommentMode()) setCommentMode(true, false);
  }, []);

  // After a change of page the new content stands only in the next frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(!!document.querySelector(BODY)));
    return () => {
      cancelAnimationFrame(frame);
      setReady(false);
    };
  }, [bundle, route]);

  const load = useCallback(async () => {
    try {
      const q = new URLSearchParams({ bundle, route });
      const answer = await fetch(`${COMMENTS_API}?${q}`, { cache: "no-store" });
      if (!answer.ok) return;
      const data = (await answer.json()) as CommentList;
      setRights({
        canWrite: data.canWrite,
        canAnswerAll: data.canAnswerAll,
        canArchive: data.canArchive,
        account: data.account,
      });
      setList(data.comments);
    } catch {
      // Without a connection there are no marks.
    }
  }, [bundle, route]);

  useEffect(() => {
    if (!ready) return;
    const frame = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(frame);
  }, [ready, load]);

  // The places become reachable with the keyboard; only on switching and on
  // a change of page, so that the place with the focus keeps it.
  useEffect(() => {
    if (!active || !ready) return;
    for (const e of document.querySelectorAll(ALL_PLACES)) {
      if (placeOf(e) !== e) continue;
      e.setAttribute(MARK, "");
      if (!e.hasAttribute("tabindex")) {
        e.setAttribute("tabindex", "0");
        e.setAttribute(OWN_TAB, "");
      }
    }
    return () => {
      for (const e of document.querySelectorAll(`[${MARK}]`)) {
        e.removeAttribute(MARK);
        if (e.hasAttribute(OWN_TAB)) {
          e.removeAttribute(OWN_TAB);
          e.removeAttribute("tabindex");
        }
      }
    };
  }, [active, ready, bundle, route]);

  // Where each comment stands now: its element, one found again by its
  // excerpt, or "" for the page as a whole and a place not found.
  const where = useMemo(() => {
    const at = new Map<number, string>();
    if (!ready) return at;
    const places = placesOfPage();
    for (const c of list) at.set(c.id, relocate(c, places) ?? "");
    return at;
  }, [ready, list]);
  const placeOfComment = useCallback((c: Comment) => where.get(c.id) ?? "", [where]);

  // Marks with the number of the open comments.
  useEffect(() => {
    if (!active || !ready) return;
    const count = new Map<Element, number>();
    for (const c of list) {
      if (!UNDONE.includes(c.state)) continue;
      const at = find(placeOfComment(c));
      if (at) count.set(at, (count.get(at) ?? 0) + 1);
    }
    for (const [at, n] of count) {
      at.setAttribute("data-comments", String(n));
      at.setAttribute("aria-description", format(C.marks, { n }));
    }
    return () => {
      for (const e of document.querySelectorAll("[data-comments]")) {
        e.removeAttribute("data-comments");
        e.removeAttribute("aria-description");
      }
    };
  }, [active, ready, list, C, placeOfComment]);

  // The open comments per place with an element, for the speech bubbles.
  const counts = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of list) {
      if (!UNDONE.includes(c.state)) continue;
      const at = placeOfComment(c);
      if (at && find(at)) n.set(at, (n.get(at) ?? 0) + 1);
    }
    return n;
  }, [list, placeOfComment]);

  // The open comments on the panel "Concept", for the button that opens the panel.
  useEffect(() => {
    let n = 0;
    for (const [place, k] of counts) if (find(place)?.closest(CONCEPT)) n += k;
    setConceptCommentCount(n);
  }, [counts]);
  useEffect(() => () => setConceptCommentCount(0), [bundle, route]);

  // Each area has a layer of bubbles of its own, so that they move with it.
  const [layers, setLayers] = useState<HTMLElement[]>([]);
  useEffect(() => {
    if (!ready) return;
    const elements = [...document.querySelectorAll<HTMLElement>(AREAS)].map((area) => {
      const element = document.createElement("div");
      element.className = "okf-comment-bubbles";
      area.appendChild(element);
      return element;
    });
    const frame = requestAnimationFrame(() => setLayers(elements));
    return () => {
      cancelAnimationFrame(frame);
      for (const element of elements) element.remove();
      setLayers([]);
    };
  }, [ready, bundle, route]);
  const hasConcept = layers.some((l) => l.parentElement?.matches(CONCEPT));

  /**
   * Where each bubble stands: beside the first line of its place, right of
   * the text where there is room, else at the upper right corner of the
   * place. Measured in the area of the place, anew whenever an area changes
   * its size (the panel "Concept" has none while the panel is closed).
   */
  const [spots, setSpots] = useState<Array<Spot>>([]);
  useEffect(() => {
    const areas = layers.map((l) => l.parentElement).filter((a) => a !== null);
    if (areas.length === 0) return;
    const measure = () => {
      const out: Array<Spot> = [];
      for (const [place, n] of counts) {
        const element = find(place);
        const layer = layers.findIndex((l) => l.parentElement?.contains(element));
        if (!element || layer < 0) continue;
        const b = layers[layer].parentElement!.getBoundingClientRect();
        if (b.width === 0) continue;
        const room = window.innerWidth - b.right >= 44;
        const r = element.getBoundingClientRect();
        out.push({
          place,
          n,
          layer,
          x: room ? r.right - b.left + 6 : r.right - b.left - 30,
          y: r.top - b.top + (room ? 0 : -12),
        });
      }
      setSpots(out);
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const area of areas) observer.observe(area);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [layers, counts]);

  // The thread shown in the panel of the page, and the element it is drawn into.
  const pathname = usePathname();
  const threadPlace = threadAt(usePagePanel(), pathname);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    // The panel draws the element in the same commit; it is there in the next frame.
    const frame = requestAnimationFrame(() => {
      const element =
        threadPlace === null ? null : document.getElementById(PAGE_PANEL_THREAD_ID);
      setSlot(element);
      element?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [threadPlace]);
  const thread = useMemo<Place | null>(() => {
    if (threadPlace === null) return null;
    const element = threadPlace ? find(threadPlace) : null;
    return element ? describe(element) : WHOLE_PAGE;
  }, [threadPlace]);

  // Closing the thread gives the focus back to its bubble.
  const bubble = useRef<HTMLElement | null>(null);
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (shown.current !== null && threadPlace === null) {
      const back = bubble.current;
      if (back?.isConnected && !back.contains(document.activeElement)) {
        requestAnimationFrame(() => back.focus({ preventScroll: true }));
      }
    }
    shown.current = threadPlace;
  }, [threadPlace]);

  const open = useCallback((p: Place, from: Element | null) => {
    chosen.current = from;
    setMessage(null);
    setReplyTo(null);
    setShowDone(false);
    setPlace(p);
  }, []);

  // The button for the page as a whole opens its dialog, in the mode or outside it.
  const [wholeConcept, setWholeConcept] = useState(false);
  useEffect(() => {
    const listen = (e: Event) => {
      const detail = (e as CustomEvent<{ concept: boolean; panelButton?: HTMLElement }>).detail;
      setWholeConcept(!!detail?.concept);
      if (detail?.panelButton) {
        bubble.current = detail.panelButton;
        setMessage(null);
        setReplyTo(null);
        setShowDone(false);
        openThread(WHOLE_PAGE.element);
        return;
      }
      open(WHOLE_PAGE, document.activeElement);
    };
    window.addEventListener(OPEN_PAGE_COMMENTS, listen);
    return () => window.removeEventListener(OPEN_PAGE_COMMENTS, listen);
  }, [open]);

  /** The thread of a place, from its bubble: in the panel of the page, or in the dialog. */
  const showThread = (place: string, from: HTMLElement) => {
    bubble.current = from;
    setMessage(null);
    setReplyTo(null);
    setShowDone(false);
    if (document.getElementById("okf-page-panel")) {
      openThread(place);
      return;
    }
    const element = find(place);
    open(element ? describe(element) : WHOLE_PAGE, from);
  };

  // The comment named in the address: its place opens once the list is
  // there, with the archived shown when it is one; then the address
  // forgets it.
  useEffect(() => {
    if (!active || !ready || named.current === null) return;
    const c = list.find((x) => x.id === named.current);
    if (!c) return;
    named.current = null;
    const at = find(placeOfComment(c));
    at?.scrollIntoView({ block: "center" });
    open(at ? describe(at) : WHOLE_PAGE, at);
    if (!UNDONE.includes(c.state)) setShowDone(true);
    const address = new URL(window.location.href);
    address.searchParams.delete(COMMENT_PARAM);
    window.history.replaceState(window.history.state, "", address);
  }, [active, ready, list, open, placeOfComment]);

  // Click and Enter are caught before links or the image viewer see them.
  useEffect(() => {
    if (!active || !ready) return;
    const click = (e: MouseEvent) => {
      const element = placeOf(e.target);
      if (!element) return;
      e.preventDefault();
      e.stopPropagation();
      open(describe(element), element);
    };
    const key = (e: KeyboardEvent) => {
      if (!(e.target instanceof Element)) return;
      // An image is focusable for the image viewer; in the mode Enter and
      // Space open its place instead.
      const image = e.target.tagName === "IMG";
      if (e.key !== "Enter" && !(image && e.key === " ")) return;
      if (!e.target.hasAttribute(MARK)) return;
      const element = placeOf(e.target);
      if (!element) return;
      e.preventDefault();
      e.stopPropagation();
      open(describe(element), element);
    };
    document.addEventListener("click", click, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [active, ready, open]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (place && !d.open) d.showModal();
    if (!place && d.open) d.close();
  });

  function close() {
    setPlace(null);
    (chosen.current as HTMLElement | null)?.focus?.();
  }

  function failure(data: { reason?: string | null } | null): string {
    const reason = data?.reason as keyof typeof C.reasons | undefined;
    return (reason && C.reasons[reason]) || C.failed;
  }

  async function save(e: React.FormEvent, target: Place) {
    e.preventDefault();
    if (busy) return;
    const text = drafts.get(target.element);
    if (!text) return;
    setBusy(true);
    setMessage(null);
    try {
      const answer = await fetch(COMMENTS_API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bundle, route, ...target, text }),
      });
      if (!answer.ok) {
        setMessage({ ok: false, text: failure(await answer.json().catch(() => null)) });
        return;
      }
      writeDraft(target.element, "");
      setMessage({ ok: true, text: C.saved });
      await load();
    } catch {
      setMessage({ ok: false, text: C.failed });
    } finally {
      setBusy(false);
    }
  }

  /** A reply (text), or archiving and reopening by hand (state). */
  async function change(id: number, body: { text?: string; state?: string }) {
    setBusy(true);
    setMessage(null);
    try {
      const answer = await fetch(`${COMMENTS_API}/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!answer.ok) {
        setMessage({ ok: false, text: failure(await answer.json().catch(() => null)) });
        return;
      }
      if (body.text !== undefined) {
        writeDraft(id, "");
        setReplyTo(null);
      }
      await load();
    } catch {
      setMessage({ ok: false, text: C.failed });
    } finally {
      setBusy(false);
    }
  }

  // The page as a whole holds its own comments and those whose place is gone.
  const atPage = (c: Comment) => placeOfComment(c) === "";
  const commentsAt = (p: Place) =>
    list.filter((c) => (p.element === "" ? atPage(c) : placeOfComment(c) === p.element));
  const pageCount = list.filter((c) => UNDONE.includes(c.state) && atPage(c)).length;
  useEffect(() => {
    setPageComments({ available: ready, count: pageCount });
  }, [ready, pageCount]);
  useEffect(() => () => setPageComments({ available: false, count: 0 }), []);
  const when = (iso: string) => formatInstant(iso, locale);

  /** The comments of a place with replies, archiving and the field for a new one. */
  const threadBody = (p: Place, onClose: () => void, id: string) => {
    const here = commentsAt(p);
    const done = here.filter((c) => !UNDONE.includes(c.state)).length;
    const shown = showDone ? here : here.filter((c) => UNDONE.includes(c.state));
    return (
      <>
        <div className="okf-style-dialog__body okf-comment-dialog__body">
          <div>
            <p className="okf-field__label">{C.place}</p>
            <p className="okf-comment-dialog__excerpt">
              {p.kind === "image" && `${C.image}: `}
              {p.kind === "concept" && `${C.concept}: `}
              {p.excerpt || (wholeConcept ? C.wholeConcept : C.wholePage)}
            </p>
          </div>

          {done > 0 && (
            <label className="okf-comment-dialog__check">
              <input
                type="checkbox"
                checked={showDone}
                onChange={(e) => setShowDone(e.target.checked)}
              />
              {C.showDone} ({done})
            </label>
          )}

          {shown.length === 0 ? (
            <p className="okf-muted">{C.none}</p>
          ) : (
            <section aria-labelledby="okf-comment-dialog-existing">
              <h3 id="okf-comment-dialog-existing" className="okf-field__label">
                {C.existing}
              </h3>
              <ul className="okf-comments__list">
                {shown.map((c) => (
                  <li key={c.id} className="okf-comment" data-comment={c.id}>
                    {p.element === "" && c.element !== "" && (
                      <p className="okf-comment__gone">
                        {C.gone}: {c.excerpt || "–"}
                      </p>
                    )}
                    <p className="okf-comment__meta">
                      <strong className="okf-comment__author">{C.states[c.state]}</strong>
                      {" · "}
                      {c.name} · {when(c.created)}
                    </p>
                    <p className="okf-comment__body">{c.text}</p>
                    {c.history.map((h, i) => (
                      <p key={i} className="okf-comment__reply">
                        <span className="okf-muted">
                          {h.name} · {when(h.at)}:{" "}
                        </span>
                        {h.text}
                      </p>
                    ))}
                    {replyTo === c.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          void change(c.id, { text: drafts.get(c.id) ?? "" });
                        }}
                        className="okf-form okf-comment__form"
                      >
                        <label className="okf-field">
                          <span className="okf-field__label">{C.replyLabel}</span>
                          <textarea
                            required
                            rows={3}
                            maxLength={COMMENT_LIMITS.text}
                            disabled={busy}
                            value={drafts.get(c.id) ?? ""}
                            onChange={(e) => writeDraft(c.id, e.target.value)}
                            className="okf-input"
                          />
                        </label>
                        <div className="okf-row-actions">
                          <button
                            type="button"
                            onClick={() => setReplyTo(null)}
                            className="okf-button"
                          >
                            {C.cancel}
                          </button>
                          {drafts.has(c.id) && (
                            <button
                              type="button"
                              className="okf-button"
                              disabled={busy}
                              onClick={() => writeDraft(c.id, "")}
                            >
                              {C.discardDraft}
                            </button>
                          )}
                          <button
                            type="submit"
                            disabled={busy}
                            className="okf-button okf-button--primary"
                          >
                            {C.sendReply}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="okf-row-actions">
                        {rights.canWrite &&
                          (rights.canAnswerAll || c.account === rights.account) && (
                            <button
                              type="button"
                              onClick={() => {
                                setMessage(null);
                                setReplyTo(c.id);
                              }}
                              className="okf-button"
                            >
                              {drafts.has(c.id) ? C.resumeReply : C.reply}
                            </button>
                          )}
                        {rights.canArchive && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void change(c.id, {
                                state: c.state === "archived" ? "open" : "archived",
                              })
                            }
                            className="okf-button"
                          >
                            {c.state === "archived" ? C.reopen : C.archive}
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!rights.canWrite && !rights.account && (
            <p className="okf-muted" data-comments-read-only>
              {C.readOnly}
            </p>
          )}

          {rights.canWrite && (
            <form
              id={id}
              onSubmit={(e) => void save(e, p)}
              className="okf-form okf-comment__form"
            >
              <label className="okf-field">
                <span className="okf-field__label">{C.new}</span>
                <textarea
                  required
                  rows={4}
                  maxLength={COMMENT_LIMITS.text}
                  disabled={busy}
                  value={drafts.get(p.element) ?? ""}
                  onChange={(e) => {
                    setMessage(null);
                    writeDraft(p.element, e.target.value);
                  }}
                  className="okf-input"
                />
              </label>
              {drafts.has(p.element) && (
                <div className="okf-row-actions">
                  <span className="okf-muted">{C.draftHint}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => writeDraft(p.element, "")}
                    className="okf-link"
                  >
                    {C.discardDraft}
                  </button>
                </div>
              )}
              {message && (
                <p
                  role={message.ok ? "status" : "alert"}
                  className="okf-notice"
                  data-kind={message.ok ? "done" : "error"}
                >
                  {message.text}
                </p>
              )}
            </form>
          )}
        </div>
        {rights.canWrite && (
          <div className="okf-row-actions okf-comment-actions">
            <button type="button" onClick={onClose} className="okf-button">
              {C.close}
            </button>
            <button
              type="submit"
              form={id}
              disabled={busy}
              className="okf-button okf-button--primary"
            >
              {C.save}
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <>
      {layers.map((layer, index) =>
        createPortal(
          spots
            .filter((spot) => spot.layer === index)
            .map((spot) => (
              <button
                key={spot.place}
                type="button"
                className="okf-comment-bubble"
                style={{ left: spot.x, top: spot.y }}
                aria-label={format(spot.n === 1 ? C.bubbleOne : C.bubble, { n: spot.n })}
                aria-expanded={threadPlace === spot.place}
                data-place={spot.place}
                onClick={(e) => showThread(spot.place, e.currentTarget)}
              >
                <SpeechIcon />
                <span>{spot.n}</span>
              </button>
            )),
          layer,
          `layer-${index}`,
        ),
      )}
      {slot && thread && createPortal(threadBody(thread, closeThread, formId + "-panel"), slot)}
      {active && ready && (
        <div className="okf-comment-bar">
          <div className="okf-comment-bar__inner">
            <p>{hasConcept ? C.barConcept : C.bar}</p>
            <div className="okf-row-actions">
              <button
                type="button"
                onClick={() => open(WHOLE_PAGE, null)}
                className="okf-button"
              >
                {C.page}
                {pageCount > 0 && ` (${pageCount})`}
              </button>
              <button
                type="button"
                onClick={() => setCommentMode(false)}
                className="okf-button"
              >
                {C.end}
              </button>
            </div>
          </div>
        </div>
      )}

      <dialog
        ref={dialog}
        className="okf-style-dialog okf-comment-dialog"
        aria-labelledby="okf-comment-dialog-title"
        onClose={() => place && close()}
        onClick={(e) => {
          // A click on the dimmed backdrop hits the element itself.
          if (e.target === dialog.current) close();
        }}
      >
        {place && (
          <div className="okf-style-dialog__frame">
            <div className="okf-style-dialog__head">
              <h2 id="okf-comment-dialog-title" className="okf-style-dialog__title">
                {C.dialog}
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label={C.close}
                title={C.close}
                className="okf-dialog-close"
              >
                <CloseIcon />
              </button>
            </div>
            {/* eslint-disable-next-line react-hooks/refs -- close reads the ref only when clicked */}
            {threadBody(place, close, formId + "-dialog")}
          </div>
        )}
      </dialog>
    </>
  );
}

/**
 * The button in the head of a reading page that opens the comments on the
 * page as a whole, with the number of the open ones: "Comment on the whole
 * concept" for a concept, else "Comment on the whole page". That is its
 * name; the word it shows is the short "Comment", and on a phone the icon
 * alone. It shows only where `CommentMode` runs for the reader, and needs no
 * comment mode.
 */
export function PageCommentButton({
  panelLabel,
  concept,
  className = "okf-button",
  t,
}: {
  concept: boolean;
  className?: string;
  panelLabel?: string;
} & T) {
  const C = t.comments;
  const { available, count } = usePageComments();
  if (!available) return null;
  // The row of actions has room for one word: the full name is what a screen
  // reader says and what the pointer shows.
  const name = panelLabel ?? (concept ? C.wholeConceptButton : C.wholePageButton);
  return (
    <button
      type="button"
      className={className}
      title={name}
      aria-label={count > 0 ? `${name} (${count})` : name}
      onClick={(event) =>
        openPageComments(concept, panelLabel ? event.currentTarget : undefined)
      }
      data-page-comments={count}
    >
      <SpeechIcon />
      <span className="okf-page-action__label">{panelLabel ?? C.wholeShort}</span>
      {count > 0 && ` (${count})`}
    </button>
  );
}
