import React, { useRef, useState, useCallback } from 'react';
import { Zap } from 'lucide-react';

interface TouchControlsProps {
  onAngleChange: (angle: number) => void;
  onBoostChange: (boosting: boolean) => void;
  isBoosting: boolean;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onAngleChange,
  onBoostChange,
  isBoosting,
}) => {
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isJoystickActive, setIsJoystickActive] = useState(false);
  const activePointerIdRef = useRef<number | null>(null);

  const processPointerCoords = useCallback(
    (clientX: number, clientY: number) => {
      if (!joystickBaseRef.current) return;
      const rect = joystickBaseRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const distance = Math.hypot(dx, dy);

      if (distance > 4) {
        const angle = Math.atan2(dy, dx);
        onAngleChange(angle);

        const maxRadius = rect.width / 2 - 18;
        const clampedDist = Math.min(distance, maxRadius);
        setKnobPos({
          x: Math.cos(angle) * clampedDist,
          y: Math.sin(angle) * clampedDist,
        });
      }
    },
    [onAngleChange]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      activePointerIdRef.current = e.pointerId;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      setIsJoystickActive(true);
      processPointerCoords(e.clientX, e.clientY);
    },
    [processPointerCoords]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isJoystickActive || e.pointerId !== activePointerIdRef.current) return;
      e.preventDefault();
      processPointerCoords(e.clientX, e.clientY);
    },
    [isJoystickActive, processPointerCoords]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerId === activePointerIdRef.current) {
        setIsJoystickActive(false);
        activePointerIdRef.current = null;
        setKnobPos({ x: 0, y: 0 });
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {}
      }
    },
    []
  );

  const handleBoostDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      onBoostChange(true);
    },
    [onBoostChange]
  );

  const handleBoostUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      onBoostChange(false);
    },
    [onBoostChange]
  );

  return (
    <div className="absolute inset-x-0 bottom-0 pointer-events-none p-4 sm:p-6 flex items-end justify-between select-none z-20">
      {/* Virtual Analog Joystick (Left Side) */}
      <div className="pointer-events-auto flex flex-col items-center">
        <div
          ref={joystickBaseRef}
          id="virtual-joystick-base"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 transition-colors relative flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none shadow-2xl backdrop-blur-md ${
            isJoystickActive
              ? 'border-cyan-400 bg-cyan-950/70 shadow-cyan-500/50'
              : 'border-cyan-500/40 bg-slate-950/75 shadow-cyan-950/60'
          }`}
        >
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-full h-px bg-cyan-500/20" />
            <div className="h-full w-px bg-cyan-500/20 absolute" />
          </div>

          <div className="w-12 h-12 rounded-full border border-cyan-400/30 bg-cyan-950/50 pointer-events-none" />

          {/* Steer Knob */}
          <div
            id="virtual-joystick-knob"
            className={`w-14 h-14 rounded-full bg-gradient-to-tr border-2 shadow-xl absolute pointer-events-none transition-transform duration-75 ease-out flex items-center justify-center ${
              isJoystickActive
                ? 'from-cyan-500 to-teal-300 border-white shadow-cyan-400/80 scale-105'
                : 'from-cyan-600 to-teal-500 border-white/70 shadow-cyan-900/50'
            }`}
            style={{
              transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
            }}
          >
            <div className="w-3 h-3 rounded-full bg-white shadow-sm" />
          </div>
        </div>
        <span className="text-[10px] font-mono-tech text-cyan-400/80 uppercase tracking-widest mt-1.5 font-bold">
          STEER
        </span>
      </div>

      {/* Floating Boost Button (Right Side) */}
      <div className="pointer-events-auto flex flex-col items-center">
        <button
          id="mobile-boost-btn"
          onPointerDown={handleBoostDown}
          onPointerUp={handleBoostUp}
          onPointerCancel={handleBoostUp}
          onPointerLeave={handleBoostUp}
          className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 flex flex-col items-center justify-center transition-all shadow-2xl backdrop-blur-md cursor-pointer select-none touch-none btn-cyber ${
            isBoosting
              ? 'bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 border-amber-200 shadow-amber-500/80 scale-105 ring-4 ring-amber-400/30'
              : 'bg-slate-950/85 hover:bg-slate-900 border-amber-500/50 text-amber-300 shadow-black/90'
          }`}
          title="Hold to Boost"
        >
          <Zap
            className={`w-8 h-8 sm:w-9 sm:h-9 ${
              isBoosting ? 'fill-white text-white animate-pulse' : 'text-amber-400'
            }`}
          />
          <span className="text-[11px] font-mono-tech font-black tracking-wider uppercase text-white mt-1">
            BOOST
          </span>
        </button>
        <span className="text-[10px] font-mono-tech text-amber-400/80 uppercase tracking-widest mt-1.5 font-bold">
          HOLD TO SPEED
        </span>
      </div>
    </div>
  );
};
