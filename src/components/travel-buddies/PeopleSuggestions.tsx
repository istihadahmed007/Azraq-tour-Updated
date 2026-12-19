import { DemoTravelers } from "./DemoTravelers";
import React, { useEffect, useState } from "react";
import { buddySuggestions } from "../../lib/communityApi";
import { UserAvatar } from "../UserAvatar";

export const PeopleSuggestions: React.FC<{ profile: (id: string) => void }> = ({ profile }) => {
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<Awaited<ReturnType<typeof buddySuggestions>>>();

  useEffect(() => {
    let live = true;
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      const result = await buddySuggestions(offset);
      pending = false;
      if (live && result) setPage(result);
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

  return (
    <section aria-label="Travelers to discover" className="bg-white border border-line rounded-2xl p-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-sm">Travelers to discover</h2>
        {page && (offset > 0 || page.nextOffset > 0) && (
          <button className="text-sea font-semibold text-sm min-h-11 px-2"
            onClick={() => setOffset(page.nextOffset)}>
            {page.nextOffset ? "Show more" : "Newest"}
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 mt-2">
        {page?.profiles.map(p => (
          <button key={p.userId} onClick={() => profile(p.userId)}
            className="min-w-0 min-h-11 flex items-center gap-2 rounded-xl bg-mist px-2 text-left hover:bg-sky-100">
            <UserAvatar name={p.displayName} photoURL={p.avatarUrl} size="sm" />
            <span className="truncate text-sm font-semibold">{p.displayName}</span>
          </button>
        ))}
        <DemoTravelers />
      </div>
    </section>
  );
}
