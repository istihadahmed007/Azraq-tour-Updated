import { it, expect, vi } from "vitest";
import {
  BOT,
  dueSlots,
  priceFrom,
  publish,
  renderPoster,
  edition,
} from "../../server/buddyPublisher";
import sharp from "sharp";

it("publishes three times per Dhaka calendar day and skips completed slots", async () => {
  const midnight = Date.parse("2026-12-19T00:00:00+06:00");
  const hours = (h: number) => midnight + h * 3600000;
  expect(
    [7, 8, 13, 14, 19, 20, 23].map((h) => dueSlots(hours(h)).length),
  ).toEqual([0, 1, 1, 2, 2, 3, 3]);
  let profile: any,
    last = "";
  const posts: any[] = [];
  const store = {
    getProfile: () => profile,
    isUsernameTaken: () => false,
    upsertProfile: (p: any) => (profile = p),
    lastEdition: () => last,
    publishEdition: (key: string, p: any) => {
      last = key;
      posts.push(p);
    },
  } as any;
  const quote = vi.fn(async () => undefined);
  for (const h of [8, 8, 21, 22, 24, 31, 32])
    await publish(hours(h), store, quote);
  expect(posts).toHaveLength(4);
  expect(quote).toHaveBeenCalledTimes(2);
  expect(profile.userId).toBe(BOT);
  const originalBio = profile.bio;
  expect(originalBio).not.toMatch(/automated|bot/i);
  profile.bio = "Official automated updates from Azraq Trips.";
  await publish(hours(32), store, quote);
  expect(profile.bio).toBe(originalBio);
  expect(new Set(posts.map((p) => p.id)).size).toBe(4);
  for (const p of posts.slice(0, 3)) {
    expect(p.caption).not.toContain("USD");
    const meta = await sharp(await renderPoster(p)).metadata();
    expect([meta.width, meta.height]).toEqual([1120, 700]);
  }
}, 20000);
it("only quotes matching one-way cached prices with a currency", async () => {
  const x = {
    origin: "DAC",
    destination: "BKK",
    departure_at: "2027-01-09T10:00:00",
    price: 195,
  };
  const result = {
    success: true,
    currency: "usd",
    data: [x, { ...x, price: 2, return_at: "2027-02-01" }],
  };
  expect(priceFrom(result, "BKK", "2027-01-09")).toBe(195);
  expect(priceFrom(result, "DXB", "2027-01-09")).toBeUndefined();
  expect(
    priceFrom({ ...result, currency: "eur" }, "BKK", "2027-01-09"),
  ).toBeUndefined();
  expect(priceFrom(result, "BKK", "2027-01-08")).toBeUndefined();
  const item = await edition(
    dueSlots(Date.parse("2026-12-19T04:00:00Z"))[0],
    async () => 195,
  );
  expect(item.caption).toContain("USD 195 in Aviasales cached results");
});
