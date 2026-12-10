/** Aggregate garden view factories. */

import { createPostsViews } from './viewsPosts.js';
import { createAssetsViews } from './viewsAssets.js?v=20261210h';
import { createPagesViews } from './viewsPages.js';
import { createEngineViews } from './viewsEngine.js';

export function createViews(getEnv) {
  return {
    ...createPostsViews(getEnv),
    ...createAssetsViews(getEnv),
    ...createPagesViews(getEnv),
    ...createEngineViews(getEnv),
  };
}
