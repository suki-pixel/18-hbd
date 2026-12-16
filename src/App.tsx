import React, { useEffect, useState } from 'react';
import { ArrowLeft, Settings2, Volume2, VolumeX } from 'lucide-react';
import { CustomizeModal } from './components/CustomizeModal';
import { Scene1Planet } from './components/Scene1Planet';
import { Scene2Gacha } from './components/Scene2Gacha';
import { Scene2MemoryMap } from './components/Scene2MemoryMap';
import { Scene3Tarot } from './components/Scene3Tarot';
import { Scene4Cake } from './components/Scene4Cake';
import { Scene5Letter } from './components/Scene5Letter';
import { Scene5Polaroid } from './components/Scene5Polaroid';
import { Scene6Film } from './components/Scene6Film';
import { YouTubeAudioBridge } from './components/YouTubeAudioBridge';
import { DEFAULT_UNIVERSE_CONFIG } from './data/defaults';
import type { SceneId, SongConfig, UniverseConfig } from './types';
import { audioEngine } from './utils/audioEngine';
import { loadUniverseConfig, resetUniverseConfig, saveUniverseConfig } from './utils/storage';

const SCENE_NAMES: Record<SceneId, string> = {
  1: '星球邀請函',
  2: 'Our Memory Map',
  3: '星際扭蛋研究所',
  4: '命運占卜室',
  5: 'Birthday Wish',
  6: "Today's Little Star",
  7: 'Birthday Film',
  8: '最後一封信',
};

export default function App() {
  const [config, setConfig] = useState<UniverseConfig>(DEFAULT_UNIVERSE_CONFIG);
  const [currentScene, setCurrentScene] = useState<SceneId>(1);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [selectedSongId, setSelectedSongId] = useState<SongConfig['id'] | null>(null);
  const [openedGiftCount, setOpenedGiftCount] = useState(0);
  const [drawnTarotIds, setDrawnTarotIds] = useState<string[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

  useEffect(() => {
    void loadUniverseConfig().then((loaded) => {
      setConfig(loaded);
    });
  }, []);

  useEffect(() => {
    return audioEngine.subscribe(() => {
      setIsMuted(audioEngine.getMuted());
    });
  }, []);

  const transitionToScene = (target: SceneId) => {
    if (target === currentScene) return;
    setIsTransitioning(true);
    window.setTimeout(() => {
      setCurrentScene(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setIsTransitioning(false);
    }, 220);
  };

  const handleGoBack = () => {
    if (currentScene > 1) {
      audioEngine.playCardFlip();
      transitionToScene((currentScene - 1) as SceneId);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = audioEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleSelectSong = (song: SongConfig) => {
    setSelectedSongId(song.id);
    setIsMuted(audioEngine.getMuted());
  };

  const handleDrawTarot = (cardId: string) => {
    setDrawnTarotIds((prev) => {
      if (prev.includes(cardId) || prev.length >= 3) return prev;
      return [...prev, cardId];
    });
  };

  const handleSaveConfig = async (next: UniverseConfig) => {
    setConfig(next);
    await saveUniverseConfig(next);
    if (selectedSongId) {
      const updatedSong = next.songs.find((s) => s.id === selectedSongId);
      if (updatedSong) {
        audioEngine.startSong(updatedSong);
      }
    }
  };

  const handleUpdateChildhoodPhoto = async (dataUrl: string) => {
    const next: UniverseConfig = {
      ...config,
      childhoodPhoto: {
        ...config.childhoodPhoto,
        customPhotoDataUrl: dataUrl,
      },
    };
    setConfig(next);
    await saveUniverseConfig(next);
  };

  const handleResetDefaults = async () => {
    const reset = await resetUniverseConfig();
    setConfig(reset);
    if (selectedSongId) {
      const defSong = reset.songs.find((s) => s.id === selectedSongId);
      if (defSong) {
        audioEngine.startSong(defSong);
      }
    }
  };

  return (
    <div className="min-h-screen storybook-canvas text-[#2A354B] flex flex-col">
      {/* Compact Sticky Top Navigation Bar (<15% mobile height) */}
      <header className="sticky top-0 z-40 h-14 bg-[#DCEAF7]/85 backdrop-blur-md border-b border-[#8BB6E0]/45">
        <div className="max-w-6xl mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-2">
          <div className="flex items-center min-w-[84px]">
            {currentScene > 1 ? (
              <button
                type="button"
                onClick={handleGoBack}
                className="min-h-[44px] px-2.5 rounded-xl flex items-center gap-1 text-xs sm:text-sm font-medium text-[#4E7DAD] hover:bg-[#FBF8F3]/60 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>返回</span>
              </button>
            ) : (
              <span className="font-script text-xl text-[#4E7DAD] pl-1 whitespace-nowrap">
                18th Planet
              </span>
            )}
          </div>

          <div className="text-center truncate px-1">
            <p className="text-xs sm:text-sm font-serif-story font-semibold text-[#2A354B] truncate">
              {SCENE_NAMES[currentScene]}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? '開啟音樂' : '靜音'}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-[#4E7DAD] hover:bg-[#FBF8F3]/60 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsCustomizeOpen(true)}
              aria-label="佈置工作室"
              className="min-h-[44px] px-2.5 rounded-xl flex items-center gap-1 text-xs font-medium text-[#4E7DAD] hover:bg-[#FBF8F3]/60 cursor-pointer whitespace-nowrap"
            >
              <Settings2 className="w-4 h-4" />
              <span className="hidden sm:inline">佈置內容</span>
            </button>
          </div>
        </div>
      </header>

      {/* Subtle Star Trail Progress Strip (No act numbers!) */}
      <nav aria-label="星球旅程星軌" className="w-full max-w-lg mx-auto px-4 pt-3 pb-1">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-[1px] bg-[#8BB6E0]/55" aria-hidden="true" />
          {([1, 2, 3, 4, 5, 6, 7, 8] as SceneId[]).map((sceneNum) => {
            const isActive = currentScene === sceneNum;
            const isPast = sceneNum < currentScene;
            return (
              <button
                key={sceneNum}
                type="button"
                onClick={() => isPast && transitionToScene(sceneNum)}
                disabled={!isPast && !isActive}
                aria-label={SCENE_NAMES[sceneNum]}
                className={`relative z-10 w-6 h-6 rounded-full text-[10px] transition-all flex items-center justify-center ${
                  isActive
                    ? 'bg-[#4E7DAD] text-[#FBF8F3] scale-115 shadow-sm ring-2 ring-[#C9A462]/75'
                    : isPast
                      ? 'bg-[#FBF8F3] text-[#C9A462] border border-[#C9A462]/75 cursor-pointer hover:scale-105'
                      : 'bg-[#FBF8F3]/75 text-[#8BB6E0] border border-[#8BB6E0]/55'
                }`}
              >
                {isActive ? '★' : isPast ? '✦' : '·'}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Scene Stage */}
      <main
        className={`flex-1 transition-all duration-200 ease-out ${
          isTransitioning ? 'opacity-0 translate-y-2 scale-[0.99]' : 'opacity-100 translate-y-0 scale-100'
        }`}
      >
        {currentScene === 1 && (
          <Scene1Planet
            songs={config.songs}
            selectedSongId={selectedSongId}
            onSelectSong={handleSelectSong}
            onEnterPortal={() => transitionToScene(2)}
          />
        )}

        {currentScene === 2 && (
          <Scene2MemoryMap
            locations={config.memoryLocations}
            onEnterGacha={() => transitionToScene(3)}
          />
        )}

        {currentScene === 3 && (
          <Scene2Gacha
            gifts={config.gifts}
            openedGiftCount={openedGiftCount}
            onGiftOpened={setOpenedGiftCount}
            onEnterStarGate={() => transitionToScene(4)}
          />
        )}

        {currentScene === 4 && (
          <Scene3Tarot
            drawnCardIds={drawnTarotIds}
            onDrawCard={handleDrawTarot}
            onEnterCakePortal={() => transitionToScene(5)}
          />
        )}

        {currentScene === 5 && (
          <Scene4Cake onEnterPolaroid={() => transitionToScene(6)} />
        )}

        {currentScene === 6 && (
          <Scene5Polaroid
            childhoodPhoto={config.childhoodPhoto}
            onUpdateChildhoodPhoto={handleUpdateChildhoodPhoto}
            onEnterFilm={() => transitionToScene(7)}
          />
        )}

        {currentScene === 7 && (
          <Scene6Film
            frames={config.filmFrames}
            onEnterEnvelope={() => transitionToScene(8)}
          />
        )}

        {currentScene === 8 && (
          <Scene5Letter
            letter={config.letter}
            onReturnToAct1={() => transitionToScene(1)}
          />
        )}
      </main>

      {isCustomizeOpen && (
        <CustomizeModal
          isOpen={isCustomizeOpen}
          config={config}
          onClose={() => setIsCustomizeOpen(false)}
          onSaveConfig={handleSaveConfig}
          onResetDefaults={handleResetDefaults}
        />
      )}

      <YouTubeAudioBridge />
    </div>
  );
}
