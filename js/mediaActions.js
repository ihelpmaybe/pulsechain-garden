/** Zip download + clipboard image copy for gallery views. */

import { buildZip } from './zip.js';

export async function downloadAllZip(button, zipTargets, zipName) {
  if (!zipTargets.length || button.disabled) return;
  const original = button.textContent;
  button.disabled = true;
  try {
    const entries = [];
    for (let i = 0; i < zipTargets.length; i++) {
      button.textContent = `Zipping ${i + 1}/${zipTargets.length}…`;
      const res = await fetch(zipTargets[i].path);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      entries.push({ name: zipTargets[i].name, bytes: new Uint8Array(await res.arrayBuffer()) });
    }
    const url = URL.createObjectURL(buildZip(entries));
    const a = document.createElement('a');
    a.href = url;
    a.download = zipName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    button.textContent = original;
  } catch {
    button.textContent = 'Failed — retry?';
    setTimeout(() => { button.textContent = original; }, 2000);
  }
  button.disabled = false;
}

/** Copy image as PNG; fall back to copying the absolute URL as text. */
export async function copyImage(src, button, flashButton) {
  try {
    const res = await fetch(src);
    const bitmap = await createImageBitmap(await res.blob());
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    canvas.getContext('2d').drawImage(bitmap, 0, 0);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
    flashButton(button, true);
  } catch {
    try {
      await navigator.clipboard.writeText(new URL(src, location.href).href);
      flashButton(button, true);
    } catch {
      flashButton(button, false);
    }
  }
}
