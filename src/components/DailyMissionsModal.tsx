import React, { useEffect, useState } from 'react';
import { X, Target, CheckCircle2, Gift, Sparkles, Clock, RotateCw } from 'lucide-react';
import { DailyMission } from '../types';
import { soundManager } from '../audio/soundManager';
import { getMissionsCooldownRemaining, generateNewMissions } from '../data/missions';

interface DailyMissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  missions: DailyMission[];
  onClaimReward: (missionId: string) => void;
  onRefreshMissions?: () => void;
}

export const DailyMissionsModal: React.FC<DailyMissionsModalProps> = ({
  isOpen,
  onClose,
  missions,
  onClaimReward,
  onRefreshMissions,
}) => {
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;

    const checkCooldown = () => {
      const remaining = getMissionsCooldownRemaining();
      setCooldownRemaining(remaining);
    };

    checkCooldown();
    const interval = setInterval(checkCooldown, 1000);
    return () => clearInterval(interval);
  }, [isOpen, missions]);

  if (!isOpen) return null;

  const totalRewardsAvailable = missions.filter((m) => m.completed && !m.claimed).length;
  const allMissionsCompleted = missions.every((m) => m.completed);

  const formatTime = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleManualRefresh = () => {
    soundManager.playPowerUpPickup();
    generateNewMissions();
    onRefreshMissions?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-950/95 border border-cyan-500/40 rounded-3xl p-5 sm:p-7 w-full max-w-lg flex flex-col shadow-2xl shadow-cyan-950/60 text-slate-100 relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 shadow-lg shadow-cyan-950/50">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display tracking-wider text-white flex items-center gap-2">
                DAILY MISSIONS
                {totalRewardsAvailable > 0 && (
                  <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-amber-500 text-black font-black uppercase">
                    {totalRewardsAvailable} READY
                  </span>
                )}
              </h2>
              <p className="text-xs font-mono-tech text-slate-400">
                Complete daily galactic challenges to earn bonus EXP!
              </p>
            </div>
          </div>

          <button
            id="daily-missions-close-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer active:scale-90 border border-slate-800 hover:border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Missions List */}
        <div className="flex flex-col gap-3.5 my-5">
          {missions.map((mission) => {
            const pct = Math.min(100, Math.round((mission.current / mission.target) * 100));

            return (
              <div
                key={mission.id}
                id={`mission-card-${mission.id}`}
                className={`p-4 rounded-2xl border transition-all flex flex-col gap-2.5 relative overflow-hidden ${
                  mission.claimed
                    ? 'bg-slate-900/40 border-slate-800/60 opacity-65'
                    : mission.completed
                    ? 'bg-gradient-to-r from-amber-950/30 via-slate-900/80 to-cyan-950/30 border-amber-500/50 shadow-lg shadow-amber-950/20'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl select-none">{mission.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold font-display text-white">
                          {mission.title}
                        </h3>
                        {mission.claimed && (
                          <span className="text-[10px] font-mono-tech font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                            CLAIMED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{mission.description}</p>
                    </div>
                  </div>

                  {/* Reward indicator */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-amber-500/40 text-amber-300 text-xs font-mono-tech font-bold whitespace-nowrap shrink-0">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    +{mission.rewardExp} EXP
                  </div>
                </div>

                {/* Progress Bar & Claim action */}
                <div className="flex items-center justify-between gap-3 mt-1 pt-2 border-t border-slate-800/50">
                  <div className="flex-1">
                    <div className="flex justify-between text-[11px] font-mono-tech text-slate-400 mb-1">
                      <span>Progress</span>
                      <span className="font-bold text-slate-200">
                        {mission.current} / {mission.target} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800/80">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          mission.completed
                            ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                            : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Claim Button */}
                  {mission.completed && !mission.claimed ? (
                    <button
                      id={`claim-mission-btn-${mission.id}`}
                      onClick={() => {
                        soundManager.playPowerUpPickup();
                        onClaimReward(mission.id);
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 hover:to-pink-500 text-white text-xs font-bold font-display uppercase tracking-wider shadow-lg shadow-amber-950/50 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      CLAIM
                    </button>
                  ) : mission.claimed ? (
                    <div className="flex items-center gap-1 text-emerald-400 text-xs font-mono-tech font-bold px-2 py-1">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono-tech text-slate-500 uppercase px-2 py-1">
                      IN PROGRESS
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 10-Minute Cooldown & Task Refresh Section */}
        {allMissionsCompleted && (
          <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/60 to-cyan-950/60 border border-purple-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono-tech">
              <Clock className="w-4 h-4 text-cyan-400 animate-spin" />
              {cooldownRemaining > 0 ? (
                <div>
                  <span className="text-slate-300">New tasks in: </span>
                  <span className="font-bold text-amber-300 text-sm">{formatTime(cooldownRemaining)}</span>
                </div>
              ) : (
                <span className="text-emerald-300 font-bold">New tasks ready!</span>
              )}
            </div>

            {cooldownRemaining <= 0 && (
              <button
                id="refresh-missions-now-btn"
                onClick={handleManualRefresh}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white text-xs font-bold font-display uppercase tracking-wider shadow-lg flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
              >
                <RotateCw className="w-3.5 h-3.5" />
                ROLL NEW TASKS
              </button>
            )}
          </div>
        )}

        {/* Footer info */}
        <div className="flex items-center justify-between text-[11px] font-mono-tech text-slate-500 pt-2 border-t border-slate-800">
          <span>10-min new challenge rotation</span>
          <span className="text-cyan-400">EXP carries across all sessions</span>
        </div>
      </div>
    </div>
  );
};
