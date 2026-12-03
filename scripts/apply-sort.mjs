/**
 * Local-only sort actions for the garden preview server.
 * Moves plates between memes and assets, and writes tags.
 */
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const STRUCTURAL = new Set([
  'custom', 'cutout', 'drop', 'asset', 'hex', 'meme', 'cosplay',
  'sailor-venus', 'richard-heart', 'retro', 'racing', 'fashion', 'burberry', 'nascar',
]);

const safeId = (id) => /^[a-z0-9][a-z0-9-]{0,80}$/.test(id);
const safeTag = (tag) => /^[a-z0-9][a-z0-9-]{0,31}$/.test(tag);

function safeParts(rel) {
  const parts = String(rel || '').split('/');
  if (!parts.length || parts.some((p) => !p || p === '.' || p === '..' || /[\\:]/.test(p))) {
    throw new Error('bad path');
  }
  if (parts[0] !== 'data' && parts[0] !== 'content') throw new Error('bad path');
  return parts;
}

function abs(root, rel) {
  const parts = safeParts(rel);
  const file = path.join(root, ...parts);
  const relative = path.relative(root, file);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('bad path');
  return file;
}

async function readTags(file) {
  try {
    const text = await readFile(file, 'utf8');
    return text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function writeTags(file, tags) {
  const unique = [...new Set(tags)];
  await writeFile(file, unique.join('\n') + '\n');
}

async function moveFile(from, to) {
  await mkdir(path.dirname(to), { recursive: true });
  await rename(from, to);
}

async function deletePost(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const child = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name === 'thumbs') {
      for (const thumb of await readdir(child)) await rm(path.join(child, thumb), { force: true });
      await rm(child, { force: true });
    } else if (entry.isFile()) {
      await rm(child, { force: true });
    }
  }
  await rm(dir, { force: true });
}

export async function applySort(root, body) {
  const action = body?.action;
  const tag = String(body?.tag || '').trim().toLowerCase();
  const items = Array.isArray(body?.items) ? body.items.slice(0, 80) : [];
  if (!['tag', 'untag', 'memes', 'assets', 'delete'].includes(action)) throw new Error('bad action');
  if ((action === 'tag') && !safeTag(tag)) throw new Error('bad tag');

  for (const item of items) {
    if (item?.kind === 'post') {
      if (!safeId(item.id)) throw new Error('bad post');
      const tagsFile = path.join(root, 'content', item.id, 'tags.md');
      const tags = await readTags(tagsFile);
      if (!tags.length && action !== 'delete') throw new Error('missing post');
      if (action === 'tag') {
        if (!tags.includes(tag)) tags.push(tag);
        if (tag !== 'meme') {
          const meme = tags.indexOf('meme');
          if (meme >= 0) tags.splice(meme, 1);
        }
        await writeTags(tagsFile, tags);
      } else if (action === 'untag') {
        await writeTags(tagsFile, tags.filter((t) => STRUCTURAL.has(t)));
      } else if (action === 'memes') {
        if (!tags.includes('meme')) tags.push('meme');
        await writeTags(tagsFile, tags);
      } else if (action === 'assets') {
        await writeTags(tagsFile, tags.filter((t) => t !== 'meme'));
      } else if (action === 'delete') {
        await deletePost(path.join(root, 'content', item.id));
      }
      continue;
    }

    if (item?.kind !== 'file') throw new Error('bad item');
    const files = [item.file, item.mate].filter(Boolean);
    if (action === 'delete') {
      for (const rel of files) await rm(abs(root, rel.startsWith('data/') ? rel : `data/${rel}`), { force: true });
      continue;
    }
    if (action === 'tag') {
      const stamp = Date.now().toString(36);
      const slug = `custom-${tag}-${stamp}`;
      const dir = path.join(root, 'content', slug);
      await mkdir(path.join(dir, 'thumbs'), { recursive: true });
      const primary = abs(root, item.file.startsWith('data/') ? item.file : `data/${item.file}`);
      await moveFile(primary, path.join(dir, item.mate ? 'fin-01.webp' : 'img-01.webp'));
      if (item.mate) {
        const mate = abs(root, item.mate.startsWith('data/') ? item.mate : `data/${item.mate}`);
        await moveFile(mate, path.join(dir, 'img-01.webp'));
      }
      await writeFile(path.join(dir, 'title.md'), `${tag}\n`);
      await writeFile(path.join(dir, 'tags.md'), `custom\n${tag}\n`);
      await writeFile(path.join(dir, 'date.md'), new Date().toISOString().slice(0, 10) + '\n');
      await writeFile(path.join(dir, 'hero.md'), 'center\n');
      await writeFile(path.join(dir, 'content.md'), `## Result\n\nTagged ${tag} from the sorter.\n`);
      continue;
    }
    if (action === 'memes' || action === 'assets') {
      const folder = action === 'memes' ? 'bulk' : 'img-ref';
      for (const rel of files) {
        const from = abs(root, rel.startsWith('data/') ? rel : `data/${rel}`);
        const base = path.basename(from);
        const dest = path.join(root, 'data', folder, `plate-${Date.now().toString(36)}-${base}`);
        await moveFile(from, dest);
      }
      continue;
    }
    if (action === 'untag') continue;
  }
}
