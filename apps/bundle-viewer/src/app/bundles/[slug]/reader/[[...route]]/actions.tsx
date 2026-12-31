"use server";

import type { ReactNode } from "react";
import { MapConcept } from "../../../../../components/map-concept";

/**
 * The texts of entries of a map, by their IDs, for its reader. Each text is a
 * component that reads the library as the visitor of this request sees it
 * (`MapConcept`), so that nothing is said here about what is hidden.
 */
export async function readConcepts(
  slug: string,
  route: string,
  ids: string[],
): Promise<Record<string, ReactNode>> {
  if (typeof slug !== "string" || typeof route !== "string" || !Array.isArray(ids)) return {};
  return Object.fromEntries(
    ids
      .filter((id) => typeof id === "string")
      .slice(0, 50)
      .map((id) => [id, <MapConcept key={id} slug={slug} route={route} id={id} />]),
  );
}
