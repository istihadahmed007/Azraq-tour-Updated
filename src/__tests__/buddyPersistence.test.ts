import { expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

it('keeps permanent posts on reload, rejects stale writes and suggests eligible travelers both ways', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'buddy-store-'));
  vi.stubEnv('DATA_DIR', dir);
  try {
    vi.resetModules();
    const {TravelBuddiesStore, CommunityStorageError} = await import('../../server/travelBuddiesStore');
    const first = new TravelBuddiesStore();
    for (const id of ['a','b','c','d','official']) {
      first.upsertProfile({
        userId:id, username:id, displayName:id, avatarUrl:'', languages:[],
        travelStyles:[], travelInterests:[], destinationsVisited:[], isPrivate:id==='d',
        createdAt:'2026-01-01', updatedAt:'2026-01-01',
      });
    }
    const second = new TravelBuddiesStore();
    const post = {id:'regular',authorId:'a',caption:'Trip',mediaUrls:['/uploads/posts/example.jpg'],
      createdAt:'2026-01-01',updatedAt:'2026-01-01', likesCount:0,commentsCount:0};
    first.createPost(post);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => second.createPost({...post,id:'stale'})).toThrow(CommunityStorageError);
    log.mockRestore();
    second.refresh();
    expect(second.getPost('regular')).toEqual(post);
    expect(second.getPost('stale')).toBeNull();
    const ids = (viewer:string) => second.suggestedProfiles(viewer,'official').map(p=>p.userId);
    expect(ids('a')).toEqual(['b','c']);
    expect(ids('b')).toContain('a');
    second.blockUser('b','a');
    second.followUser('a','c');
    expect(ids('a')).toEqual([]);
    expect(ids('b')).not.toContain('a');
    expect(new TravelBuddiesStore().getPost('regular')).toEqual(post);
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
