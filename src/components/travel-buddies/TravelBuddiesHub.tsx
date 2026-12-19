import { recordPartnerEvent } from '../../data/agencyConfig';
import { HOTEL_SITE } from '../../utils/hotelSearch';
import { UserAvatar } from '../UserAvatar';
import '../planner-dashboard.css';
import React, { useState, useEffect, useCallback } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavbar } from '../../context/NavbarContext';
import { SEOHead } from '../SEOHead';
import { TravelBuddiesFeed } from './TravelBuddiesFeed';
import { GroupTripsView } from './GroupTripsView';
import { TravelBuddyMessagesView } from './TravelBuddyMessagesView';
import { TravelBuddyProfileView } from './TravelBuddyProfileView';
import { SocialNotificationsView } from './SocialNotificationsView';
import { CommunityModerationView } from './CommunityModerationView';
import { CreatePostModal } from './CreatePostModal';
import {
  apiGetTrips,
  apiGetSavedPosts,
  apiGetConversations,
  apiGetNotifications,
  ApiTrip,
  ApiPost,
} from '../../lib/communityApi';
import { PostCard } from './PostCard';

export type CommunityTab =
  | 'feed'
  | 'trips'
  | 'messages'
  | 'saved'
  | 'notifications'
  | 'profile'
  | 'moderation';

interface TravelBuddiesHubProps {
  initialTab?: string;
  onSelectDestinationByName?: (name: string) => void;
  onNavigateToProfile?: () => void;
}

export const TravelBuddiesHub: React.FC<TravelBuddiesHubProps> = ({
  initialTab = 'feed',
  onSelectDestinationByName,
  onNavigateToProfile,
}) => {
  const { user, isGuest, openAuthModal, logout, showToast } = useAuth();
  const { navbarHeight } = useNavbar();

  // Normalize legacy tab names
  const normalizedInitialTab: CommunityTab =
    initialTab === 'stories' ? 'feed' :
    initialTab === 'profile' ? 'profile' :
    initialTab === 'trips' ? 'trips' :
    initialTab === 'messages' ? 'messages' :
    initialTab === 'notifications' ? 'notifications' :
    initialTab === 'moderation' ? 'moderation' :
    'feed';

  const [activeTab, setActiveTab] = useState<CommunityTab>(normalizedInitialTab);
  const [selectedProfileUserId, setSelectedProfileUserId] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | undefined>(undefined);

  // Counters
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(0);

  // Right sidebar data
  const [upcomingTrips, setUpcomingTrips] = useState<ApiTrip[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState<boolean>(true);

  // Saved Posts Tab State
  const [savedPosts, setSavedPosts] = useState<ApiPost[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState<boolean>(false);

  // Modals
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  const isAdmin = user?.role === 'admin' || user?.role === 'owner' || user?.isAdmin === true;

  // Poll counters and upcoming companion trips
  const loadSidebarAndStats = useCallback(async () => {
    try {
      // 1. Live upcoming trips for right column with stable record ID deduplication
      const tripsData = await apiGetTrips({ upcomingOnly: true });
      const uniqueTrips = Array.from(new Map(tripsData.map((t) => [t.id, t])).values());
      setUpcomingTrips(uniqueTrips.slice(0, 3));
    } catch {
      setUpcomingTrips([]);
    } finally {
      setIsLoadingTrips(false);
    }

    if (user && !isGuest) {
      try {
        const [convs, notifs] = await Promise.all([
          apiGetConversations(),
          apiGetNotifications(),
        ]);
        const totalUnreadMsgs = convs.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
        setUnreadMessagesCount(totalUnreadMsgs);
        setUnreadNotifsCount(notifs.unreadCount || 0);
      } catch {}
    }
  }, [user, isGuest]);

  useEffect(() => {
    loadSidebarAndStats();
    const interval = setInterval(loadSidebarAndStats, 15000);
    return () => clearInterval(interval);
  }, [loadSidebarAndStats]);

  // Load saved posts if tab active
  useEffect(() => {
    if (activeTab === 'saved') {
      setIsLoadingSaved(true);
      apiGetSavedPosts()
        .then((posts) => setSavedPosts(posts))
        .finally(() => setIsLoadingSaved(false));
    }
  }, [activeTab]);

  const handleStartChatWithUser = (convId: string) => {
    setActiveChatId(convId);
    setActiveTab('messages');
    setSelectedProfileUserId(null);
  };

  const handleViewUserProfile = (uid: string) => {
    setSelectedProfileUserId(uid);
    setActiveTab('profile');
  };

  return (
    <div className="min-h-screen text-ink">
      <SEOHead
        title="Travel Buddies — Social Community | Azraq Trips"
        description="Connect with authentic verified travelers across Bangladesh and the globe. Plan companion trips, share visual travel stories, and coordinate group departures safely."
      />

      <div className="studio-page studio-social">
        <header className="studio-title">
          <div>
            <div className="studio-label"><Compass size={16}/> AZRAQ TRIPS</div>
            <h1>Travel Buddies</h1>
          </div>
        </header>
      <nav aria-label="Travel Buddies" className="lg:hidden mb-5 rounded-2xl bg-white backdrop-blur-xl border border-line px-2 py-1.5 flex items-center justify-around shadow-studio">
        <button
          onClick={() => {
            setSelectedProfileUserId(null);
            setActiveTab('feed');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] rounded-xl transition-colors ${
            activeTab === 'feed' ? 'text-sea' : 'text-muted hover:text-ink'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-xs font-semibold mt-0.5">Feed</span>
        </button>

        <button
          onClick={() => {
            setSelectedProfileUserId(null);
            setActiveTab('trips');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] rounded-xl transition-colors ${
            activeTab === 'trips' ? 'text-sea' : 'text-muted hover:text-ink'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-xs font-semibold mt-0.5">Trips</span>
        </button>

        {/* Center Create Action Button */}
        <button
          onClick={() => {
            if (!user || isGuest) {
              openAuthModal('login');
            } else {
              setIsCreatePostOpen(true);
            }
          }}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-tr from-sea to-teal-600 text-white shadow-studio shadow-teal-700/10 active:scale-95 transition-transform border-2 border-line"
          title="Share Story"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={() => {
            if (!user || isGuest) {
              openAuthModal('login');
              return;
            }
            setSelectedProfileUserId(null);
            setActiveTab('messages');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] rounded-xl relative transition-colors ${
            activeTab === 'messages' ? 'text-sea' : 'text-muted hover:text-ink'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          <span className="text-xs font-semibold mt-0.5">Chat</span>
          {unreadMessagesCount > 0 && (
            <span className="absolute top-1 right-2 w-4 h-4 bg-[#17BEBB] text-[#071A33] text-[9px] font-bold rounded-full flex items-center justify-center">
              {unreadMessagesCount}
            </span>
          )}
        </button>

        <button
          onClick={() => {
            if (!user || isGuest) {
              openAuthModal('login');
              return;
            }
            setSelectedProfileUserId(user.uid);
            setActiveTab('profile');
          }}
          className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] rounded-xl relative transition-colors ${
            activeTab === 'profile' ? 'text-sea' : 'text-muted hover:text-ink'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-xs font-semibold mt-0.5">Profile</span>
          {unreadNotifsCount > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 bg-amber-400 rounded-full" />
          )}
        </button>
      </nav>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ================================================================= */}
          {/* LEFT COLUMN: Community Navigation & Safety Guidelines (Desktop)    */}
          {/* ================================================================= */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-[calc(var(--navbar-height)+1rem)] space-y-5">
            {/* Branding Card */}
            <div className="bg-white border border-line rounded-3xl p-5 shadow-studio backdrop-blur-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-sea to-teal-600 flex items-center justify-center text-white shadow-studio shadow-[#0047BA]/30">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-extrabold text-ink text-base leading-tight">Community</h2>
                  <p className="text-xs text-sea font-semibold">Travel Buddies</p>
                </div>
              </div>

              {/* Navigation Items */}
              <nav className="space-y-1 text-sm font-semibold">
                <button
                  onClick={() => {
                    setSelectedProfileUserId(null);
                    setActiveTab('feed');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                    activeTab === 'feed'
                      ? 'bg-sea text-white shadow-studio'
                      : 'text-muted hover:text-ink hover:bg-teal-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Compass className="w-4 h-4" />
                    Community Feed
                  </span>
                </button>

                <button
                  onClick={() => {
                    setSelectedProfileUserId(null);
                    setActiveTab('trips');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                    activeTab === 'trips'
                      ? 'bg-sea text-white shadow-studio'
                      : 'text-muted hover:text-ink hover:bg-teal-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Users className="w-4 h-4" />
                    Companion Trips
                  </span>
                </button>

                <button
                  onClick={() => {
                    if (!user || isGuest) {
                      openAuthModal('login');
                      return;
                    }
                    setSelectedProfileUserId(null);
                    setActiveTab('messages');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                    activeTab === 'messages'
                      ? 'bg-sea text-white shadow-studio'
                      : 'text-muted hover:text-ink hover:bg-teal-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <MessageSquare className="w-4 h-4" />
                    Messages
                  </span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#17BEBB] text-[#071A33] text-xs font-bold">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    if (!user || isGuest) {
                      openAuthModal('login');
                      return;
                    }
                    setSelectedProfileUserId(null);
                    setActiveTab('saved');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                    activeTab === 'saved'
                      ? 'bg-sea text-white shadow-studio'
                      : 'text-muted hover:text-ink hover:bg-teal-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bookmark className="w-4 h-4" />
                    Saved Stories
                  </span>
                </button>

                <button
                  onClick={() => {
                    if (!user || isGuest) {
                      openAuthModal('login');
                      return;
                    }
                    setSelectedProfileUserId(null);
                    setActiveTab('notifications');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                    activeTab === 'notifications'
                      ? 'bg-sea text-white shadow-studio'
                      : 'text-muted hover:text-ink hover:bg-teal-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bell className="w-4 h-4" />
                    Notifications
                  </span>
                  {unreadNotifsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-xs font-bold">
                      {unreadNotifsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    if (!user || isGuest) {
                      openAuthModal('login');
                      return;
                    }
                    setSelectedProfileUserId(user.uid);
                    setActiveTab('profile');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                    activeTab === 'profile' && (!selectedProfileUserId || selectedProfileUserId === user?.uid)
                      ? 'bg-sea text-white shadow-studio'
                      : 'text-muted hover:text-ink hover:bg-teal-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <User className="w-4 h-4" />
                    My Profile
                  </span>
                </button>

                {isAdmin && (
                  <button
                    onClick={() => {
                      setSelectedProfileUserId(null);
                      setActiveTab('moderation');
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all ${
                      activeTab === 'moderation'
                        ? 'bg-amber-600 text-white shadow-studio'
                        : 'text-amber-700 hover:text-amber-700 hover:bg-amber-500/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-amber-700" />
                      Moderation
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-700 text-xs">Admin</span>
                  </button>
                )}
              </nav>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-line mt-4 space-y-2">
                <button
                  onClick={() => {
                    if (!user || isGuest) {
                      openAuthModal('login');
                    } else {
                      setIsCreatePostOpen(true);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-sea hover:bg-teal-800 text-white font-bold text-xs shadow-studio shadow-[#0047BA]/30 transition-transform active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Share Travel Story
                </button>

                <button
                  onClick={() => {
                    setSelectedProfileUserId(null);
                    setActiveTab('trips');
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-mist hover:bg-teal-50 text-ink hover:text-ink text-xs font-semibold border border-line transition-colors"
                >
                  <Compass className="w-4 h-4 text-sea" />
                  Plan a Companion Trip
                </button>
              </div>
            </div>

            {/* Safety Reminder Card */}
            <div className="p-4 bg-gradient-to-br from-white to-white border border-amber-500/20 rounded-3xl text-xs space-y-2">
              <div className="flex items-center gap-2 text-amber-700 font-bold">
                <ShieldCheck className="w-4 h-4" />
                Community Safety Promise
              </div>
              <p className="text-muted leading-relaxed text-xs">
                Always meet new travel companions in busy public places. Azraq Trips never exposes your personal phone number or email address to the public.
              </p>
            </div>
          </aside>

          {/* ================================================================= */}
          {/* CENTER COLUMN: Main Content Area (Feed, Trips, Messages, Profile) */}
          {/* ================================================================= */}
          <main className="min-w-0 lg:col-span-6 space-y-6 min-h-[600px]">
            {/* When Tab is FEED / STORIES */}
            {activeTab === 'feed' && (
              <div className="space-y-6">
                {/* Trigger box to write post */}
                <div className="p-4 bg-white border border-line rounded-3xl shadow-studio flex items-center gap-3">
                  <UserAvatar photoURL={user?.photoURL} name={user?.fullName} size="md" />
                  <button
                    onClick={() => {
                      if (!user || isGuest) {
                        openAuthModal('login');
                      } else {
                        setIsCreatePostOpen(true);
                      }
                    }}
                    className="flex-1 text-left px-4 py-3 rounded-2xl bg-mist hover:bg-teal-50 border border-line text-xs text-muted transition-colors"
                  >
                    Share your travel story, tips, or scenic photos...
                  </button>
                  <button
                    onClick={() => {
                      if (!user || isGuest) {
                        openAuthModal('login');
                      } else {
                        setIsCreatePostOpen(true);
                      }
                    }}
                    className="p-3 rounded-2xl bg-sea text-white hover:bg-teal-800 transition-colors"
                    title="Upload photo"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Feed Component */}
                <TravelBuddiesFeed
                  onSelectDestinationByName={onSelectDestinationByName}
                  onNavigateToProfile={() => setActiveTab('profile')}
                />
              </div>
            )}

            {/* When Tab is COMPANION TRIPS */}
            {activeTab === 'trips' && (
              <GroupTripsView onNavigateToUserProfile={handleViewUserProfile} />
            )}

            {/* When Tab is PRIVATE MESSAGING */}
            {activeTab === 'messages' && (
              <TravelBuddyMessagesView
                initialConversationId={activeChatId}
                onNavigateToUserProfile={handleViewUserProfile}
              />
            )}

            {/* When Tab is SAVED POSTS */}
            {activeTab === 'saved' && (
              <div className="bg-white border border-line rounded-3xl p-6 backdrop-blur-xl shadow-studio space-y-4">
                <div className="flex items-center gap-2 pb-4 border-b border-line">
                  <Bookmark className="w-5 h-5 text-sea" />
                  <h2 className="text-lg font-bold text-ink">Private Saved Stories</h2>
                </div>

                {isLoadingSaved ? (
                  <div className="py-12 text-center text-muted text-xs">Loading saved posts...</div>
                ) : savedPosts.length === 0 ? (
                  <div className="py-12 text-center text-muted text-xs flex flex-col items-center">
                    <Bookmark className="w-8 h-8 text-muted mb-2" />
                    <p className="font-semibold text-muted">No saved stories yet</p>
                    <p className="text-muted mt-1 max-w-xs">
                      Bookmark inspiring itineraries or photography tips from the feed to view them privately here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {savedPosts.map((post) => (
                      <div key={post.id} className="p-4 bg-mist border border-line rounded-2xl space-y-2">
                        {post.mediaUrls && post.mediaUrls.length > 0 && (
                          <img
                            src={post.mediaUrls[0]}
                            alt={post.caption}
                            className="w-full h-44 object-cover rounded-xl border border-line"
                          />
                        )}
                        <p className="text-xs text-ink">{post.caption}</p>
                        <div className="flex items-center justify-between text-xs text-muted pt-2 border-t border-line">
                          <span>By @{post.author?.username}</span>
                          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* When Tab is NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <SocialNotificationsView onSelectNotificationLink={(url) => {
                if (url.includes('chat=')) {
                  const match = url.match(/chat=([^&]+)/);
                  if (match) handleStartChatWithUser(match[1]);
                } else if (url.includes('trip=')) {
                  setActiveTab('trips');
                } else if (url.includes('user=')) {
                  const match = url.match(/user=([^&]+)/);
                  if (match) handleViewUserProfile(match[1]);
                } else {
                  setActiveTab('feed');
                }
              }} />
            )}

            {/* When Tab is USER PROFILE */}
            {activeTab === 'profile' && (
              <TravelBuddyProfileView
                userId={selectedProfileUserId || undefined}
                onStartChat={handleStartChatWithUser}
                onClose={() => {
                  setSelectedProfileUserId(null);
                  setActiveTab('feed');
                }}
              />
            )}

            {/* When Tab is MODERATION (Admin only) */}
            {activeTab === 'moderation' && isAdmin && (
              <CommunityModerationView />
            )}
          </main>

          {/* ================================================================= */}
          {/* RIGHT COLUMN: Real Upcoming Companion Trips & Live Handoff (Desktop)*/}
          {/* ================================================================= */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-[calc(var(--navbar-height)+1rem)] space-y-5">
            {/* Quick Traveler Account Status */}
            <div className="bg-white border border-line rounded-3xl p-5 shadow-studio backdrop-blur-xl">
              {user && !isGuest ? (
                <div className="flex items-center gap-3">
                  <UserAvatar photoURL={user?.photoURL} name={user?.fullName} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-ink text-xs truncate">{user.fullName || 'Traveler'}</p>
                    <p className="text-xs text-sea truncate">{user.email}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-xs font-bold text-ink">Join Azraq Travel Community</p>
                  <p className="text-xs text-muted">
                    Sign in to publish travel stories, connect with companions, and exchange private messages.
                  </p>
                  <button
                    onClick={() => openAuthModal('login')}
                    className="w-full py-2 bg-sea hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-md transition-transform active:scale-95"
                  >
                    Sign In / Register
                  </button>
                </div>
              )}
            </div>

            {/* Upcoming Companion Trips (Genuine Real Database Records) */}
            <div className="bg-white border border-line rounded-3xl p-5 shadow-studio backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-ink text-xs flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-sea" />
                  Upcoming Companion Trips
                </h3>
                <button
                  onClick={() => {
                    setSelectedProfileUserId(null);
                    setActiveTab('trips');
                  }}
                  className="text-xs text-sea hover:underline font-semibold"
                >
                  View All
                </button>
              </div>

              {isLoadingTrips ? (
                <div className="py-6 text-center text-muted text-xs">Loading trips...</div>
              ) : upcomingTrips.length === 0 ? (
                <div className="py-6 text-center text-muted text-xs">
                  <p>No upcoming companion trips.</p>
                  <button
                    onClick={() => {
                      setSelectedProfileUserId(null);
                      setActiveTab('trips');
                    }}
                    className="text-sea underline mt-1 block w-full"
                  >
                    Organize a trip
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {upcomingTrips.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => {
                        setSelectedProfileUserId(null);
                        setActiveTab('trips');
                      }}
                      className="p-3 bg-mist border border-line hover:border-line rounded-2xl cursor-pointer transition-all hover:bg-teal-50 group"
                    >
                      <div className="flex items-center justify-between text-xs text-sea font-bold">
                        <span className="truncate">{t.destination}</span>
                        <span className="text-xs text-emerald-700 font-semibold">
                          {t.availableSpaces} open spots
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-ink truncate mt-1 group-hover:text-sea transition-colors">
                        {t.title}
                      </h4>
                      <p className="text-xs text-muted mt-1">
                        {new Date(t.startDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        {t.budgetMax ? ` • ৳${t.budgetMax.toLocaleString()}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Travel Essentials & Flight Quick Handoff (Preserved Core Platform Integration) */}
            <div className="p-4 bg-gradient-to-br from-white to-white border border-line rounded-3xl text-xs space-y-2.5">
              <div className="flex items-center gap-1.5 text-ink font-bold">
                <Globe className="w-4 h-4 text-sea" />
                Azraq Travel Gateway
              </div>
              <p className="text-muted text-xs leading-relaxed">
                Coordinate flights and hotels for your companion trips directly with verified partner rates:
              </p>
              <div className="flex flex-col gap-1.5 pt-1">
                <a
                  href="https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2 rounded-xl bg-mist hover:bg-teal-50 text-ink hover:text-ink transition-colors"
                >
                  <span>Search Flights (BDT ৳)</span>
                  <ArrowRight className="w-3.5 h-3.5 text-sea" />
                </a>
                <a
                  href={HOTEL_SITE} onClick={() => recordPartnerEvent('hotel')}
                  className="flex items-center justify-between p-2 rounded-xl bg-mist hover:bg-teal-50 text-ink hover:text-ink transition-colors"
                >
                  <span>Book Hotels</span>
                  <ArrowRight className="w-3.5 h-3.5 text-sea" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ================================================================= */}

      {/* ================================================================= */}


      {/* Post Creator Modal */}
      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onPostCreated={() => {
          setIsCreatePostOpen(false);
          setActiveTab('feed');
        }}
      />
    </div>
  );
};
