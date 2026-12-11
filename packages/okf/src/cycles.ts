/** The cycles of a directed graph, each once, starting at its smallest node. */
export function cycles(next: Map<string, string[]>): string[][] {
  const found = new Map<string, string[]>();
  const walk = (start: string, node: string, pathSoFar: string[], seen: Set<string>) => {
    for (const n of next.get(node) ?? []) {
      if (n === start) {
        const min = pathSoFar.reduce((a, b) => (b < a ? b : a));
        const i = pathSoFar.indexOf(min);
        const c = [...pathSoFar.slice(i), ...pathSoFar.slice(0, i)];
        found.set(c.join("\n"), c);
      } else if (!seen.has(n) && n > start) {
        seen.add(n);
        walk(start, n, [...pathSoFar, n], seen);
      }
    }
  };
  for (const start of [...next.keys()].sort()) walk(start, start, [start], new Set([start]));
  return [...found.values()];
}
