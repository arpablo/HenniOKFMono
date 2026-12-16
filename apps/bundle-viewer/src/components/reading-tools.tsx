import { readingState } from "../lib/reading-list";
import { Tools } from "./tools";
import type { ReactNode } from "react";
import type { Texts } from "../i18n/en";

/** The bookmark of a page and the other actions of its head; the bundle is featured on its start page. */
export async function ReadingTools(props: {
  bundle: string;
  route: string;
  labels: Texts["personal"];
  children?: ReactNode;
}) {
  return <Tools {...props} state={await readingState(props.bundle, props.route)} />;
}
