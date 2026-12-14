import { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  Lock,
  Save,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AdminSession, KittyPostContent } from './KittyMemorialPost';

export interface SiteContentOverrides {
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  kittyPost: KittyPostContent;
}

interface AdminOverviewResponse {
  adminName: string;
  expiresAt: number;
  aiConfigured: boolean;
  cachedSurahs: number;
  cachedTtsClips: number;
  sections: Array<{ id: string; label: string }>;
}

interface AdminRefatPanelProps {
  open: boolean;
  session: AdminSession;
  overrides: SiteContentOverrides;
  onClose: () => void;
  onLockAdmin: () => void;
  onApplyOverrides: (next: SiteContentOverrides) => void;
}

export function AdminRefatPanel({
  open,
  session,
  overrides,
  onClose,
  onLockAdmin,
  onApplyOverrides,
}: AdminRefatPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'kitty' | 'website'>('overview');
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);

  // Kitty editor fields
  const [kittyTitle, setKittyTitle] = useState<string>(overrides.kittyPost.title);
  const [kittyPetName, setKittyPetName] = useState<string>(overrides.kittyPost.petName);
  const [kittyEra, setKittyEra] = useState<string>(overrides.kittyPost.eraLabel);
  const [kittyBody, setKittyBody] = useState<string>(overrides.kittyPost.body);
  const [kittyCitation, setKittyCitation] = useState<string>(overrides.kittyPost.citation);

  // Website hero & announcement fields
  const [heroTitle, setHeroTitle] = useState<string>(overrides.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState<string>(overrides.heroSubtitle);
  const [announcement, setAnnouncement] = useState<string>(overrides.announcement);

  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setKittyTitle(overrides.kittyPost.title);
    setKittyPetName(overrides.kittyPost.petName);
    setKittyEra(overrides.kittyPost.eraLabel);
    setKittyBody(overrides.kittyPost.body);
    setKittyCitation(overrides.kittyPost.citation);
    setHeroTitle(overrides.heroTitle);
    setHeroSubtitle(overrides.heroSubtitle);
    setAnnouncement(overrides.announcement);
  }, [overrides]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${session.token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          onLockAdmin();
          return null;
        }
        return (await res.json()) as AdminOverviewResponse;
      })
      .then((data) => {
        if (active && data) setOverview(data);
      })
      .catch(() => {
        // Ignore transient overview fetch failure
      });
    return () => {
      active = false;
    };
  }, [open, session.token, onLockAdmin]);

  if (!open) return null;

  async function saveKittyPost(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/kitty-post', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          title: kittyTitle,
          petName: kittyPetName,
          eraLabel: kittyEra,
          body: kittyBody,
          citation: kittyCitation,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        overrides?: SiteContentOverrides;
      };
      if (res.status === 401) {
        onLockAdmin();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to update Kitty post.');

      const next: SiteContentOverrides = {
        ...overrides,
        kittyPost: data.overrides?.kittyPost || {
          title: kittyTitle.trim(),
          petName: kittyPetName.trim(),
          eraLabel: kittyEra.trim(),
          body: kittyBody.trim(),
          citation: kittyCitation.trim(),
        },
      };
      onApplyOverrides(next);
      setStatusMessage('Old Kitty Post updated across the website.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save Kitty post.');
    } finally {
      setSaving(false);
    }
  }

  async function saveWebsiteOverrides(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/admin/site-overrides', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify({
          heroTitle,
          heroSubtitle,
          announcement,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        overrides?: SiteContentOverrides;
      };
      if (res.status === 401) {
        onLockAdmin();
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Failed to save website copy.');

      const next: SiteContentOverrides = {
        ...overrides,
        heroTitle: data.overrides?.heroTitle || heroTitle.trim(),
        heroSubtitle: data.overrides?.heroSubtitle || heroSubtitle.trim(),
        announcement: data.overrides?.announcement ?? announcement.trim(),
      };
      onApplyOverrides(next);
      setStatusMessage('Website headline, summary, and notice banner updated.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save website changes.');
    } finally {
      setSaving(false);
    }
  }

  function jumpToSection(id: string) {
    onClose();
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Refat Website Studio"
    >
      <div className="bg-white border border-[#D6CEBE] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4DFD5] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#14532D]" />
            <div>
              <h3 className="text-xl font-serif font-semibold text-[#1C1917]">
                Admin {session.adminName} — Sanctuary Control &amp; Editor
              </h3>
              <p className="text-xs text-[#57534E]">
                Inspect all live website sections, edit the Kitty Post, and update homepage text.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLockAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#9A3412]/30 text-[#9A3412] rounded-lg hover:bg-[#9A3412]/5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock Admin
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Panel"
              className="p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-4 border-b border-[#EBE6DF] flex flex-wrap gap-2 bg-white">
          {(
            [
              { id: 'overview', label: 'See Full Website' },
              { id: 'kitty', label: 'Edit Old Kitty Post' },
              { id: 'website', label: 'Edit Website Hero & Notice' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setStatusMessage(null);
                setErrorMessage(null);
              }}
              className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'border-[#14532D] text-[#14532D]'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {statusMessage && (
            <div className="mb-4 p-3 border border-[#14532D]/30 bg-[#14532D]/5 text-xs text-[#14532D] flex items-center gap-2">
              <Check className="w-4 h-4" />
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="mb-4 p-3 border border-[#9A3412]/30 bg-[#9A3412]/5 text-xs text-[#9A3412]">
              {errorMessage}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 border border-[#E4DFD5] bg-[#FAF8F4]">
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">Admin Status</p>
                  <p className="mt-1 text-lg font-serif font-semibold text-[#14532D]">
                    Verified ({session.adminName})
                  </p>
                </div>
                <div className="p-4 border border-[#E4DFD5] bg-[#FAF8F4]">
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">AI Backend</p>
                  <p className="mt-1 text-lg font-serif font-semibold text-[#1C1917]">
                    {overview?.aiConfigured ? 'Connected' : 'Ready'}
                  </p>
                </div>
                <div className="p-4 border border-[#E4DFD5] bg-[#FAF8F4]">
                  <p className="text-xs uppercase tracking-widest text-[#57534E]">Cached Surahs</p>
                  <p className="mt-1 text-lg font-serif font-semibold text-[#1C1917] tabular-nums">
                    {overview?.cachedSurahs ?? 0}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-serif font-semibold text-[#1C1917] mb-3">
                  Live Website Sections (Click to View)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    overview?.sections || [
                      { id: 'top', label: 'Hero & Prayer Operations' },
                      { id: 'kalimas', label: 'Six Kalimas' },
                      { id: 'recitations', label: 'Qari Recitations & Tajwid' },
                      { id: 'quran', label: 'Holy Quran Reader & PDF' },
                      { id: 'hadith', label: 'Authenticated Hadith' },
                      { id: 'science-islam', label: 'Science & Islam' },
                      { id: 'qibla-compass', label: 'Live Qibla Compass' },
                      { id: 'islamic-life', label: 'Salah, Adhkar, Names & Zakat' },
                      { id: 'kitty-post', label: 'Old Kitty Memorial Post' },
                      { id: 'community-posts', label: 'Community Video, Audio & Text' },
                      { id: 'din-ai', label: 'Din AI Studio' },
                    ]
                  ).map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => jumpToSection(sec.id)}
                      className="p-3.5 border border-[#E4DFD5] bg-white hover:border-[#14532D] flex items-center justify-between text-left transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-medium text-[#1C1917]">{sec.label}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#14532D]">
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'kitty' && (
            <form onSubmit={saveKittyPost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Kitty Memory Label
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={kittyPetName}
                    onChange={(e) => setKittyPetName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    Era / Tagline
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={kittyEra}
                    onChange={(e) => setKittyEra(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  Post Headline
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={kittyTitle}
                  onChange={(e) => setKittyTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  Detailed Story &amp; Photo Description
                </label>
                <textarea
                  rows={5}
                  required
                  maxLength={4000}
                  value={kittyBody}
                  onChange={(e) => setKittyBody(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  Prophetic Wisdom / Citation
                </label>
                <input
                  type="text"
                  maxLength={180}
                  value={kittyCitation}
                  onChange={(e) => setKittyCitation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => jumpToSection('kitty-post')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#D6CEBE] text-[#1C1917] rounded-lg cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Preview Post
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save Kitty Post'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'website' && (
            <form onSubmit={saveWebsiteOverrides} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  Sanctuary Announcement Bar (leave empty to hide)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="Optional welcome notice displayed at the top of the website"
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  Main Hero Headline
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  Main Hero Description
                </label>
                <textarea
                  rows={4}
                  required
                  maxLength={500}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4DFD5] bg-[#FAF8F4]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => jumpToSection('top')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#D6CEBE] text-[#1C1917] rounded-lg cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Preview Homepage
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium bg-[#14532D] text-[#FAF8F4] rounded-lg hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save Website Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
