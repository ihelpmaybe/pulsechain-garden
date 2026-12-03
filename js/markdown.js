/** Minimal markdown → HTML. Everything is escaped before tags are added. */

import { escapeHtml, ICONS } from './helpers.js';

export function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let para = [];
  let list = null;
  let code = null;

  const inline = (text) => escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|\W)\*([^*\n]+)\*(?=\W|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>');

  const flushPara = () => {
    if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; }
  };
  const flushList = () => {
    if (list) { out.push(`</${list}>`); list = null; }
  };

  for (const raw of lines) {
    if (code !== null) {
      if (/^```/.test(raw)) {
        out.push(
          `<div class="codeblock"><pre>${escapeHtml(code.join('\n'))}</pre>` +
          `<button class="btn btn-sm btn-icon copy-btn" data-copy aria-label="Copy prompt" title="Copy">${ICONS.copy}</button></div>`
        );
        code = null;
      } else {
        code.push(raw);
      }
      continue;
    }

    const line = raw.trimEnd();

    if (/^```/.test(line)) { flushPara(); flushList(); code = []; continue; }

    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      flushPara(); flushList();
      out.push(`<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`);
      continue;
    }

    const ul = line.match(/^[-*]\s+(.*)$/);
    const ol = line.match(/^\d+\.\s+(.*)$/);
    if (ul || ol) {
      flushPara();
      const kind = ul ? 'ul' : 'ol';
      if (list !== kind) { flushList(); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline((ul || ol)[1])}</li>`);
      continue;
    }

    if (line === '') { flushPara(); flushList(); continue; }

    para.push(line);
  }

  if (code !== null) {
    out.push(
      `<div class="codeblock"><pre>${escapeHtml(code.join('\n'))}</pre>` +
      `<button class="btn btn-sm copy-btn" data-copy>Copy</button></div>`
    );
  }
  flushPara(); flushList();
  return out.join('\n');
}
