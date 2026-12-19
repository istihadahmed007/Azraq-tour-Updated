import { it, expect } from "vitest";
import { commonPreferences, filterPlans } from "../lib/buddyDiscovery";
import type { ApiProfile, ApiTrip } from "../lib/communityApi";
const plan = {
  destination: "Bangkok",
  startDate: "2027-02-12",
  endDate: "2027-02-18",
  travelStyle: "Luxury",
  availableSpaces: 2,
  status: "open",
} as ApiTrip;
it("matches the destination, inclusive date and style together", () => {
  expect(filterPlans([plan], " BANG ", "2027-02-18", "Luxury")).toEqual([plan]);
  expect(filterPlans([plan], "Bali", "", "")).toEqual([]);
  expect(filterPlans([plan], "", "2027-02-19", "")).toEqual([]);
  expect(filterPlans([plan], "", "", "Family")).toEqual([]);
});
it("excludes unavailable trips", () => {
  expect(
    filterPlans(
      [
        { ...plan, availableSpaces: 0 },
        { ...plan, status: "cancelled" },
      ],
      "",
      "",
      "",
    ),
  ).toEqual([]);
});
it("only recommends explicitly shared preferences", () => {
  const p = {
    travelStyles: ["Family"],
    travelInterests: ["Food"],
    languages: ["English"],
  } as ApiProfile;
  expect(commonPreferences(undefined, p)).toEqual([]);
  expect(
    commonPreferences({ ...p, travelStyles: [], languages: ["Bangla"] }, p),
  ).toEqual(["Food"]);
});
