import fs from "node:fs";

/**
 * Width and height of an image from its file header, so that the
 * documentation can set them on `img`: without them an image has no height
 * before loading, the page jumps while loading, and a jump to an anchor lands
 * beside it.
 *
 * Only the first bytes are read. Whatever cannot be read safely gives null;
 * nothing is guessed.
 */

export type Size = { width: number; height: number };

const AT_MOST = 512 * 1024;

function valid(width: number, height: number): Size | null {
  const w = Math.round(width);
  const h = Math.round(height);
  return w > 0 && h > 0 && w <= 100_000 && h <= 100_000 ? { width: w, height: h } : null;
}

function png(b: Buffer): Size | null {
  if (
    b.length < 24 ||
    b.readUInt32BE(0) !== 0x89504e47 ||
    b.toString("latin1", 12, 16) !== "IHDR"
  ) {
    return null;
  }
  return valid(b.readUInt32BE(16), b.readUInt32BE(20));
}

function gif(b: Buffer): Size | null {
  if (b.length < 10 || !/^GIF8[79]a$/.test(b.toString("latin1", 0, 6))) return null;
  return valid(b.readUInt16LE(6), b.readUInt16LE(8));
}

/** JPEG: walk the segments up to the first start-of-frame. */
function jpeg(b: Buffer): Size | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    // SOF0 to SOF15, without DHT (C4), JPG (C8) and DAC (CC).
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      return valid(b.readUInt16BE(i + 7), b.readUInt16BE(i + 5));
    }
    const length = b.readUInt16BE(i + 2);
    if (length < 2) return null;
    i += 2 + length;
  }
  return null;
}

/** A length in CSS pixels: a number, optionally with `px`. Other units do not count. */
function pixels(value: string | undefined): number | null {
  const m = value?.trim().match(/^(\d*\.?\d+)(px)?$/);
  return m ? Number(m[1]) : null;
}

/** SVG: `width` and `height` on the root element, otherwise the aspect ratio from `viewBox`. */
function svg(b: Buffer): Size | null {
  const text = b.toString("utf8", 0, Math.min(b.length, 16 * 1024));
  const rootTag = text.match(/<svg\b[^>]*>/i)?.[0];
  if (!rootTag) return null;
  const attribute = (name: string) =>
    rootTag
      .match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"))
      ?.slice(1)
      .find(Boolean);
  const width = pixels(attribute("width"));
  const height = pixels(attribute("height"));
  if (width && height) return valid(width, height);
  const box = attribute("viewBox")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  if (box?.length === 4 && box.every(Number.isFinite)) return valid(box[2], box[3]);
  return null;
}

export function imageSize(file: string, extension: string): Size | null {
  const readers: Record<string, (b: Buffer) => Size | null> = {
    png,
    gif,
    jpg: jpeg,
    jpeg,
    svg,
  };
  const reader = readers[extension];
  if (!reader) return null;
  let fd: number | undefined;
  try {
    fd = fs.openSync(file, "r");
    const buffer = Buffer.alloc(Math.min(AT_MOST, fs.fstatSync(fd).size));
    fs.readSync(fd, buffer, 0, buffer.length, 0);
    return reader(buffer);
  } catch {
    return null;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}
