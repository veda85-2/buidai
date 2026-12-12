import { useState } from 'react';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import Navbar from './components/Navbar';
import ResearchWorkspace from './components/ResearchWorkspace';

export default function App() {
  const [activePage, setActivePage] = useState('landing');

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F8FC] text-[#102F46]">
      <Navbar activePage={activePage} onNavigate={navigateTo} />
      <div className="flex-1">
        {activePage === 'landing' ? (
          <LandingPage onStartResearch={() => navigateTo('workspace')} />
        ) : (
          <ResearchWorkspace />
        )}
      </div>
      <Footer onNavigate={navigateTo} />
    </div>
  );
}
