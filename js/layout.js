/** List layout preference + image dimension attrs for the garden SPA. */

export const getLayout = () => {
  try {
    const v = localStorage.getItem('garden-layout');
    return ['grid', 'masonry', 'prompts', 'list'].includes(v) ? v : 'grid';
  } catch {
    return 'grid';
  }
};

/** width/height from build-time dims — reserves aspect ratio before load. */
export const dimAttrs = (dims, key) => {
  const d = dims && dims[key];
  return d ? ` width="${d[0]}" height="${d[1]}"` : '';
};
