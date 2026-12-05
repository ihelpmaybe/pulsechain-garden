/** Windowed list pager — append PAGE_SIZE chunks via a More button. */

import { appendHTML } from './dom.js';

const PAGE_SIZE = 12;

/**
 * @param {object} opts
 * @param {HTMLElement} opts.app
 * @param {HTMLElement} opts.container
 * @param {unknown[]} opts.items
 * @param {(item: unknown) => string} opts.build
 * @returns {{ append: () => boolean } | null}
 */
export function setupPager({ app, container, items, build }) {
  if (!container || items.length <= PAGE_SIZE) return null;
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'btn list-more';
  const pager = {
    container,
    items,
    build,
    index: PAGE_SIZE,
    more,
    append() {
      if (this.index >= this.items.length) return false;
      const next = this.items.slice(this.index, this.index + PAGE_SIZE);
      this.index += next.length;
      appendHTML(this.container, next.map(this.build).join(''));
      if (this.index >= this.items.length) this.more.remove();
      else label();
      return true;
    },
  };
  const label = () => {
    const left = items.length - pager.index;
    more.textContent = left > 0 ? `More (${left})` : '';
  };
  label();
  more.addEventListener('click', () => pager.append());
  app.appendChild(more);
  return pager;
}
