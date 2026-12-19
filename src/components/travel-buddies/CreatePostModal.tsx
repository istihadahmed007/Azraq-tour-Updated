import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, X } from "lucide-react";
import { apiUploadPostMedia, apiCreatePost } from "../../lib/communityApi";
import { useAuth } from "../../context/AuthContext";
export type Format = "post" | "story" | "reel";
type Props = {
  isOpen: boolean;
  mode?: Format;
  onClose: () => void;
  onPostCreated: (id: string) => void;
};
export const CreatePostModal = ({ isOpen, ...props }: Props) =>
  isOpen ? createPortal(<Composer {...props} />, document.body) : null;

function Composer({
  mode = "post",
  onClose,
  onPostCreated,
}: Omit<Props, "isOpen">) {
  const { user, isGuest, openAuthModal } = useAuth();
  const [text, write] = useState(""),
    [location, locate] = useState(""),
    [error, fail] = useState("");
  const [files, choose] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const previews = React.useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files],
  );
  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews],
  );
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const reel = mode === "reel",
    story = mode === "story";
  const accept = reel
    ? "video/mp4"
    : "image/jpeg,image/png,image/webp,video/mp4";
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || isGuest) return openAuthModal("login");
    if (busy) return;
    if (!files.length && (reel || !text.trim()))
      return fail(
        reel ? "Choose an MP4 video." : "Write a caption or add media.",
      );
    setBusy(true);
    fail("");
    try {
      const mediaUrls: string[] = [];
      for (const file of files) {
        const data = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result));
          r.onerror = () => reject(Error("Could not read the file."));
          r.readAsDataURL(file);
        });
        const upload = await apiUploadPostMedia(data);
        if (!upload.url) throw Error(upload.error || "Upload failed.");
        mediaUrls.push(upload.url);
      }
      const res = await apiCreatePost({
        temporary: story,
        caption: text.trim(),
        destination: location.trim(),
        mediaUrls,
      });
      if (!res.success || !res.post?.id) throw Error(res.error || "Could not confirm publication. Please check your feed.");
      onPostCreated(res.post.id);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Could not publish.");
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="tb-dialog"
      aria-label={"New " + mode}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-xl">New {mode}</h2>
            <button type="button" onClick={onClose} aria-label="Close">
              <X />
            </button>
          </div>
          <p className="text-sm text-slate-600">
            {story
              ? "Visible in Stories for 24 hours. Uploaded files may remain accessible by link."
              : "Posts and reels stay on your profile. Only stories expire after 24 hours."}
          </p>
          <textarea
            autoFocus
            maxLength={2000}
            rows={4}
            aria-label="Caption"
            placeholder="What did you discover? Add #hashtags"
            value={text}
            onChange={(e) => write(e.target.value)}
          />
          <input
            placeholder="Add a place (optional)"
            aria-label="Place"
            maxLength={100}
            value={location}
            onChange={(e) => locate(e.target.value)}
          />
          <label className="block rounded-xl p-4 bg-blue-50 font-semibold text-blue-800">
            <ImagePlus size={20} /> {reel ? "MP4" : "JPG, PNG, WebP or MP4"} ·
            10 MB each
            <input
              type="file"
              className="block max-w-full mt-2 text-sm"
              accept={accept}
              multiple={!reel && !story}
              onChange={(e) => {
                const batch = Array.from<File>(e.target.files || []);
                e.target.value = "";
                if (!batch.length) return;
                if (
                  batch.length > (mode === "post" ? 5 : 1) ||
                  batch.some(
                    (f) =>
                      !accept.split(",").includes(f.type) ||
                      f.size > 10 * 1024 * 1024,
                  )
                ) {
                  choose([]);
                  return fail(
                    "Check the format and file size. Maximum " +
                      (mode === "post" ? 5 : 1) +
                      " file(s).",
                  );
                }
                fail("");
                choose(batch);
              }}
            />
          </label>
          <div className="flex gap-1 overflow-x-auto">
            {previews.map((url, i) => (
              <button
                type="button"
                key={url}
                aria-label="Remove file"
                onClick={() => choose(files.filter((_, n) => i !== n))}
              >
                {files[i].type === "video/mp4" ? (
                  <video muted src={url} className="h-20" />
                ) : (
                  <img src={url} className="h-20" alt="Preview" />
                )}
                Remove
              </button>
            ))}
          </div>
          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}
          <button className="w-full rounded-xl bg-blue-700 text-white font-bold">
            {busy ? "Publishing…" : "Publish " + mode}
          </button>
        </fieldset>
      </form>
    </dialog>
  );
}
