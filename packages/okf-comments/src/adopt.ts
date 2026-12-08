import { AccountsNotConfigured } from "@okfmono/okf-accounts/users";
import { adoptCommentPlaces } from "./comments";
import { adoptRatingPlaces } from "./ratings";

/**
 * Gives the comments and ratings that still hang on the address they were
 * written at their lasting identity (`places`), where the resolver knows
 * their bundle now. An application calls it after each build of its index;
 * without accounts there is nothing to adopt. The number of records it
 * changed.
 */
export async function adoptPlaces(): Promise<number> {
  try {
    return (await adoptCommentPlaces()) + (await adoptRatingPlaces());
  } catch (error) {
    if (error instanceof AccountsNotConfigured) return 0;
    throw error;
  }
}
