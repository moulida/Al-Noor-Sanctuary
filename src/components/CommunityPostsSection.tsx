import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Edit3,
  FileText,
  Heart,
  Link2,
  LogIn,
  LogOut,
  MessageCircle,
  Mic,
  Search,
  Send,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import { QURAN_RECITERS } from '../data/islamicData';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  POST_LIMITS,
  signInWithGoogle,
  signOutSanctuary,
} from '../firebase';
import {
  deleteLocalMediaBlob,
  loadLocalMediaBlobUrl,
  saveLocalMediaBlob,
} from '../utils/localMediaStore';
import {
  AdminSession,
  KittyMemorialPost,
  KittyPostContent,
} from './KittyMemorialPost';

type MediaType = 'text' | 'audio' | 'video';
type MediaSource = 'none' | 'url' | 'local';
type PostCategory =
  | 'Reflection'
  | 'Quran Study'
  | 'Hadith Insight'
  | 'Dua & Dhikr'
  | 'Science & Signs'
  | 'Lecture & Nasheed';

const CATEGORIES: PostCategory[] = [
  'Reflection',
  'Quran Study',
  'Hadith Insight',
  'Dua & Dhikr',
  'Science & Signs',
  'Lecture & Nasheed',
];

const BUILTIN_AUDIO_CLIPS = [
  {
    label: 'Surah Al-Fatihah — Mishary Rashid Alafasy',
    url: `${QURAN_RECITERS[3].baseUrl}/001.mp3`,
  },
  {
    label: 'Surah Ar-Rahman — Abdul Basit Murattal',
    url: `${QURAN_RECITERS[0].baseUrl}/055.mp3`,
  },
  {
    label: 'Surah Al-Mulk — Mahmoud Khalil Al-Husary',
    url: `${QURAN_RECITERS[1].baseUrl}/067.mp3`,
  },
  {
    label: 'Surah Ya-Sin — Muhammad Siddiq Al-Minshawi',
    url: `${QURAN_RECITERS[2].baseUrl}/036.mp3`,
  },
];

interface CommunityPostRecord {
  id: string;
  authorUid: string;
  authorName: string;
  mediaType: MediaType;
  category: PostCategory;
  title: string;
  body: string;
  citation?: string;
  mediaSource: MediaSource;
  mediaUrl?: string;
  localMediaId?: string;
  mediaMimeType?: string;
  visibility: 'public';
  likesCount: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

interface PostCommentRecord {
  id: string;
  authorUid: string;
  authorName: string;
  postId: string;
  text: string;
  visibility: 'public';
  createdAt?: Timestamp | null;
}

function getYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/')[2];
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'vimeo.com') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

function formatPostDate(ts?: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function MediaPlayerBox({ post }: { post: CommunityPostRecord }) {
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [loadingLocal, setLoadingLocal] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    if (post.mediaSource === 'local' && post.localMediaId) {
      setLoadingLocal(true);
      loadLocalMediaBlobUrl(post.localMediaId)
        .then((url) => {
          if (active) {
            createdUrl = url;
            setLocalUrl(url);
          } else if (url) {
            URL.revokeObjectURL(url);
          }
        })
        .finally(() => {
          if (active) setLoadingLocal(false);
        });
    } else {
      setLocalUrl(null);
    }

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [post.mediaSource, post.localMediaId]);

  if (post.mediaType === 'text' || post.mediaSource === 'none') {
    return null;
  }

  const resolvedSrc = post.mediaSource === 'url' ? post.mediaUrl || '' : localUrl || '';
  const embedUrl =
    post.mediaType === 'video' && post.mediaSource === 'url' && post.mediaUrl
      ? getYouTubeEmbedUrl(post.mediaUrl)
      : null;

  if (post.mediaSource === 'local' && loadingLocal) {
    return (
      <div className="mt-4 p-4 border border-[#E4DFD5] bg-[#FAF8F4] text-xs text-[#57534E]">
        Loading local {post.mediaType} clip...
      </div>
    );
  }

  if (post.mediaSource === 'local' && !localUrl) {
    return (
      <div className="mt-4 p-4 border border-[#E4DFD5] bg-[#FAF8F4] text-xs text-[#57534E]">
        This {post.mediaType} attachment was saved locally on the contributor&apos;s browser device. Add an HTTPS stream link to play across devices.
      </div>
    );
  }

  if (post.mediaType === 'video') {
    if (embedUrl) {
      return (
        <div className="mt-4 border border-[#E4DFD5] bg-[#1C1917] aspect-video overflow-hidden">
          <iframe
            src={embedUrl}
            title={post.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }
    return (
      <div className="mt-4 border border-[#E4DFD5] bg-[#1C1917] overflow-hidden">
        <video
          controls
          playsInline
          preload="metadata"
          src={resolvedSrc}
          className="w-full max-h-[380px] object-contain"
        />
      </div>
    );
  }

  return (
    <div className="mt-4 p-3.5 border border-[#E4DFD5] bg-[#FAF8F4]">
      <div className="flex items-center justify-between gap-2 mb-2 text-xs text-[#57534E]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#14532D]">
          <Volume2 className="w-3.5 h-3.5" />
          Audio Recording
        </span>
        <span>{post.mediaSource === 'local' ? 'Device audio' : 'Stream URL'}</span>
      </div>
      <audio controls preload="metadata" src={resolvedSrc} className="w-full h-9" />
    </div>
  );
}

interface CommunityPostsSectionProps {
  onAskDinAi: (prompt: string) => void;
  kittyPostContent: KittyPostContent;
  adminSession: AdminSession | null;
  onAdminUnlocked: (session: AdminSession) => void;
  onOpenAdminPanel: () => void;
}

export function CommunityPostsSection({
  onAskDinAi,
  kittyPostContent,
  adminSession,
  onAdminUnlocked,
  onOpenAdminPanel,
}: CommunityPostsSectionProps) {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState<boolean>(false);

  const [posts, setPosts] = useState<CommunityPostRecord[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [fatalFirestoreError, setFatalFirestoreError] = useState<Error | null>(null);

  if (fatalFirestoreError) {
    throw fatalFirestoreError;
  }

  // Filters
  const [typeFilter, setTypeFilter] = useState<'all' | MediaType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PostCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Composer state
  const [composerOpen, setComposerOpen] = useState<boolean>(false);
  const [mediaType, setMediaType] = useState<MediaType>('text');
  const [category, setCategory] = useState<PostCategory>('Reflection');
  const [title, setTitle] = useState<string>('');
  const [body, setBody] = useState<string>('');
  const [citation, setCitation] = useState<string>('');
  const [mediaMode, setMediaMode] = useState<'url' | 'local'>('url');
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [localBlob, setLocalBlob] = useState<Blob | null>(null);
  const [localFileName, setLocalFileName] = useState<string>('');
  const [localMimeType, setLocalMimeType] = useState<string>('');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState<boolean>(false);

  // In-browser voice recording for Audio posts
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);

  // Per-post likes, edit, and comments state
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [likingId, setLikingId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editBody, setEditBody] = useState<string>('');
  const [editCitation, setEditCitation] = useState<string>('');
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, PostCommentRecord[]>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [submittingCommentId, setSubmittingCommentId] = useState<string | null>(null);

  // 1. Auth listener & private user profile registration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (currentUser && currentUser.emailVerified && currentUser.email) {
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'Community Member').slice(
                0,
                POST_LIMITS.AUTHOR_NAME_MAX
              ),
              email: currentUser.email.slice(0, 160),
              ...(currentUser.photoURL ? { photoUrl: currentUser.photoURL.slice(0, 500) } : {}),
              role: 'member',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.error('User profile initialization notice:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // 2. Live listener on public communityPosts (explicit where visibility == 'public', sorted in JS)
  useEffect(() => {
    const postsQuery = query(
      collection(db, 'communityPosts'),
      where('visibility', '==', 'public'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot) => {
        const rows: CommunityPostRecord[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<CommunityPostRecord, 'id'>;
          return { id: d.id, ...data };
        });
        rows.sort((a, b) => {
          const msA = a.createdAt?.toMillis?.() ?? Date.now();
          const msB = b.createdAt?.toMillis?.() ?? Date.now();
          return msB - msA;
        });
        setPosts(rows);
        setLoadingPosts(false);
        setFeedError(null);
      },
      (error) => {
        setLoadingPosts(false);
        setFeedError('Unable to sync community feed. Please refresh or check permissions.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'communityPosts');
        } catch (wrapped) {
          setFatalFirestoreError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // 3. Check current user's like status for visible posts
  useEffect(() => {
    if (!authReady || !user || posts.length === 0) {
      setLikedIds({});
      return;
    }
    let cancelled = false;
    Promise.all(
      posts.slice(0, 25).map(async (p) => {
        try {
          const snap = await getDoc(doc(db, 'communityPosts', p.id, 'likes', user.uid));
          return [p.id, snap.exists()] as const;
        } catch {
          return [p.id, false] as const;
        }
      })
    ).then((entries) => {
      if (!cancelled) {
        setLikedIds(Object.fromEntries(entries));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, posts]);

  // 4. Cleanup recorder timer on unmount
  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    };
  }, []);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (typeFilter !== 'all' && p.mediaType !== typeFilter) return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.body.toLowerCase().includes(q) &&
        !p.authorName.toLowerCase().includes(q) &&
        !(p.citation || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [posts, typeFilter, categoryFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      all: posts.length,
      video: posts.filter((p) => p.mediaType === 'video').length,
      audio: posts.filter((p) => p.mediaType === 'audio').length,
      text: posts.filter((p) => p.mediaType === 'text').length,
    }),
    [posts]
  );

  async function handleGoogleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.'
      );
    } finally {
      setSigningIn(false);
    }
  }

  async function startVoiceRecording() {
    setComposerError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setComposerError('Audio recording is not supported in this browser. Upload a file or paste an HTTPS audio URL.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      recordChunksRef.current = [];
      recorder.ondataavailable = (evt) => {
        if (evt.data.size > 0) recordChunksRef.current.push(evt.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordTimerRef.current) {
          window.clearInterval(recordTimerRef.current);
          recordTimerRef.current = null;
        }
        const recordedBlob = new Blob(recordChunksRef.current, { type: mimeType });
        setLocalBlob(recordedBlob);
        setLocalMimeType(mimeType);
        setLocalFileName(`Voice reflection (${recordSeconds}s)`);
        setMediaMode('local');
        setIsRecording(false);
      };
      recorderRef.current = recorder;
      setRecordSeconds(0);
      setIsRecording(true);
      recorder.start();
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setComposerError('Microphone access was declined. Enable microphone permission or use an audio URL.');
    }
  }

  function stopVoiceRecording() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }

  function handleLocalFileChange(file: File | undefined) {
    if (!file) return;
    setComposerError(null);
    if (file.size > 50 * 1024 * 1024) {
      setComposerError('Local file exceeds 50 MB. Please choose a smaller clip or use an HTTPS stream URL.');
      return;
    }
    setLocalBlob(file);
    setLocalFileName(file.name);
    setLocalMimeType(file.type || (mediaType === 'video' ? 'video/mp4' : 'audio/mpeg'));
    setMediaMode('local');
  }

  async function handlePublishPost(e: React.FormEvent) {
    e.preventDefault();
    setComposerError(null);

    if (!user || !user.emailVerified) {
      setComposerError('Please sign in with a verified Google account to publish a post.');
      return;
    }

    const cleanTitle = title.trim().slice(0, POST_LIMITS.TITLE_MAX);
    const cleanBody = body.trim().slice(0, POST_LIMITS.BODY_MAX);
    const cleanCitation = citation.trim().slice(0, POST_LIMITS.CITATION_MAX);
    const cleanAuthorName = (user.displayName || 'Community Member')
      .trim()
      .slice(0, POST_LIMITS.AUTHOR_NAME_MAX);

    if (cleanTitle.length < POST_LIMITS.TITLE_MIN) {
      setComposerError(`Post title must be at least ${POST_LIMITS.TITLE_MIN} characters.`);
      return;
    }
    if (cleanBody.length < POST_LIMITS.BODY_MIN) {
      setComposerError('Please write a message, caption, or reflection before publishing.');
      return;
    }

    let resolvedMediaSource: MediaSource = 'none';
    let resolvedUrl = '';
    let resolvedLocalId = '';
    let resolvedMime = '';

    if (mediaType !== 'text') {
      if (mediaMode === 'url') {
        const trimmedUrl = mediaUrl.trim().slice(0, POST_LIMITS.MEDIA_URL_MAX);
        if (!/^https?:\/\/[^\s]+$/i.test(trimmedUrl)) {
          setComposerError('Please provide a valid http:// or https:// media link (or attach a local file).');
          return;
        }
        resolvedMediaSource = 'url';
        resolvedUrl = trimmedUrl;
        resolvedMime = mediaType === 'video' ? 'video/mp4' : 'audio/mpeg';
      } else {
        if (!localBlob) {
          setComposerError(`Please attach or record a ${mediaType} file, or switch to Stream URL.`);
          return;
        }
        resolvedLocalId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        resolvedMediaSource = 'local';
        resolvedMime = localMimeType || (mediaType === 'video' ? 'video/mp4' : 'audio/webm');
      }
    }

    setPublishing(true);
    try {
      if (resolvedMediaSource === 'local' && localBlob && resolvedLocalId) {
        await saveLocalMediaBlob(resolvedLocalId, localBlob);
      }

      const postId = `post_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      const postRef = doc(db, 'communityPosts', postId);

      const payload: Record<string, unknown> = {
        authorUid: user.uid,
        authorName: cleanAuthorName,
        mediaType,
        category,
        title: cleanTitle,
        body: cleanBody,
        mediaSource: resolvedMediaSource,
        visibility: 'public',
        likesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (cleanCitation) payload.citation = cleanCitation;
      if (resolvedMediaSource === 'url') {
        payload.mediaUrl = resolvedUrl;
        payload.mediaMimeType = resolvedMime;
      } else if (resolvedMediaSource === 'local') {
        payload.localMediaId = resolvedLocalId;
        payload.mediaMimeType = resolvedMime;
      }

      await setDoc(postRef, payload);

      setTitle('');
      setBody('');
      setCitation('');
      setMediaUrl('');
      setLocalBlob(null);
      setLocalFileName('');
      setLocalMimeType('');
      setComposerOpen(false);
    } catch (err) {
      setComposerError(
        err instanceof Error ? err.message : 'Unable to publish post. Please try again.'
      );
      if (
        err instanceof Error &&
        err.message.toLowerCase().includes('insufficient permissions')
      ) {
        handleFirestoreError(err, OperationType.CREATE, 'communityPosts');
      }
    } finally {
      setPublishing(false);
    }
  }

  async function handleToggleLike(post: CommunityPostRecord) {
    if (!user || !user.emailVerified || likingId === post.id) return;
    setLikingId(post.id);
    const alreadyLiked = Boolean(likedIds[post.id]);
    const postRef = doc(db, 'communityPosts', post.id);
    const likeRef = doc(db, 'communityPosts', post.id, 'likes', user.uid);

    try {
      const batch = writeBatch(db);
      if (alreadyLiked) {
        batch.delete(likeRef);
        batch.update(postRef, {
          likesCount: Math.max(0, post.likesCount - 1),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(likeRef, {
          uid: user.uid,
          postId: post.id,
          createdAt: serverTimestamp(),
        });
        batch.update(postRef, {
          likesCount: post.likesCount + 1,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setLikedIds((prev) => ({ ...prev, [post.id]: !alreadyLiked }));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `communityPosts/${post.id}/likes/${user.uid}`);
    } finally {
      setLikingId(null);
    }
  }

  async function handleDeletePost(post: CommunityPostRecord) {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'communityPosts', post.id));
      if (post.mediaSource === 'local' && post.localMediaId) {
        await deleteLocalMediaBlob(post.localMediaId);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `communityPosts/${post.id}`);
    }
  }

  async function handleSaveEdit(post: CommunityPostRecord) {
    const cleanTitle = editTitle.trim().slice(0, POST_LIMITS.TITLE_MAX);
    const cleanBody = editBody.trim().slice(0, POST_LIMITS.BODY_MAX);
    const cleanCitation = editCitation.trim().slice(0, POST_LIMITS.CITATION_MAX);
    if (cleanTitle.length < POST_LIMITS.TITLE_MIN || !cleanBody) return;

    setSavingEdit(true);
    try {
      await updateDoc(doc(db, 'communityPosts', post.id), {
        title: cleanTitle,
        body: cleanBody,
        citation: cleanCitation,
        updatedAt: serverTimestamp(),
      });
      setEditingPostId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `communityPosts/${post.id}`);
    } finally {
      setSavingEdit(false);
    }
  }

  async function toggleCommentsDrawer(postId: string) {
    const nextOpen = !expandedComments[postId];
    setExpandedComments((prev) => ({ ...prev, [postId]: nextOpen }));
    if (nextOpen && !commentsByPost[postId]) {
      try {
        const commentsRef = collection(db, 'communityPosts', postId, 'comments');
        const q = query(commentsRef, where('visibility', '==', 'public'), limit(40));
        const [snap, countSnap] = await Promise.all([getDocs(q), getCountFromServer(q)]);
        const list: PostCommentRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PostCommentRecord, 'id'>),
        }));
        list.sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0));
        setCommentsByPost((prev) => ({ ...prev, [postId]: list }));
        setCommentCounts((prev) => ({ ...prev, [postId]: countSnap.data().count }));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `communityPosts/${postId}/comments`);
      }
    }
  }

  async function handleAddComment(postId: string) {
    if (!user || !user.emailVerified) return;
    const text = (commentDrafts[postId] || '').trim().slice(0, POST_LIMITS.COMMENT_TEXT_MAX);
    if (!text) return;

    setSubmittingCommentId(postId);
    const commentId = `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    try {
      const commentRef = doc(db, 'communityPosts', postId, 'comments', commentId);
      const authorName = (user.displayName || 'Community Member')
        .trim()
        .slice(0, POST_LIMITS.AUTHOR_NAME_MAX);

      await setDoc(commentRef, {
        authorUid: user.uid,
        authorName,
        postId,
        text,
        visibility: 'public',
        createdAt: serverTimestamp(),
      });

      const optimistic: PostCommentRecord = {
        id: commentId,
        authorUid: user.uid,
        authorName,
        postId,
        text,
        visibility: 'public',
        createdAt: Timestamp.now(),
      };

      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), optimistic],
      }));
      setCommentCounts((prev) => ({
        ...prev,
        [postId]: (prev[postId] ?? (commentsByPost[postId]?.length || 0)) + 1,
      }));
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `communityPosts/${postId}/comments`);
    } finally {
      setSubmittingCommentId(null);
    }
  }

  async function handleDeleteComment(postId: string, commentId: string) {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'communityPosts', postId, 'comments', commentId));
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: (prev[postId] || []).filter((c) => c.id !== commentId),
      }));
      setCommentCounts((prev) => ({
        ...prev,
        [postId]: Math.max(0, (prev[postId] ?? 1) - 1),
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `communityPosts/${postId}/comments/${commentId}`);
    }
  }

  const isModerator = Boolean(user?.emailVerified && user.email === 'moulida86@gmail.com');

  return (
    <section
      id="community-posts"
      className="py-16 lg:py-24 border-t border-[#E4DFD5] bg-[#FAF8F4]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E4DFD5]">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#9A6B2F] font-medium">
              Section VIII · Community Majlis
            </p>
            <h2 className="mt-2 text-3xl lg:text-4xl font-serif font-semibold text-[#1C1917] tracking-tight">
              Community Video, Audio &amp; Text Posts
            </h2>
            <p className="mt-3 text-base text-[#57534E] max-w-2xl leading-relaxed">
              Share beneficial reflections, Quranic lessons, recorded audio reminders, and video lectures with the global Al-Noor Sanctuary community.
            </p>
          </div>

          {/* Auth & Create Action */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {user ? (
              <>
                <div className="text-xs text-[#57534E] mr-1">
                  Signed in as{' '}
                  <span className="font-medium text-[#1C1917]">
                    {user.displayName || 'Member'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setComposerOpen((v) => !v)}
                  className="px-4 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {composerOpen ? 'Close Editor' : 'Create New Post'}
                </button>
                <button
                  type="button"
                  onClick={signOutSanctuary}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#D6CEBE] bg-white text-[#1C1917] rounded-lg hover:bg-[#F2EFE9] cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                {signingIn ? 'Connecting Google...' : 'Sign in with Google to Post'}
              </button>
            )}
          </div>
        </div>

        {authError && (
          <div className="mt-4 p-3 border border-[#9A3412]/30 bg-[#9A3412]/5 text-xs text-[#9A3412]">
            {authError}
          </div>
        )}

        {/* Composer Form */}
        {composerOpen && user && (
          <form
            onSubmit={handlePublishPost}
            className="mt-8 border border-[#D6CEBE] bg-white p-6 lg:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EBE6DF]">
              <div>
                <h3 className="text-xl font-serif font-semibold text-[#1C1917]">
                  Publish to Community Sanctuary
                </h3>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Choose Text, Audio, or Video format. Respectful, authentic Islamic contributions only.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Close post composer"
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer self-end sm:self-auto"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Format Selector */}
            <div className="mt-5">
              <p className="text-xs uppercase tracking-widest text-[#57534E] mb-2">
                Post Format
              </p>
              <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F2EFE9] rounded-lg">
                {(
                  [
                    { id: 'text', label: 'Text Reflection', Icon: FileText },
                    { id: 'audio', label: 'Audio Post', Icon: Mic },
                    { id: 'video', label: 'Video Post', Icon: Video },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMediaType(id);
                      setComposerError(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      mediaType === id
                        ? 'bg-white text-[#14532D] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Metadata Inputs */}
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  Post Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={POST_LIMITS.TITLE_MAX}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Reflections on Patience in Surah Al-Asr"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  Topic Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PostCategory)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                Message / Transcript / Description *
              </label>
              <textarea
                rows={4}
                required
                maxLength={POST_LIMITS.BODY_MAX}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your reflection, key points, or notes accompanying your audio/video..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                Quran or Hadith Citation (Optional)
              </label>
              <input
                type="text"
                maxLength={POST_LIMITS.CITATION_MAX}
                value={citation}
                onChange={(e) => setCitation(e.target.value)}
                placeholder="e.g., Surah Al-Baqarah 2:286 · Sahih Muslim 2699"
                className="w-full px-3.5 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
              />
            </div>

            {/* Audio / Video Source Picker */}
            {mediaType !== 'text' && (
              <div className="mt-5 p-4 border border-[#E4DFD5] bg-[#FAF8F4]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-medium text-[#1C1917]">
                    Attach {mediaType === 'video' ? 'Video' : 'Audio'} Source
                  </span>
                  <div className="inline-flex gap-1 p-1 bg-white border border-[#E4DFD5] rounded-md">
                    <button
                      type="button"
                      onClick={() => setMediaMode('url')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded cursor-pointer ${
                        mediaMode === 'url'
                          ? 'bg-[#14532D] text-[#FAF8F4]'
                          : 'text-[#57534E]'
                      }`}
                    >
                      <Link2 className="w-3 h-3" />
                      HTTPS Link (Shared)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaMode('local')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded cursor-pointer ${
                        mediaMode === 'local'
                          ? 'bg-[#14532D] text-[#FAF8F4]'
                          : 'text-[#57534E]'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      {mediaType === 'audio' ? 'Record / File' : 'Upload File'}
                    </button>
                  </div>
                </div>

                {mediaMode === 'url' ? (
                  <div className="space-y-3">
                    <input
                      type="url"
                      maxLength={POST_LIMITS.MEDIA_URL_MAX}
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      placeholder={
                        mediaType === 'video'
                          ? 'https://www.youtube.com/watch?v=... or direct .mp4/.webm URL'
                          : 'https://... direct .mp3, .wav, or .ogg audio URL'
                      }
                      className="w-full px-3.5 py-2 text-sm border border-[#E4DFD5] bg-white text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                    />
                    {mediaType === 'audio' && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                        <span>Quick copyright-free Quran clip:</span>
                        {BUILTIN_AUDIO_CLIPS.map((clip) => (
                          <button
                            key={clip.url}
                            type="button"
                            onClick={() => setMediaUrl(clip.url)}
                            className="text-xs text-[#14532D] hover:underline cursor-pointer"
                          >
                            {clip.label.split(' — ')[0]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D6CEBE] bg-white text-[#1C1917] rounded-lg hover:bg-[#F2EFE9] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Choose {mediaType === 'video' ? 'Video' : 'Audio'} File
                        <input
                          type="file"
                          accept={mediaType === 'video' ? 'video/*' : 'audio/*'}
                          className="hidden"
                          onChange={(e) => handleLocalFileChange(e.target.files?.[0])}
                        />
                      </label>

                      {mediaType === 'audio' && (
                        <button
                          type="button"
                          onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                            isRecording
                              ? 'bg-[#9A3412] text-white'
                              : 'border border-[#14532D] text-[#14532D] bg-white hover:bg-[#14532D]/5'
                          }`}
                        >
                          {isRecording ? (
                            <>
                              <Square className="w-3.5 h-3.5" />
                              Stop Recording ({recordSeconds}s)
                            </>
                          ) : (
                            <>
                              <Mic className="w-3.5 h-3.5" />
                              Record Voice Note
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    {localFileName && (
                      <p className="text-xs text-[#14532D] font-medium">
                        Attached: {localFileName} (stored in device media cache)
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {composerError && (
              <p className="mt-4 text-xs text-[#9A3412] bg-[#9A3412]/10 p-3">
                {composerError}
              </p>
            )}

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={publishing}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {publishing ? 'Publishing...' : 'Publish Post'}
              </button>
            </div>
          </form>
        )}

        {/* Featured Old Kitty Memorial Post with Like-then-Vanish, Comments & Admin Trigger */}
        <KittyMemorialPost
          postContent={kittyPostContent}
          adminSession={adminSession}
          onAdminUnlocked={onAdminUnlocked}
          onOpenAdminPanel={onOpenAdminPanel}
        />

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#EFECE6] rounded-lg self-start">
            {(
              [
                { id: 'all', label: `All (${counts.all})` },
                { id: 'video', label: `Video (${counts.video})` },
                { id: 'audio', label: `Audio (${counts.audio})` },
                { id: 'text', label: `Text (${counts.text})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  typeFilter === tab.id
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter community posts by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | PostCategory)}
              className="px-3 py-2 text-xs border border-[#E4DFD5] bg-white text-[#1C1917]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts..."
                className="pl-8 pr-3 py-2 text-xs border border-[#E4DFD5] bg-white text-[#1C1917] w-48 sm:w-56 focus:outline-none focus:border-[#14532D]"
              />
            </div>
          </div>
        </div>

        {/* Feed Content */}
        {loadingPosts ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[0, 1].map((idx) => (
              <div key={idx} className="border border-[#E4DFD5] bg-white p-6 animate-pulse">
                <div className="h-3 w-36 bg-[#EFECE6]" />
                <div className="mt-3 h-6 w-3/4 bg-[#EFECE6]" />
                <div className="mt-4 h-20 w-full bg-[#FAF8F4]" />
              </div>
            ))}
          </div>
        ) : feedError ? (
          <div className="mt-8 border border-[#9A3412]/30 bg-white p-6 text-sm text-[#9A3412]">
            {feedError}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="mt-8 border border-[#E4DFD5] bg-white p-10 text-center">
            <p className="text-lg font-serif font-semibold text-[#1C1917]">
              No community posts yet in this view
            </p>
            <p className="mt-2 text-sm text-[#57534E] max-w-md mx-auto">
              Be the first to share a beneficial Quran reflection, recorded audio reminder, or Islamic video lecture.
            </p>
            {user ? (
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="mt-5 px-5 py-2.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                Write or Upload First Post
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="mt-5 px-5 py-2.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                Sign in with Google to Contribute
              </button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPosts.map((post) => {
              const isAuthor = Boolean(user && user.uid === post.authorUid);
              const canDelete = isAuthor || isModerator;
              const isEditing = editingPostId === post.id;
              const isCommentsOpen = Boolean(expandedComments[post.id]);
              const comments = commentsByPost[post.id] || [];

              return (
                <article
                  key={post.id}
                  className="border border-[#E4DFD5] bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    {/* Quiet Unboxed Metadata Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-[#14532D] uppercase tracking-wider">
                          {post.mediaType}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatPostDate(post.createdAt)}</span>
                      </div>

                      {(isAuthor || canDelete) && (
                        <div className="flex items-center gap-2 shrink-0">
                          {isAuthor && !isEditing && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPostId(post.id);
                                setEditTitle(post.title);
                                setEditBody(post.body);
                                setEditCitation(post.citation || '');
                              }}
                              aria-label="Edit post"
                              className="p-1 text-[#57534E] hover:text-[#14532D] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post)}
                              aria-label="Delete post"
                              className="p-1 text-[#57534E] hover:text-[#9A3412] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Title & Body OR Edit Mode */}
                    {isEditing ? (
                      <div className="mt-4 space-y-3">
                        <input
                          type="text"
                          maxLength={POST_LIMITS.TITLE_MAX}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                        />
                        <textarea
                          rows={3}
                          maxLength={POST_LIMITS.BODY_MAX}
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                        />
                        <input
                          type="text"
                          maxLength={POST_LIMITS.CITATION_MAX}
                          value={editCitation}
                          onChange={(e) => setEditCitation(e.target.value)}
                          placeholder="Citation (optional)"
                          className="w-full px-3 py-2 text-xs border border-[#E4DFD5] bg-[#FAF8F4]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingPostId(null)}
                            className="px-3 py-1.5 text-xs text-[#57534E] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(post)}
                            className="px-3.5 py-1.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded cursor-pointer disabled:opacity-50"
                          >
                            {savingEdit ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="mt-2.5 text-xl font-serif font-semibold text-[#1C1917] leading-snug">
                          {post.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#292524] leading-relaxed whitespace-pre-line">
                          {post.body}
                        </p>
                        {post.citation && (
                          <p className="mt-2.5 text-xs font-serif italic text-[#9A6B2F]">
                            Reference: {post.citation}
                          </p>
                        )}
                      </>
                    )}

                    {/* Video or Audio Player */}
                    <MediaPlayerBox post={post} />
                  </div>

                  {/* Footer Actions */}
                  <div className="mt-5 pt-4 border-t border-[#EBE6DF]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          disabled={!user || likingId === post.id}
                          onClick={() => handleToggleLike(post)}
                          title={user ? 'Appreciate post' : 'Sign in to like'}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                            likedIds[post.id] ? 'text-[#9A3412]' : 'text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${likedIds[post.id] ? 'fill-current' : ''}`}
                          />
                          <span className="tabular-nums">{post.likesCount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleCommentsDrawer(post.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span className="tabular-nums">
                            {commentCounts[post.id] !== undefined
                              ? `${commentCounts[post.id]} Replies`
                              : 'Replies'}
                          </span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onAskDinAi(
                            `Provide authentic Quran and Hadith context for this community topic: "${post.title}"${post.citation ? ` (${post.citation})` : ''}.`
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Verify with Din AI
                      </button>
                    </div>

                    {/* Expandable Comments Section */}
                    {isCommentsOpen && (
                      <div className="mt-4 pt-4 border-t border-[#EBE6DF] space-y-3">
                        {comments.length === 0 ? (
                          <p className="text-xs text-[#78716C]">
                            No replies yet. Share a respectful reflection below.
                          </p>
                        ) : (
                          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                            {comments.map((c) => {
                              const canDelComment =
                                user &&
                                (user.uid === c.authorUid || isAuthor || isModerator);
                              return (
                                <div
                                  key={c.id}
                                  className="p-2.5 bg-[#FAF8F4] border border-[#EBE6DF] text-xs"
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#57534E]">
                                    <span className="font-medium text-[#1C1917]">
                                      {c.authorName}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span>{formatPostDate(c.createdAt)}</span>
                                      {canDelComment && (
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteComment(post.id, c.id)}
                                          aria-label="Delete reply"
                                          className="text-[#78716C] hover:text-[#9A3412] cursor-pointer"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  <p className="mt-1 text-[#292524] leading-relaxed">{c.text}</p>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {user ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleAddComment(post.id);
                            }}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              maxLength={POST_LIMITS.COMMENT_TEXT_MAX}
                              value={commentDrafts[post.id] || ''}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({
                                  ...prev,
                                  [post.id]: e.target.value,
                                }))
                              }
                              placeholder="Write a reply..."
                              className="flex-1 px-3 py-1.5 text-xs border border-[#E4DFD5] bg-[#FAF8F4] text-[#1C1917] focus:outline-none focus:border-[#14532D]"
                            />
                            <button
                              type="submit"
                              disabled={
                                submittingCommentId === post.id ||
                                !(commentDrafts[post.id] || '').trim()
                              }
                              className="px-3 py-1.5 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
                            >
                              Reply
                            </button>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            className="text-xs text-[#14532D] hover:underline cursor-pointer"
                          >
                            Sign in with Google to reply
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
