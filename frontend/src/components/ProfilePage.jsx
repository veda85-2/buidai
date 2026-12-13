import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  LogOut,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  Stethoscope,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { authFetch } from '../utils/authStorage';
import { clearResearchHistory, loadResearchHistory } from '../utils/historyStorage';

const ROLES = [
  'Medical Researcher',
  'Medical Student',
  'Physician-Scientist',
  'Clinical Epidemiologist',
  'Healthcare Professional',
  'Pharmacologist / Biostatistician',
];

const SOURCE_OPTIONS = [
  { id: 'pubmed', label: 'PubMed / NCBI', domain: 'pubmed.ncbi.nlm.nih.gov' },
  { id: 'who', label: 'WHO', domain: 'who.int' },
  { id: 'nih', label: 'NIH', domain: 'nih.gov' },
  { id: 'cdc', label: 'CDC', domain: 'cdc.gov' },
];

const ORCID_REGEX = /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i;

export default function ProfilePage({
  user,
  activeTab = 'overview',
  onTabChange,
  onUserUpdated,
  onLogout,
  onToggleBookmark,
  onBackToWorkspace,
  onOpenRunInWorkspace,
}) {
  const [editing, setEditing] = useState(false);
  const [history, setHistory] = useState(() => loadResearchHistory(user?.id));

  // Form state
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
  const [feedback, setFeedback] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setHistory(loadResearchHistory(user?.id));
    resetFormFromUser(user);
  }, [user]);

  function resetFormFromUser(u) {
    setFullName(u?.fullName || '');
    setAvatarUrl(u?.avatarUrl || '');
    setRole(u?.profile?.role || 'Medical Researcher');
    setInstitution(u?.profile?.institution || '');
    setSpecialty(u?.profile?.specialty || '');
    setOrcid(u?.profile?.orcid || '');
    setBio(u?.profile?.bio || '');
    setPreferredSources(u?.profile?.preferredSources || ['pubmed', 'who', 'nih']);
    setFormError('');
  }

  const stats = useMemo(() => {
    const totalPublications = history.reduce(
      (sum, item) => sum + (item?.report?.publications?.length || 0),
      0,
    );
    return {
      investigations: history.length,
      publicationsReviewed: totalPublications,
      savedStudies: user?.bookmarks?.length || 0,
      preferredSources: user?.profile?.preferredSources?.length || 0,
    };
  }, [history, user?.bookmarks, user?.profile?.preferredSources]);

  const initials = (user?.fullName || user?.email || 'R')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const toggleSource = (id) => {
    setPreferredSources((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((s) => s !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFeedback('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setFormError('Full name must be at least 2 characters.');
      return;
    }

    const trimmedOrcid = orcid.trim();
    if (trimmedOrcid && !ORCID_REGEX.test(trimmedOrcid)) {
      setFormError('ORCID iD must follow the standard 0000-0000-0000-0000 format.');
      return;
    }

    const trimmedAvatar = avatarUrl.trim();
    if (trimmedAvatar) {
      try {
        const parsed = new URL(trimmedAvatar);
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          setFormError('Profile photo URL must start with http:// or https://');
          return;
        }
      } catch {
        setFormError('Please enter a valid URL for your profile photograph.');
        return;
      }
    }

    setSaving(true);
    try {
      const resp = await authFetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          avatarUrl: trimmedAvatar,
          role,
          institution: institution.trim(),
          specialty: specialty.trim(),
          orcid: trimmedOrcid,
          bio: bio.trim(),
          preferredSources,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data?.error || 'Failed to save profile changes.');
      }
      onUserUpdated(data.user);
      setEditing(false);
      setFeedback('Profile updated and synced with your Research Workspace.');
    } catch (err) {
      setFormError(err?.message || 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    resetFormFromUser(user);
    setEditing(false);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'bookmarks', label: `Saved Studies (${user?.bookmarks?.length || 0})`, icon: Bookmark },
    { id: 'history', label: `Research History (${history.length})`, icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderEditForm = (showCancel = true) => (
    <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-[18px] font-semibold text-[#073B60]">Edit Researcher Profile</h3>
          <p className="text-[14px] text-[#4B677D]">
            Update your clinical credentials, research interests, and default sources.
          </p>
        </div>
      </div>

      {formError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
          {formError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="prof-fullname" className="block text-[14px] font-medium text-[#073B60]">
            Full Name *
          </label>
          <input
            id="prof-fullname"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]/20"
          />
        </div>

        <div>
          <label htmlFor="prof-role" className="block text-[14px] font-medium text-[#073B60]">
            Clinical / Research Role *
          </label>
          <select
            id="prof-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prof-institution" className="block text-[14px] font-medium text-[#073B60]">
            Institution / Affiliation
          </label>
          <input
            id="prof-institution"
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g., Johns Hopkins School of Medicine"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prof-specialty" className="block text-[14px] font-medium text-[#073B60]">
            Medical Specialty
          </label>
          <input
            id="prof-specialty"
            type="text"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="e.g., Cardiology, Infectious Disease"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prof-orcid" className="block text-[14px] font-medium text-[#073B60]">
            ORCID iD
          </label>
          <input
            id="prof-orcid"
            type="text"
            value={orcid}
            onChange={(e) => setOrcid(e.target.value)}
            placeholder="0000-0002-1825-0097"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 font-mono text-[14px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prof-avatar" className="block text-[14px] font-medium text-[#073B60]">
            Profile Photograph URL
          </label>
          <input
            id="prof-avatar"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[15px] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="prof-bio" className="block text-[14px] font-medium text-[#073B60]">
          Research Interests &amp; Professional Bio
        </label>
        <textarea
          id="prof-bio"
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Summarize your research focus, ongoing reviews, or clinical inquiry areas..."
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-2.5 text-[15px] leading-[1.7] text-[#102F46] focus:border-[#0891B2] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <span className="block text-[14px] font-medium text-[#073B60]">
          Preferred Medical Research Sources
        </span>
        <p className="mt-0.5 text-[13px] text-[#4B677D]">
          Automatically pre-selected when you open the Research Workspace.
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {SOURCE_OPTIONS.map((src) => {
            const active = preferredSources.includes(src.id);
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => toggleSource(src.id)}
                className={`rounded-xl border px-4 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? 'border-[#0891B2] bg-[#0891B2]/10 text-[#073B60]'
                    : 'border-slate-200 bg-[#F5F8FC] text-[#4B677D] hover:bg-white'
                }`}
              >
                {src.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
        {showCancel && (
          <button
            type="button"
            onClick={handleCancelEdit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-medium text-[#102F46] transition-colors hover:bg-[#F5F8FC]"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#073B60] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0891B2] disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Save Profile</span>
            </>
          )}
        </button>
      </div>
    </form>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F5F8FC] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
        {/* Top Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#073B60] transition-colors hover:text-[#0891B2]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Research Workspace</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-[14px] font-medium text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Profile Header Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#0891B2]/30 bg-[#073B60] text-2xl font-semibold text-white">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-[24px] font-semibold text-[#073B60] sm:text-[28px]">
                    {user.fullName}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0891B2]/10 px-3 py-0.5 text-[12px] font-medium text-[#0891B2]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {user.authProvider === 'google' ? 'Google Account' : 'Verified Account'}
                  </span>
                </div>

                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-medium text-[#102F46]">
                  <span className="inline-flex items-center gap-1.5">
                    <Stethoscope className="h-4 w-4 text-[#0891B2]" />
                    {user.profile?.role || 'Medical Researcher'}
                  </span>
                  {user.profile?.specialty && (
                    <span className="text-[#4B677D]">• {user.profile.specialty}</span>
                  )}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[14px] text-[#4B677D]">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-[#0891B2]" />
                    <span className="break-all">{user.email}</span>
                  </span>
                  {user.profile?.institution && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-4 w-4 text-[#0891B2]" />
                      <span>{user.profile.institution}</span>
                    </span>
                  )}
                  {user.profile?.orcid && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-medium text-[#073B60]">ORCID:</span>
                      <span className="font-mono text-[13px] text-[#102F46]">
                        {user.profile.orcid}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onTabChange('overview');
                  setEditing((v) => !v);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#073B60] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0891B2]"
              >
                <Edit3 className="h-4 w-4" />
                <span>{editing ? 'Close Editor' : 'Edit Profile'}</span>
              </button>
            </div>
          </div>

          {/* Real Data Statistics Bar */}
          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4">
              <p className="text-[13px] font-medium text-[#4B677D]">Investigations Run</p>
              <p className="mt-1 text-[24px] font-semibold text-[#073B60]">
                {stats.investigations}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4">
              <p className="text-[13px] font-medium text-[#4B677D]">Publications Extracted</p>
              <p className="mt-1 text-[24px] font-semibold text-[#073B60]">
                {stats.publicationsReviewed}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4">
              <p className="text-[13px] font-medium text-[#4B677D]">Saved Studies</p>
              <p className="mt-1 text-[24px] font-semibold text-[#073B60]">
                {stats.savedStudies}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-[#F5F8FC] p-4">
              <p className="text-[13px] font-medium text-[#4B677D]">Preferred Sources</p>
              <p className="mt-1 text-[24px] font-semibold text-[#073B60]">
                {stats.preferredSources}
              </p>
            </div>
          </div>
        </section>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-[#15803D]/25 bg-[#15803D]/10 px-4 py-3 text-[14px] font-medium text-[#15803D]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setEditing(false);
                  onTabChange(tab.id);
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#073B60] text-white shadow-sm'
                    : 'text-[#4B677D] hover:bg-white hover:text-[#073B60]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {editing && renderEditForm(true)}

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Left 2 cols: Bio + Recent Research Activity */}
              <div className="space-y-6 lg:col-span-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h2 className="text-[20px] font-semibold text-[#073B60]">
                    Research Interests &amp; Bio
                  </h2>
                  {user.profile?.bio ? (
                    <p className="mt-3 text-[15px] leading-[1.7] text-[#102F46]">
                      {user.profile.bio}
                    </p>
                  ) : (
                    <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-[#F5F8FC] p-4 text-[14px] text-[#4B677D]">
                      No research bio added yet. Click{' '}
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="font-semibold text-[#0891B2] hover:underline"
                      >
                        Edit Profile
                      </button>{' '}
                      to add your research focus and clinical interests.
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[20px] font-semibold text-[#073B60]">
                      Recent Research Activity
                    </h2>
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onTabChange('history')}
                        className="text-[14px] font-medium text-[#0891B2] hover:underline"
                      >
                        View all
                      </button>
                    )}
                  </div>

                  {history.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#F5F8FC] p-5 text-[14px] text-[#4B677D]">
                      <p>No investigations recorded on this device yet.</p>
                      <button
                        type="button"
                        onClick={onBackToWorkspace}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#0891B2] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#073B60]"
                      >
                        <span>Start an Investigation</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {history.slice(0, 4).map((run) => (
                        <button
                          key={run.id}
                          type="button"
                          onClick={() => onOpenRunInWorkspace(run)}
                          className="flex w-full items-start justify-between gap-4 rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 text-left transition-colors hover:border-[#0891B2] hover:bg-white"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-[#073B60]">{run.query}</p>
                            <p className="mt-1 text-[13px] text-[#4B677D]">
                              {new Date(run.completedAt || run.startedAt).toLocaleString()} •{' '}
                              {run.report?.publications?.length || 0} extracted publications
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
                              run.status === 'success'
                                ? 'bg-[#15803D]/10 text-[#15803D]'
                                : 'bg-[#D97706]/15 text-[#D97706]'
                            }`}
                          >
                            {run.status === 'success' ? 'Complete' : 'Partial'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right col: Credentials & Preferred Sources */}
              <div className="space-y-6">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h2 className="text-[20px] font-semibold text-[#073B60]">
                    Academic Details
                  </h2>
                  <dl className="mt-4 space-y-3 text-[14px]">
                    <div>
                      <dt className="text-[#4B677D]">Institution</dt>
                      <dd className="mt-0.5 font-medium text-[#102F46]">
                        {user.profile?.institution || 'Not added'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B677D]">Medical Specialty</dt>
                      <dd className="mt-0.5 font-medium text-[#102F46]">
                        {user.profile?.specialty || 'Not added'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#4B677D]">ORCID iD</dt>
                      <dd className="mt-0.5 font-mono text-[13px] text-[#102F46]">
                        {user.profile?.orcid || 'Not added'}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
                  <h2 className="text-[20px] font-semibold text-[#073B60]">
                    Preferred Sources
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    {SOURCE_OPTIONS.filter((s) =>
                      (user.profile?.preferredSources || []).includes(s.id),
                    ).map((src) => (
                      <div
                        key={src.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F5F8FC] px-3.5 py-2.5 text-[14px]"
                      >
                        <span className="font-medium text-[#073B60]">{src.label}</span>
                        <span className="text-[12px] text-[#0891B2]">{src.domain}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bookmarks' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="text-[22px] font-semibold text-[#073B60]">Saved Studies</h2>
            <p className="mt-1 text-[15px] text-[#4B677D]">
              Studies and agency guidelines you bookmarked from Research Results.
            </p>

            {(user?.bookmarks || []).length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-[#F5F8FC] p-6 text-center text-[15px] text-[#4B677D]">
                You have not bookmarked any studies yet. Save publication cards from any research
                report to build your reading list.
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {user.bookmarks.map((pub, idx) => (
                  <article
                    key={`${pub.originalUrl}-${idx}`}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F5F8FC] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="rounded-full bg-[#073B60] px-3 py-0.5 text-[12px] font-medium text-white">
                          {pub.sourceName}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(pub)}
                          title="Remove bookmark"
                          className="rounded-lg p-1.5 text-[#4B677D] transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <h3 className="mt-3 text-[16px] font-semibold leading-snug text-[#073B60]">
                        {pub.publicationTitle}
                      </h3>
                      <p className="mt-2 text-[13px] text-[#4B677D]">
                        {pub.publicationDate || 'Not reported'} • {pub.studyType || 'Not reported'}
                        {pub.sampleSize && pub.sampleSize !== 'Not reported'
                          ? ` • n=${pub.sampleSize}`
                          : ''}
                      </p>
                    </div>

                    {pub.originalUrl && pub.originalUrl !== 'Not reported' && (
                      <a
                        href={pub.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0891B2] hover:underline"
                      >
                        <span>View original source</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'history' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-semibold text-[#073B60]">Research History</h2>
                <p className="mt-1 text-[15px] text-[#4B677D]">
                  Investigations saved locally in your browser for this account.
                </p>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory(clearResearchHistory(user?.id))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[13px] font-medium text-amber-800 hover:bg-amber-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear History</span>
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-[#F5F8FC] p-6 text-center text-[15px] text-[#4B677D]">
                No completed research investigations saved yet.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenRunInWorkspace(item)}
                    className="flex w-full flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 text-left transition-colors hover:border-[#0891B2] hover:bg-white sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-[#0891B2]" />
                        <p className="font-medium text-[#073B60]">{item.query}</p>
                      </div>
                      <p className="mt-1 text-[13px] text-[#4B677D]">
                        {new Date(item.completedAt || item.startedAt).toLocaleString()} •{' '}
                        {item.report?.publications?.length || 0} publications extracted
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[14px] font-medium text-[#0891B2]">
                      <span>Open report</span>
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            {renderEditForm(false)}
          </div>
        )}
      </div>
    </div>
  );
}
