import { apiGetMyProfile } from './communityApi';

// The avatar endpoint owns both writes. Read them back before updating local UI.
export async function confirmAvatar(uid: string, url: string) {
  const saved = await apiGetMyProfile();
  if (!saved.success || saved.profile?.userId !== uid || saved.profile.avatarUrl !== url) {
    throw new Error('Could not confirm the saved Travel Buddies photo. Refresh your profile and try again.');
  }
  await verifyPhoto(url);
  return saved.profile;
}

export async function verifyPhoto(url: string) {
  if (url) {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      throw new Error('Photo saved, but it could not be loaded. Refresh your profile to check it.');
    }
  }
}
