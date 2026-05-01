import React, { useState, useRef, useEffect } from 'react';
import { useMusic } from '../store';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1, Volume2, Heart, PlusCircle, Download, Clock, MoreHorizontal } from 'lucide-react';

export const PlayerChrome: React.FC = () => {
  const { currentSong, isPlaying, togglePlayPause, nextSong, prevSong, progress, setProgress, shuffle, toggleShuffle, loopMode, toggleLoop, likedSongs, toggleLike, downloadSong, downloadedSongIds, setSleepTimer, sleepTimerStart, sleepTimerDuration, volume, setVolume } = useMusic();
  const [showOptions, setShowOptions] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const volumeBarRef = useRef<HTMLDivElement>(null);

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isLiked = currentSong ? likedSongs.includes(currentSong.id) : false;
  const isDownloaded = currentSong ? downloadedSongIds.includes(currentSong.id) : false;

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !currentSong || !currentSong.duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    setProgress(percentage * currentSong.duration);
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!volumeBarRef.current) return;
    const rect = volumeBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    setVolume(percentage);
  };

  if (!currentSong) return null;

  return (
    <div className="fixed bottom-0 md:bottom-6 left-0 md:left-6 right-0 md:right-6 glass-panel md:rounded-[32px] p-4 flex flex-col md:flex-row items-center gap-4 md:gap-8 z-40 transition-all">
      {/* Track Info */}
      <div className="flex items-center gap-4 w-full md:w-1/4 min-w-0">
        <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 group">
          <img src={currentSong.coverUrl} alt={currentSong.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 bg-black/20" />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="text-base font-semibold truncate text-white/90">{currentSong.title}</h3>
          <p className="text-xs text-white/50 truncate font-medium tracking-wide">{currentSong.artist}</p>
        </div>
        <button onClick={() => toggleLike(currentSong.id)} className="shrink-0 p-2 text-white/50 hover:text-white transition-colors">
          <Heart size={20} fill={isLiked ? "#ff4e00" : "none"} color={isLiked ? "#ff4e00" : "currentColor"} />
        </button>
      </div>

      {/* Controls */}
      <div className="flex-1 w-full max-w-2xl flex flex-col items-center gap-2 md:gap-3">
        <div className="flex items-center gap-6">
          <button onClick={toggleShuffle} className={`p-2 transition-colors ${shuffle ? 'text-[#ff4e00]' : 'text-white/40 hover:text-white/80'}`}>
            <Shuffle size={18} strokeWidth={2.5} />
          </button>
          
          <button onClick={prevSong} className="p-2 text-white/70 hover:text-white transition-colors">
            <SkipBack size={24} fill="currentColor" />
          </button>
          
          <button 
            onClick={togglePlayPause} 
            className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
          </button>
          
          <button onClick={nextSong} className="p-2 text-white/70 hover:text-white transition-colors">
            <SkipForward size={24} fill="currentColor" />
          </button>
          
          <button onClick={toggleLoop} className={`p-2 transition-colors ${loopMode !== 'off' ? 'text-[#ff4e00]' : 'text-white/40 hover:text-white/80'}`}>
            {loopMode === 'one' ? <Repeat1 size={18} strokeWidth={2.5} /> : <Repeat size={18} strokeWidth={2.5} />}
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full flex items-center gap-3 text-xs font-mono text-white/40">
          <span className="w-10 text-right">{formatTime(progress)}</span>
          <div 
            ref={progressBarRef}
            className="flex-1 h-1.5 bg-white/10 rounded-full cursor-pointer group relative"
            onClick={handleProgressClick}
          >
            <div 
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#ff4e00] to-[#ffaa00] rounded-full"
              style={{ width: `${(progress / currentSong.duration) * 100}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 shadow-[0_0_10px_rgba(255,255,255,0.8)] shadow-[#ff4e00]/50 transition-opacity" />
            </div>
          </div>
          <span className="w-10">{formatTime(currentSong.duration)}</span>
        </div>
      </div>

      {/* Extra Controls Desktop */}
      <div className="hidden md:flex items-center gap-4 w-1/4 justify-end relative">
        <button onClick={() => downloadSong(currentSong.id)} className={`p-2 transition-colors ${isDownloaded ? 'text-[#ff4e00]' : 'text-white/40 hover:text-white/80'}`}>
          <Download size={18} />
        </button>
        
        <div className="relative">
          <button 
            onClick={() => setShowOptions(!showOptions)}
            className={`p-2 transition-colors ${sleepTimerStart ? 'text-[#ff4e00]' : 'text-white/40 hover:text-white/80'}`}
          >
            <Clock size={18} />
            {sleepTimerStart && sleepTimerDuration && (
               <span className="absolute -top-1 -right-1 text-[8px] bg-white text-black px-1 rounded-full font-bold">
                 {Math.ceil((sleepTimerDuration - (Date.now() - sleepTimerStart))/60000)}m
               </span>
            )}
          </button>
          
          {showOptions && (
            <div className="absolute bottom-full right-0 mb-4 p-2 bg-[#1a1714]/90 backdrop-blur-xl border border-white/10 rounded-2xl w-48 shadow-2xl flex flex-col gap-1 z-50">
              <div className="px-3 py-2 text-xs font-semibold text-white/50 uppercase tracking-wider mb-1">Sleep Timer</div>
              {[15, 30, 45, 60].map(mins => (
                <button 
                  key={mins}
                  onClick={() => { setSleepTimer(mins); setShowOptions(false); }}
                  className="text-left px-3 py-2 text-sm text-white/80 hover:bg-white/10 rounded-lg transition-colors"
                >
                  {mins} minutes
                </button>
              ))}
              <div className="h-px bg-white/10 my-1"/>
              <button 
                  onClick={() => { setSleepTimer(null); setShowOptions(false); }}
                  className="text-left px-3 py-2 text-sm text-[#ff4e00] hover:bg-white/10 rounded-lg transition-colors"
                >
                  Turn off
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 w-32">
          <Volume2 size={18} className="text-white/40" />
          <div 
            ref={volumeBarRef}
            className="flex-1 h-1.5 bg-white/10 rounded-full cursor-pointer group relative"
            onClick={handleVolumeClick}
          >
            <div 
              className="absolute left-0 top-0 bottom-0 bg-white/70 group-hover:bg-white rounded-full transition-colors" 
              style={{ width: `${volume * 100}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full opacity-0 group-hover:opacity-100 shadow-md transition-opacity" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
