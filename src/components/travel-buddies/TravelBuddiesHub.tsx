import { Home, Clapperboard, Search } from "lucide-react";
import {
  publicBuddies,
  apiGetFollowing,
  apiGetMyProfile,
  apiGetPosts,
  ApiProfile,
} from "../../lib/communityApi";
import {
  AVAILABLE_DESTINATIONS,
  AVAILABLE_TRAVEL_STYLES,
} from "../../lib/travelBuddyQueries";
import { ALL_DESTINATIONS } from "../../data/destinationsData";
import { COMMUNITY_TRAVELERS } from "../../data/communityTravelers";
import { filterPlans, commonPreferences } from "../../lib/buddyDiscovery";
import "./discovery.css";

import { UserAvatar } from "../UserAvatar";
import "../planner-dashboard.css";
import React, { useState, useEffect, useCallback } from "react";
import {
  Compass,
  User,
  MessageSquare,
  Bookmark,
  Bell,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  MapPin,
  Users,
  DollarSign,
  ArrowRight,
  Sparkles,
  Lock,
  Globe,
  RefreshCw,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavbar } from "../../context/NavbarContext";
import { SEOHead } from "../SEOHead";
import { TravelBuddiesFeed } from "./TravelBuddiesFeed";
import { GroupTripsView } from "./GroupTripsView";
import { TravelBuddyMessagesView } from "./TravelBuddyMessagesView";
import { TravelBuddyProfileView } from "./TravelBuddyProfileView";
import { SocialNotificationsView } from "./SocialNotificationsView";
import { CommunityModerationView } from "./CommunityModerationView";
import { CreatePostModal } from "./CreatePostModal";
import {
  apiGetTrips,
  apiGetSavedPosts,
  apiGetConversations,
  apiGetNotifications,
  hasActiveCommunitySession,
  ApiTrip,
  ApiPost,
} from "../../lib/communityApi";
import { PostCard } from "./PostCard";

const BuddyMap = React.lazy(() => import("./BuddyMap"));
export type CommunityTab =
  | "reels"
  | "discover"
  | "matches"
  | "network"
  | "feed"
  | "trips"
  | "messages"
  | "saved"
  | "notifications"
  | "profile"
  | "moderation";

interface TravelBuddiesHubProps {
  initialTab?: string;
  onSelectDestinationByName?: (name: string) => void;
  onNavigateToProfile?: () => void;
}

export const TravelBuddiesHub: React.FC<TravelBuddiesHubProps> = ({
  initialTab = "feed",
  onSelectDestinationByName,
  onNavigateToProfile,
}) => {
  const { user, isGuest, openAuthModal, logout, showToast } = useAuth();
  const { navbarHeight } = useNavbar();

  // Normalize legacy tab names & URL deep links (?user=, ?trip=, ?chat=, ?post=)
  const initialQuery = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const initialUserParam = initialQuery.get("user");
  const initialTripParam = initialQuery.get("trip");
  const initialChatParam = initialQuery.get("chat");
  const hasPostParam = initialQuery.has("post");

  const normalizedInitialTab: CommunityTab =
    initialUserParam
      ? "profile"
      : initialChatParam
        ? "messages"
        : initialTripParam
          ? "trips"
          : initialTab === "discover" && !hasPostParam
            ? "discover"
            : initialTab === "stories"
              ? "feed"
              : initialTab === "profile"
                ? "profile"
                : initialTab === "trips"
                  ? "trips"
                  : initialTab === "messages"
                    ? "messages"
                    : initialTab === "notifications"
                      ? "notifications"
                      : initialTab === "moderation"
                        ? "moderation"
                        : "feed";

  const [activeTab, setActiveTab] =
    useState<CommunityTab>(normalizedInitialTab);
  const [selectedProfileUserId, setSelectedProfileUserId] = useState<
    string | null
  >(initialUserParam);
  const [activeChatId, setActiveChatId] = useState<string | undefined>(
    initialChatParam || undefined,
  );
  const [focusedTripId, setFocusedTripId] = useState<string | undefined>(
    initialTripParam || undefined,
  );

  // Counters
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(0);

  // Discovery data
  const [upcomingTrips, setUpcomingTrips] = useState<ApiTrip[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState<boolean>(true);

  // Modals
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  const isAdmin =
    user?.role === "admin" || user?.role === "owner" || user?.isAdmin === true;

  // Poll private counters only when an active server session exists and tab is visible
  const loadSidebarAndStats = useCallback(async () => {
    if (!user || isGuest || !hasActiveCommunitySession()) return;
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    try {
      const [convs, notifs] = await Promise.all([
        apiGetConversations(),
        apiGetNotifications(),
      ]);
      const totalUnreadMsgs = convs.reduce(
        (sum, c) => sum + (c.unreadCount || 0),
        0,
      );
      setUnreadMessagesCount(totalUnreadMsgs);
      setUnreadNotifsCount(notifs.unreadCount || 0);
    } catch {}
  }, [user, isGuest]);

  useEffect(() => {
    if (!user || isGuest || !hasActiveCommunitySession()) return;
    loadSidebarAndStats();
    const interval = setInterval(() => {
      if (!hasActiveCommunitySession()) return;
      loadSidebarAndStats();
    }, 15000);
    return () => clearInterval(interval);
  }, [user, isGuest, loadSidebarAndStats]);

  const handleStartChatWithUser = (convId: string) => {
    setActiveChatId(convId);
    setActiveTab("messages");
    setSelectedProfileUserId(null);
  };

  const signed = !!user && !isGuest;
  const [people, setPeople] = useState<ApiProfile[]>([]);
  const [mine, setMine] = useState<ApiProfile>();
  const [failed, setFailed] = useState(false);
  const [reload, retry] = useState(0);
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [style, setStyle] = useState("");
  const [expanded, expand] = useState(false);
  const [map, showMap] = useState(false);
  const [trip, setTrip] = useState<ApiTrip>();
  const [create, setCreate] = useState(false);
  const [feedKey, refreshFeed] = useState(0);
  const [previous, remember] = useState<CommunityTab>("discover");
  const results = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !["discover", "matches", "network", "feed", "reels", "saved"].includes(
        activeTab,
      )
    )
      return;
    let live = true;
    setIsLoadingTrips(true);
    setFailed(false);
    Promise.all([
      activeTab === "network" && user
        ? apiGetFollowing(user.uid)
        : publicBuddies(),
      apiGetTrips({ upcomingOnly: true }),
      signed ? apiGetMyProfile() : undefined,
    ])
      .then(([profiles, plans, me]) => {
        if (!live) return;
        const eligible = profiles.filter(
          (p) =>
            p.userId !== user?.uid &&
            p.userId !== "azraq_official_id" &&
            !p.isPrivate &&
            !p.isBlocked &&
            !p.hasBlocked,
        );
        if (activeTab !== "network" && eligible.length === 0) {
          setPeople(
            COMMUNITY_TRAVELERS.map((t) => ({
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
            })),
          );
        } else {
          setPeople(eligible);
        }
        setUpcomingTrips(plans);
        setMine(me?.profile);
      })
      .catch(() => {
        if (live) setFailed(true);
      })
      .finally(() => {
        if (live) setIsLoadingTrips(false);
      });
    return () => {
      live = false;
    };
  }, [user?.uid, signed, reload, activeTab]);
  const go = (tab: CommunityTab, plan?: ApiTrip, creating = false) => {
    if (
      !signed &&
      (creating || !["discover", "reels", "feed", "trips"].includes(tab))
    )
      return openAuthModal("login");
    setTrip(plan);
    setFocusedTripId(plan?.id);
    setCreate(creating);
    setSelectedProfileUserId(null);
    setActiveChatId(undefined);
    setActiveTab(tab);
    expand(false);
    window.scrollTo(0, 0);
  };
  const handleViewUserProfile = (id: string) => {
    remember(activeTab);
    setCreate(false);
    setSelectedProfileUserId(id);
    setActiveTab("profile");
    window.scrollTo(0, 0);
  };
  const plans = filterPlans(upcomingTrips, city, date, style);
  const searching = !!(city.trim() || date || style);
  const searchingTrips = !!(city.trim() || date);
  const profiles = new Map<string, ApiProfile>(
    people.map((p) => [p.userId, p] as const),
  );
  for (const t of plans) {
    const p = t.organizer;
    if (
      p &&
      p.userId !== user?.uid &&
      !p.isPrivate &&
      !p.hasBlocked &&
      !p.isBlocked
    )
      profiles.set(p.userId, p);
  }
  const matches = Array.from(profiles.values())
    .map((p) => ({
      p,
      common: commonPreferences(mine, p),
      plan: plans.find((t) => t.organizerId === p.userId),
    }))
    .filter(({ p, common, plan }) =>
      activeTab === "network"
        ? p.isFollowing
        : activeTab === "matches"
          ? common.length > 0
          : !!plan ||
            (!searchingTrips && (!style || p.travelStyles.includes(style))),
    )
    .sort((a, b) => b.common.length - a.common.length);
  const tabs: [CommunityTab, string, typeof Compass, number?][] = [
    ["feed", "Feed", Home],
    ["discover", "Discover", Compass],
    ["reels", "Reels", Clapperboard],
    ["trips", "Trips", Calendar],

    ["matches", "Matches", Sparkles],
    ["network", "Network", Users],
    ["messages", "Messages", MessageSquare, unreadMessagesCount],
    ["profile", "Profile", User],
    ["saved", "Saved", Bookmark],
    ["notifications", "Alerts", Bell, unreadNotifsCount],
  ];
  if (isAdmin) tabs.push(["moderation", "Moderation", ShieldAlert]);
  const [mode, setMode] = useState<"post" | "story" | "reel">("post");
  const social = ["feed", "reels", "saved"].includes(activeTab);
  const compose = (kind: typeof mode) => {
    if (!signed) return openAuthModal("login");
    setMode(kind);
    setIsCreatePostOpen(true);
  };
  const discover = activeTab === "discover";
  const label = tabs.find((t) => t[0] === activeTab)?.[1];
  const jump = () =>
    requestAnimationFrame(() =>
      results.current?.scrollIntoView({ block: "start" }),
    );
  const reset = () => {
    setCity("");
    setStyle("");
    setDate("");
    expand(false);
  };
  const newTrip = () => go("trips", undefined, true);
  return (
    <div className="min-h-screen text-ink bg-[#f5f8fc]">
      <SEOHead
        title="Travel Buddies | Azraq Trips"
        description="Find travel companions, explore upcoming group trips and share stories with other travelers."
      />
      <div className="studio-page studio-social buddy-hub">
        {discover ? (
          <>
            <header className="buddy-hero">
              <div className="flex items-center gap-2 font-bold tracking-widest text-xs uppercase">
                <Compass size={17} /> Travel Buddies
              </div>
              <h1>Find your travel buddy</h1>
              <p>Meet people going your way. Plan your next trip together.</p>
              <button onClick={newTrip}>
                <Plus size={18} /> Create a trip
              </button>
            </header>
            <form
              className="buddy-search"
              onSubmit={(e) => {
                e.preventDefault();
                expand(true);
                jump();
              }}
            >
              <label>
                <span>
                  <MapPin size={16} />
                  Destination
                </span>
                <input
                  list="buddy-cities"
                  value={city}
                  placeholder="Where to?"
                  onChange={(e) => setCity(e.target.value)}
                />
                <datalist id="buddy-cities">
                  {AVAILABLE_DESTINATIONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </datalist>
              </label>
              <label>
                <span>
                  <Calendar size={16} />
                  Travel date
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label>
                <span>
                  <Compass size={16} />
                  Travel style
                </span>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="">Any style</option>
                  {AVAILABLE_TRAVEL_STYLES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <button className="buddy-action">
                <Search size={18} />
                Find buddies
              </button>
            </form>
          </>
        ) : (
          <header className="tb-title">
            <h1>Travel Buddies</h1>
            <button onClick={() => compose("post")}>
              <Plus size={19} />
              Create
            </button>
          </header>
        )}
        <div className={social ? "tb-layout" : ""}>
          <nav
            className={social ? "tb-rail" : "buddy-nav"}
            aria-label="Travel Buddies"
          >
            {social && (
              <button className="tb-me" onClick={() => go("profile")}>
                <UserAvatar
                  photoURL={user?.photoURL}
                  name={user?.fullName}
                  size="md"
                />
                <span>{signed ? user?.fullName : "Sign in"}</span>
              </button>
            )}
            {tabs.map(([key, title, Icon, count]) => (
              <button
                key={key}
                aria-current={key === activeTab ? "page" : undefined}
                onClick={() => {
                  if (key === "discover") reset();
                  go(key);
                }}
              >
                <Icon size={17} />
                {title}
                {!!count && <b>{count}</b>}
              </button>
            ))}
          </nav>
          <main
            ref={results}
            className={"space-y-6 min-w-0 " + (social ? "tb-center" : "")}
          >
            {["discover", "network", "matches"].includes(activeTab) &&
              (failed ? (
                <div className="buddy-empty" role="alert">
                  Community unavailable.{" "}
                  <button onClick={() => retry(reload + 1)}>Try again</button>
                </div>
              ) : isLoadingTrips ? (
                <div className="buddy-empty" role="status">
                  Finding travelers…
                </div>
              ) : (
                <>
                  <section>
                    <div className="flex justify-between items-center gap-2">
                      <h2>
                        {discover
                          ? searching
                            ? "Matching travelers"
                            : "Recommended buddies"
                          : activeTab === "network"
                            ? "People you follow"
                            : "Shared interests"}
                      </h2>
                      {discover && searching && (
                        <button className="buddy-link" onClick={reset}>
                          Clear filters
                        </button>
                      )}
                      {matches.length > 4 && (
                        <button
                          className="buddy-link"
                          onClick={() => expand(!expanded)}
                        >
                          {expanded ? "Show less" : "View all"}
                        </button>
                      )}
                    </div>
                    {activeTab === "matches" && (
                      <p className="mb-4">
                        Based on shared interests, travel styles and languages
                        in your profiles.
                      </p>
                    )}
                    <div className="buddy-grid">
                      {matches
                        .slice(0, expanded ? matches.length : 4)
                        .map(({ p, plan, common }) => (
                          <article key={p.userId} className="buddy-card">
                            <div className="buddy-cover">
                              {p.coverUrl && (
                                <img src={p.coverUrl} alt="" loading="lazy" />
                              )}
                            </div>
                            <div className="p-4 -mt-12 relative">
                              <UserAvatar
                                photoURL={p.avatarUrl}
                                name={p.displayName}
                                size="xl"
                                className="ring-4 ring-white"
                              />
                              <h3 className="font-bold text-lg mt-3 truncate">
                                {p.displayName}
                              </h3>
                              <p>
                                {plan
                                  ? plan.destination + " · " + plan.startDate
                                  : p.homeCity || "Traveler"}
                              </p>
                              <div className="text-sm my-3 text-blue-800">
                                {common.length
                                  ? "In common · " +
                                    common.slice(0, 3).join(" · ")
                                  : p.travelStyles.slice(0, 2).join(" · ")}
                              </div>
                              <button
                                className="buddy-link"
                                onClick={() => handleViewUserProfile(p.userId)}
                              >
                                View profile →
                              </button>
                            </div>
                          </article>
                        ))}
                    </div>
                    {!matches.length && (
                      <div className="buddy-empty">
                        <Users size={26} />
                        <strong>
                          {searching && discover
                            ? "No travelers match these filters yet."
                            : activeTab === "network"
                              ? "You’re not following anyone yet."
                              : activeTab === "matches"
                                ? "No shared preferences yet."
                                : "Meet your next travel companion"}
                        </strong>
                        {discover ? (
                          <>
                            <p>Add your interests or start a group trip.</p>
                            <div className="flex gap-4 flex-wrap justify-center">
                              <button onClick={() => go("profile")}>
                                My profile →
                              </button>
                              <button onClick={newTrip}>Create a trip →</button>
                            </div>
                          </>
                        ) : (
                          <button
                            onClick={() =>
                              go(
                                activeTab === "network"
                                  ? "discover"
                                  : "profile",
                              )
                            }
                          >
                            {activeTab === "network"
                              ? "Discover travelers"
                              : "Update your interests"}{" "}
                            →
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                  {discover && (
                    <>
                      <section className="buddy-strip">
                        <Sparkles />
                        <div className="flex-1">
                          <strong>Who travels like you?</strong>
                          <p>Compare travel styles, interests and languages.</p>
                        </div>
                        <button
                          className="buddy-action"
                          onClick={() => go("matches")}
                        >
                          Find my matches
                        </button>
                      </section>
                      <section>
                        <div className="flex justify-between items-center">
                          <h2>Upcoming trips</h2>
                          <button
                            onClick={() => go("trips")}
                            className="buddy-link"
                          >
                            All trips →
                          </button>
                        </div>
                        <div className="buddy-grid">
                          {plans.slice(0, 4).map((t) => (
                            <article key={t.id} className="buddy-card">
                              <img
                                className="h-32 w-full object-cover"
                                alt=""
                                loading="lazy"
                                src={
                                  ALL_DESTINATIONS.find(
                                    (d) => d.name === t.destination,
                                  )?.thumbnailUrl ||
                                  "/images/hero/coast-mobile.webp"
                                }
                              />
                              <div className="p-4">
                                <strong>{t.destination}</strong>
                                <p>{t.title}</p>
                                <p>
                                  {t.startDate} – {t.endDate}
                                </p>
                                <p>{t.availableSpaces} spots open</p>
                                <button
                                  className="buddy-link"
                                  onClick={() => go("trips", t)}
                                >
                                  View trip →
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                        {!plans.length && (
                          <div className="buddy-empty">
                            No open trips{" "}
                            {searching ? "match your search" : "yet"}.{" "}
                            <button onClick={newTrip}>
                              Start a group trip →
                            </button>
                          </div>
                        )}
                      </section>
                      <section className="buddy-card p-5">
                        <button
                          className="flex items-center gap-3 font-bold w-full"
                          aria-expanded={map}
                          onClick={() => showMap(!map)}
                        >
                          <Globe />
                          Explore destinations{" "}
                          <span className="ml-auto">{map ? "−" : "+"}</span>
                        </button>
                        {map && (
                          <>
                            <p className="mb-3">
                              Blue markers show open trips. Select a destination
                              to find hosts.
                            </p>
                            <React.Suspense fallback="Loading map…">
                              <BuddyMap
                                places={filterPlans(
                                  upcomingTrips,
                                  "",
                                  "",
                                  "",
                                ).map((t) => t.destination)}
                                select={(s) => {
                                  reset();
                                  setCity(s);
                                  jump();
                                }}
                              />
                            </React.Suspense>
                          </>
                        )}
                      </section>
                    </>
                  )}
                </>
              ))}
            {social && (
              <TravelBuddiesFeed
                key={activeTab + feedKey}
                compose={compose}
                profile={handleViewUserProfile}
                saved={activeTab === "saved"}
                reels={activeTab === "reels"}
                discover={() => go("discover")}
              />
            )}
            {/* When Tab is COMPANION TRIPS */}
            {activeTab === "trips" && (
              <GroupTripsView
                create={create}
                destinationFilter={trip?.destination}
                focusTrip={trip?.id || focusedTripId}
                onNavigateToUserProfile={handleViewUserProfile}
              />
            )}

            {/* When Tab is PRIVATE MESSAGING */}
            {activeTab === "messages" && (
              <TravelBuddyMessagesView
                initialConversationId={activeChatId}
                onNavigateToUserProfile={handleViewUserProfile}
              />
            )}

            {/* When Tab is NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <SocialNotificationsView
                onUnreadChange={setUnreadNotifsCount}
                onSelectNotificationLink={(url) => {
                  if (url.includes("chat=")) {
                    const match = url.match(/chat=([^&]+)/);
                    if (match) handleStartChatWithUser(decodeURIComponent(match[1]));
                  } else if (url.includes("trip=")) {
                    const match = url.match(/trip=([^&]+)/);
                    setFocusedTripId(match ? decodeURIComponent(match[1]) : undefined);
                    setActiveTab("trips");
                  } else if (url.includes("user=")) {
                    const match = url.match(/user=([^&]+)/);
                    if (match) handleViewUserProfile(decodeURIComponent(match[1]));
                  } else if (url.includes("post=")) {
                    const match = url.match(/post=([^&]+)/);
                    if (match && typeof window !== "undefined") {
                      const nextUrl = new URL(window.location.href);
                      nextUrl.searchParams.set("post", decodeURIComponent(match[1]));
                      window.history.replaceState(window.history.state, "", nextUrl);
                      refreshFeed((k) => k + 1);
                    }
                    setActiveTab("feed");
                  } else {
                    setActiveTab("feed");
                  }
                }}
              />
            )}

            {/* When Tab is USER PROFILE */}
            {activeTab === "profile" && (
              <TravelBuddyProfileView
                userId={selectedProfileUserId || undefined}
                onStartChat={handleStartChatWithUser}
                onSelectProfile={handleViewUserProfile}
                onClose={() => {
                  setSelectedProfileUserId(null);
                  setActiveTab(selectedProfileUserId ? previous : "discover");
                }}
              />
            )}

            {/* When Tab is MODERATION (Admin only) */}
            {activeTab === "moderation" && isAdmin && (
              <CommunityModerationView />
            )}

            <details className="buddy-card p-5">
              <summary className="cursor-pointer font-bold">
                Safety & community guidelines
              </summary>
              <p className="mt-3">
                Meet in public first. Keep passport details and private
                addresses out of posts. Never transfer money to strangers.
                Report suspicious posts and block unwanted contacts.
              </p>
            </details>
          </main>
          {social && (
            <aside className="tb-side">
              <section>
                <h2>Meet travelers</h2>
                <button onClick={() => go("discover")}>
                  <Compass size={18} />
                  Discover travelers →
                </button>
                <button onClick={() => go("matches")}>
                  <Sparkles size={18} />
                  Find my matches
                </button>
              </section>
              <section>
                <h2>Group trips</h2>
                {upcomingTrips.slice(0, 3).map((t) => (
                  <button key={t.id} onClick={() => go("trips", t)}>
                    {t.destination} · {t.startDate}
                  </button>
                ))}
                <button onClick={newTrip}>
                  <Plus size={18} />
                  Plan a group trip
                </button>
              </section>
            </aside>
          )}
        </div>
      </div>
      {/* Post Creator Modal */}
      <CreatePostModal
        mode={mode}
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onPostCreated={(postId) => {
          showToast(mode === "story" ? "Story published for 24 hours." :
            mode === "reel" ? "Reel published." : "Post published.", "success");
          const url = new URL(window.location.href);
          if (mode === "post") {
            url.searchParams.set("post", postId);
            history.replaceState(history.state, "", url);
          } else if (url.searchParams.has("post")) {
            url.searchParams.delete("post");
            history.replaceState(history.state, "", url);
          }
          window.scrollTo(0, 0);
          refreshFeed((k) => k + 1);
          setIsCreatePostOpen(false);
          setActiveTab(mode === "reel" ? "reels" : "feed");
        }}
      />
    </div>
  );
};
