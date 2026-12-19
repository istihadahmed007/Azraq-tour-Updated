import type { ApiTrip, ApiProfile } from "./communityApi";
export function filterPlans(
  trips: ApiTrip[],
  city: string,
  date: string,
  style: string,
) {
  return trips
    .filter(
      (t) =>
        t.status === "open" &&
        t.availableSpaces > 0 &&
        t.destination.toLowerCase().includes(city.trim().toLowerCase()) &&
        (!date || (t.startDate <= date && t.endDate >= date)) &&
        (!style || t.travelStyle === style),
    )
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}
export function commonPreferences(a: ApiProfile | undefined, b: ApiProfile) {
  if (!a) return [];
  const tags = (p: ApiProfile) => [
    ...p.travelStyles,
    ...p.travelInterests,
    ...p.languages,
  ];
  const mine = new Set(tags(a).map((s) => s.toLowerCase()));
  return [...new Set(tags(b).filter((s) => mine.has(s.toLowerCase())))];
}
