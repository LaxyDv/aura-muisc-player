import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Song, Playlist, MOCK_SONGS, MOCK_PLAYLISTS } from './data';

type PlaybackState = {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  queueIndex: number;
  recentPlays: Song[];
  likedSongs: string[];
  playlists: Playlist[];
  loopMode: 'off' | 'all' | 'one';
  shuffle: boolean;
  downloadedSongIds: string[];
  sleepTimerStart: number | null;
  sleepTimerDuration: number | null; // in milliseconds
  progress: number; // in seconds
  volume: number; // 0 to 1
};

interface MusicContextType extends PlaybackState {
  playSong: (song: Song, newQueue?: Song[]) => void;
  togglePlayPause: () => void;
  nextSong: () => void;
  prevSong: () => void;
  toggleLike: (songId: string) => void;
  toggleShuffle: () => void;
  toggleLoop: () => void;
  createPlaylist: (name: string) => void;
  addToPlaylist: (playlistId: string, songId: string) => void;
  downloadSong: (songId: string) => void;
  setSleepTimer: (minutes: number | null) => void;
  setProgress: (time: number) => void;
  setVolume: (volume: number) => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used within a MusicProvider');
  return context;
};

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PlaybackState>({
    currentSong: null,
    isPlaying: false,
    queue: MOCK_SONGS,
    queueIndex: 0,
    recentPlays: [],
    likedSongs: ['dX3k_LS93yc', '8GW6sLrK40k'],
    playlists: MOCK_PLAYLISTS,
    loopMode: 'off',
    shuffle: false,
    downloadedSongIds: ['4NRXx6U8ABQ', 'RBtlPT23PTM'],
    sleepTimerStart: null,
    sleepTimerDuration: null,
    progress: 0,
    volume: 0.8,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.volume = state.volume;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // Update volume when it changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = state.volume;
    }
  }, [state.volume]);

  // Update audio progress handling
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setState(prev => ({ ...prev, progress: audio.currentTime }));
    };
    
    const onEnded = () => {
      if (state.loopMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        nextSong();
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [state.loopMode]);

  // Handle Playback State Changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !state.currentSong) return;

    if (state.isPlaying) {
      const expectedUrl = state.currentSong.audioUrl || `/api/stream/${state.currentSong.id}`;

      // audio.src is absolute, expectedUrl may be relative
      if (!audio.src.endsWith(expectedUrl)) {
        audio.src = expectedUrl;
      }
      
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => console.error("Playback failed", e));
      }
    } else {
      audio.pause();
    }
  }, [state.isPlaying, state.currentSong]);

  // Sleep timer check
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (state.sleepTimerStart && state.sleepTimerDuration) {
      interval = setInterval(() => {
        const now = Date.now();
        if (now - state.sleepTimerStart! >= state.sleepTimerDuration!) {
          setState((prev) => ({
            ...prev,
            isPlaying: false,
            sleepTimerStart: null,
            sleepTimerDuration: null,
          }));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [state.sleepTimerStart, state.sleepTimerDuration]);

  const playSong = useCallback((song: Song, newQueue?: Song[]) => {
    setState((prev) => {
      const queue = newQueue || prev.queue;
      const index = queue.findIndex((s) => s.id === song.id);
      
      const newRecent = [song, ...prev.recentPlays.filter(s => s.id !== song.id)].slice(0, 10);

      return {
        ...prev,
        currentSong: song,
        isPlaying: true,
        queue,
        queueIndex: index >= 0 ? index : 0,
        recentPlays: newRecent,
        progress: 0,
      };
    });
  }, []);

  const togglePlayPause = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isPlaying: prev.currentSong ? !prev.isPlaying : false,
    }));
  }, []);

  const nextSong = useCallback(() => {
    setState((prev) => {
      if (!prev.currentSong || prev.queue.length === 0) return prev;
      
      let nextIndex = prev.queueIndex + 1;
      
      if (prev.shuffle) {
        nextIndex = Math.floor(Math.random() * prev.queue.length);
      } else if (nextIndex >= prev.queue.length) {
        if (prev.loopMode === 'all') {
          nextIndex = 0;
        } else {
          return { ...prev, isPlaying: false, progress: 0 };
        }
      }
      
      const song = prev.queue[nextIndex];
      const newRecent = [song, ...prev.recentPlays.filter(s => s.id !== song.id)].slice(0, 10);
      
      return {
        ...prev,
        currentSong: song,
        queueIndex: nextIndex,
        recentPlays: newRecent,
        progress: 0,
        isPlaying: true, // Auto play next
      };
    });
  }, []);

  const prevSong = useCallback(() => {
    setState((prev) => {
      if (!prev.currentSong || prev.queue.length === 0) return prev;
      
      if (prev.progress > 3) {
        // Just restart current song
        return { ...prev, progress: 0 };
      }

      let prevIndex = prev.queueIndex - 1;
      if (prevIndex < 0) {
        prevIndex = prev.queue.length - 1;
      }

      const song = prev.queue[prevIndex];
      return {
        ...prev,
        currentSong: song,
        queueIndex: prevIndex,
        progress: 0,
      };
    });
  }, []);

  const toggleLike = useCallback((songId: string) => {
    setState((prev) => {
      const isLiked = prev.likedSongs.includes(songId);
      return {
        ...prev,
        likedSongs: isLiked ? prev.likedSongs.filter(id => id !== songId) : [...prev.likedSongs, songId]
      };
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, shuffle: !prev.shuffle }));
  }, []);

  const toggleLoop = useCallback(() => {
    setState((prev) => {
      const nextMode = prev.loopMode === 'off' ? 'all' : prev.loopMode === 'all' ? 'one' : 'off';
      return { ...prev, loopMode: nextMode };
    });
  }, []);

  const createPlaylist = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      playlists: [
        ...prev.playlists,
        { id: `p-${Date.now()}`, name, coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=300&h=300', songIds: [] }
      ]
    }));
  }, []);

  const addToPlaylist = useCallback((playlistId: string, songId: string) => {
    setState((prev) => ({
      ...prev,
      playlists: prev.playlists.map(p => 
        p.id === playlistId ? { ...p, songIds: [...new Set([...p.songIds, songId])] } : p
      )
    }));
  }, []);

  const downloadSong = useCallback((songId: string) => {
    setState((prev) => ({
      ...prev,
      downloadedSongIds: [...new Set([...prev.downloadedSongIds, songId])]
    }));
    const a = document.createElement('a');
    a.href = `/api/download/${songId}`;
    a.download = `track_${songId}.mp3`;
    a.click();
  }, []);

  const setSleepTimer = useCallback((minutes: number | null) => {
    setState((prev) => ({
      ...prev,
      sleepTimerStart: minutes ? Date.now() : null,
      sleepTimerDuration: minutes ? minutes * 60 * 1000 : null,
    }));
  }, []);

  const setProgress = useCallback((time: number) => {
    if (audioRef.current && Number.isFinite(time)) {
      audioRef.current.currentTime = time;
      setState((prev) => ({ ...prev, progress: time }));
    }
  }, []);

  const setVolume = useCallback((vol: number) => {
    setState((prev) => ({ ...prev, volume: vol }));
  }, []);

  return (
    <MusicContext.Provider
      value={{
        ...state,
        playSong,
        togglePlayPause,
        nextSong,
        prevSong,
        toggleLike,
        toggleShuffle,
        toggleLoop,
        createPlaylist,
        addToPlaylist,
        downloadSong,
        setSleepTimer,
        setProgress,
        setVolume,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
};
