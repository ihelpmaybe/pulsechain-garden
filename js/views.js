/** Aggregate garden view factories. */

import { createPostsViews } from './viewsPosts.js';
import { createAssetsViews } from './viewsAssets.js';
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
