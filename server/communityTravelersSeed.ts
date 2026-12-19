import {
  COMMUNITY_TRAVELERS,
  COMMUNITY_SEED_TRIPS,
  COMMUNITY_SEED_POSTS,
} from '../src/data/communityTravelers';
import {
  travelBuddiesStore,
  type TravelBuddiesStore,
} from './travelBuddiesStore';

const DAY_MS = 86400000;

function formatLocalDateOffset(baseMs: number, offsetDays: number): string {
  const dt = new Date(baseMs + offsetDays * DAY_MS + 6 * 3600000);
  return dt.toISOString().slice(0, 10);
}

/**
 * Ensures the baseline Bangladeshi traveler community profiles, upcoming trips,
 * and starter posts exist in the Travel Buddies store. Idempotent: never
 * overwrites existing profiles, trips, or posts.
 */
export function seedCommunityTravelers(
  store: TravelBuddiesStore = travelBuddiesStore,
  nowMs = Date.now(),
): { profilesAdded: number; tripsAdded: number; postsAdded: number } {
  let profilesAdded = 0;
  let tripsAdded = 0;
  let postsAdded = 0;

  for (const t of COMMUNITY_TRAVELERS) {
    if (!store.getProfile(t.userId) && !store.isUsernameTaken(t.username, t.userId)) {
      store.upsertProfile({
        userId: t.userId,
        username: t.username,
        displayName: t.displayName,
        avatarUrl: t.avatarUrl,
        coverUrl: t.coverUrl,
        bio: t.bio,
        homeCity: t.homeCity,
        languages: [...t.languages],
        travelInterests: [...t.travelInterests],
        travelStyles: [...t.travelStyles],
        destinationsVisited: [...t.destinationsVisited],
        isPrivate: false,
        createdAt: t.createdAt,
        updatedAt: t.createdAt,
      });
      profilesAdded++;
    }
  }

  for (const trip of COMMUNITY_SEED_TRIPS) {
    if (!store.getTrip(trip.id) && store.getProfile(trip.organizerId)) {
      const startDate = formatLocalDateOffset(nowMs, trip.offsetStartDays);
      const endDate = formatLocalDateOffset(nowMs, trip.offsetStartDays + trip.durationDays);
      const createdAt = new Date(nowMs - 3 * DAY_MS).toISOString();
      store.createTrip({
        id: trip.id,
        organizerId: trip.organizerId,
        title: trip.title,
        destination: trip.destination,
        startDate,
        endDate,
        budgetMin: trip.budgetMin,
        budgetMax: trip.budgetMax,
        currency: trip.currency,
        travelStyle: trip.travelStyle,
        interests: [...trip.interests],
        languages: [...trip.languages],
        maxTravelers: trip.maxTravelers,
        approvedTravelers: [trip.organizerId],
        status: 'open',
        description: trip.description,
        meetingNotes: trip.meetingNotes,
        createdAt,
        updatedAt: createdAt,
      });
      tripsAdded++;
    }
  }

  for (const post of COMMUNITY_SEED_POSTS) {
    if (!store.getPost(post.id) && store.getProfile(post.authorId)) {
      const createdAt = new Date(nowMs - post.hoursAgo * 3600000).toISOString();
      store.createPost({
        id: post.id,
        authorId: post.authorId,
        caption: post.caption,
        mediaUrls: [...post.mediaUrls],
        destination: post.destination,
        createdAt,
        updatedAt: createdAt,
        likesCount: 0,
        commentsCount: 0,
      });
      postsAdded++;
    }
  }

  return { profilesAdded, tripsAdded, postsAdded };
}
