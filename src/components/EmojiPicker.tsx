import React, { useState } from 'react';
import { Smile, X } from 'lucide-react';

interface EmojiPickerProps {
  onTriggerEmoji: (emoji: string) => void;
}

const EMOJIS = ['😎', '🔥', '💀', '😈', '👑', '⚡', '😱', '🐍'];

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ onTriggerEmoji }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (emoji: string) => {
    onTriggerEmoji(emoji);
    setIsOpen(false);
  };

  return (
    <div className="relative pointer-events-auto select-none">
      {isOpen && (
        <div className="absolute bottom-14 right-0 flex items-center gap-1.5 p-2 bg-slate-950/95 border border-cyan-500/40 rounded-2xl shadow-2xl shadow-cyan-950/60 backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-150">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleSelect(emoji)}
              className="w-10 h-10 flex items-center justify-center text-xl rounded-xl hover:bg-slate-800 active:scale-125 transition-transform cursor-pointer"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-12 h-12 rounded-2xl flex items-center justify-center border backdrop-blur-md shadow-xl transition-all cursor-pointer ${
          isOpen
            ? 'bg-cyan-600 border-cyan-300 text-white shadow-cyan-500/50 scale-105'
            : 'bg-slate-900/80 border-slate-700 hover:border-cyan-500/50 text-slate-300 hover:text-white shadow-black/60'
        }`}
        title="Quick Reaction Emojis"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Smile className="w-6 h-6 text-amber-400" />}
      </button>
    </div>
  );
};
