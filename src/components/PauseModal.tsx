import React from 'react';
import { Play, Home, Sparkles } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface PauseModalProps {
  isOpen: boolean;
  onResume: () => void;
  onMainMenu: () => void;
  currentScore: number;
  currentKills: number;
  expEarned: number;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  onResume,
  onMainMenu,
  currentScore,
  currentKills,
  expEarned,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-950/95 border border-cyan-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl shadow-cyan-950/60 text-slate-100 flex flex-col items-center text-center">
        <h2 className="text-3xl sm:text-4xl font-black font-display tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500 uppercase drop-shadow-[0_0_25px_rgba(6,182,212,0.5)]">
          GAME PAUSED
        </h2>
        <p className="text-xs font-mono-tech text-slate-400 tracking-wider mt-1 uppercase">
          Tactical Pause Activated
        </p>

        {/* Current Match Snapshot */}
        <div className="grid grid-cols-3 gap-2.5 w-full my-6 font-mono-tech">
          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">SCORE</span>
            <span className="text-base font-bold text-cyan-300">{currentScore.toLocaleString()}</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">KILLS</span>
            <span className="text-base font-bold text-pink-400">{currentKills}</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">EXP GAINED</span>
            <span className="text-base font-bold text-amber-300 flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              {expEarned}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            id="pause-play-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onResume();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold font-display tracking-widest text-lg shadow-xl shadow-cyan-950/50 flex items-center justify-center gap-2.5 transition-all active:scale-95 cursor-pointer btn-cyber"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>RESUME</span>
          </button>

          <button
            id="pause-mainmenu-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onMainMenu();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white font-bold font-display tracking-wider text-base flex items-center justify-center gap-2.5 transition-all active:scale-95 cursor-pointer btn-cyber"
          >
            <Home className="w-5 h-5" />
            <span>MAIN MENU</span>
          </button>
        </div>
      </div>
    </div>
  );
};
