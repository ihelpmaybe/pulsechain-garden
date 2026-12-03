/** Safe DOM helpers. Callers must pass already-escaped / trusted markup. */

function fragmentFrom(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  return t.content;
}

export function setHTML(el, html) {
  el.replaceChildren(fragmentFrom(html));
}

export function appendHTML(el, html) {
  el.appendChild(fragmentFrom(html));
}

export function flashButton(btn, ok, icons) {
  const original = [...btn.childNodes];
  setHTML(btn, ok ? icons.check : icons.fail);
  setTimeout(() => {
    btn.replaceChildren(...original.map((n) => n.cloneNode(true)));
  }, 1500);
}
