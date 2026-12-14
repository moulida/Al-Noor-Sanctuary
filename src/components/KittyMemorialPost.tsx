import { useEffect, useState } from 'react';
import {
  Edit3,
  Heart,
  KeyRound,
  Lock,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';

export interface KittyPostContent {
  title: string;
  petName: string;
  eraLabel: string;
  body: string;
  citation: string;
}

export interface KittyComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface AdminSession {
  token: string;
  expiresAt: number;
  adminName: string;
}

interface KittyMemorialPostProps {
  postContent: KittyPostContent;
  adminSession: AdminSession | null;
  onAdminUnlocked: (session: AdminSession) => void;
  onOpenAdminPanel: () => void;
}

const KITTY_STORAGE_KEY = 'al_noor_kitty_post_interactions_v1';
const KITTY_IMAGE_SRC = '/assets/aistudio/Screenshot_20261115_095940_One_UI_Home_b8da05ad.jpg';

const INITIAL_INTERACTIONS = {
  liked: false,
  likeTapCount: 0,
  comments: [] as KittyComment[],
};

export function KittyMemorialPost({
  postContent,
  adminSession,
  onAdminUnlocked,
  onOpenAdminPanel,
}: KittyMemorialPostProps) {
  const [liked, setLiked] = useState<boolean>(false);
  const [likeTapCount, setLikeTapCount] = useState<number>(0);
  const [vanishNotice, setVanishNotice] = useState<boolean>(false);
  const [comments, setComments] = useState<KittyComment[]>([]);
  const [authorName, setAuthorName] = useState<string>('');
  const [commentInput, setCommentInput] = useState<string>('');
  const [imgError, setImgError] = useState<boolean>(false);

  // Admin unlock box state
  const [adminMode, setAdminMode] = useState<'loading' | 'unclaimed' | 'env' | 'claimed'>('loading');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Load persisted likes/comments from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KITTY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<typeof INITIAL_INTERACTIONS>;
        setLiked(Boolean(parsed.liked));
        setLikeTapCount(typeof parsed.likeTapCount === 'number' ? parsed.likeTapCount : 0);
        setComments(Array.isArray(parsed.comments) ? parsed.comments : []);
      }
    } catch {
      // Ignore storage parsing issues
    }
  }, []);

  function persistInteractions(
    nextLiked: boolean,
    nextTapCount: number,
    nextComments: KittyComment[]
  ) {
    try {
      localStorage.setItem(
        KITTY_STORAGE_KEY,
        JSON.stringify({
          liked: nextLiked,
          likeTapCount: nextTapCount,
          comments: nextComments,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }

  const hasAdminTriggerComment = comments.some((c) =>
    /\badmin\s+refat\b/i.test(c.text.trim())
  );
  const showAdminUnlockBox = likeTapCount >= 3 && hasAdminTriggerComment;

  useEffect(() => {
    if (!showAdminUnlockBox || adminSession) return;
    let active = true;
    setAdminMode('loading');
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { mode?: 'env' | 'claimed' | 'unclaimed' }) => {
        if (active) {
          setAdminMode(data.mode || 'unclaimed');
        }
      })
      .catch(() => {
        if (active) setAdminMode('unclaimed');
      });
    return () => {
      active = false;
    };
  }, [showAdminUnlockBox, adminSession]);

  function handleLikeClick() {
    const nextTapCount = likeTapCount + 1;
    // After one like (liked === true), another click vanishes the like cleanly (liked === false)
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeTapCount(nextTapCount);
    setVanishNotice(!nextLiked);
    persistInteractions(nextLiked, nextTapCount, comments);

    if (!nextLiked) {
      window.setTimeout(() => setVanishNotice(false), 1600);
    }
  }

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = commentInput.trim().slice(0, 800);
    if (!trimmed) return;
    const nextComment: KittyComment = {
      id: `kc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      author: authorName.trim().slice(0, 60) || 'Visitor',
      text: trimmed,
      createdAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    const nextComments = [...comments, nextComment];
    setComments(nextComments);
    setCommentInput('');
    persistInteractions(liked, likeTapCount, nextComments);
  }

  function handleDeleteComment(id: string) {
    if (!adminSession) return;
    const nextComments = comments.filter((c) => c.id !== id);
    setComments(nextComments);
    persistInteractions(liked, likeTapCount, nextComments);
  }

  async function handleAdminAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);

    if (adminMode === 'unclaimed') {
      if (passwordInput.trim().length < 6) {
        setAuthError('Password must be at least 6 characters.');
        return;
      }
      if (passwordInput !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    } else if (!passwordInput.trim()) {
      setAuthError('Enter the admin password.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint =
        adminMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/unlock';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        expiresAt?: number;
        adminName?: string;
        error?: string;
      };
      if (!res.ok || !data.token || !data.expiresAt) {
        throw new Error(data.error || 'Unable to unlock admin access.');
      }
      setPasswordInput('');
      setConfirmPassword('');
      onAdminUnlocked({
        token: data.token,
        expiresAt: data.expiresAt,
        adminName: data.adminName || 'Refat',
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Admin verification failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  return (
    <article
      id="kitty-post"
      className="mt-8 border border-[#D6CEBE] bg-white overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Portrait Kitty Photograph */}
        <div className="lg:col-span-5 bg-[#1C1917] flex items-center justify-center overflow-hidden min-h-[340px] lg:min-h-[460px]">
          {!imgError ? (
            <img
              src={KITTY_IMAGE_SRC}
              alt="Tricolor calico kitten resting beneath a black open umbrella beside a dark green handle and orange ball on white tiles"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full max-h-[540px] object-cover object-center"
            />
          ) : (
            <div className="p-8 text-center text-[#FAF8F4] text-sm">
              My Old Calico Kitty Photo
            </div>
          )}
        </div>

        {/* Detailed Story, Interactions & Comments */}
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium text-[#9A6B2F] uppercase tracking-wider">
                  Featured Memory
                </span>
                <span aria-hidden="true">·</span>
                <span>{postContent.petName}</span>
                <span aria-hidden="true">·</span>
                <span>{postContent.eraLabel}</span>
              </div>

              {adminSession && (
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit as Admin
                </button>
              )}
            </div>

            <h3 className="mt-2.5 text-2xl lg:text-3xl font-serif font-semibold text-[#1C1917] leading-tight">
              {postContent.title}
            </h3>

            <p className="mt-3 text-sm lg:text-[15px] text-[#292524] leading-relaxed whitespace-pre-line">
              {postContent.body}
            </p>

            {/* Visual Details Breakdown */}
            <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#EBE6DF] text-xs">
              <div>
                <dt className="uppercase tracking-widest text-[#78716C]">Coat &amp; Eyes</dt>
                <dd className="mt-1 text-[#1C1917] font-medium">
                  Calico ginger, tabby brown &amp; crisp white paws, pink nose
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-widest text-[#78716C]">Quiet Shelter</dt>
                <dd className="mt-1 text-[#1C1917] font-medium">
                  Open black umbrella with forest-green carved handle
                </dd>
              </div>
              <div>
                <dt className="uppercase tracking-widest text-[#78716C]">Little Companion</dt>
                <dd className="mt-1 text-[#1C1917] font-medium">
                  Round orange play ball tucked behind on white floor tiles
                </dd>
              </div>
            </dl>

            {postContent.citation && (
              <p className="mt-3 text-xs font-serif italic text-[#9A6B2F]">
                Prophetic Wisdom: {postContent.citation}
              </p>
            )}
          </div>

          {/* Like (with One-Like-Then-Vanish toggle) & Comment Controls */}
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EBE6DF]">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleLikeClick}
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    liked
                      ? 'border-[#9A3412]/40 bg-[#9A3412]/10 text-[#9A3412]'
                      : 'border-[#E4DFD5] bg-[#FAF8F4] text-[#44403C] hover:border-[#14532D]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                  <span className="tabular-nums">
                    {liked ? 'Liked (1)' : 'Like (0)'}
                  </span>
                </button>

                {vanishNotice && (
                  <span className="text-xs text-[#78716C] italic">
                    Like vanished
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span className="tabular-nums">{comments.length} Comments</span>
                </span>
              </div>

              <span className="text-xs text-[#78716C]">
                Tap Like to react · Tap again to clear
              </span>
            </div>

            {/* Comments List */}
            <div className="mt-4 space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-xs text-[#78716C]">
                  Leave a warm memory or comment about this old calico kitty below.
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 bg-[#FAF8F4] border border-[#EBE6DF] text-xs flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[11px] text-[#57534E]">
                        <span className="font-medium text-[#1C1917]">{c.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.createdAt}</span>
                      </div>
                      <p className="mt-1 text-[#292524] leading-relaxed">{c.text}</p>
                    </div>
                    {adminSession && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c.id)}
                        aria-label="Remove comment"
                        className="text-[#78716C] hover:text-[#9A3412] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Comment Composer */}
            <form onSubmit={handleAddComment} className="mt-3 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                className="sm:w-36 px-3 py-2 text-xs border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
              />
              <input
                type="text"
                maxLength={800}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Write a comment about this kitty..."
                className="flex-1 px-3 py-2 text-xs border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                Comment
              </button>
            </form>

            {/* Conditional Secret Admin Unlock Box (Appears after 3 likes + "admin refat" comment) */}
            {showAdminUnlockBox && !adminSession && (
              <div className="mt-5 p-4 border border-[#14532D]/35 bg-[#F4F1EA]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#14532D]">
                    <KeyRound className="w-4 h-4" />
                    <span>
                      {adminMode === 'unclaimed'
                        ? 'Admin Refat First-Time Setup'
                        : 'Admin Refat Verification Box'}
                    </span>
                  </div>
                  <Lock className="w-3.5 h-3.5 text-[#57534E]" />
                </div>

                <p className="mt-1.5 text-xs text-[#57534E]">
                  {adminMode === 'unclaimed'
                    ? 'Set your private Admin Refat password once to unlock full website editing and overview controls.'
                    : 'Enter your Admin Refat password to unlock website editing and live site inspection.'}
                </p>

                <form onSubmit={handleAdminAuthSubmit} className="mt-3 space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder={
                        adminMode === 'unclaimed'
                          ? 'Create admin password (min 6 chars)'
                          : 'Enter admin password'
                      }
                      className="flex-1 px-3 py-2 text-xs border border-[#D6CEBE] bg-white text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                    />
                    {adminMode === 'unclaimed' && (
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm admin password"
                        className="flex-1 px-3 py-2 text-xs border border-[#D6CEBE] bg-white text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                      />
                    )}
                    <button
                      type="submit"
                      disabled={authLoading || adminMode === 'loading'}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {authLoading
                        ? 'Verifying...'
                        : adminMode === 'unclaimed'
                        ? 'Set & Unlock Admin'
                        : 'Unlock Admin'}
                    </button>
                  </div>
                  {authError && (
                    <p className="text-xs text-[#9A3412]">{authError}</p>
                  )}
                </form>
              </div>
            )}

            {/* Active Admin Banner inside Kitty Card */}
            {adminSession && (
              <div className="mt-5 p-3.5 border border-[#14532D]/35 bg-[#14532D]/5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#14532D]">
                  <Sparkles className="w-4 h-4" />
                  <span>Admin {adminSession.adminName} unlocked</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAdminPanel}
                  className="px-3.5 py-1.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] cursor-pointer"
                >
                  Open Website Editor &amp; Overview
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
