// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { AstryxPartsList } from '../src/components/astryx/AstryxPartsList';

it('moves focus to the first part when Reset removes itself', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  const host = document.body.appendChild(document.createElement('div'));
  const parts = [
    { name: 'Arduino Uno', quantity: 1 },
    { name: 'Receiver', quantity: 1 },
  ];
  act(() => createRoot(host).render(<AstryxPartsList parts={parts} tools={[]} />));
  const boxes = () => host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
  act(() => boxes()[1]!.click());
  const reset = [...host.querySelectorAll('button')].find(({ textContent }) => textContent === 'Reset')!;
  reset.focus();

  act(() => reset.click());

  expect(host.textContent).not.toContain('Reset');
  expect(document.activeElement).toBe(boxes()[0]);
});
