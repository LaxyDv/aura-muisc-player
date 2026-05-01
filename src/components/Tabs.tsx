import React, { useState, useRef, useEffect } from 'react';
import { useMusic } from '../store';
import { Play, Plus, ListMusic, Heart, DownloadCloud, MoreVertical } from 'lucide-react';
import { Song, Playlist, MOCK_SONGS } from '../data';

const SongCard: React.FC<{ song: Song }> = ({ song }) => {
  const { playSong, currentSong, isPlaying, togglePlayPause, playlists, addToPlaylist } = useMusic();
  const [showOptions, setShowOptions] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);
  const isThisPlaying = currentSong?.id === song.id && isPlaying;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div 
      className="group relative flex flex-col gap-3 rounded-2xl p-4 hover:bg-white/5 transition-all cursor-pointer"
      onClick={() => playSong(song)}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden shadow-lg">
        <img src={song.coverUrl} alt={song.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
          <button 
            className="w-12 h-12 bg-[#ff4e00] rounded-full flex items-center justify-center text-white transform scale-90 group-hover:scale-100 transition-all shadow-[0_0_20px_rgba(255,78,0,0.5)]"
            onClick={(e) => {
              e.stopPropagation();
              currentSong?.id === song.id ? togglePlayPause() : playSong(song);
            }}
          >
            {isThisPlaying ? <div className="w-4 h-4 flex justify-between gap-1"><div className="w-1 h-full bg-white animate-pulse"/><div className="w-1 h-full bg-white animate-pulse" style={{animationDelay: '0.2s'}}/></div> : <Play size={20} fill="currentColor" className="ml-1" />}
          </button>
        </div>
        
        {/* Options button */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" ref={optionsRef}>
          <button 
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/80"
            onClick={(e) => {
              e.stopPropagation();
              setShowOptions(!showOptions);
            }}
          >
            <MoreVertical size={16} />
          </button>
          
          {showOptions && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-[#1a1714]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 z-50">
              <div className="px-3 py-1 font-semibold text-xs text-white/50 uppercase tracking-widest">Add to Playlist</div>
              <div className="max-h-32 overflow-y-auto no-scrollbar">
                {playlists.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-white/40 italic">No playlists yet</div>
                ) : playlists.map(p => (
                  <button 
                    key={p.id} 
                    className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 text-white/80 transition-colors truncate"
                    onClick={(e) => {
                      e.stopPropagation();
                      addToPlaylist(p.id, song.id);
                      setShowOptions(false);
                    }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div>
        <h4 className="font-semibold text-white/90 truncate">{song.title}</h4>
        <p className="text-sm text-white/50 truncate mt-0.5">{song.artist}</p>
      </div>
    </div>
  );
};

export const HomeTab: React.FC = () => {
  const { recentPlays } = useMusic();

  return (
    <div className="flex flex-col gap-12 pb-32">
      <section>
        <h2 className="text-4xl font-serif font-light mb-8 opacity-90"><span className="text-gradient font-medium tracking-tight">Recent</span> Plays</h2>
        {recentPlays.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentPlays.slice(0, 6).map(song => <SongCard key={`recent-${song.id}`} song={song} />)}
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-white/30 italic">No recent plays. Start listening!</div>
        )}
      </section>

      <section>
        <h2 className="text-4xl font-serif font-light mb-8 opacity-90">Made for <span className="font-medium text-white">You</span></h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {MOCK_SONGS.slice(0, 6).map(song => <SongCard key={song.id} song={song} />)}
        </div>
      </section>
    </div>
  );
};

export const ExploreTab: React.FC<{ searchQuery: string }> = ({ searchQuery }) => {
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!searchQuery) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/search', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({query: searchQuery})
        });
        const data = await res.json();
        
        setResults((data || []).map((x: any) => ({
           id: x.id,
           title: x.title,
           artist: x.artist || 'Unknown',
           album: 'YouTube',
           coverUrl: x.thumbnail || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=300&h=300',
           duration: typeof x.duration === 'string' ? x.duration.split(':').reduce((acc: number, time: string) => (60 * acc) + parseInt(time), 0) : 200
        })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="flex flex-col gap-12 pb-32">
      {searchQuery ? (
        <section>
          <h2 className="text-2xl font-serif font-light mb-6">Search results for "{searchQuery}"</h2>
          {loading ? (
             <div className="h-40 flex items-center justify-center text-white/30 italic">Searching YouTube...</div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.map(song => <SongCard key={`src-${song.id}`} song={song} />)}
              </div>
              {results.length === 0 && <p className="text-white/40">No songs found.</p>}
            </>
          )}
        </section>
      ) : (
        <>
          <section>
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-4xl font-serif font-light opacity-90"><span className="text-gradient font-medium tracking-tight">Trending</span> Now</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {MOCK_SONGS.slice().reverse().slice(0, 4).map(song => (
                <div key={song.id} className="relative aspect-[4/3] rounded-3xl overflow-hidden group cursor-pointer">
                  <img src={song.coverUrl} className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="text-xl font-bold mb-1 text-white">{song.title}</h3>
                    <p className="text-white/60 text-sm font-medium">{song.artist}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-4xl font-serif font-light mb-8 opacity-90">New <span className="font-medium text-white">Releases</span></h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {MOCK_SONGS.slice(2, 8).map(song => <SongCard key={song.id} song={song} />)}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export const LibraryTab: React.FC = () => {
  const { playlists, createPlaylist, likedSongs, downloadedSongIds, currentSong, playSong } = useMusic();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if(newPlaylistName.trim()) {
      createPlaylist(newPlaylistName);
      setNewPlaylistName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-12 pb-32">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Liked Songs Tile */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col justify-end min-h-[200px] relative overflow-hidden group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-[#ff4e00]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <Heart size={32} className="text-[#ff4e00] mb-auto drop-shadow-[0_0_15px_rgba(255,78,0,0.5)]" fill="#ff4e00" />
          <div>
            <h3 className="text-2xl font-bold mb-1">Liked Music</h3>
            <p className="text-white/50">{likedSongs.length} songs</p>
          </div>
        </div>

        {/* Downloaded Tile */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col justify-end min-h-[200px] relative overflow-hidden group cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-[#ffaa00]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <DownloadCloud size={32} className="text-[#ffaa00] mb-auto" />
          <div>
            <h3 className="text-2xl font-bold mb-1">Total Downloads</h3>
            <p className="text-white/50">{downloadedSongIds.length} offline tracks</p>
          </div>
        </div>

        {/* Create Playlist Tile */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col justify-center items-center min-h-[200px] border-dashed hover:border-white/30 transition-colors cursor-pointer group" onClick={() => !isCreating && setIsCreating(true)}>
          {!isCreating ? (
            <>
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Plus size={28} className="text-white/70" />
              </div>
              <h3 className="text-lg font-medium text-white/70 group-hover:text-white">Create Playlist</h3>
            </>
          ) : (
            <form onSubmit={handleCreate} className="w-full flex justify-center items-center gap-2">
              <input 
                autoFocus
                value={newPlaylistName}
                onChange={e => setNewPlaylistName(e.target.value)}
                placeholder="Playlist name..."
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/40 focus:outline-none"
              />
              <button type="submit" className="bg-[#ff4e00] p-2 rounded-xl text-white">
                <Plus size={20} />
              </button>
            </form>
          )}
        </div>
      </div>

      <section>
        <h2 className="text-4xl font-serif font-light mb-8 opacity-90"><span className="font-medium text-white">Your</span> Playlists</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {playlists.map(playlist => (
            <div key={playlist.id} className="group cursor-pointer">
              <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 shadow-lg glass-panel">
                <img src={playlist.coverUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center">
                  <ListMusic size={32} className="text-white/80 drop-shadow-md" />
                </div>
              </div>
              <h4 className="font-semibold text-lg text-white/90 truncate">{playlist.name}</h4>
              <p className="text-sm text-white/50">{playlist.songIds.length} tracks</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
