import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import express from 'express';

// Valid 10x10 PNG sample data URL
const SAMPLE_PNG_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC';

describe('Azraq Account Profile Picture Upload & Persistence Suite', () => {
  let server: Server;
  let baseUrl: string;
  let testUserToken: string;
  let testUserEmail: string;

  beforeAll(async () => {
    // Dynamically import the real server app
    const serverModule = await import('../../server');
    const app: express.Express = (serverModule as any).app || serverModule.default;

    server = createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });

    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;

    // Register a test user
    testUserEmail = `avatar_tester_${Date.now()}@example.com`;
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Avatar Traveler',
        email: testUserEmail,
        phone: '01899998888',
        country: 'Bangladesh',
        password: 'ValidPassword123!',
        confirmPassword: 'ValidPassword123!',
        agreeTerms: true,
      }),
    });
    const regData = await regRes.json();
    testUserToken = regData.token;
  }, 30000);

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('rejects unauthenticated POST /api/upload/avatar with 401', async () => {
    const res = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file: SAMPLE_PNG_BASE64 }),
    });
    expect(res.status).toBe(401);
  });

  it('rejects avatar upload without image payload with 400', async () => {
    const res = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
  });

  it('allows authenticated traveler to upload and crop profile picture', async () => {
    const res = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({ file: SAMPLE_PNG_BASE64 }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(typeof data.url).toBe('string');
    expect(data.url.length).toBeGreaterThan(0);

    if (data.url.startsWith('/uploads/')) {
      const { avatarDir, communityDir, postUploadsDir } = await import('../../server/communityStorage');
      const fs = await import('node:fs');
      const path = await import('node:path');
      expect(avatarDir).toBe(path.join(communityDir, 'uploads', 'avatars'));
      const stored = fs.readFileSync(path.join(avatarDir, path.basename(data.url)));
      expect(data.url).toMatch(/^\/uploads\/posts\/avatar_/);
      const media = path.join(postUploadsDir, path.basename(data.url));
      expect(fs.readFileSync(media)).toEqual(stored);
      const legacy = await fetch(baseUrl + data.url.replace('/posts/', '/') + '?t=123');
      expect(Buffer.from(await legacy.arrayBuffer())).toEqual(stored);
      fs.unlinkSync(media);
      const img = await fetch(baseUrl + data.url);
      expect(img.headers.get('content-type')).toBe('image/jpeg');
      expect(Buffer.from(await img.arrayBuffer()).equals(stored)).toBe(true);
    }

    // Verify persistence via GET /api/auth/me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });
    expect(meRes.status).toBe(200);
    const meData = await meRes.json();
    expect(meData.user.photoURL).toBe(data.url);
  });

  it('keeps the replacement image after editing, reopening, and receiving stale profile updates', async () => {
    const headers = {'Content-Type':'application/json', Authorization:`Bearer ${testUserToken}`};
    const me = baseUrl + '/api/travel-buddies/profiles/me';
    const before = (await (await fetch(me,{headers})).json()).profile;
    const upload = await fetch(baseUrl + '/api/upload/avatar', {
      method:'POST', headers, body:JSON.stringify({file:SAMPLE_PNG_BASE64}),
    });
    expect(upload.status).toBe(200);
    const {photoURL} = await upload.json();
    expect(photoURL).not.toBe(before.avatarUrl);
    if (before.avatarUrl.startsWith('/uploads/')) {
      const late = await fetch(baseUrl+'/api/auth/update-profile',{
        method:'POST',headers,body:JSON.stringify({photoURL:before.avatarUrl+'?t=123'}),
      });
      expect(late.status).toBe(409);
      const stale = await fetch(me,{method:'PUT',headers,body:JSON.stringify({avatarUrl:before.avatarUrl})});
      expect(stale.status).toBe(409);
    }
    const edit = await fetch(me,{method:'PUT',headers,body:JSON.stringify({bio:'Updated after upload'})});
    expect(edit.status).toBe(200);
    const account = await (await fetch(baseUrl+'/api/auth/me',{headers})).json();
    expect(account.user.photoURL).toBe(photoURL);
    for (const url of [me,baseUrl+'/api/travel-buddies/profiles/'+before.userId]) {
      const refreshed = await (await fetch(url,{headers:url===me?headers:{}})).json();
      expect(refreshed.profile.avatarUrl).toBe(photoURL);
    }
    if (photoURL.startsWith('/uploads/')) {
      const img = await fetch(baseUrl+photoURL);
      expect(img.headers.get('content-type')).toBe('image/jpeg');
    }
  });

  it('allows authenticated traveler to remove avatar picture and reset via DELETE', async () => {
    const delRes = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });

    expect(delRes.status).toBe(200);
    const delData = await delRes.json();
    expect(delData.success).toBe(true);
    expect(delData.photoURL).toBe('');

    // Verify GET /api/auth/me reflects removal
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });
    const meData = await meRes.json();
    expect(meData.user.photoURL).toBe('');
  });

  it('supports removal via POST /api/upload/avatar with remove: true', async () => {
    // 1. Upload again
    const upRes = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({ image: SAMPLE_PNG_BASE64 }),
    });
    expect(upRes.status).toBe(200);

    // 2. Remove with flag
    const removeRes = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({ remove: true }),
    });

    expect(removeRes.status).toBe(200);
    const removeData = await removeRes.json();
    expect(removeData.success).toBe(true);
    expect(removeData.photoURL).toBe('');
  });

  it('persists photoURL via /api/auth/update-profile when authorized', async () => {
    const customUrl = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde';
    const updateRes = await fetch(`${baseUrl}/api/auth/update-profile`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({
        photoURL: customUrl,
        bio: 'Updated traveler bio.',
      }),
    });

    expect(updateRes.status).toBe(200);
    const updateData = await updateRes.json();
    expect(updateData.user.photoURL).toBe(customUrl);

    // Verify via GET /api/auth/me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });
    const meData = await meRes.json();
    expect(meData.user.photoURL).toBe(customUrl);
    expect(meData.user.bio).toBe('Updated traveler bio.');
  });

  it('rejects oversized avatar upload exceeding 5MB with 400', async () => {
    // Generate a dummy buffer larger than 5MB
    const largeBuffer = Buffer.alloc(5.5 * 1024 * 1024, 0);
    const largeBase64 = `data:image/jpeg;base64,${largeBuffer.toString('base64')}`;

    const res = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({ file: largeBase64 }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain('5 MB');
  });

  it('rejects invalid or non-image payload with 400', async () => {
    const invalidBase64 = `data:image/jpeg;base64,${Buffer.from('not an image data string at all').toString('base64')}`;

    const res = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({ file: invalidBase64 }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });

  it('enforces strict user ownership: User B cannot modify or overwrite User A avatar', async () => {
    // 1. Register User B
    const userBEmail = `user_b_${Date.now()}@example.com`;
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Second Traveler',
        email: userBEmail,
        phone: '01711223344',
        country: 'Bangladesh',
        password: 'ValidPassword123!',
        confirmPassword: 'ValidPassword123!',
        agreeTerms: true,
      }),
    });
    const regData = await regRes.json();
    const userBToken = regData.token;

    // 2. User A uploads photo
    const upResA = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${testUserToken}`,
      },
      body: JSON.stringify({ file: SAMPLE_PNG_BASE64 }),
    });
    expect(upResA.status).toBe(200);
    const dataA = await upResA.json();

    // 3. User B deletes their own avatar via DELETE
    const delResB = await fetch(`${baseUrl}/api/upload/avatar`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${userBToken}`,
      },
    });
    expect(delResB.status).toBe(200);

    // 4. Verify User A photo was NOT touched by User B operation
    const meResA = await fetch(`${baseUrl}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${testUserToken}`,
      },
    });
    const meDataA = await meResA.json();
    expect(meDataA.user.photoURL).toBe(dataA.url);
  });
});

