import React, { useEffect, useMemo, useState } from "react";
import { buddySuggestions, type ApiProfile } from "../../lib/communityApi";
import { COMMUNITY_TRAVELERS } from "../../data/communityTravelers";
import { UserAvatar } from "../UserAvatar";

const PAGE_SIZE = 6;

function fallbackProfiles(): ApiProfile[] {
  return COMMUNITY_TRAVELERS.map((t) => ({
    userId: t.userId,
    username: t.username,
    displayName: t.displayName,
    avatarUrl: t.avatarUrl,
    coverUrl: t.coverUrl,
    bio: t.bio,
    homeCity: t.homeCity,
    languages: t.languages,
    travelInterests: t.travelInterests,
    travelStyles: t.travelStyles,
    destinationsVisited: t.destinationsVisited,
    isPrivate: false,
    createdAt: t.createdAt,
    followersCount: 0,
    followingCount: 0,
    isFollowing: false,
  }));
}

export const PeopleSuggestions: React.FC<{ profile: (id: string) => void }> = ({ profile }) => {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<Awaited<ReturnType<typeof buddySuggestions>>>();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let live = true;
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const result = await buddySuggestions(offset);
        if (live) {
          if (result) setPage(result);
          setLoaded(true);
        }
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      live = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [offset]);

  const { visibleProfiles, nextOffset } = useMemo(() => {
    const apiProfiles = page?.profiles ?? [];
    if (apiProfiles.length > 0) {
      return {
        visibleProfiles: apiProfiles,
        nextOffset: page?.nextOffset ?? 0,
      };
    }
    if (!loaded) {
      return { visibleProfiles: [] as ApiProfile[], nextOffset: 0 };
    }
    // Seamless offline / cold-start fallback using the same authentic profile list
    const all = fallbackProfiles();
    const start = offset < all.length ? offset : 0;
    const slice = all.slice(start, start + PAGE_SIZE);
    const next = start + slice.length < all.length ? start + slice.length : 0;
    return { visibleProfiles: slice, nextOffset: next };
  }, [page, loaded, offset]);

  const hasMore = offset > 0 || nextOffset > 0;

  return (
    <section aria-label="Travelers to discover" className="bg-white border border-line rounded-2xl p-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-sm text-ink">Travelers to discover</h2>
        {hasMore && (
          <button
            type="button"
            className="text-sea font-semibold text-sm min-h-11 px-2 cursor-pointer"
            onClick={() => setOffset(nextOffset)}
          >
            {nextOffset > 0 ? "Show more" : "Newest"}
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
        {visibleProfiles.map((p) => {
          const shortCity = p.homeCity ? p.homeCity.split(",")[0].trim() : "";
          const subtitle = [shortCity, p.travelStyles?.[0] || p.travelInterests?.[0]]
            .filter(Boolean)
            .join(" · ");

          return (
            <button
              key={p.userId}
              type="button"
              onClick={() => profile(p.userId)}
              className="min-w-0 min-h-11 flex items-center gap-2.5 rounded-xl bg-mist px-2.5 py-2 text-left hover:bg-sky-100 transition-colors cursor-pointer"
            >
              <UserAvatar name={p.displayName} photoURL={p.avatarUrl} size="sm" />
              <span className="min-w-0 flex flex-col">
                <span className="truncate text-sm font-semibold text-ink leading-tight">
                  {p.displayName}
                </span>
                {subtitle && (
                  <span className="truncate text-xs text-muted leading-tight mt-0.5">
                    {subtitle}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
