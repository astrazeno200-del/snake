import React, { useEffect, useRef, useState } from 'react';
import { Play, ShoppingBag, Trophy, Zap, Shield, Sparkles, Volume2, VolumeX, Target, Music, Music2 } from 'lucide-react';
import { SpeciesConfig } from '../types';
import { renderShowcaseSerpent } from '../game/serpentArtist';
import { soundManager } from '../audio/soundManager';

interface HomeViewProps {
  playerName: string;
  onNameChange: (name: string) => void;
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenMissions: () => void;
  uncompletedMissionsCount: number;
  currentSpecies: SpeciesConfig;
  bestScore: number;
  totalExp: number;
  isMuted: boolean;
  onToggleMute: () => void;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  playerName,
  onNameChange,
  onStartGame,
  onOpenShop,
  onOpenMissions,
  uncompletedMissionsCount,
  currentSpecies,
  bestScore,
  totalExp,
  isMuted,
  onToggleMute,
  isMusicPlaying,
  onToggleMusic,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.035;
      renderShowcaseSerpent(ctx, canvas.width, canvas.height, currentSpecies, time, {
        segmentCount: 22,
        baseRadius: 16,
      });
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [currentSpecies]);

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative w-full h-full flex flex-col items-center justify-between p-3 sm:p-6 bg-[#040108] overflow-hidden select-none z-30 transition-colors duration-300"
    >
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-75 ease-out"
        style={{
          background: `radial-gradient(850px circle at ${mousePos.x}% ${mousePos.y}%, rgba(147, 51, 234, 0.18), rgba(6, 182, 212, 0.14), rgba(244, 63, 94, 0.08), transparent 70%)`,
        }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/25 via-purple-950/15 to-transparent pointer-events-none" />

      {/* TOP HEADER */}
      <div className="relative w-full max-w-2xl flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2">
          {/* Mute SFX button */}
          <button
            id="home-mute-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onToggleMute();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className={`p-2.5 sm:p-3 rounded-2xl border backdrop-blur-md transition-all cursor-pointer btn-cyber active:scale-95 ${
              isMuted
                ? 'bg-red-950/60 border-red-500/40 text-red-400'
                : 'bg-slate-900/80 border-cyan-500/30 text-cyan-300 hover:bg-slate-800'
            }`}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          {/* Music Toggle button */}
          <button
            id="home-music-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onToggleMusic();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className={`px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl border backdrop-blur-md transition-all flex items-center gap-1.5 cursor-pointer btn-cyber active:scale-95 ${
              isMusicPlaying
                ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-950/50'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:border-slate-500'
            }`}
            title={isMusicPlaying ? 'Pause Space Synth Music' : 'Play Space Synth Music'}
          >
            {isMusicPlaying ? (
              <Music className="w-4 h-4 text-cyan-300 animate-pulse" />
            ) : (
              <Music2 className="w-4 h-4 text-slate-400" />
            )}
            <span className="text-[11px] sm:text-xs font-mono-tech font-bold uppercase">
              {isMusicPlaying ? 'MUSIC ON' : 'MUSIC OFF'}
            </span>
          </button>

          {/* Missions Button */}
          <button
            id="home-header-missions-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onOpenMissions();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className="px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-slate-900/80 border border-purple-500/40 hover:border-purple-400 text-purple-300 backdrop-blur-md transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer btn-cyber active:scale-95"
            title="Open Daily Missions"
          >
            <Target className="w-4 h-4 text-purple-400" />
            <span className="text-[11px] sm:text-xs font-mono-tech font-bold uppercase">MISSIONS</span>
            {uncompletedMissionsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </button>
        </div>

        {/* EXP Currency Display */}
        <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-900/90 border border-amber-500/40 px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl shadow-lg shadow-amber-950/30 backdrop-blur-md">
          <Sparkles className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-amber-400 animate-pulse" />
          <span className="text-[10px] sm:text-xs font-mono-tech uppercase text-slate-400 font-semibold">EXP:</span>
          <span className="text-sm sm:text-base font-bold font-mono-tech text-amber-300">
            {totalExp.toLocaleString()}
          </span>
        </div>
      </div>

      {/* CENTER HERO SECTION */}
      <div className="relative flex flex-col items-center text-center my-auto z-10 max-w-md w-full px-2">
        <h1 className="text-3xl sm:text-5xl font-black font-display tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 drop-shadow-[0_0_25px_rgba(6,182,212,0.45)] animate-float">
          COSMIC VIPER
        </h1>

        {/* Live Rope Serpent Preview Card */}
        <div className="w-full bg-slate-950/85 border border-slate-800/90 rounded-2xl sm:rounded-3xl p-3 sm:p-4 mt-2 sm:mt-3 shadow-2xl backdrop-blur-md flex flex-col items-center relative overflow-hidden transition-all">
          <canvas ref={canvasRef} width={340} height={90} className="w-full max-w-[320px] h-[75px] sm:h-[90px]" />

          <div className="flex items-center gap-2 mt-1">
            <span className="text-base sm:text-lg font-bold font-display text-white">{currentSpecies.name}</span>
            <span className="text-[10px] sm:text-[11px] font-mono-tech uppercase px-2 py-0.5 rounded-full font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
              {currentSpecies.rarity}
            </span>
          </div>

          {/* Equipped Skin Power Perks */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 w-full mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-800/80 text-left font-mono-tech text-[10px] sm:text-[11px]">
            <div className="bg-slate-900/70 p-1.5 rounded-lg flex items-center gap-1 text-slate-300">
              <Zap className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">+{Math.round((currentSpecies.power.speedBonus || 0) * 100)}% Spd</span>
            </div>
            <div className="bg-slate-900/70 p-1.5 rounded-lg flex items-center gap-1 text-slate-300">
              <Shield className="w-3 h-3 text-pink-400 shrink-0" />
              <span className="truncate">Rope Armor</span>
            </div>
            <div className="bg-slate-900/70 p-1.5 rounded-lg flex items-center gap-1 text-slate-300">
              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{currentSpecies.power.expMultiplier}X EXP</span>
            </div>
            <div className="bg-slate-900/70 p-1.5 rounded-lg flex items-center gap-1 text-slate-300">
              <Trophy className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">+{Math.round((currentSpecies.power.boostBonus || 0) * 100)}% Boost</span>
            </div>
          </div>
        </div>

        {/* Pilot Name Input */}
        <div className="w-full mt-2 sm:mt-3">
          <input
            type="text"
            value={playerName}
            maxLength={18}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="PILOT CODENAME"
            className="w-full bg-slate-900/90 border border-slate-700 focus:border-cyan-400 rounded-xl sm:rounded-2xl px-4 py-2 sm:py-2.5 text-white font-mono-tech outline-none text-center text-sm sm:text-base tracking-wider transition-all focus:shadow-lg focus:shadow-cyan-950/50"
          />
        </div>

        {/* PRIMARY ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-2.5 w-full mt-3 sm:mt-4">
          <button
            id="home-play-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onStartGame();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className="w-full sm:flex-1 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black font-display tracking-widest text-lg sm:text-xl shadow-xl shadow-cyan-500/35 flex items-center justify-center gap-2.5 transition-all active:scale-[0.97] cursor-pointer btn-cyber animate-glow-pulse"
          >
            <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
            <span>ENTER ARENA</span>
          </button>

          <button
            id="home-shop-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onOpenShop();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className="w-full sm:w-auto px-5 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold font-display tracking-wider text-sm sm:text-base shadow-lg shadow-pink-950/40 flex items-center justify-center gap-2 transition-all active:scale-[0.97] cursor-pointer btn-cyber"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>SKINS</span>
          </button>
        </div>
      </div>

      {/* BOTTOM FOOTER */}
      <div className="relative w-full max-w-2xl flex items-center justify-between text-[10px] sm:text-xs font-mono-tech text-slate-500 pt-2 border-t border-slate-900 z-10 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          <span>BEST RECORD:</span>
          <span className="font-bold text-white text-xs sm:text-sm">{bestScore.toLocaleString()}</span>
        </div>
        <div className="text-slate-400 text-[10px] sm:text-[11px]">
          Slither rule: touching enemy bodies is lethal!
        </div>
      </div>
    </div>
  );
};
