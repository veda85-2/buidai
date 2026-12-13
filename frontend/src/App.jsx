import { useEffect, useState } from 'react';
import AuthPage from './components/AuthPage';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import Navbar from './components/Navbar';
import ProfilePage from './components/ProfilePage';
import ResearchWorkspace from './components/ResearchWorkspace';
import { authFetch, clearAuthToken, getAuthToken } from './utils/authStorage';

export default function App() {
  const [activePage, setActivePage] = useState('landing'); // 'landing' | 'workspace' | 'auth' | 'profile'
  const [workspaceSection, setWorkspaceSection] = useState('workspace'); // 'workspace' | 'history'
  const [profileTab, setProfileTab] = useState('overview'); // 'overview' | 'bookmarks' | 'history' | 'settings'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [user, setUser] = useState(null);
  const [preloadedRun, setPreloadedRun] = useState(null);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    authFetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
        } else {
          clearAuthToken();
        }
      })
      .catch(() => {
        // Keep unauthenticated if backend session probe fails
      });
  }, []);

  const navigateTo = (page) => {
    if (page === 'workspace') {
      setWorkspaceSection('workspace');
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenHistory = () => {
    setWorkspaceSection('history');
    setActivePage('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProfileTab = (tab = 'overview') => {
    if (!user) {
      setAuthMode('login');
      setActivePage('auth');
      return;
    }
    setProfileTab(tab);
    setActivePage('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    navigateTo('auth');
  };

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    if (!authenticatedUser.profileCompleted) {
      setProfileTab('overview');
      navigateTo('profile');
    } else {
      navigateTo('workspace');
    }
  };

  const handleLogout = async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on stateless logout
    }
    clearAuthToken();
    setUser(null);
    navigateTo('landing');
  };

  const handleToggleBookmark = async (publication) => {
    if (!user) {
      handleOpenAuth('login');
      return;
    }
    try {
      const resp = await authFetch('/api/auth/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ publication }),
      });
      if (!resp.ok) return;
      const data = await resp.json();
      setUser((prev) => (prev ? { ...prev, bookmarks: data.bookmarks || [] } : prev));
    } catch {
      // Ignore transient bookmark failure
    }
  };

  const handleOpenRunInWorkspace = (run) => {
    setPreloadedRun(run);
    setWorkspaceSection('workspace');
    setActivePage('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navbarActiveKey =
    activePage === 'profile' && profileTab === 'history' ? 'profile-history' : activePage;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#F5F8FC] text-[#102F46]">
      <Navbar
        activePage={navbarActiveKey}
        activeWorkspaceSection={workspaceSection}
        onNavigate={navigateTo}
        onOpenHistory={handleOpenHistory}
        onOpenProfileTab={handleOpenProfileTab}
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <div className="flex-1">
        {activePage === 'landing' && (
          <LandingPage onStartResearch={() => navigateTo('workspace')} />
        )}
        {activePage === 'auth' && (
          <AuthPage
            initialMode={authMode}
            onAuthSuccess={handleAuthSuccess}
            onBackHome={() => navigateTo('landing')}
          />
        )}
        {activePage === 'profile' && user && (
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
        )}
        {activePage === 'workspace' && (
          <ResearchWorkspace
            user={user}
            initialSection={workspaceSection}
            preloadedRun={preloadedRun}
            onClearPreloadedRun={() => setPreloadedRun(null)}
            onOpenAuth={handleOpenAuth}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </div>

      <Footer onNavigate={navigateTo} onOpenHistory={handleOpenHistory} />
    </div>
  );
}
