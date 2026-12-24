import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const communityFile = '.travel_buddies_db.json';
const legacy = process.env.VERCEL ? '/tmp' : process.cwd();
const media = path.join(process.cwd(), 'public', 'uploads', 'posts');

// A deployment can replace the entire checkout. Prefer a host-mounted persistent
// volume; otherwise use private application storage on a conventional Node host.
function resolveDirectory() {
  if (process.env.DATA_DIR) return path.resolve(process.env.DATA_DIR);
  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL) return legacy;
  const base = process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share');
  const dir = path.join(base, 'azraqtrips.com', 'travel-buddies');
  try {
    fs.mkdirSync(dir, {recursive:true, mode:0o700});
    fs.accessSync(dir, fs.constants.W_OK);
    return dir;
  } catch {
    console.warn('[Travel Buddies] Private storage unavailable. Configure a persistent DATA_DIR.');
    return legacy;
  }
}

export const communityDir = resolveDirectory();
export const postUploadsDir = communityDir === legacy && !process.env.DATA_DIR
  ? media : path.join(communityDir, 'uploads', 'posts');

export function migrateCommunity() {
  if (process.env.DATA_DIR || communityDir === legacy) return;
  const source = path.join(legacy, communityFile);
  const target = path.join(communityDir, communityFile);
  if (fs.existsSync(target) || !fs.existsSync(source)) return;
  fs.mkdirSync(postUploadsDir, {recursive:true, mode:0o700});
  if (fs.existsSync(media)) {
    for (const file of fs.readdirSync(media, {withFileTypes:true})) {
      if (!file.isFile() || !/^[\w-]+\.(jpe?g|png|webp|mp4)$/i.test(file.name)) continue;
      const dest = path.join(postUploadsDir, file.name);
      if (!fs.existsSync(dest)) fs.copyFileSync(path.join(media,file.name),dest,fs.constants.COPYFILE_EXCL);
    }
  }
  fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
}

// Keep account identities and profile media across release-directory swaps.
// Only avatarDir is mounted as public static content.
export const accountFile = '.users_db.json';
export const avatarDir = path.join(communityDir, 'uploads', 'avatars');
const legacyUploadsDir = path.join(process.cwd(), 'public', 'uploads');

/**
 * Prevents broken 404 avatar requests after release swaps by verifying local
 * /uploads/avatar_*.jpg references actually exist in storage before returning them.
 */
export function resolveExistingAvatarUrl(url?: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^\/uploads\/(?:posts\/)?(avatar_[\w-]+\.jpg)(?:\?.*)?$/);
  if (!match) return trimmed;
  const filename = match[1];
  for (const dir of [postUploadsDir, avatarDir, legacyUploadsDir]) {
    if (fs.existsSync(path.join(dir, filename))) {
      return trimmed;
    }
  }
  return '';
}

export function prepareAccountStorage() {
  fs.mkdirSync(avatarDir, {recursive:true, mode:0o700});
  if (process.env.DATA_DIR || communityDir === legacy) return;
  const oldUsers = path.join(legacy, accountFile);
  const users = path.join(communityDir, accountFile);
  if (fs.existsSync(oldUsers) && !fs.existsSync(users)) {
    fs.copyFileSync(oldUsers, users, fs.constants.COPYFILE_EXCL);
  }
  const oldUploads = path.join(legacy, 'public', 'uploads');
  if (!fs.existsSync(oldUploads)) return;
  for (const file of fs.readdirSync(oldUploads, {withFileTypes:true})) {
    if (!file.isFile() || !/^avatar_[a-zA-Z0-9_-]+\.jpg$/.test(file.name)) continue;
    const dest = path.join(avatarDir, file.name);
    if (!fs.existsSync(dest)) fs.copyFileSync(path.join(oldUploads, file.name), dest, fs.constants.COPYFILE_EXCL);
  }
}
