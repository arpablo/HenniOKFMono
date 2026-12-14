import { readingState } from "../lib/reading-list";
import { featuredBundle } from "../lib/featured";
import { loadLibrary } from "../lib/load";
import { Tools } from "./tools";
import type { ReactNode } from "react";
import type { Texts } from "../i18n/en";

export async function ReadingTools(props: {
  bundle: string;
  route: string;
  labels: Texts["personal"];
  children?: ReactNode;
}) {
  const state = await readingState(props.bundle, props.route);
  let featured = false;
  if (state?.admin) {
    const loaded = await loadLibrary();
    featured =
      loaded.state === "ready" && featuredBundle(loaded.library)?.slug === props.bundle;
  }
  return <Tools {...props} state={state && { ...state, featured }} />;
}
