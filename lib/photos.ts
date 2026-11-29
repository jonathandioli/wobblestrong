// Product photos made by scripts/compose-mockups.mjs. It writes the images to
// public/products/<slug>/<shade>/<scene>.jpg and lists them in photos.json.
import manifest from "./photos.json";

const photos = manifest as Record<string, Record<string, string[]>>;

/** Photos of this product in this shirt color, main image first. Empty if none yet. */
export function photosFor(slug: string, shade: string) {
  return (photos[slug]?.[shade] ?? []).map((scene) => ({
    src: `/products/${slug}/${shade}/${scene}.jpg`,
    scene,
  }));
}
