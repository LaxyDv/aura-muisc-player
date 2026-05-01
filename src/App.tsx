import React, { useState } from 'react';
import { MusicProvider, useMusic } from './store';
import { Topbar, Tab } from './components/Topbar';
import { HomeTab, ExploreTab, LibraryTab } from './components/Tabs';
import { PlayerChrome } from './components/PlayerChrome';

function MainApp() {
  const [currentTab, setCurrentTab] = useState<Tab>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const { currentSong } = useMusic();

  // If user types in search, automatically switch to explore tab
  const handleSearch = (q: string) => {
    setSearchQuery(q);
    if (q && currentTab !== 'explore') {
      setCurrentTab('explore');
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col relative">
      <div className="atmosphere" />
      
      <div className="flex-1 flex flex-col w-full max-w-7xl mx-auto overflow-hidden relative">
        <Topbar 
          currentTab={currentTab} 
          setTab={setCurrentTab} 
          searchQuery={searchQuery}
          setSearchQuery={handleSearch}
        />
        
        <main className="flex-1 overflow-y-auto no-scrollbar px-6 md:px-10 pt-8">
          {currentTab === 'home' && <HomeTab />}
          {currentTab === 'explore' && <ExploreTab searchQuery={searchQuery} />}
          {currentTab === 'library' && <LibraryTab />}
          {/* Spacer for player chrome */}
          {currentSong && <div className="h-32 md:h-40 shrink-0" />}
        </main>
      </div>

      <PlayerChrome />
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <MainApp />
    </MusicProvider>
  );
}

