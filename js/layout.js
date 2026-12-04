/** List layout preference + image dimension attrs for the garden SPA. */

export const getLayout = () => {
  try {
    const v = localStorage.getItem('garden-layout');
    return ['grid', 'masonry', 'prompts'].includes(v) ? v : 'list';
  } catch {
    return 'list';
  }
};

/** width/height from build-time dims — reserves aspect ratio before load. */
export const dimAttrs = (dims, key) => {
  const d = dims && dims[key];
  return d ? ` width="${d[0]}" height="${d[1]}"` : '';
};
