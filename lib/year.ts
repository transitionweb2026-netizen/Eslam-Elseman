import { cacheLife } from "next/cache";

/** Copyright year, cached so the page can still be prerendered. */
export async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}
