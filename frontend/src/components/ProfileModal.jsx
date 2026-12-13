import { useState } from 'react';
import {
  Bookmark,
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogOut,
  Save,
  Shield,
  Stethoscope,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { authFetch } from '../utils/authStorage';

const ROLES = [
  'Medical Researcher',
  'Medical Student',
  'Physician-Scientist',
  'Clinical Epidemiologist',
  'Healthcare Professional',
  'Pharmacologist / Biostatistician',
];

const SOURCE_OPTIONS = [
  { id: 'pubmed', label: 'PubMed / NCBI' },
  { id: 'who', label: 'WHO' },
  { id: 'nih', label: 'NIH' },
  { id: 'cdc', label: 'CDC' },
];

export default function ProfileModal({
  user,
  onClose,
  onUserUpdated,
  onLogout,
  onToggleBookmark,
}) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'bookmarks'
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [role, setRole] = useState(user?.profile?.role || 'Medical Researcher');
  const [institution, setInstitution] = useState(user?.profile?.institution || '');
  const [specialty, setSpecialty] = useState(user?.profile?.specialty || '');
  const [orcid, setOrcid] = useState(user?.profile?.orcid || '');
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [preferredSources, setPreferredSources] = useState(
    user?.profile?.preferredSources || ['pubmed', 'who', 'nih'],
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const toggleSource = (id) => {
    setPreferredSources((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const resp = await authFetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          avatarUrl,
          role,
          institution,
          specialty,
          orcid,
          bio,
          preferredSources,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Failed to update profile.');
      }
      onUserUpdated(data.user);
      setMessage('Researcher profile saved and synced with your workspace.');
    } catch (err) {
      setError(err?.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.fullName || user?.email || 'M')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const bookmarks = user?.bookmarks || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04263F]/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#073B60]/15 bg-white shadow-2xl animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#073B60]/10 bg-[#073B60] px-6 py-5 text-white">
          <div className="flex items-center gap-3.5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user.fullName}
                className="h-12 w-12 rounded-full border-2 border-cyan-300 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0891B2] font-display text-lg font-bold text-white ring-2 ring-cyan-300/60">
                {initials}
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-bold">{user.fullName}</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-200">
                <span>{user.email}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                  <Shield className="h-3 w-3 text-cyan-300" />
                  {user.authProvider === 'google' ? 'Google Auth' : 'Email Auth'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close profile dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between border-b border-[#073B60]/10 bg-[#F5F8FC] px-6 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'profile'
                  ? 'bg-[#073B60] text-white shadow-sm'
                  : 'text-[#4B677D] hover:bg-white hover:text-[#073B60]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Researcher Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookmarks')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'bookmarks'
                  ? 'bg-[#073B60] text-white shadow-sm'
                  : 'text-[#4B677D] hover:bg-white hover:text-[#073B60]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Saved Studies ({bookmarks.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'profile' ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {message && (
                <div className="flex items-center gap-2 rounded-xl border border-[#15803D]/25 bg-[#15803D]/10 px-4 py-2.5 text-xs font-medium text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{message}</span>
                </div>
              )}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#073B60]">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 text-sm focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#073B60]">
                    <span className="inline-flex items-center gap-1">
                      <Stethoscope className="h-3.5 w-3.5 text-[#0891B2]" />
                      Role / Title
                    </span>
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 text-sm focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#073B60]">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-[#0891B2]" />
                      Institution / Hospital
                    </span>
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="University Medical Center"
                    className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 text-sm focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#073B60]">
                    Medical Specialty / Focus
                  </label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="Cardiology, Immunology, etc."
                    className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 text-sm focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#073B60]">
                    ORCID iD (Optional)
                  </label>
                  <input
                    type="text"
                    value={orcid}
                    onChange={(e) => setOrcid(e.target.value)}
                    placeholder="0000-0002-1825-0097"
                    className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 font-mono text-xs focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#073B60]">
                    Profile Photo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 text-sm focus:border-[#0891B2] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#073B60]">
                  Research Bio &amp; Interests
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your active clinical literature focus or systematic review interests..."
                  className="mt-1 w-full rounded-xl border border-[#073B60]/20 bg-[#F5F8FC] px-3.5 py-2 text-sm focus:border-[#0891B2] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#073B60]">
                  Preferred Default Medical Sources
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SOURCE_OPTIONS.map((src) => {
                    const active = preferredSources.includes(src.id);
                    return (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => toggleSource(src.id)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#0891B2] bg-[#0891B2]/10 text-[#073B60]'
                            : 'border-[#073B60]/15 bg-[#F5F8FC] text-[#4B677D]'
                        }`}
                      >
                        {src.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end border-t border-[#073B60]/10 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#073B60] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#0891B2] disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Save Researcher Profile</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {bookmarks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#073B60]/15 bg-[#F5F8FC] p-6 text-center text-sm text-[#4B677D]">
                  No saved studies yet. Bookmark any publication card in Research Results to keep it
                  in your personal library.
                </div>
              ) : (
                bookmarks.map((pub, idx) => (
                  <div
                    key={`${pub.originalUrl}-${idx}`}
                    className="rounded-xl border border-[#073B60]/10 bg-[#F5F8FC] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-[#073B60] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          {pub.sourceName}
                        </span>
                        <h4 className="mt-2 font-display text-sm font-bold text-[#073B60]">
                          {pub.publicationTitle}
                        </h4>
                        <p className="mt-1 text-xs text-[#4B677D]">
                          {pub.publicationDate} • {pub.studyType} • n={pub.sampleSize}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(pub)}
                        title="Remove from saved studies"
                        className="rounded-lg p-1.5 text-[#4B677D] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {pub.originalUrl && pub.originalUrl !== 'Not reported' && (
                      <a
                        href={pub.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline"
                      >
                        <span>Open Source</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
