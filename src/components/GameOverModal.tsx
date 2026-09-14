import React from 'react';
import { RotateCcw, Home, Skull, Trophy, Sparkles } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface GameOverModalProps {
  score: number;
  bestScore: number;
  kills: number;
  expEarned: number;
  killerName: string;
  onRespawn: () => void;
  onMainMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestScore,
  kills,
  expEarned,
  killerName,
  onRespawn,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-950/95 border border-red-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl shadow-red-950/60 text-slate-100 flex flex-col items-center text-center">
        {/* Skull Icon */}
        <div className="w-16 h-16 rounded-full bg-red-950/80 border border-red-500/50 flex items-center justify-center mb-3 shadow-lg shadow-red-500/30 animate-pulse">
          <Skull className="w-8 h-8 text-red-400" />
        </div>

        <h2 className="text-3xl sm:text-4xl font-black font-display tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-400 to-amber-300 uppercase">
          SERPENT DESTROYED
        </h2>

        <p className="text-xs font-mono-tech text-slate-400 mt-1 uppercase">
          Eliminated by <span className="text-red-400 font-bold">{killerName || 'Cosmic Anomaly'}</span>
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 w-full my-6 font-mono-tech">
          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">FINAL SCORE</span>
            <span className="text-xl font-bold text-white">{score.toLocaleString()}</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">BEST RECORD</span>
            <span className="text-xl font-bold text-amber-400 flex items-center justify-center gap-1">
              <Trophy className="w-4 h-4 text-amber-400" />
              {bestScore.toLocaleString()}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">SERPENT KILLS</span>
            <span className="text-xl font-bold text-pink-400">{kills}</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-2xl flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">EXP EARNED</span>
            <span className="text-xl font-bold text-cyan-300 flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              +{expEarned}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <button
            id="gameover-playagain-btn"
            onClick={() => {
              soundManager.playButtonClick();
              onRespawn();
            }}
            onMouseEnter={() => soundManager.playButtonHover()}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white font-bold font-display tracking-widest text-lg shadow-xl shadow-red-950/60 flex items-center justify-center gap-2.5 transition-all active:scale-95 cursor-pointer btn-cyber"
          >
            <RotateCcw className="w-5 h-5" />
            <span>PLAY AGAIN</span>
          </button>

          <button
            id="gameover-mainmenu-btn"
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
