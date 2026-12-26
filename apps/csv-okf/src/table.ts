import { ProducerError } from "@okfmono/okf-producer/converter";

/**
 * Reading a CSV file (RFC 4180): cells in quotes may hold the delimiter, line
 * breaks and doubled quotes. Spreadsheets of some countries write a semicolon
 * or a tab instead of the comma, so the first line decides. Pure.
 */

export type Row = {
  /** The line of the file on which the row starts. */
  line: number;
  /** The cells that are not empty, by their column as the first line spells it. */
  cells: Record<string, string>;
};

export type Table = { columns: string[]; rows: Row[] };

/** What may stand between two cells when the configuration names nothing. */
const DELIMITERS = [",", ";", "\t", "|"];

/** The delimiter that stands most often in the first line, outside of quotes. */
function delimiterOf(text: string): string {
  const line = text.replace(/"(?:[^"]|"")*"/g, "").split(/\r\n|\n|\r/, 1)[0];
  const count = (d: string) => line.split(d).length;
  return DELIMITERS.reduce((best, d) => (count(d) > count(best) ? d : best));
}

/** The rows of a text as lists of cells, each with the line it starts on. */
function split(text: string, delimiter: string): { line: number; cells: string[] }[] {
  const rows: { line: number; cells: string[] }[] = [];
  let row = { line: 1, cells: [] as string[] };
  let line = 1;
  let cell = "";
  let at = 0;
  const endCell = () => {
    row.cells.push(cell);
    cell = "";
  };
  const endRow = () => {
    endCell();
    rows.push(row);
    row = { line, cells: [] };
  };
  while (at < text.length) {
    const char = text[at];
    if (char === '"' && cell.trim() === "") {
      const start = line;
      cell = "";
      for (at++; ; at++) {
        if (at >= text.length) {
          throw new ProducerError(`The quote that opens in line ${start} is never closed.`);
        }
        if (text[at] === '"') {
          if (text[at + 1] !== '"') break;
          at++;
        }
        if (text[at] === "\n") line++;
        cell += text[at];
      }
      at++;
    } else if (char === delimiter) {
      endCell();
      at++;
    } else if (char === "\n") {
      line++;
      endRow();
      at++;
    } else {
      cell += char;
      at++;
    }
  }
  if (cell !== "" || row.cells.length > 0) endRow();
  return rows;
}

/** Reads the text of a CSV file, whose first line names the columns. */
export function parseTable(
  text: string,
  options: { delimiter: string | null; report: (text: string) => void },
): Table {
  const { report } = options;
  const plain = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (plain.includes("\uFFFD")) {
    report("holds characters that are not UTF-8; save it as CSV UTF-8");
  }
  const [head, ...body] = split(plain, options.delimiter ?? delimiterOf(plain));
  const names = (head?.cells ?? []).map((c) => c.trim());
  const columns = names.filter(Boolean);
  if (columns.length === 0) {
    throw new ProducerError("The first line of the table names no columns.");
  }
  const seen = new Set<string>();
  for (const name of columns) {
    if (seen.has(keyOf(name))) throw new ProducerError(`The table has two columns "${name}".`);
    seen.add(keyOf(name));
  }
  const rows: Row[] = [];
  for (const { line, cells } of body) {
    const values = cells.map((c) => c.trim());
    if (values.every((v) => v === "")) continue;
    if (values.some((v, i) => v !== "" && !names[i])) {
      // A delimiter without quotes moves every cell behind it into a wrong column.
      report(
        `line ${line} has a cell without a column, perhaps for lack of quotes, and was left out`,
      );
      continue;
    }
    rows.push({
      line,
      cells: Object.fromEntries(names.map((n, i) => [n, values[i]]).filter(([n, v]) => n && v)),
    });
  }
  return { columns, rows };
}

/** The key under which two names count as the same. */
export const keyOf = (text: string) => text.trim().normalize("NFC").toLowerCase();
