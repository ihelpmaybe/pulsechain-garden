/** List layout preference + image dimension attrs for the garden SPA. */

export const getLayout = () => {
  try {
    const v = localStorage.getItem('garden-layout');
    // Default Prompts: plate stacks live on Plates; Recipes' text prompts are the home feed.
    return ['grid', 'masonry', 'prompts', 'list'].includes(v) ? v : 'prompts';
  } catch {
    return 'prompts';
  }
};

/** width/height from build-time dims — reserves aspect ratio before load. */
export const dimAttrs = (dims, key) => {
  const d = dims && dims[key];
  return d ? ` width="${d[0]}" height="${d[1]}"` : '';
};
