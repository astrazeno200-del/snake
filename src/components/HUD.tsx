import React from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Smartphone,
  Monitor,
  Zap,
  Shield,
  Sparkles,
  Trophy,
  Target,
  Music,
  Music2,
} from 'lucide-react';
import { LeaderboardEntry, ActivePowerUp, ControlMode } from '../types';
import { soundManager } from '../audio/soundManager';

interface HUDProps {
  score: number;
  kills: number;
  boostEnergy: number;
  isBoosting: boolean;
  spawnProtectionTime: number;
  activePowerUps: Map<string, ActivePowerUp>;
  leaderboard: LeaderboardEntry[];
  isMuted: boolean;
  onToggleMute: () => void;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  controlMode: ControlMode;
  onToggleControlMode: () => void;
  onPause: () => void;
  onOpenMissions?: () => void;
  uncompletedMissionsCount?: number;
  expEarned: number;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  kills,
  boostEnergy,
  isBoosting,
  spawnProtectionTime,
  activePowerUps,
  leaderboard,
  isMuted,
  onToggleMute,
  isMusicPlaying,
  onToggleMusic,
  controlMode,
  onToggleControlMode,
  onPause,
  onOpenMissions,
  uncompletedMissionsCount = 0,
  expEarned,
}) => {
  const energyPotion = activePowerUps.get('energy_boost');
  const eagleEye = activePowerUps.get('eagle_eye');
  const magnet = activePowerUps.get('magnet');

  return (
    <div className="absolute inset-0 pointer-events-none p-3 sm:p-5 flex flex-col justify-between select-none z-20">
      {/* TOP BAR */}
      <div className="flex items-start justify-between w-full">
        {/* TOP LEFT: Score, Kills & EXP */}
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="bg-slate-950/85 border border-cyan-500/40 px-3 py-1.5 rounded-2xl backdrop-blur-md shadow-lg shadow-cyan-950/40">
              <span className="text-[10px] font-mono-tech uppercase text-cyan-400 font-semibold block">
                MASS / SCORE
              </span>
              <span className="text-xl sm:text-2xl font-black font-display text-white tracking-wider">
                {score.toLocaleString()}
              </span>
            </div>

            <div className="bg-slate-950/85 border border-pink-500/40 px-3 py-1.5 rounded-2xl backdrop-blur-md shadow-lg shadow-pink-950/40">
              <span className="text-[10px] font-mono-tech uppercase text-pink-400 font-semibold block">
                KILLS
              </span>
              <span className="text-xl sm:text-2xl font-black font-display text-white tracking-wider">
                {kills}
              </span>
            </div>

            <div className="bg-slate-950/85 border border-amber-500/40 px-3 py-1.5 rounded-2xl backdrop-blur-md shadow-lg shadow-amber-950/40 flex flex-col">
              <span className="text-[10px] font-mono-tech uppercase text-amber-400 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> EXP
              </span>
              <span className="text-xl sm:text-2xl font-black font-display text-amber-300 tracking-wider">
                +{expEarned}
              </span>
            </div>
          </div>

          {/* Spawn Protection Warning Banner */}
          {spawnProtectionTime > 0 && (
            <div className="bg-cyan-500/20 border border-cyan-400 text-cyan-200 px-3 py-1 rounded-xl text-xs font-mono-tech tracking-wider uppercase font-bold animate-pulse flex items-center gap-1.5 w-fit shadow-md shadow-cyan-500/30">
              <Shield className="w-3.5 h-3.5 text-cyan-300" />
              <span>SPAWN IMMUNITY: {Math.ceil(spawnProtectionTime)}s</span>
            </div>
          )}

          {/* Active Potions Tray */}
          <div className="flex items-center gap-2 mt-1">
            {energyPotion && (
              <div className="bg-amber-950/80 border border-amber-500 text-amber-300 px-2.5 py-1 rounded-xl text-[11px] font-mono-tech flex items-center gap-1.5 animate-pulse">
                <Zap className="w-3 h-3 text-amber-400" />
                <span>WARP BOOST ({Math.ceil(energyPotion.remainingTime)}s)</span>
              </div>
            )}
            {eagleEye && (
              <div className="bg-purple-950/80 border border-purple-500 text-purple-300 px-2.5 py-1 rounded-xl text-[11px] font-mono-tech flex items-center gap-1.5">
                <span>👁️ EAGLE EYE ({Math.ceil(eagleEye.remainingTime)}s)</span>
              </div>
            )}
            {magnet && (
              <div className="bg-emerald-950/80 border border-emerald-500 text-emerald-300 px-2.5 py-1 rounded-xl text-[11px] font-mono-tech flex items-center gap-1.5">
                <span>🧲 MAGNET ({Math.ceil(magnet.remainingTime)}s)</span>
              </div>
            )}
          </div>
        </div>

        {/* TOP RIGHT: Controls & Leaderboard */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          {/* Top Control Bar with Audio, Music, Mode & Pause */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Control Mode Switch */}
            <button
              id="control-switch-btn"
              onClick={() => {
                soundManager.playButtonClick();
                onToggleControlMode();
              }}
              onMouseEnter={() => soundManager.playButtonHover()}
              className="p-2.5 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 backdrop-blur-md shadow-lg transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer btn-cyber"
              title={`Switch to ${controlMode === 'pc' ? 'Mobile Touch' : 'PC Mouse/Keyboard'}`}
            >
              {controlMode === 'mobile' ? (
                <>
                  <Smartphone className="w-4 h-4 text-pink-400" />
                  <span className="text-[11px] font-mono-tech font-bold uppercase hidden sm:inline text-pink-300">
                    MOBILE
                  </span>
                </>
              ) : (
                <>
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  <span className="text-[11px] font-mono-tech font-bold uppercase hidden sm:inline text-cyan-300">
                    PC
                  </span>
                </>
              )}
            </button>

            {/* Missions button */}
            {onOpenMissions && (
              <button
                id="hud-missions-btn"
                onClick={() => {
                  soundManager.playButtonClick();
                  onOpenMissions();
                }}
                onMouseEnter={() => soundManager.playButtonHover()}
                className="p-2.5 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border border-purple-500/40 hover:border-purple-400 text-purple-300 backdrop-blur-md shadow-lg transition-all active:scale-95 cursor-pointer relative btn-cyber"
                title="View Daily Missions"
              >
                <Target className="w-4 h-4" />
                {uncompletedMissionsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-1 right-1 animate-ping" />
                )}
              </button>
            )}

            {/* Music button */}
            <button
              id="hud-music-btn"
              onClick={() => {
                soundManager.playButtonClick();
                onToggleMusic();
              }}
              onMouseEnter={() => soundManager.playButtonHover()}
              className={`p-2.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all active:scale-95 cursor-pointer btn-cyber ${
                isMusicPlaying
                  ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300'
                  : 'bg-slate-900/85 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title={isMusicPlaying ? 'Mute Background Music' : 'Play Background Music'}
            >
              {isMusicPlaying ? <Music className="w-4 h-4 text-cyan-300 animate-pulse" /> : <Music2 className="w-4 h-4" />}
            </button>

            {/* Sound FX Mute button */}
            <button
              id="volume-btn"
              onClick={() => {
                soundManager.playButtonClick();
                onToggleMute();
              }}
              onMouseEnter={() => soundManager.playButtonHover()}
              className={`p-2.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all active:scale-95 cursor-pointer btn-cyber ${
                isMuted
                  ? 'bg-red-950/80 border-red-500/40 text-red-400'
                  : 'bg-slate-900/85 hover:bg-slate-800 border-cyan-500/30 text-cyan-300'
              }`}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Pause button */}
            <button
              id="pause-btn"
              onClick={() => {
                soundManager.playButtonClick();
                onPause();
              }}
              onMouseEnter={() => soundManager.playButtonHover()}
              className="p-2.5 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white backdrop-blur-md shadow-lg transition-all active:scale-95 cursor-pointer btn-cyber"
              title="Pause Game"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* Compact Cosmic Leaderboard */}
          <div className="bg-slate-950/75 border border-slate-800/80 rounded-xl p-2 backdrop-blur-sm shadow-md w-36 sm:w-44">
            <div className="flex items-center justify-between pb-1 border-b border-slate-800/80 text-[10px] font-mono-tech text-slate-400 font-bold uppercase">
              <span className="flex items-center gap-1 text-amber-400">
                <Trophy className="w-3 h-3" /> RANK
              </span>
              <span>SCORE</span>
            </div>
            <div className="flex flex-col gap-0.5 mt-1">
              {leaderboard.slice(0, 5).map((entry, index) => (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between text-[10px] font-mono-tech py-0.5 px-1 rounded ${
                    entry.isPlayer
                      ? 'bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 font-bold'
                      : 'text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1 truncate max-w-[85px] sm:max-w-[100px]">
                    <span className="text-[9px] text-slate-500 w-2.5">{index + 1}.</span>
                    <span className="truncate">{entry.name}</span>
                  </div>
                  <span className="font-bold text-[10px]">{entry.score.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM CENTER: Thruster Warp Boost Energy Bar */}
      <div className="flex flex-col items-center justify-center w-full max-w-sm mx-auto mb-2 pointer-events-none">
        <div className="flex items-center justify-between w-full text-[11px] font-mono-tech text-slate-400 mb-1">
          <span className="flex items-center gap-1 font-bold">
            <Zap className={`w-3.5 h-3.5 ${isBoosting ? 'text-amber-400 animate-bounce' : 'text-cyan-400'}`} />
            PLASMA THRUSTER DRIVE
          </span>
          <span className="font-bold text-white">{Math.round(boostEnergy)}%</span>
        </div>

        <div className="w-full h-2.5 bg-slate-900/90 border border-slate-700/80 rounded-full p-0.5 overflow-hidden shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-75 ${
              isBoosting
                ? 'bg-gradient-to-r from-amber-400 to-pink-500 shadow-md shadow-amber-500/50'
                : 'bg-gradient-to-r from-cyan-400 to-blue-500'
            }`}
            style={{ width: `${boostEnergy}%` }}
          />
        </div>
      </div>
    </div>
  );
};
