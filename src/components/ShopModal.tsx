import React, { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Check, Lock } from 'lucide-react';
import { SpeciesConfig, SkinRarity } from '../types';
import { ALL_SKINS } from '../data/species';
import { renderShowcaseSerpent } from '../game/serpentArtist';
import { soundManager } from '../audio/soundManager';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSpecies: SpeciesConfig;
  onEquipSpecies: (species: SpeciesConfig) => void;
  totalExp: number;
  unlockedSkinIds: string[];
  onBuySkin: (skin: SpeciesConfig) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  currentSpecies,
  onEquipSpecies,
  totalExp,
  unlockedSkinIds,
  onBuySkin,
}) => {
  const [selectedRarity, setSelectedRarity] = useState<SkinRarity | 'All'>('All');
  const [activeSkin, setActiveSkin] = useState<SpeciesConfig>(currentSpecies);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setActiveSkin(currentSpecies);
  }, [currentSpecies]);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.035;
      renderShowcaseSerpent(ctx, canvas.width, canvas.height, activeSkin, time, {
        segmentCount: 20,
        baseRadius: 15,
      });
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isOpen, activeSkin]);

  if (!isOpen) return null;

  const filteredSkins = ALL_SKINS.filter(
    (skin) => selectedRarity === 'All' || skin.rarity === selectedRarity
  );

  const isUnlocked = (skin: SpeciesConfig) => {
    return skin.price === 0 || unlockedSkinIds.includes(skin.id);
  };

  const isEquipped = (skin: SpeciesConfig) => {
    return skin.id === currentSpecies.id;
  };

  const canAfford = (skin: SpeciesConfig) => {
    return totalExp >= skin.price;
  };

  const rarities: (SkinRarity | 'All')[] = ['All', 'Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Eldritch'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-950/95 border border-pink-500/40 rounded-3xl p-4 sm:p-6 w-full max-w-4xl h-[88vh] max-h-[88vh] flex flex-col shadow-2xl shadow-pink-950/60 text-slate-100 overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-pink-950/60 border border-pink-500/40 text-pink-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-display tracking-wider text-white">
                ROPE SERPENT SKINS
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-900 border border-amber-500/40 px-3 py-1.5 rounded-xl shadow-inner font-mono-tech">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-slate-400">EXP:</span>
              <span className="text-base font-bold text-amber-300">{totalExp.toLocaleString()}</span>
            </div>

            <button
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
              }}
              onMouseEnter={() => soundManager.playButtonHover()}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Selected Skin Spotlight Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 my-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 shrink-0">
          <div className="flex flex-col items-center justify-center bg-slate-950/70 rounded-xl p-2 border border-slate-800/80">
            <canvas ref={canvasRef} width={260} height={85} className="w-full max-w-[260px]" />
          </div>

          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold font-display text-white">{activeSkin.name}</span>
              <span className="text-[10px] font-mono-tech uppercase px-2 py-0.5 rounded-full font-bold bg-pink-950 text-pink-300 border border-pink-500/40">
                {activeSkin.rarity}
              </span>
            </div>
            <div className="text-xs font-mono-tech text-cyan-400 font-semibold mt-1">
              ⚡ {activeSkin.power.name}
            </div>
            <div className="text-[11px] text-slate-300 line-clamp-2 mt-0.5">{activeSkin.power.description}</div>
          </div>

          <div className="flex flex-col items-end justify-center gap-2">
            {isEquipped(activeSkin) ? (
              <button
                disabled
                className="w-full py-2.5 px-5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-bold font-display text-sm tracking-wider flex items-center justify-center gap-2 cursor-default"
              >
                <Check className="w-4 h-4" />
                <span>EQUIPPED</span>
              </button>
            ) : isUnlocked(activeSkin) ? (
              <button
                onClick={() => {
                  soundManager.playEquipSound();
                  onEquipSpecies(activeSkin);
                }}
                onMouseEnter={() => soundManager.playButtonHover()}
                className="w-full py-2.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold font-display text-sm tracking-wider shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer btn-cyber"
              >
                <span>EQUIP SKIN</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  if (canAfford(activeSkin)) {
                    soundManager.playEquipSound();
                    onBuySkin(activeSkin);
                  }
                }}
                onMouseEnter={() => soundManager.playButtonHover()}
                disabled={!canAfford(activeSkin)}
                className={`w-full py-2.5 px-5 rounded-xl font-bold font-display text-sm tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  canAfford(activeSkin)
                    ? 'bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 hover:to-pink-500 text-white shadow-lg shadow-amber-950/50 active:scale-95 btn-cyber'
                    : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>UNLOCK FOR {activeSkin.price} EXP</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Rarities */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 shrink-0 no-scrollbar">
          {rarities.map((rarity) => (
            <button
              key={rarity}
              onClick={() => {
                soundManager.playButtonClick();
                setSelectedRarity(rarity);
              }}
              onMouseEnter={() => soundManager.playButtonHover()}
              className={`px-3 py-1 rounded-xl text-xs font-mono-tech whitespace-nowrap transition-all cursor-pointer ${
                selectedRarity === rarity
                  ? 'bg-pink-600 text-white font-bold shadow-md shadow-pink-900/50 scale-105'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {rarity}
            </button>
          ))}
        </div>

        {/* Skins Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 overflow-y-auto pr-1 flex-1 mt-2">
          {filteredSkins.map((skin) => {
            const unlocked = isUnlocked(skin);
            const equipped = isEquipped(skin);
            const isSelected = skin.id === activeSkin.id;

            return (
              <div
                key={skin.id}
                onClick={() => {
                  soundManager.playButtonClick();
                  setActiveSkin(skin);
                }}
                onMouseEnter={() => soundManager.playButtonHover()}
                className={`relative p-3 rounded-2xl border flex flex-col items-center text-center cursor-pointer transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-slate-900 shadow-xl shadow-cyan-950/60 scale-[1.02]'
                    : 'border-slate-800/80 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                {/* Rarity & Status Tag */}
                <div className="w-full flex items-center justify-between text-[10px] font-mono-tech mb-2">
                  <span className="text-slate-400 uppercase">{skin.rarity}</span>
                  {equipped ? (
                    <span className="text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/40">
                      ON
                    </span>
                  ) : !unlocked ? (
                    <span className="text-amber-400 font-bold flex items-center gap-0.5">
                      <Lock className="w-3 h-3" />
                      {skin.price}
                    </span>
                  ) : null}
                </div>

                {/* Skin Icon Swatch */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center my-1 shadow-inner border"
                  style={{
                    backgroundColor: skin.primaryColor,
                    borderColor: skin.secondaryColor,
                    boxShadow: `0 0 16px ${skin.glowColor}`,
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-full"
                    style={{ backgroundColor: skin.glowColor }}
                  />
                </div>

                <span className="font-bold text-xs text-white truncate max-w-[120px] mt-1 font-display">
                  {skin.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono-tech mt-0.5 truncate max-w-[120px]">
                  {skin.power.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
