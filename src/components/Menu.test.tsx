import type { JSXOutput } from '@qwik.dev/core';
import { renderToString } from '@qwik.dev/core/server';
import { QwikRouterMockProvider } from '@qwik.dev/router';
import { expect, it } from 'vite-plus/test';
import Menu from '~/routes/menu';
import Popup from './Popup';

async function render(page: JSXOutput) {
  const { html } = await renderToString(
    <QwikRouterMockProvider>
      <body>{page}</body>
    </QwikRouterMockProvider>
  );
  return html;
}

it('offers the same categories on small and large screens, with a focus target for each', async () => {
  const html = await render(<Menu />);
  const groups = Array.from(
    html.matchAll(
      /<nav\b[^>]*aria-label="Menu categories"[^>]*>([\s\S]*?)<\/nav>/g
    ),
    ([, content]) =>
      Array.from(content.matchAll(/href="#([^"]+)"/g), ([, id]) => id)
  );
  expect(groups).toHaveLength(2);
  expect(groups[0]).toEqual(groups[1]);
  expect(new Set(groups[0]).size).toBe(8);
  const headings = html.match(/<h2\b[^>]*>/g) ?? [];
  for (const id of groups[0]) {
    const targets = headings.filter((tag) => tag.includes(`id="${id}"`));
    expect(targets).toHaveLength(1);
    expect(targets[0]).toMatch(/tabindex="-1"/i);
  }
});

it('only renders promotional surfaces for the requested actions', async () => {
  const home = await render(<Popup fixed pathname="/" types={['deal']} />);
  const menu = await render(
    <Popup fixed pathname="/menu/" types={['order', 'deal']} />
  );
  expect(home).toContain('href="/menu#drinks"');
  expect(home).not.toContain('bottom-0');
  expect(menu).toContain('href="/menu#drinks"');
  expect(menu).toContain('data-umami-event="order_online"');
});
