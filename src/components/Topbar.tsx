import React, { useState } from 'react';
import { Home as HomeIcon, Compass, Library as LibraryIcon, Search, User, Menu, X } from 'lucide-react';

export type Tab = 'home' | 'explore' | 'library';

interface TopbarProps {
  currentTab: Tab;
  setTab: (tab: Tab) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Topbar: React.FC<TopbarProps> = ({ currentTab, setTab, searchQuery, setSearchQuery }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex items-center justify-between p-6 md:px-10 h-24 shrink-0 glass-panel border-x-0 border-t-0 z-20 sticky top-0 relative">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#ff4e00] to-[#ffaa00] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(255,78,0,0.4)]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 16.5V7.5L16 12L10 16.5Z"/>
          </svg>
        </div>
        <span className="text-xl font-semibold tracking-wide hidden sm:block font-serif text-white opacity-90">Aura</span>
      </div>

      <div className="flex-1 max-w-md mx-4 md:mx-10 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 opacity-40 text-white" />
        </div>
        <input
          type="text"
          placeholder="Search songs, artists..."
          className="w-full bg-white/5 border border-white/10 rounded-full py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-white/20 transition-all font-sans"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="hidden md:flex items-center gap-6">
        {([
          { id: 'home', icon: HomeIcon, label: 'Home' },
          { id: 'explore', icon: Compass, label: 'Explore' },
          { id: 'library', icon: LibraryIcon, label: 'Library' },
        ] as const).map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${currentTab === id ? 'text-white' : 'text-white/50 hover:text-white/80'}`}
          >
            <Icon size={18} strokeWidth={currentTab === id ? 2.5 : 2} />
            {label}
          </button>
        ))}
        
        <div className="w-px h-6 bg-white/10 mx-2" />
        <button className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors border border-white/10">
          <User size={16} className="opacity-70" />
        </button>
      </div>

      {/* Mobile Menu Button */}
      <button 
        className="md:hidden p-2 rounded-full bg-white/5 border border-white/10"
        onClick={() => setMobileMenuOpen(true)}
      >
        <Menu size={20} />
      </button>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col pt-20 px-6">
          <button 
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={24} />
          </button>
          
          <div className="flex flex-col gap-6 mt-8">
            {([
              { id: 'home', icon: HomeIcon, label: 'Home' },
              { id: 'explore', icon: Compass, label: 'Explore' },
              { id: 'library', icon: LibraryIcon, label: 'Library' },
            ] as const).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => {
                  setTab(id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-4 text-xl font-medium transition-colors ${currentTab === id ? 'text-white text-gradient' : 'text-white/60'}`}
              >
                <Icon size={28} />
                {label}
              </button>
            ))}
          </div>
          
          <div className="mt-auto mb-12">
            <button className="flex items-center gap-4 text-white/80 w-full py-4 border-t border-white/10">
              <User size={24} />
              <span className="text-lg">Profile</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
