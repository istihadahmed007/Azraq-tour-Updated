import { PeopleSuggestions } from "./PeopleSuggestions";
import React, { useState, useRef, useEffect } from "react";
import {
  apiGetPosts,
  apiGetPost,
  ApiPost,
  apiGetSavedPosts,
} from "../../lib/communityApi";
import type { Post } from "../../lib/types";
import { useAuth } from "../../context/AuthContext";
import { PostCard } from "./PostCard";
import { PostCommentsModal } from "./PostCommentsModal";
import { FeedSkeleton } from "./FeedSkeleton";
import { ImagePlus, Clapperboard, Plus, X, Users } from "lucide-react";
import { UserAvatar } from "../UserAvatar";
import type { Format } from "./CreatePostModal";

function display(p: ApiPost): Post {
  return {
    id: p.id,
    officialLink:p.officialLink,
    user_id: p.authorId,
    location: p.destination || "",
    caption: p.caption,
    media_urls: p.mediaUrls,
    created_at: p.createdAt,
    likes_count: p.likesCount,
    comments_count: p.commentsCount,
    is_approved: true,
    is_saved: p.isSaved,
    user_reaction: p.reaction || (p.isLiked ? "like" : null),
    profile: p.author
      ? {
          id: p.authorId,
          username: p.author.username,
          avatar_url: p.author.avatarUrl,
          full_name: p.author.displayName,
          created_at: p.author.createdAt,
        }
      : undefined,
  };
}
type Props = {
  compose: (mode: Format) => void;
  profile: (id: string) => void;
  reels: boolean;
  saved: boolean;
  discover: () => void;
};
export const TravelBuddiesFeed: React.FC<Props> = ({
  compose,
  profile,
  reels,
  saved,
  discover,
}) => {
  const { user, isGuest, openAuthModal } = useAuth();
  const [following, follow] = useState(false),
    [tag, filter] = useState("");
  const [items, set] = useState<ApiPost[]>([]),
    [stories, update] = useState<ApiPost[]>([]);
  const [missing,markMissing]=useState(false);
  const [focused, focus] = useState<ApiPost>();
  const [comments, open] = useState<Post | null>(null);
  const [busy, loading] = useState(true),
    [error, fail] = useState(false),
    [cursor, next] = useState<string>();
  const [attempt, retry] = useState(0);
  const last = useRef<HTMLButtonElement>(null);
  const home = !reels && !saved;
  const feed = reels ? "reels" : following ? "following" : "explore";
  const [link, linkTo] = useState(() =>
    home ? new URLSearchParams(location.search).get("post") : null,
  );
  useEffect(() => {
    let live = true;
    if (!home) return;
    function refresh() {
      apiGetPosts({ feed: "stories", limit: 50 }).then((r) => {
        if (live) update(r.posts);
      });
    }
    refresh();
    const timer = setInterval(refresh, 60000);
    if (link)
      apiGetPost(encodeURIComponent(link)).then((r) => {
        if(live){focus(r.post);markMissing(!r.post)}
      });
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [link, home, user?.uid]);
  useEffect(() => {
    if(focused)document.querySelector('.tb-focus')?.scrollIntoView({block:'nearest'});
    if (!focused?.expiresAt) return;
    const timer = setTimeout(
      () => {
        update(old=>old.filter(p=>p.id!==focused.id));
        focus(undefined);
        open(null);
      },
      Math.max(0, focused.expiresAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [focused?.id]);
  const generation = useRef(0);
  useEffect(() => {
    const id = ++generation.current;
    loading(true);
    fail(false);
    next(undefined);
    set([]);
    const request: Promise<{
      posts: ApiPost[];
      nextCursor?: string;
      error?: string;
    }> = saved
      ? apiGetSavedPosts().then((posts) => ({ posts })).catch(()=>({posts:[],error:"Loading failed"}))
      : apiGetPosts({ feed, tag });
    request.then((r) => {
      if (generation.current === id) {
        fail(!!r.error);
        set(r.posts);
        next(r.nextCursor);
        loading(false);
      }
    });
    return () => {
      generation.current++;
    };
  }, [feed, tag, attempt, user?.uid, saved]);
  async function more() {
    if (busy || !cursor) return;
    const id = generation.current;
    loading(true);
    const r = await apiGetPosts({ feed, tag, cursor });
    if (id !== generation.current) return;
    if (r.error) {
      fail(true);
    } else {
      set((old) => [
        ...old,
        ...r.posts.filter((p) => !old.some((o) => o.id === p.id)),
      ]);
      next(r.nextCursor);
    }
    loading(false);
  }
  useEffect(() => {
    if (!last.current || busy || error || !cursor) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) more();
    });
    obs.observe(last.current);
    return () => obs.disconnect();
  }, [cursor, busy, error]);
  function clear() {
    focus(undefined);
    linkTo(null);
    if (location.search.includes("post="))
      history.replaceState(history.state, "", location.pathname);
  }
  function remove(id: string) {
    set((old) => old.filter((p) => p.id !== id));
    update((old) => old.filter((p) => p.id !== id));
    clear();
  }
  function card(p: ApiPost) {
    const post = display(p);
    if (reels)
      post.media_urls = post.media_urls.filter((url) => url.endsWith(".mp4"));
    return (
      <PostCard
        key={p.id}
        post={post}
        onProfile={profile}
        temporary={!!p.expiresAt}
        onHashtagClick={(t) => {
          clear();
          filter(t);
        }}
        onOpenComments={open}
        onDeletePost={remove}
      />
    );
  }
  return (
    <div className="tb-stream">
      {home && (
        <>
          <section className="tb-stories" aria-label="Stories">
            <button onClick={() => compose("story")}>
              <span>
                <Plus />
              </span>
              Add story
            </button>
            {stories.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  focus(p);
                  linkTo(null);
                }}
              >
                <span>
                  <UserAvatar
                    photoURL={p.author?.avatarUrl}
                    name={p.author?.displayName}
                    size="lg"
                  />
                </span>
                <div className="truncate">{p.author?.displayName}</div>
              </button>
            ))}
            {!stories.length && (
              <div>
                <strong>Travel stories</strong>
                <p>Share a moment for 24 hours.</p>
              </div>
            )}
          </section>
          <section className="tb-compose">
            <button onClick={() => compose("post")}>
              <UserAvatar
                photoURL={user?.photoURL}
                name={user?.fullName}
                size="md"
              />
              <span>What's on your mind?</span>
            </button>
            <div>
              <button onClick={() => compose("post")}>
                <ImagePlus color="#087959" />
                Photo
              </button>
              <button onClick={() => compose("reel")}>
                <Clapperboard color="#8547d6" />
                Reel
              </button>
              <button onClick={discover}>
                <Users color="#0761de" />
                Buddies
              </button>
            </div>
          </section>
          <div className="tb-switch">
            {["Latest", "Following"].map((name, i) => (
              <button
                key={name}
                aria-pressed={following === !!i}
                onClick={() => {
                  if (i && (!user || isGuest)) return openAuthModal("login");
                  follow(!!i);
                  filter("");
                  clear();
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      {reels && (
        <button className="buddy-action" onClick={() => compose("reel")}>
          <Plus />
          Create reel
        </button>
      )}
      {home && !following && !tag && !link && (
        <PeopleSuggestions key={user?.uid || "guest"} profile={profile} />
      )}
      {tag && <button onClick={() => filter("")}>{tag} ×</button>}
      {focused && (
        <section className="tb-focus">
          <button onClick={clear}>
            <X size={16} />
            Close {focused.expiresAt ? "story" : "post"}
          </button>
          {card(focused)}
        </section>
      )}
      {link && missing && !focused && (
        <button onClick={clear}>Shared post unavailable · Dismiss</button>
      )}
      {error ? (
        <button onClick={() => retry((n) => n + 1)}>
          Couldn't load posts. Retry
        </button>
      ) : busy && !items.length ? (
        <FeedSkeleton />
      ) : !items.length && !focused ? (
        <section className="tb-welcome">
          <h2>
            {saved
              ? "No saved posts"
              : reels
                ? "Share your first reel"
                : following
                  ? "No updates from your network"
                  : tag
                    ? "No matching posts"
                    : "Start a conversation"}
          </h2>
          <p>
            {saved
              ? "Bookmark a post to find it here."
              : reels
                ? "Share a short MP4 from your travels."
                : following
                  ? "Discover people with similar interests."
                  : "Post a photo, share a travel tip or ask the community."}
          </p>
          <button
            onClick={() =>
              following ? discover() : compose(reels ? "reel" : "post")
            }
          >
            {following ? "Find people" : reels ? "Upload video" : "Create post"}{" "}
            →
          </button>
        </section>
      ) : (
        <div className={reels ? "tb-reels" : "space-y-4"}>
          {items.filter((p) => p.id !== focused?.id).map(card)}
          {cursor && (
            <button ref={last} disabled={busy} onClick={more}>
              {busy ? "Loading…" : "More posts"}
            </button>
          )}
        </div>
      )}
      <PostCommentsModal
        post={comments}
        isOpen={!!comments}
        onClose={() => open(null)}
        onCommentCountChange={(id, n) => {
          const fix = (p: ApiPost) =>
            p.id === id ? { ...p, commentsCount: n } : p;
          set((old) => old.map(fix));
          update((old) => old.map(fix));
          focus((p) => p && fix(p));
        }}
      />
    </div>
  );
};
