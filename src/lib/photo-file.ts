export const PHOTO_MAX = 2 * 1024 * 1024;
export const PHOTO_TYPES = "image/jpeg,image/png,image/webp,image/avif,image/heic,.heic";

/** Reads the first bytes, because a name or type sent by the browser can be false. SVG is refused: it can hold scripts. */
export function isPhotoFile(b: Uint8Array): boolean {
  const text = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  return text(0, 3) === "\xff\xd8\xff" || text(0, 8) === "\x89PNG\r\n\x1a\n" || (text(0, 4) === "RIFF" && text(8, 12) === "WEBP")
    || (text(4, 8) === "ftyp" && ["avif", "heic", "heix", "mif1"].includes(text(8, 12)));
}
