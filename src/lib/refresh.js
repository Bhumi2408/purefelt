import "server-only";
import { revalidatePath } from "next/cache";
import { after } from "next/server";

/**
 * Rebuilds the storefront after a change. A visit that was already rendering
 * with the old data can be stored after the first call and would then stay for
 * an hour, so a second pass clears it once those renders have finished.
 */
export function refreshStore() {
  revalidatePath("/", "layout");
  after(async () => {
    await new Promise((r) => setTimeout(r, 1500));
    revalidatePath("/", "layout");
  });
}
