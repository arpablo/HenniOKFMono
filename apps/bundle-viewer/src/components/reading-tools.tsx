import { readingState } from "../lib/reading-list";
import { Tools } from "./tools";
import type { Texts } from "../i18n/en";

export async function ReadingTools(props: {
  bundle: string;
  route: string;
  labels: Texts["personal"];
}) {
  return <Tools {...props} state={await readingState(props.bundle, props.route)} />;
}
