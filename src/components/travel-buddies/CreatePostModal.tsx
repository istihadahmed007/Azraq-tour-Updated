import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiUploadPostMedia, apiCreatePost } from '../../lib/communityApi';
import { SocialPostType } from '../../lib/types';
import {
  X,
  UploadCloud,
  Image as ImageIcon,
  Video,
  MapPin,
  Sparkles,
  CheckCircle2,
  Trash2,
  AlertCircle,
  Clock,
  Compass,
  UserPlus,
  BookOpen,
  Calendar,
  DollarSign,
  Users,
} from 'lucide-react';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated: () => void;
}

const POPULAR_LOCATIONS = [
  "Cox's Bazar, Bangladesh",
  'Sajek Valley, Bangladesh',
  'Bandarban, Bangladesh',
  'Sylhet, Bangladesh',
  'Maafushi, Maldives',
  'Ubud, Bali, Indonesia',
  'Kuala Lumpur, Malaysia',
  'Bangkok, Thailand',
  'Dubai, UAE',
];

const SUGGESTED_HASHTAGS = [
  '#AzraqDiaries',
  '#BangladeshTravel',
  '#TravelBuddies',
  '#ExploreBangladesh',
  '#MaldivesLuxury',
  '#BaliVibes',
  '#ThailandTrip',
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onPostCreated,
}) => {
  const { user, isGuest, openAuthModal, showToast } = useAuth();

  // Post Type
  const [postType, setPostType] = useState<SocialPostType>('story');

  // Common Fields
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [showModerationSuccess, setShowModerationSuccess] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // Trip Plan & Buddy Request Specific Fields
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [spotsAvailable, setSpotsAvailable] = useState<number>(2);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const validFiles: File[] = [];
    const previews: string[] = [];

    Array.from(files).forEach((file) => {
      if (file.size > 50 * 1024 * 1024) {
        showToast(`File ${file.name} exceeds the 50MB limit.`, 'error');
        return;
      }
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        showToast(`File ${file.name} is not a supported image or video format.`, 'error');
        return;
      }
      validFiles.push(file);
      previews.push(URL.createObjectURL(file));
    });

    setSelectedFiles((prev) => [...prev, ...validFiles]);
    setFilePreviews((prev) => [...prev, ...previews]);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setFilePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleAddHashtag = (tag: string) => {
    if (caption.includes(tag)) return;
    if (caption.length + tag.length + 1 > 400) return;
    setCaption((prev) => (prev ? `${prev} ${tag}` : tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && selectedFiles.length === 0) {
      showToast('Please add details or upload media.', 'error');
      return;
    }

    if (isGuest || !user) {
      openAuthModal('login');
      return;
    }

    setIsUploading(true);
    setUploadProgress(15);

    try {
      const mediaUrls: string[] = [];

      if (selectedFiles.length > 0) {
        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });

          const uploadRes = await apiUploadPostMedia(dataUrl);
          if (uploadRes.success && uploadRes.url) {
            mediaUrls.push(uploadRes.url);
          }
          const step = Math.round(((i + 1) / selectedFiles.length) * 70) + 15;
          setUploadProgress(Math.min(88, step));
        }
      }

      setUploadProgress(90);

      const res = await apiCreatePost({
        caption: caption.trim(),
        mediaUrls,
        destination: location.trim() || undefined,
      });

      if (!res.success) {
        throw new Error(res.error || 'Failed to create post');
      }

      setUploadProgress(100);
      showToast('Travel story published successfully! ✨', 'success');
      setShowModerationSuccess(true);
      onPostCreated();
    } catch (err: any) {
      console.warn('Post creation error:', err);
      showToast(err.message || 'Failed to publish post', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleResetAndClose = () => {
    setCaption('');
    setLocation('');
    setSelectedFiles([]);
    setFilePreviews([]);
    setUploadProgress(0);
    setPostType('story');
    setStartDate('');
    setEndDate('');
    setEstimatedBudget('');
    setShowModerationSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={handleResetAndClose} />

      <div className="relative w-full max-w-xl bg-white border border-line rounded-3xl shadow-studio z-10 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-line flex items-center justify-between bg-mist">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Create Travel Post</h3>
              <p className="text-xs text-muted">Share your journey with Azraq Travel Buddies</p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-mist hover:bg-teal-50 flex items-center justify-center text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        {showModerationSuccess ? (
          <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-700 shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-ink">Post Published!</h4>
            <div className="bg-mist border border-line rounded-2xl p-4 max-w-md">
              <p className="text-xs text-emerald-700 font-semibold mb-1 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Your post is now live in the Travel Buddies feed.
              </p>
              <p className="text-xs text-muted">
                Fellow travelers can now view your post, like, comment, and connect with you.
              </p>
            </div>
            <button
              onClick={handleResetAndClose}
              className="px-6 py-2.5 rounded-full bg-sky-500 hover:bg-teal-800 text-slate-950 font-bold text-xs shadow-studio transition-all cursor-pointer"
            >
              Back to Travel Feed
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
            {/* Post Type Selector (4 Types) */}
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5">
                Select Post Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setPostType('story')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-start gap-1 ${
                    postType === 'story'
                      ? 'bg-sky-500/20 border-sky-400 text-ink'
                      : 'bg-mist border-line text-muted hover:text-muted'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-sea" />
                  <span className="text-xs font-bold">Travel Story</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPostType('buddy_request')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-start gap-1 ${
                    postType === 'buddy_request'
                      ? 'bg-emerald-500/20 border-emerald-400 text-ink'
                      : 'bg-mist border-line text-muted hover:text-muted'
                  }`}
                >
                  <UserPlus className="w-4 h-4 text-emerald-700" />
                  <span className="text-xs font-bold">Buddy Request</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPostType('trip_plan')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-start gap-1 ${
                    postType === 'trip_plan'
                      ? 'bg-indigo-500/20 border-indigo-400 text-ink'
                      : 'bg-mist border-line text-muted hover:text-muted'
                  }`}
                >
                  <Compass className="w-4 h-4 text-indigo-700" />
                  <span className="text-xs font-bold">Trip Plan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPostType('update')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-start gap-1 ${
                    postType === 'update'
                      ? 'bg-amber-500/20 border-amber-400 text-ink'
                      : 'bg-mist border-line text-muted hover:text-muted'
                  }`}
                >
                  <Clock className="w-4 h-4 text-amber-700" />
                  <span className="text-xs font-bold">Travel Update</span>
                </button>
              </div>
            </div>

            {/* Buddy Request / Trip Plan Specific Fields */}
            {(postType === 'trip_plan' || postType === 'buddy_request') && (
              <div className="p-3.5 rounded-2xl bg-mist border border-line space-y-3">
                <div className="text-xs font-bold text-sea flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Trip Details & Dates
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-muted mb-1">Departure</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-line text-ink text-xs focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Return</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-line text-ink text-xs focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {postType === 'trip_plan' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-muted mb-1">Est. Budget</label>
                      <input
                        type="text"
                        value={estimatedBudget}
                        onChange={(e) => setEstimatedBudget(e.target.value)}
                        placeholder="e.g. BDT 18,000"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-line text-ink text-xs placeholder-slate-500 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted mb-1">Spots Needed / Open</label>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        value={spotsAvailable}
                        onChange={(e) => setSpotsAvailable(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-line text-ink text-xs focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Location Selector */}
            <div>
              <label className="block text-xs font-semibold text-muted mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-sea" />
                Destination / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Sajek Valley, Bangladesh or Maafushi, Maldives"
                className="w-full px-3.5 py-2 rounded-xl bg-mist border border-line text-ink text-xs placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
              <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 scrollbar-none">
                <span className="text-xs text-muted shrink-0">Popular:</span>
                {POPULAR_LOCATIONS.slice(0, 4).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocation(loc)}
                    className="px-2 py-0.5 rounded-md bg-mist hover:bg-teal-50 border border-line text-xs text-muted whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {loc.split(',')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Caption / Description Textarea */}
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {postType === 'buddy_request'
                  ? 'Who are you looking for & what are your travel plans?'
                  : postType === 'trip_plan'
                  ? 'Trip Itinerary & Plan Highlights'
                  : postType === 'update'
                  ? 'Travel Update / Tip'
                  : 'Story / Experience Caption'}
              </label>
              <textarea
                rows={4}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder={
                  postType === 'buddy_request'
                    ? 'e.g. Planning a 4-day trip to Sajek Valley next month. Looking for 2 fellow photography & nature enthusiasts to share jeep and resort costs!'
                    : postType === 'trip_plan'
                    ? 'e.g. Day 1: Helipad sunset. Day 2: Konglak Para sunrise & Ruilui Para walk. Sharing cost breakdown...'
                    : postType === 'update'
                    ? 'e.g. Direct ferry schedules to Saint Martin are now updated for the season. Be sure to book tickets 3 days in advance!'
                    : 'Share what made this trip special, travel advice, budget tips, and unforgettable moments...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-mist border border-line text-ink text-xs placeholder-slate-500 focus:outline-none focus:border-sky-500 resize-none"
              />
            </div>

            {/* Hashtag Suggestions */}
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-muted">Add Tags:</span>
                {SUGGESTED_HASHTAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleAddHashtag(tag)}
                    className="px-2 py-0.5 rounded-md bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 text-xs text-sea font-semibold cursor-pointer transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Media Upload Area */}
            <div>
              <label className="block text-xs font-semibold text-muted mb-1 flex items-center justify-between">
                <span>Photos / Videos (Optional)</span>
                <span className="text-xs text-muted">Max 5 files (up to 50MB each)</span>
              </label>

              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center ${
                  dragActive
                    ? 'border-sky-400 bg-sky-500/10'
                    : 'border-line bg-mist hover:bg-teal-50 hover:border-line'
                }`}
              >
                <UploadCloud className="w-7 h-7 text-sea mb-1.5" />
                <p className="text-xs text-ink font-semibold">
                  Click to upload or drag & drop
                </p>
                <p className="text-xs text-muted mt-0.5">
                  High-res JPG, PNG, WebP, or MP4 supported
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={(e) => handleFileSelect(e.target.files)}
                  className="hidden"
                />
              </div>

              {/* Previews */}
              {filePreviews.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {filePreviews.map((preview, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square bg-mist border border-line">
                      <img
                        src={preview}
                        alt="Upload preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(idx);
                        }}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-mist text-rose-700 hover:bg-rose-500 hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit & Progress */}
            {isUploading && (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs text-sea font-semibold">
                  <span>Publishing post...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-mist overflow-hidden border border-line">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-line flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2 rounded-xl bg-mist hover:bg-teal-50 text-muted text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className="px-6 py-2.5 rounded-xl bg-sea hover:bg-teal-800 text-white text-xs font-bold transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isUploading ? 'Publishing...' : 'Publish Post'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
