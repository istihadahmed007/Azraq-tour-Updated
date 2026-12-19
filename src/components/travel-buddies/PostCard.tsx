import React, { useState, useEffect } from 'react';
import { Post, ReactionType } from '../../lib/types';
import { useAuth } from '../../context/AuthContext';
import {apiToggleLike,apiToggleSave} from '../../lib/communityApi';
import { PostMedia } from './PostMedia';
import { ReactionBar } from './ReactionBar';
import { ShareMenu } from './ShareMenu';
import {
  MoreVertical,
  MapPin,
  CheckCircle2,
  Trash2,
  Flag,
  EyeOff,
  Copy,
} from 'lucide-react';
import { apiSubmitReport, apiDeletePost } from '../../lib/communityApi';

interface PostCardProps {
  onProfile?:(id:string)=>void; temporary?:boolean;
  post: Post;
  onHashtagClick?: (tag: string) => void;
  onDeletePost?: (postId: string) => void;
  onOpenComments?: (post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onHashtagClick,onProfile,temporary,
  onDeletePost,
  onOpenComments,
}) => {
  const { user, isGuest, openAuthModal, showToast } = useAuth();

  // Local state for optimistic reaction & save updates
  const [currentReaction, setCurrentReaction] = useState<ReactionType | null>(
    post.user_reaction || null
  );
  const [likesCount, setLikesCount] = useState<number>(post.likes_count || 0);
  const [commentsCount, setCommentsCount] = useState<number>(post.comments_count || 0);
  const [isSaved, setIsSaved] = useState<boolean>(post.is_saved || false);

  // Sync with incoming post changes
  useEffect(() => {
    setCurrentReaction(post.user_reaction || null);
    setLikesCount(post.likes_count || 0);
    setCommentsCount(post.comments_count || 0);
    setIsSaved(post.is_saved || false);
  }, [post.id, post.user_reaction, post.likes_count, post.comments_count, post.is_saved]);

  // Modals
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMenu(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [showMenu]);

  const isAuthor = Boolean(user && user.uid === post.user_id);
  const isAzraqOfficial = post.user_id === 'azraq_official_id';

  if (isHidden) return null;

  const handleReact = async (type: ReactionType) => {
    if (isGuest || !user) {
      openAuthModal('login');
      return;
    }

    const prevReaction = currentReaction;
    const prevCount = likesCount;

    // Optimistic calculation
    const isRemoving = currentReaction === type;
    const nextReaction = isRemoving ? null : type;
    const delta = isRemoving ? -1 : currentReaction ? 0 : 1;

    setCurrentReaction(nextReaction);
    setLikesCount((c) => Math.max(0, c + delta));

    try {
      const res=await apiToggleLike(post.id,type);
      if(!res.success)throw Error(res.error);
      setLikesCount(res.likesCount??prevCount);
      setCurrentReaction(res.liked?type:null);
    } catch (err) {
      // Rollback on failure
      setCurrentReaction(prevReaction);
      setLikesCount(prevCount);
      showToast('Could not update reaction.', 'error');
    }
  };

  const handleToggleSave = async () => {
    if (isGuest || !user) {
      openAuthModal('login');
      return;
    }

    const prevSaved = isSaved;
    setIsSaved(!prevSaved);


    try {
      const res=await apiToggleSave(post.id);
      if(!res.success)throw Error(res.error);
      setIsSaved(!!res.saved);
      showToast(res.saved?'Post saved':'Bookmark removed','info');
    } catch (err) {
      setIsSaved(prevSaved);showToast('Could not update bookmark','error');
    }
  };

  const handleCopyLink = () => {
    const postUrl = `${window.location.origin}/feed?post=${post.id}`;
    navigator.clipboard.writeText(postUrl);
    setShowMenu(false);
    showToast('Shareable post link copied to clipboard!', 'success');
  };

  // Render caption with clickable hashtags
  const renderCaptionWithHashtags = (text: string) => {
    const parts = text.split(/(#[a-zA-Z0-9_\u0980-\u09FF]+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#')) {
        return (
          <button
            key={index}
            onClick={() => onHashtagClick && onHashtagClick(part)}
            className="text-sea hover:text-sea font-semibold transition-colors cursor-pointer mr-1"
          >
            {part}
          </button>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Format relative timestamp
  const formatTimeAgo = (dateString: string) => {
    try {
      const diffMs = Date.now() - new Date(dateString).getTime();
      const diffMinutes = Math.floor(diffMs / 60000);
      if (diffMinutes < 1) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      const diffHours = Math.floor(diffMinutes / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'Recently';
    }
  };

  const authorAvatar =
    post.profile?.photoURL ||
    post.profile?.avatar_url ||
    (post as any).authorAvatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      post.profile?.username || post.profile?.full_name || 'traveler'
    )}`;

  const resolvedMediaUrls: string[] =
    Array.isArray(post.media_urls) && post.media_urls.length > 0
      ? post.media_urls
      : Array.isArray((post as any).mediaUrls) && (post as any).mediaUrls.length > 0
      ? (post as any).mediaUrls
      : (post as any).imageUrl
      ? [(post as any).imageUrl]
      : (post as any).image_url
      ? [(post as any).image_url]
      : [];

  const postType = (post as any).post_type || (post as any).postType || 'story';
  const tripDetails = (post as any).trip_details || (post as any).tripDetails;

  const renderTypeBadge = () => {
    switch (postType) {
      case 'buddy_request':
        return (
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-700 flex items-center gap-1">
            Buddy Request
          </span>
        );
      case 'trip_plan':
        return (
          <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-xs font-bold text-indigo-700 flex items-center gap-1">
            Trip Plan
          </span>
        );
      case 'update':
        return (
          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-xs font-bold text-amber-700 flex items-center gap-1">
            Travel Update
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <article className="bg-white backdrop-blur-md border border-line rounded-3xl overflow-hidden shadow-studio transition-all hover:border-line">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={authorAvatar}
              alt={post.profile?.username || 'Traveler'}
              className="w-10 h-10 rounded-full object-cover border border-line shadow-sm"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                  post.profile?.username || 'traveler'
                )}`;
              }}
            />
            {isAzraqOfficial && (
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-xs text-slate-950 font-bold border border-line">
                ★
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <button onClick={()=>onProfile?.(post.user_id)} className="font-bold text-ink">
                {isAzraqOfficial?'Azraq Trips':'@'+(post.profile?.username || 'traveler')}
              </button>
              {(post.profile?.is_verified || isAzraqOfficial) && (
                <CheckCircle2 className="w-3.5 h-3.5 text-sea shrink-0" />
              )}
              {renderTypeBadge()}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              {post.location && (
                <span className="flex items-center gap-0.5 text-muted">
                  <MapPin className="w-3 h-3 text-rose-700 shrink-0" />
                  {post.location}
                </span>
              )}
              <span>•</span>
              <span>{formatTimeAgo(post.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Three Dot Options Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label="Post options"
            onClick={() => setShowMenu((v) => !v)}
            className="w-8 h-8 rounded-full hover:bg-teal-50 flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-9 w-40 bg-white backdrop-blur-xl border border-line rounded-2xl shadow-studio py-1.5 z-30 animate-in fade-in duration-100 text-xs">
              <button
                onClick={handleCopyLink}
                className="w-full px-3 py-2 text-left text-muted hover:text-ink hover:bg-teal-50 flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Link
              </button>
              <button
                onClick={() => {
                  setIsHidden(true);
                  setShowMenu(false);
                  showToast('Post hidden from your feed.', 'info');
                }}
                className="w-full px-3 py-2 text-left text-muted hover:text-ink hover:bg-teal-50 flex items-center gap-2"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Hide Post
              </button>
              <button
                onClick={async () => {
                  setShowMenu(false);
                  try {
                    await apiSubmitReport({
                      targetType: 'post',
                      targetId: post.id,
                      reason: 'inappropriate',
                      details: `Post reported by user from feed options menu`,
                    });
                    showToast('Thank you. Post flagged for moderation review.', 'success');
                  } catch {
                    showToast('Report submitted.', 'info');
                  }
                }}
                className="w-full px-3 py-2 text-left text-muted hover:text-ink hover:bg-teal-50 flex items-center gap-2 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 text-amber-700" />
                Report Post
              </button>
              {isAuthor && onDeletePost && (
                <button
                  onClick={async () => {
                    setShowMenu(false);
                    try {
                      await apiDeletePost(post.id);
                      onDeletePost(post.id);
                      showToast('Post deleted successfully.', 'info');
                    } catch {
                      onDeletePost(post.id);
                    }
                  }}
                  className="w-full px-3 py-2 text-left text-rose-700 hover:bg-rose-500/10 flex items-center gap-2 border-t border-line cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Structured Trip Plan Details Card (if available) */}
      {tripDetails && (
        <div className="mx-4 mb-3 p-3 rounded-2xl bg-mist border border-line text-xs space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-muted">
            {tripDetails.start_date && (
              <div>
                <span className="text-xs text-slate-500 block">Dates</span>
                <span className="font-semibold text-sea">
                  {new Date(tripDetails.start_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                  {tripDetails.end_date ? ` - ${new Date(tripDetails.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}
                </span>
              </div>
            )}
            {tripDetails.estimated_budget && (
              <div>
                <span className="text-xs text-slate-500 block">Est. Budget</span>
                <span className="font-semibold text-emerald-700">
                  {tripDetails.estimated_budget}
                </span>
              </div>
            )}
            {tripDetails.spots_available && (
              <div>
                <span className="text-xs text-slate-500 block">Spots Open</span>
                <span className="font-semibold text-amber-700">
                  {tripDetails.spots_available} travelers
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post Media Carousel / Video */}
      {resolvedMediaUrls.length > 0 && (
        isAzraqOfficial ? <img src={resolvedMediaUrls[0]} alt={post.caption} width={1120} height={700} className="w-full h-auto"/> : <PostMedia mediaUrls={resolvedMediaUrls} />
      )}

      {/* Caption Body */}
      {post.caption && (
        <div className="px-4 pt-3 pb-1 text-xs md:text-sm text-muted leading-relaxed break-words">
          {renderCaptionWithHashtags(post.caption)}
        </div>
      )}

      {isAzraqOfficial && post.officialLink && <a className="inline-flex items-center min-h-11 mx-4 text-sm font-semibold text-blue-700" href={post.officialLink} rel="sponsored noopener">{post.officialLink.startsWith('https://flights.')?'Check current fares':post.officialLink.startsWith('https://hotel.')?'Check hotel rates':post.officialLink==='/feed'?'Travel Buddies':'Explore on Azraq Trips'} ↗</a>}
      {/* Interactive Reaction & Engagement Bar */}
      <ReactionBar
        currentReaction={currentReaction}
        likesCount={likesCount}
        commentsCount={commentsCount}
        isSaved={isSaved}
        onReact={handleReact}
        onOpenComments={() => onOpenComments && onOpenComments(post)}
        onToggleSave={temporary?undefined:handleToggleSave}
        onShare={() => setIsShareOpen(true)}
      />

      {/* Share Menu */}
      <ShareMenu
        post={post}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </article>
  );
};
