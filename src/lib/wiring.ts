import type { Element, Root, RootContent } from 'hast';

export type WireColour = 'black' | 'red' | 'orange' | 'yellow' | 'green' | 'blue';

const PIN_HEADING = /\bpins?\b/i;
const GROUND = /(?<![a-z])(?:gnd|ground)(?![a-z])/i;
const POWER = /\bvcc\b|\b3v3\b|(?<![\d.,])(?:5|3[.,]3)\s*v\b/i;
const SIGNALS: WireColour[] = ['orange', 'yellow', 'green', 'blue'];

/** One wire colour per row of a two-column table with a column headed *Pin* or *Pins*; `undefined` for other tables. */
export function wireColours(header: string[], rows: string[][]): WireColour[] | undefined {
  if (header.length !== 2 || !header.some((heading) => PIN_HEADING.test(heading))) return undefined;
  let signals = 0;
  return rows.map((cells) => {
    if (cells.some((cell) => GROUND.test(cell))) return 'black';
    if (cells.some((cell) => POWER.test(cell))) return 'red';
    return SIGNALS[signals++ % SIGNALS.length]!;
  });
}

const childElements = (node: Root | Element, ...tags: string[]): Element[] =>
  (node.children as RootContent[]).filter((child): child is Element => child.type === 'element' && tags.includes(child.tagName));

const textOf = (node: RootContent): string => {
  if (node.type === 'text') return node.value;
  return node.type === 'element' ? node.children.map(textOf).join('') : '';
};

const cellsOf = (row: Element) => childElements(row, 'td', 'th');

function removeAuthorStyling(element: Element): void {
  for (const name of Object.keys(element.properties)) {
    if (name === 'style' || name === 'align' || name.startsWith('data')) delete element.properties[name];
  }
}

function markTable(table: Element): void {
  const headerRow = childElements(table, 'thead').flatMap((head) => childElements(head, 'tr'))[0];
  const bodyRows = childElements(table, 'tbody').flatMap((body) => childElements(body, 'tr'));
  const allRows = childElements(table, 'thead', 'tbody', 'tfoot').flatMap((part) => childElements(part, 'tr'));
  for (const row of allRows) cellsOf(row).forEach(removeAuthorStyling);
  removeAuthorStyling(table);
  // The post frame draws wires and plugs in the first `td` of every row, header included.
  if (!headerRow || childElements(headerRow, 'td').length > 0) return;
  if (allRows.length !== bodyRows.length + 1) return;
  if (bodyRows.some((row) => cellsOf(row)[0]?.tagName !== 'td')) return;

  const colours = wireColours(
    cellsOf(headerRow).map(textOf),
    bodyRows.map((row) => cellsOf(row).map(textOf)),
  );
  if (!colours) return;

  table.properties.dataWiring = 'true';
  bodyRows.forEach((row, index) => {
    const first = cellsOf(row)[0];
    if (first) first.properties.style = `--wire: var(--site-wire-${colours[index]})`;
  });
}

/**
 * Marks the pin tables in `tree`, in place, and returns it: `data-wiring` on the table and `--wire` on each body row's
 * first cell. Every table and cell loses the `style`, `align` and `data-*` it came with, so only these marks reach the page.
 */
export function markWiring(tree: Root): Root {
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (child.type !== 'element') continue;
      if (child.tagName === 'table') markTable(child);
      visit(child);
    }
  };
  visit(tree);
  return tree;
}
