import { useEffect, useState } from 'react';
import AuthPage from './components/AuthPage';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import Navbar from './components/Navbar';
import ProfileModal from './components/ProfileModal';
import ResearchWorkspace from './components/ResearchWorkspace';
import { authFetch, clearAuthToken, getAuthToken } from './utils/authStorage';

export default function App() {
  const [activePage, setActivePage] = useState('landing'); // 'landing' | 'workspace' | 'auth'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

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
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    navigateTo('auth');
  };

  const handleAuthSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    navigateTo('workspace');
    if (!authenticatedUser.profileCompleted) {
      setProfileOpen(true);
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
    setProfileOpen(false);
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

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FC] text-[#102F46]">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        user={user}
        onOpenAuth={handleOpenAuth}
        onOpenProfile={() => setProfileOpen(true)}
        onLogout={handleLogout}
      />

      <div className="flex-1">
        {activePage === 'landing' && (
          <LandingPage
            user={user}
            onStartResearch={() => navigateTo('workspace')}
            onOpenAuth={handleOpenAuth}
          />
        )}
        {activePage === 'auth' && (
          <AuthPage
            initialMode={authMode}
            onAuthSuccess={handleAuthSuccess}
            onBackHome={() => navigateTo('landing')}
          />
        )}
        {activePage === 'workspace' && (
          <ResearchWorkspace
            user={user}
            onOpenAuth={handleOpenAuth}
            onOpenProfile={() => setProfileOpen(true)}
            onLogout={handleLogout}
            onToggleBookmark={handleToggleBookmark}
          />
        )}
      </div>

      <Footer onNavigate={navigateTo} />

      {profileOpen && user && (
        <ProfileModal
          user={user}
          onClose={() => setProfileOpen(false)}
          onUserUpdated={(updated) => setUser(updated)}
          onLogout={handleLogout}
          onToggleBookmark={handleToggleBookmark}
        />
      )}
    </div>
  );
}
