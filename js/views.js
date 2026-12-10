/** Aggregate garden view factories. */

import { createPostsViews } from './viewsPosts.js?v=20261210t';
import { createAssetsViews } from './viewsAssets.js?v=20261210q';
import { createPagesViews } from './viewsPages.js?v=20261210q';
import { createEngineViews } from './viewsEngine.js?v=20261210w';

export function createViews(getEnv) {
  return {
    ...createPostsViews(getEnv),
    ...createAssetsViews(getEnv),
    ...createPagesViews(getEnv),
    ...createEngineViews(getEnv),
  };
}
