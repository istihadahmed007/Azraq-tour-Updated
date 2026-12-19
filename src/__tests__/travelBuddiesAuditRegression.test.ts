import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  COMMUNITY_TRAVELERS,
  COMMUNITY_SEED_TRIPS,
  COMMUNITY_SEED_POSTS,
} from '../data/communityTravelers';
import { DemoTravelers } from '../components/travel-buddies/DemoTravelers';
import { renderSeoPage } from '../lib/serverSeoHtmlRenderer';
import app from '../../server';
import { travelBuddiesStore } from '../../server/travelBuddiesStore';
import { BOT } from '../../server/buddyPublisher';

describe('Travel Buddies Audit & Community Profiles Regression Suite', () => {
  describe('Community Traveler Catalog & Zero AI/Demo Labels', () => {
    it('provides 18 unique realistic Bangladeshi traveler profiles with existing local WebP portraits', () => {
      expect(COMMUNITY_TRAVELERS.length).toBeGreaterThanOrEqual(18);

      const userIds = new Set<string>();
      const usernames = new Set<string>();
      const avatars = new Set<string>();

      for (const t of COMMUNITY_TRAVELERS) {
        expect(userIds.has(t.userId)).toBe(false);
        expect(usernames.has(t.username)).toBe(false);
        expect(avatars.has(t.avatarUrl)).toBe(false);
        userIds.add(t.userId);
        usernames.add(t.username);
        avatars.add(t.avatarUrl);

        // No demo, AI, bot, or fictional markers anywhere
        const combined = `${t.userId} ${t.username} ${t.displayName} ${t.bio}`;
        expect(combined).not.toMatch(/\b(ai profile|demo|bot|fictional|synthetic|placeholder)\b/i);
        expect(t.userId.startsWith('demo-')).toBe(false);

        // Local avatar image file must exist under public/
        expect(t.avatarUrl.startsWith('/images/travelers/')).toBe(true);
        const diskPath = path.resolve('public', t.avatarUrl.replace(/^\//, ''));
        expect(fs.existsSync(diskPath)).toBe(true);
        expect(fs.statSync(diskPath).size).toBeGreaterThan(1000);
      }
    });

    it('renders DemoTravelers component without any AI profile, demo, or fictional text', () => {
      const html = renderToStaticMarkup(React.createElement(DemoTravelers));
      expect(html).not.toMatch(/ai profile/i);
      expect(html).not.toMatch(/ai-generated/i);
      expect(html).not.toMatch(/fictional profile/i);
      expect(html).not.toMatch(/\bdemo\b/i);
      expect(html).toContain('Nila Ahmed');
      expect(html).toContain('closedby="any"');
    });

    it('supports /travel-buddies in SSR alongside /feed, /buddies, and /community', () => {
      const result = renderSeoPage(
        '/travel-buddies',
        '<html><head><title>Azraq Trips</title></head><body><div id="root"></div></body></html>'
      );
      expect(result.statusCode).toBe(200);
      expect(result.html).toContain('Travel Buddies');
    });
  });

  describe('Seeder Idempotency & Isolated Store Integrity', () => {
    it('seeds 18 profiles, 6 upcoming trips, and 4 posts idempotently without overwriting edits', async () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'buddy-seed-'));
      vi.stubEnv('DATA_DIR', dir);
      try {
        vi.resetModules();
        const { TravelBuddiesStore } = await import('../../server/travelBuddiesStore');
        const { seedCommunityTravelers } = await import('../../server/communityTravelersSeed');

        const store = new TravelBuddiesStore();
        const first = seedCommunityTravelers(store);
        expect(first.profilesAdded).toBe(COMMUNITY_TRAVELERS.length);
        expect(first.tripsAdded).toBe(COMMUNITY_SEED_TRIPS.length);
        expect(first.postsAdded).toBe(COMMUNITY_SEED_POSTS.length);

        // Modify a profile and verify second run does not overwrite or duplicate
        const nila = store.getProfile('usr_nila_ahmed')!;
        store.upsertProfile({ ...nila, bio: 'Updated custom bio' });

        const second = seedCommunityTravelers(store);
        expect(second).toEqual({ profilesAdded: 0, tripsAdded: 0, postsAdded: 0 });
        expect(store.getProfile('usr_nila_ahmed')?.bio).toBe('Updated custom bio');

        // Verify suggestedProfiles returns all 18 profiles cleanly
        const suggestions = store.suggestedProfiles(undefined, BOT);
        expect(suggestions.length).toBe(COMMUNITY_TRAVELERS.length);

        // Verify upcoming trips have valid future date ranges
        const trips = store.getTrips({ excludeExpired: true });
        expect(trips.length).toBe(COMMUNITY_SEED_TRIPS.length);
        for (const trip of trips) {
          expect(trip.startDate <= trip.endDate).toBe(true);
        }
      } finally {
        vi.unstubAllEnvs();
        fs.rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('API Regression Fixes: Trip Withdrawal & Official Bot Exclusion', () => {
    let server: Server;
    let baseUrl: string;
    let organizerToken: string;
    let applicantToken: string;
    let testTripId: string;

    beforeAll(async () => {
      server = createServer(app);
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;

      const register = async (prefix: string) => {
        const res = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: `${prefix} Traveler`,
            email: `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@example.com`,
            phone: '01711009988',
            country: 'Bangladesh',
            password: 'Password123!',
            confirmPassword: 'Password123!',
            agreeTerms: true,
          }),
        });
        const data = await res.json();
        return data.token as string;
      };

      organizerToken = await register('org');
      applicantToken = await register('app');
    }, 30000);

    afterAll(async () => {
      if (testTripId) travelBuddiesStore.deleteTrip(testTripId);
      if (server) {
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    });

    it('exposes userRequestId on trips so applicants can withdraw their own pending request without 403', async () => {
      // Organizer creates a trip
      const createRes = await fetch(`${baseUrl}/api/travel-buddies/trips`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${organizerToken}`,
        },
        body: JSON.stringify({
          title: 'Sylhet Tea Trails Weekend',
          destination: 'Sylhet & Sreemangal',
          startDate: '2027-04-10',
          endDate: '2027-04-13',
          budgetMin: 9000,
          budgetMax: 14000,
          currency: 'BDT',
          travelStyle: 'Adventure & Nature',
          maxTravelers: 4,
          description: 'Exploring Lawachara and tea gardens.',
        }),
      });
      const createData = await createRes.json();
      expect(createRes.status).toBe(201);
      testTripId = createData.trip.id;

      // Applicant sends a join request
      const reqRes = await fetch(`${baseUrl}/api/travel-buddies/trips/${testTripId}/requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${applicantToken}`,
        },
        body: JSON.stringify({ introduction: 'Love hiking and tea gardens!' }),
      });
      expect(reqRes.status).toBe(201);

      // Applicant fetches trips and receives their own userRequestId
      const tripsRes = await fetch(`${baseUrl}/api/travel-buddies/trips`, {
        headers: { Authorization: `Bearer ${applicantToken}` },
      });
      const tripsData = await tripsRes.json();
      const targetTrip = tripsData.trips.find((t: any) => t.id === testTripId);
      expect(targetTrip).toBeDefined();
      expect(targetTrip.userRequestStatus).toBe('pending');
      expect(typeof targetTrip.userRequestId).toBe('string');

      // Applicant withdraws request directly using userRequestId -> succeeds!
      const withdrawRes = await fetch(
        `${baseUrl}/api/travel-buddies/trip-requests/${targetTrip.userRequestId}/withdraw`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${applicantToken}` },
        }
      );
      expect(withdrawRes.status).toBe(200);
      const withdrawData = await withdrawRes.json();
      expect(withdrawData.success).toBe(true);
    });

    it('excludes the official Azraq Trips publisher account from public buddy directory listing', async () => {
      if (!travelBuddiesStore.getProfile(BOT)) {
        travelBuddiesStore.upsertProfile({
          userId: BOT,
          username: 'azraq_official',
          displayName: 'Azraq Trips',
          avatarUrl: '/apple-touch-icon.png',
          languages: ['English'],
          travelInterests: [],
          travelStyles: [],
          destinationsVisited: [],
          isPrivate: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }

      const listRes = await fetch(`${baseUrl}/api/travel-buddies/profiles?limit=50`);
      const listData = await listRes.json();
      expect(listRes.status).toBe(200);
      expect(listData.profiles.some((p: any) => p.userId === BOT)).toBe(false);

      // Direct profile lookup still works
      const directRes = await fetch(`${baseUrl}/api/travel-buddies/profiles/${BOT}`);
      expect(directRes.status).toBe(200);
    });
  });
});
