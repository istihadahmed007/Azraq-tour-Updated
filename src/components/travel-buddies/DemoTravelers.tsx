import React, { useEffect, useRef, useState } from "react";
import { MapPin, Compass, Globe, X } from "lucide-react";
import { COMMUNITY_TRAVELERS, type CommunityTravelerSeed } from "../../data/communityTravelers";
import { UserAvatar } from "../UserAvatar";

interface DemoTravelersProps {
  items?: CommunityTravelerSeed[];
  onSelectProfile?: (userId: string) => void;
}

export function DemoTravelers({ items, onSelectProfile }: DemoTravelersProps) {
  const list = items && items.length > 0 ? items : COMMUNITY_TRAVELERS.slice(0, 6);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const current = list[index] || list[0];

  // Safari fallback for light-dismiss when native closedby="any" is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };

    dialog.addEventListener("click", handleBackdropClick);
    return () => dialog.removeEventListener("click", handleBackdropClick);
  }, []);

  if (!current) return null;

  return (
    <>
      {list.map((p, i) => {
        const shortCity = p.homeCity.split(",")[0].trim();
        return (
          <button
            key={p.userId}
            type="button"
            aria-haspopup={onSelectProfile ? undefined : "dialog"}
            onClick={() => {
              if (onSelectProfile) {
                onSelectProfile(p.userId);
              } else {
                select(i);
                dialogRef.current?.showModal();
              }
            }}
            className="min-w-0 min-h-11 flex items-center gap-2.5 p-2 rounded-xl bg-mist hover:bg-sky-100 text-left transition-colors"
          >
            <UserAvatar name={p.displayName} photoURL={p.avatarUrl} size="sm" />
            <span className="min-w-0 flex flex-col">
              <span className="text-sm font-semibold leading-tight truncate text-ink">
                {p.displayName}
              </span>
              <span className="text-xs text-muted truncate">
                {shortCity} · {p.favoritePlace}
              </span>
            </span>
          </button>
        );
      })}
      <dialog
        ref={dialogRef}
        {...({ closedby: "any" } as any)}
        className="tb-dialog text-center"
        aria-labelledby="community-traveler-title"
      >
        <button
          type="button"
          aria-label="Close traveler profile"
          className="absolute top-2 right-2 grid place-items-center"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={20} />
        </button>
        <div className="flex flex-col items-center gap-2">
          <UserAvatar
            name={current.displayName}
            photoURL={current.avatarUrl}
            size="2xl"
            className="ring-2 ring-line shadow-sm"
          />
          <h2 id="community-traveler-title" className="text-xl font-bold text-ink mt-1">
            {current.displayName}
          </h2>
          <p className="text-xs font-semibold text-sea">@{current.username}</p>
          <p className="flex items-center gap-1 text-sm text-slate-600">
            <MapPin size={15} />
            {current.homeCity}
          </p>
          <p className="text-sm leading-relaxed my-2 text-ink">{current.bio}</p>
          <div className="bg-mist rounded-xl p-3 w-full text-xs text-left space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-ink">
              <Compass size={14} className="text-sea shrink-0" />
              <span>{current.travelStyles.join(" · ")}</span>
            </div>
            <div className="flex items-center gap-1.5 text-muted">
              <Globe size={14} className="text-sea shrink-0" />
              <span>Visited: {current.destinationsVisited.join(", ")}</span>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
