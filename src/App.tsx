import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/engine';
import { GameRenderer } from './game/renderer';
import { HomeView } from './components/HomeView';
import { HUD } from './components/HUD';
import { ShopModal } from './components/ShopModal';
import { PauseModal } from './components/PauseModal';
import { GameOverModal } from './components/GameOverModal';
import { EmojiPicker } from './components/EmojiPicker';
import { TouchControls } from './components/TouchControls';
import { DailyMissionsModal } from './components/DailyMissionsModal';
import { DEFAULT_SPECIES, ALL_SKINS } from './data/species';
import { soundManager } from './audio/soundManager';
import { loadDailyMissions, updateMissionProgress, saveDailyMissions } from './data/missions';
import { SpeciesConfig, LeaderboardEntry, Vec2, ActivePowerUp, ControlMode, DailyMission } from './types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const rendererRef = useRef<GameRenderer | null>(null);

  // Application Game State: 'home' | 'playing' | 'paused'
  const [gameState, setGameState] = useState<'home' | 'playing' | 'paused'>('home');
  const [isShopOpen, setIsShopOpen] = useState<boolean>(false);
  const [isMissionsOpen, setIsMissionsOpen] = useState<boolean>(false);

  // Music State
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);

  // Daily Missions State
  const [dailyMissions, setDailyMissions] = useState<DailyMission[]>(() => loadDailyMissions());
  const unclaimedMissionsCount = dailyMissions.filter((m) => m.completed && !m.claimed).length;

  // Auto-check for 10-minute task rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setDailyMissions(loadDailyMissions());
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const hookEngineMissions = useCallback((engine: GameEngine) => {
    engine.onMissionEvent = (type, amount) => {
      setDailyMissions((prev) => {
        const { updated, newCompleted } = updateMissionProgress(prev, type, amount);
        if (newCompleted) {
          soundManager.playPowerUpPickup();
        }
        return updated;
      });
    };
  }, []);

  const handleClaimMissionReward = (missionId: string) => {
    setDailyMissions((prev) => {
      const found = prev.find((m) => m.id === missionId);
      if (!found || found.claimed || !found.completed) return prev;
      const nextMissions = prev.map((m) => (m.id === missionId ? { ...m, claimed: true } : m));
      saveDailyMissions(nextMissions);

      setTotalExp((exp) => {
        const updated = exp + found.rewardExp;
        localStorage.setItem('cosmic_viper_exp', String(updated));
        return updated;
      });
      return nextMissions;
    });
  };

  // Player configurations & Saved EXP Wallet
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('cosmic_viper_name') || 'Cosmic Pilot';
  });

  const [totalExp, setTotalExp] = useState<number>(() => {
    return Number(localStorage.getItem('cosmic_viper_exp') || '250');
  });

  const [unlockedSkinIds, setUnlockedSkinIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('cosmic_viper_unlocked');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return ['starter_viper'];
  });

  const [currentSpecies, setCurrentSpecies] = useState<SpeciesConfig>(() => {
    const savedId = localStorage.getItem('cosmic_viper_equipped_id');
    if (savedId) {
      const found = ALL_SKINS.find((s) => s.id === savedId);
      if (found) return found;
    }
    return DEFAULT_SPECIES;
  });

  const [bestScore, setBestScore] = useState<number>(() => {
    return Number(localStorage.getItem('cosmic_viper_best') || '0');
  });

  // Control Mode: PC (mouse/keyboard) or Mobile (virtual joystick + boost button)
  const [controlMode, setControlMode] = useState<ControlMode>(() => {
    const saved = localStorage.getItem('cosmic_viper_control');
    if (saved === 'pc' || saved === 'mobile') return saved;
    return window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'pc';
  });

  // Game UI States
  const [score, setScore] = useState<number>(0);
  const [kills, setKills] = useState<number>(0);
  const [boostEnergy, setBoostEnergy] = useState<number>(100);
  const [isBoostingState, setIsBoostingState] = useState<boolean>(false);
  const [spawnProtectionTime, setSpawnProtectionTime] = useState<number>(5.0);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activePowerUps, setActivePowerUps] = useState<Map<string, ActivePowerUp>>(new Map());
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [killerName, setKillerName] = useState<string>('');
  const [expEarnedInMatch, setExpEarnedInMatch] = useState<number>(0);

  // Input states & camera
  const inputAngle = useRef<number>(0);
  const inputBoosting = useRef<boolean>(false);
  const cameraPos = useRef<Vec2>({ x: 0, y: 0 });
  const mousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const userZoom = useRef<number>(1.0);

  // Persistence helpers
  const handleNameChange = (name: string) => {
    setPlayerName(name);
    localStorage.setItem('cosmic_viper_name', name);
  };

  const handleToggleMute = () => {
    soundManager.unlock();
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  };

  const handleToggleMusic = () => {
    soundManager.unlock();
    const playing = soundManager.toggleBGM();
    setIsMusicPlaying(playing);
  };

  const handleToggleControlMode = () => {
    const next = controlMode === 'pc' ? 'mobile' : 'pc';
    setControlMode(next);
    localStorage.setItem('cosmic_viper_control', next);
  };

  const handleEquipSpecies = (skin: SpeciesConfig) => {
    setCurrentSpecies(skin);
    localStorage.setItem('cosmic_viper_equipped_id', skin.id);
  };

  const handleBuySkin = (skin: SpeciesConfig) => {
    if (totalExp < skin.price) return;
    const newExp = totalExp - skin.price;
    setTotalExp(newExp);
    localStorage.setItem('cosmic_viper_exp', String(newExp));

    const updatedUnlocked = [...unlockedSkinIds, skin.id];
    setUnlockedSkinIds(updatedUnlocked);
    localStorage.setItem('cosmic_viper_unlocked', JSON.stringify(updatedUnlocked));

    handleEquipSpecies(skin);
  };

  // Start / Enter Game from Home
  const handleStartGame = () => {
    soundManager.unlock();
    soundManager.startBGM();
    setIsMusicPlaying(true);

    if (!engineRef.current) {
      engineRef.current = new GameEngine(playerName, currentSpecies);
    } else {
      engineRef.current.respawn(playerName, currentSpecies);
    }
    hookEngineMissions(engineRef.current);

    setScore(0);
    setKills(0);
    setExpEarnedInMatch(0);
    setIsGameOver(false);
    setGameState('playing');
  };

  // Pause game
  const handlePause = () => {
    soundManager.setBoosting(false);
    inputBoosting.current = false;
    setGameState('paused');
  };

  // Resume game
  const handleResume = () => {
    soundManager.unlock();
    setGameState('playing');
  };

  // Return to Main Menu / Home Page
  const handleMainMenu = () => {
    soundManager.setBoosting(false);
    inputBoosting.current = false;

    // Bank any EXP earned in this match
    if (engineRef.current && engineRef.current.totalExpEarned > 0) {
      const added = engineRef.current.totalExpEarned;
      setTotalExp((prev) => {
        const updated = prev + added;
        localStorage.setItem('cosmic_viper_exp', String(updated));
        return updated;
      });
      engineRef.current.totalExpEarned = 0;
    }

    setIsGameOver(false);
    setGameState('home');
  };

  // Respawn from Game Over
  const handleRespawn = () => {
    soundManager.unlock();
    soundManager.startBGM();
    setIsMusicPlaying(true);

    if (engineRef.current) {
      engineRef.current.respawn(playerName, currentSpecies);
      hookEngineMissions(engineRef.current);
    }
    setScore(0);
    setKills(0);
    setExpEarnedInMatch(0);
    setIsGameOver(false);
    setGameState('playing');
  };

  // Send quick reaction emoji
  const handleTriggerEmoji = (emoji: string) => {
    if (engineRef.current) {
      engineRef.current.triggerPlayerEmoji(emoji);
    }
  };

  // Initialize Canvas & Game Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderer = new GameRenderer(ctx);
    rendererRef.current = renderer;

    const engine = new GameEngine(playerName, currentSpecies);
    engineRef.current = engine;

    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      canvas.width = w;
      canvas.height = h;
      renderer.resize(w, h);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Main 60fps Game Loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();
    let hudThrottleTimer = 0;
    let leaderboardThrottleTimer = 0;

    const loop = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(loop);

      const delta = Math.min((currentTime - lastTime) / 1000, 0.07);
      lastTime = currentTime;

      const engine = engineRef.current;
      const renderer = rendererRef.current;
      const canvas = canvasRef.current;

      if (!engine || !renderer || !canvas) return;

      if (gameState === 'playing' && !engine.isGameOver) {
        if (controlMode === 'pc') {
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;
          const dx = mousePos.current.x - cx;
          const dy = mousePos.current.y - cy;
          if (dx * dx + dy * dy > 64) {
            inputAngle.current = Math.atan2(dy, dx);
          }
        }

        engine.update(delta, inputAngle.current, inputBoosting.current);
        soundManager.setBoosting(engine.player.isBoosting);

        // Lock camera directly to player head - ZERO jitter, ZERO shake during movement
        cameraPos.current.x = engine.player.head.x;
        cameraPos.current.y = engine.player.head.y;

        // Throttled HUD update (12.5 FPS) to eliminate React DOM thrashing and mobile lag
        hudThrottleTimer += delta;
        if (hudThrottleTimer >= 0.08) {
          hudThrottleTimer = 0;
          setScore(engine.player.score);
          setKills(engine.player.kills);
          setBoostEnergy(Math.round(engine.player.boostEnergy));
          setIsBoostingState(engine.player.isBoosting);
          setSpawnProtectionTime(engine.player.spawnProtectionTime);
          setActivePowerUps(new Map(engine.activePowerUps));
          setExpEarnedInMatch(engine.totalExpEarned);
        }

        leaderboardThrottleTimer += delta;
        if (leaderboardThrottleTimer >= 0.5) {
          leaderboardThrottleTimer = 0;
          setLeaderboard(engine.getLeaderboard());
        }

        if (engine.isGameOver && !isGameOver) {
          setIsGameOver(true);
          setKillerName(engine.killerName);

          if (engine.totalExpEarned > 0) {
            setTotalExp((prev) => {
              const updated = prev + engine.totalExpEarned;
              localStorage.setItem('cosmic_viper_exp', String(updated));
              return updated;
            });
          }

          if (engine.bestScore > bestScore) {
            setBestScore(engine.bestScore);
            localStorage.setItem('cosmic_viper_best', String(engine.bestScore));
          }
        }
      }

      renderer.clear();

      // Lowered camera zoom for a wider, comfortable tactical arena view
      // Default base zoom around ~0.92x scaling dynamically with serpent length
      const baseZoom = Math.max(
        0.58,
        0.92 - Math.log10(Math.max(1, engine.player.segments.length) / 20) * 0.18
      );
      let zoom = baseZoom * userZoom.current;

      if (engine.activePowerUps.has('eagle_eye')) {
        zoom *= 0.72;
      }

      // Camera shake is ONLY active on death impact, never during movement or boost
      const shake = engine.isGameOver ? engine.cameraShake : 0;
      const shakeX = shake > 0.1 ? (Math.random() - 0.5) * shake : 0;
      const shakeY = shake > 0.1 ? (Math.random() - 0.5) * shake : 0;

      renderer.render(
        { x: cameraPos.current.x + shakeX, y: cameraPos.current.y + shakeY },
        zoom,
        [engine.player, ...engine.aiSerpents],
        engine.foodOrbs,
        engine.powerUps,
        engine.particles,
        engine.floatingTexts,
        currentTime * 0.001
      );
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, isGameOver, controlMode, bestScore]);

  // Mouse & Keyboard Controls
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && controlMode === 'pc') {
        inputBoosting.current = true;
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        inputBoosting.current = false;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        inputBoosting.current = true;
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (gameState === 'playing') handlePause();
        else if (gameState === 'paused') handleResume();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        inputBoosting.current = false;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (gameState === 'playing') {
        const delta = e.deltaY > 0 ? -0.06 : 0.06;
        userZoom.current = Math.min(1.4, Math.max(0.55, userZoom.current + delta));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [gameState, controlMode]);

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-screen overflow-hidden bg-black select-none"
      onClick={() => soundManager.unlock()}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block cursor-crosshair" />

      {/* 1. HOMEPAGE / MAIN MENU VIEW */}
      {gameState === 'home' && (
        <HomeView
          playerName={playerName}
          onNameChange={handleNameChange}
          onStartGame={handleStartGame}
          onOpenShop={() => setIsShopOpen(true)}
          onOpenMissions={() => setIsMissionsOpen(true)}
          uncompletedMissionsCount={unclaimedMissionsCount}
          currentSpecies={currentSpecies}
          bestScore={bestScore}
          totalExp={totalExp}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {/* 2. IN-GAME HUD */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <>
          <HUD
            score={score}
            kills={kills}
            boostEnergy={boostEnergy}
            isBoosting={isBoostingState}
            spawnProtectionTime={spawnProtectionTime}
            activePowerUps={activePowerUps}
            leaderboard={leaderboard}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            isMusicPlaying={isMusicPlaying}
            onToggleMusic={handleToggleMusic}
            controlMode={controlMode}
            onToggleControlMode={handleToggleControlMode}
            onPause={handlePause}
            onOpenMissions={() => setIsMissionsOpen(true)}
            uncompletedMissionsCount={unclaimedMissionsCount}
            expEarned={expEarnedInMatch}
          />

          <div
            className={`absolute z-20 pointer-events-auto transition-all ${
              controlMode === 'mobile'
                ? 'bottom-36 right-5 sm:bottom-40 sm:right-6'
                : 'bottom-6 right-6'
            }`}
          >
            <EmojiPicker onTriggerEmoji={handleTriggerEmoji} />
          </div>

          {controlMode === 'mobile' && (
            <TouchControls
              onAngleChange={(ang) => {
                inputAngle.current = ang;
              }}
              onBoostChange={(boost) => {
                inputBoosting.current = boost;
              }}
              isBoosting={isBoostingState}
            />
          )}
        </>
      )}

      {/* 3. PAUSE MODAL */}
      <PauseModal
        isOpen={gameState === 'paused'}
        onResume={handleResume}
        onMainMenu={handleMainMenu}
        currentScore={score}
        currentKills={kills}
        expEarned={expEarnedInMatch}
      />

      {/* 4. GAME OVER MODAL */}
      {isGameOver && (
        <GameOverModal
          score={score}
          bestScore={bestScore}
          kills={kills}
          expEarned={expEarnedInMatch}
          killerName={killerName}
          onRespawn={handleRespawn}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* 5. ROPE SERPENT SKIN SHOP MODAL */}
      <ShopModal
        isOpen={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        currentSpecies={currentSpecies}
        onEquipSpecies={handleEquipSpecies}
        totalExp={totalExp}
        unlockedSkinIds={unlockedSkinIds}
        onBuySkin={handleBuySkin}
      />

      {/* 6. DAILY MISSIONS MODAL */}
      <DailyMissionsModal
        isOpen={isMissionsOpen}
        onClose={() => setIsMissionsOpen(false)}
        missions={dailyMissions}
        onClaimReward={handleClaimMissionReward}
        onRefreshMissions={() => setDailyMissions(loadDailyMissions())}
      />
    </div>
  );
}
