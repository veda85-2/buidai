import { useEffect, useState } from 'react';
import AuthPage from './components/AuthPage';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import Navbar from './components/Navbar';
import ProfilePage from './components/ProfilePage';
import ResearchWorkspace from './components/ResearchWorkspace';
import { authFetch, clearAuthToken, getAuthToken } from './utils/authStorage';

const PENDING_INTENT_KEY = 'mediscope_pending_intent_v1';

function readPendingIntent() {
  try {
    const raw = sessionStorage.getItem(PENDING_INTENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePendingIntent(intent) {
  try {
    if (intent) {
      sessionStorage.setItem(PENDING_INTENT_KEY, JSON.stringify(intent));
    } else {
      sessionStorage.removeItem(PENDING_INTENT_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

function pageToPath(page, authMode) {
  if (page === 'workspace') return '/workspace';
  if (page === 'profile') return '/profile';
  if (page === 'auth') return authMode === 'signup' ? '/signup' : '/login';
  return '/';
}

function parseInitialPath() {
  const path = (window.location.pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  if (path === '/workspace' || path === '/research') {
    return { page: 'workspace', workspaceSection: 'workspace' };
  }
  if (path === '/history') {
    return { page: 'workspace', workspaceSection: 'history' };
  }
  if (path === '/profile') {
    return { page: 'profile', profileTab: 'overview' };
  }
  if (path === '/login') {
    return { page: 'auth', authMode: 'login' };
  }
  if (path === '/signup') {
    return { page: 'auth', authMode: 'signup' };
  }
  return { page: 'landing' };
}

export default function App() {
  const initialRoute = parseInitialPath();

  const [activePage, setActivePage] = useState(initialRoute.page);
  const [workspaceSection, setWorkspaceSection] = useState(
    initialRoute.workspaceSection || 'workspace',
  );
  const [profileTab, setProfileTab] = useState(initialRoute.profileTab || 'overview');
  const [authMode, setAuthMode] = useState(initialRoute.authMode || 'login');
  const [authBanner, setAuthBanner] = useState('');

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(getAuthToken()));
  const [pendingIntent, setPendingIntent] = useState(() => readPendingIntent());
  const [initialWorkspaceQuery, setInitialWorkspaceQuery] = useState('');
  const [preloadedRun, setPreloadedRun] = useState(null);

  const syncBrowserUrl = (page, mode = authMode, replace = false) => {
    const targetPath = pageToPath(page, mode);
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthChecking(false);
      // If a visitor landed directly on a protected route URL (/workspace or /profile), guard it
      if (initialRoute.page === 'workspace' || initialRoute.page === 'profile') {
        const intent = {
          page: initialRoute.page,
          workspaceSection: initialRoute.workspaceSection || 'workspace',
          profileTab: initialRoute.profileTab || 'overview',
        };
        setPendingIntent(intent);
        writePendingIntent(intent);
        setAuthMode('signup');
        setAuthBanner('Create a free account to start your medical research.');
        setActivePage('auth');
        syncBrowserUrl('auth', 'signup', true);
      }
      return;
    }

    authFetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
        } else {
          clearAuthToken();
          if (initialRoute.page === 'workspace' || initialRoute.page === 'profile') {
            const intent = {
              page: initialRoute.page,
              workspaceSection: initialRoute.workspaceSection || 'workspace',
              profileTab: initialRoute.profileTab || 'overview',
            };
            setPendingIntent(intent);
            writePendingIntent(intent);
            setAuthMode('signup');
            setAuthBanner('Create a free account to start your medical research.');
            setActivePage('auth');
            syncBrowserUrl('auth', 'signup', true);
          }
        }
      })
      .catch(() => {
        // Keep unauthenticated if session validation cannot reach server
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = parseInitialPath();
      if ((next.page === 'workspace' || next.page === 'profile') && !user) {
        redirectToAuth({
          mode: 'signup',
          bannerMessage: 'Create a free account to start your medical research.',
          intent: {
            page: next.page,
            workspaceSection: next.workspaceSection || 'workspace',
            profileTab: next.profileTab || 'overview',
          },
          replaceHistory: true,
        });
        return;
      }
      if (next.authMode) setAuthMode(next.authMode);
      if (next.workspaceSection) setWorkspaceSection(next.workspaceSection);
      if (next.profileTab) setProfileTab(next.profileTab);
      setActivePage(next.page);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [user]);

  const navigateTo = (page, modeOverride) => {
    const nextMode = modeOverride || authMode;
    if (page === 'workspace') {
      setWorkspaceSection('workspace');
    }
    setActivePage(page);
    syncBrowserUrl(page, nextMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const redirectToAuth = ({
    mode = 'signup',
    bannerMessage = 'Create a free account to start your medical research.',
    intent = { page: 'workspace', workspaceSection: 'workspace' },
    replaceHistory = false,
  }) => {
    setPendingIntent(intent);
    writePendingIntent(intent);
    setAuthMode(mode);
    setAuthBanner(bannerMessage);
    setActivePage('auth');
    syncBrowserUrl('auth', mode, replaceHistory);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode = 'login', bannerMessage = '') => {
    setAuthBanner(bannerMessage);
    setAuthMode(mode);
    navigateTo('auth', mode);
  };

  const handleStartResearch = (pendingQuery = '') => {
    if (!user) {
      redirectToAuth({
        mode: 'signup',
        bannerMessage: 'Create a free account to start your medical research.',
        intent: {
          page: 'workspace',
          workspaceSection: 'workspace',
          pendingQuery: typeof pendingQuery === 'string' ? pendingQuery : '',
        },
      });
      return;
    }
    if (typeof pendingQuery === 'string' && pendingQuery.trim()) {
      setInitialWorkspaceQuery(pendingQuery);
    }
    navigateTo('workspace');
  };

  const handleOpenWorkspace = () => {
    if (!user) {
      redirectToAuth({
        mode: 'signup',
        bannerMessage: 'Create a free account to start your medical research.',
        intent: { page: 'workspace', workspaceSection: 'workspace' },
      });
      return;
    }
    navigateTo('workspace');
  };

  const handleOpenHistory = () => {
    if (!user) {
      redirectToAuth({
        mode: 'signup',
        bannerMessage: 'Create a free account to start your medical research.',
        intent: { page: 'workspace', workspaceSection: 'history' },
      });
      return;
    }
    setWorkspaceSection('history');
    setActivePage('workspace');
    syncBrowserUrl('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProfileTab = (tab = 'overview') => {
    if (!user) {
      redirectToAuth({
        mode: 'login',
        bannerMessage: 'Please log in or create an account to view your profile.',
        intent: { page: 'profile', profileTab: tab },
      });
      return;
    }
    setProfileTab(tab);
    navigateTo('profile');
  };

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setAuthBanner('');

    const intent = pendingIntent || readPendingIntent();
    setPendingIntent(null);
    writePendingIntent(null);

    if (intent?.pendingQuery) {
      setInitialWorkspaceQuery(intent.pendingQuery);
    }

    if (intent?.page === 'profile') {
      setProfileTab(intent.profileTab || 'overview');
      navigateTo('profile');
      return;
    }

    setWorkspaceSection(intent?.workspaceSection || 'workspace');
    setActivePage('workspace');
    syncBrowserUrl('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSessionExpired = (preservedQuery = '') => {
    clearAuthToken();
    setUser(null);
    redirectToAuth({
      mode: 'login',
      bannerMessage: 'Your session has expired. Please log in to continue your research.',
      intent: {
        page: 'workspace',
        workspaceSection: 'workspace',
        pendingQuery: preservedQuery,
      },
    });
  };

  const handleLogout = async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on stateless logout
    }
    clearAuthToken();
    setUser(null);
    setPendingIntent(null);
    writePendingIntent(null);
    setInitialWorkspaceQuery('');
    setPreloadedRun(null);
    setAuthBanner('');
    navigateTo('landing');
  };

  const handleToggleBookmark = async (publication) => {
    if (!user) {
      redirectToAuth({
        mode: 'signup',
        bannerMessage: 'Create a free account to save and bookmark studies.',
        intent: { page: 'workspace', workspaceSection: 'workspace' },
      });
      return;
    }
    try {
      const resp = await authFetch('/api/auth/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publication }),
      });
      if (resp.status === 401) {
        handleSessionExpired();
        return;
      }
      if (!resp.ok) return;
      const data = await resp.json();
      setUser((prev) => (prev ? { ...prev, bookmarks: data.bookmarks || [] } : prev));
    } catch {
      // Ignore transient bookmark failure
    }
  };

  const handleUsageUpdated = (usage) => {
    if (!usage) return;
    setUser((prev) => (prev ? { ...prev, usage } : prev));
  };

  const handleOpenRunInWorkspace = (run) => {
    if (!user) {
      redirectToAuth({
        mode: 'login',
        bannerMessage: 'Create a free account to start your medical research.',
        intent: { page: 'workspace', workspaceSection: 'workspace' },
      });
      return;
    }
    setPreloadedRun(run);
    setWorkspaceSection('workspace');
    setActivePage('workspace');
    syncBrowserUrl('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderMainContent = () => {
    if (activePage === 'landing') {
      return <LandingPage onStartResearch={() => handleStartResearch()} />;
    }

    if (activePage === 'auth') {
      return (
        <AuthPage
          initialMode={authMode}
          bannerMessage={authBanner}
          hasPendingQuery={Boolean(pendingIntent?.pendingQuery)}
          onAuthSuccess={handleAuthSuccess}
          onBackHome={() => {
            setAuthBanner('');
            navigateTo('landing');
          }}
        />
      );
    }

    if (authChecking) {
      return (
        <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-[15px] font-medium text-[#073B60] shadow-card">
            Verifying your session...
          </div>
        </div>
      );
    }

    // Protected route guard: never render Workspace or Profile when unauthenticated
    if (!user) {
      return (
        <AuthPage
          initialMode="signup"
          bannerMessage="Create a free account to start your medical research."
          hasPendingQuery={Boolean(pendingIntent?.pendingQuery)}
          onAuthSuccess={handleAuthSuccess}
          onBackHome={() => navigateTo('landing')}
        />
      );
    }

    if (activePage === 'profile') {
      return (
        <ProfilePage
          user={user}
          activeTab={profileTab}
          onTabChange={setProfileTab}
          onUserUpdated={(updated) => setUser(updated)}
          onLogout={handleLogout}
          onToggleBookmark={handleToggleBookmark}
          onBackToWorkspace={() => navigateTo('workspace')}
          onOpenRunInWorkspace={handleOpenRunInWorkspace}
        />
      );
    }

    return (
      <ResearchWorkspace
        user={user}
        initialSection={workspaceSection}
        initialQuery={initialWorkspaceQuery}
        onClearInitialQuery={() => setInitialWorkspaceQuery('')}
        preloadedRun={preloadedRun}
        onClearPreloadedRun={() => setPreloadedRun(null)}
        onRequireAuth={(q) => handleStartResearch(q)}
        onSessionExpired={handleSessionExpired}
        onUsageUpdated={handleUsageUpdated}
        onToggleBookmark={handleToggleBookmark}
      />
    );
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F5F8FC] text-[#102F46]">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        onStartResearch={() => handleStartResearch()}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenProfileTab={handleOpenProfileTab}
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <div className="flex-1">{renderMainContent()}</div>

      <Footer
        onNavigate={navigateTo}
        onOpenWorkspace={handleOpenWorkspace}
        onOpenHistory={handleOpenHistory}
      />
    </div>
  );
}
