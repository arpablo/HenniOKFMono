import { crc32 } from "node:zlib";

/**
 * A zip file from texts, written without compression and without a clock:
 * the same files give the same bytes, so that the digest of an archive
 * changes exactly when its content does. Entries are sorted by path, with
 * `first` before all others where a format asks for it, as EPUB does. Every
 * entry carries the same date, 1980-01-01, the earliest a zip file knows.
 * Enough for the files of a plugin or a bundle (no zip64, at most 65535
 * entries, names in UTF-8).
 */

export type ZipFiles = Readonly<Record<string, string | Buffer>>;

/** 1980-01-01 00:00:00 as the date and time of DOS. */
const DOS_DATE = 0x0021;
const DOS_TIME = 0;
/** Bit 11: the name is UTF-8. */
const FLAGS = 0x0800;
const VERSION = 20;

export class ZipRejected extends Error {}

/** Whether a path may stand in an archive: relative, with `/`, no `.` or `..` segment. */
export function isZipPath(file: string): boolean {
  return (
    file.length > 0 &&
    !file.startsWith("/") &&
    !file.includes("\\") &&
    !file.includes("\0") &&
    file.split("/").every((s) => s !== "" && s !== "." && s !== "..")
  );
}

export function zipFiles(files: ZipFiles, { first }: { first?: string } = {}): Buffer {
  const names = Object.keys(files).sort((a, b) =>
    a === first ? -1 : b === first ? 1 : a < b ? -1 : a > b ? 1 : 0,
  );
  if (names.length > 0xffff) throw new ZipRejected("Too many files for a zip file.");
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const file of names) {
    if (!isZipPath(file)) throw new ZipRejected(`Not a path of an archive: ${file}`);
    const name = Buffer.from(file, "utf8");
    const content = files[file];
    const data = typeof content === "string" ? Buffer.from(content, "utf8") : content;
    const sum = crc32(data);

    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(VERSION, 4);
    head.writeUInt16LE(FLAGS, 6);
    head.writeUInt16LE(0, 8); // stored
    head.writeUInt16LE(DOS_TIME, 10);
    head.writeUInt16LE(DOS_DATE, 12);
    head.writeUInt32LE(sum, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26);
    head.writeUInt16LE(0, 28);
    local.push(head, name, data);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(VERSION, 4); // made by: MS-DOS, so no mode bits to read
    entry.writeUInt16LE(VERSION, 6);
    entry.writeUInt16LE(FLAGS, 8);
    entry.writeUInt16LE(0, 10);
    entry.writeUInt16LE(DOS_TIME, 12);
    entry.writeUInt16LE(DOS_DATE, 14);
    entry.writeUInt32LE(sum, 16);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    central.push(entry, name);

    offset += head.length + name.length + data.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(names.length, 8);
  end.writeUInt16LE(names.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, directory, end]);
}
