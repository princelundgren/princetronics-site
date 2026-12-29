import rehypeParse from 'rehype-parse';
import { unified } from 'unified';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AstryxHtml } from '../src/components/astryx/AstryxHtml';
import { markWiring, wireColours } from '../src/lib/wiring';

describe('wireColours', () => {
  it('draws ground black, power red, and signals in turn', () => {
    expect(wireColours(['Arduino Pin', 'Receiver Pins'], [['GND', 'GND'], ['5V', 'VCC'], ['D2', 'Data'], ['D3', 'Clock']]))
      .toEqual(['black', 'red', 'orange', 'yellow']);
  });

  it('knows 3.3V, 3,3 V and 3V3 as power, in either column', () => {
    expect(wireColours(['Pin', 'Module'], [['3.3V', 'IN'], ['OUT', '3,3 V'], ['3V3', 'VIN']])).toEqual(['red', 'red', 'red']);
  });

  it('knows a numbered ground pin, and no word that only contains "ground"', () => {
    expect(wireColours(['Pin', 'Module'], [['GND1', '-'], ['D4', 'GND_2'], ['D5', 'Background light']])).toEqual([
      'black',
      'black',
      'orange',
    ]);
  });

  it('does not take another voltage for power', () => {
    expect(wireColours(['Pin', 'Module'], [['12V', 'a'], ['13.3V', 'b'], ['1.5 V', 'c']])).toEqual([
      'orange',
      'yellow',
      'green',
    ]);
  });

  it('starts the signal colours over after blue', () => {
    const rows = ['1', '2', '3', '4', '5'].map((n) => [n, 'x']);
    expect(wireColours(['Pin', 'Part'], rows)).toEqual(['orange', 'yellow', 'green', 'blue', 'orange']);
  });

  it('knows a pin table by "Pins" alone', () => {
    expect(wireColours(['Pins', 'Part'], [['GND', 'GND']])).toEqual(['black']);
  });

  it('leaves other tables alone', () => {
    expect(wireColours(['Pin', 'Name', 'Use'], [['1', 'a', 'b']])).toBeUndefined();
    expect(wireColours(['Shipping', 'Price'], [['a', 'b']])).toBeUndefined();
  });
});

const parse = (html: string) => unified().use(rehypeParse, { fragment: true }).parse(html);
const render = (html: string) => renderToStaticMarkup(createElement(AstryxHtml, { html }));
const pinTable = (cells: string) =>
  `<table><thead><tr><th>Pin</th><th>Part</th></tr></thead><tbody><tr>${cells}</tr></tbody></table>`;

describe('markWiring', () => {
  it('marks the table and colours the first cell of each row', () => {
    const html = render(pinTable('<td><b>GND</b></td><td>GND</td>'));

    expect(html).toMatch(/<table[^>]*data-wiring="true"/);
    expect(html.match(/--wire:var\(--site-wire-black\)/g)).toHaveLength(1);
  });

  it('passes on no data attribute or style that the post wrote itself', () => {
    const html = render(
      '<table data-wiring="true" data-x="1" style="position:fixed">' +
        '<thead><tr><td data-y="2" style="--wire:red;inset:0">Name</td></tr></thead>' +
        '<tbody><tr><td data-y="2" style="--wire:red;inset:0">a</td></tr></tbody>' +
        '<tfoot><tr><td align="right" data-y="2" style="--wire:red;inset:0">b</td></tr></tfoot></table>',
    );

    expect(html).not.toMatch(/data-wiring|data-x|data-y|--wire|inset|position:fixed|text-align/);
  });

  it('leaves a table unmarked whose cells the wires cannot be drawn in', () => {
    const headedRow = pinTable('<th>D2</th><td>DATA</td>');
    const plainHeader = pinTable('<td>D2</td><td>DATA</td>').replace('<th>Pin</th><th>Part</th>', '<td>Pin</td><td>Part</td>');
    const pins = pinTable('<td>D2</td><td>DATA</td>');
    const footed = pins.replace('</table>', '<tfoot><tr><td>D3</td><td>CLOCK</td></tr></tfoot></table>');
    const twoHeaders = pins.replace('</thead>', '<tr><td>Board</td><td>Module</td></tr></thead>');

    expect(render(headedRow)).not.toContain('data-wiring');
    expect(render(plainHeader)).not.toContain('data-wiring');
    expect(render(footed)).not.toContain('data-wiring');
    expect(render(twoHeaders)).not.toContain('data-wiring');
  });

  it('leaves a table without a header row unmarked', () => {
    const tree = markWiring(parse('<table><tbody><tr><td>Pin</td><td>GND</td></tr></tbody></table>'));

    expect(JSON.stringify(tree)).not.toContain('dataWiring');
  });
});
