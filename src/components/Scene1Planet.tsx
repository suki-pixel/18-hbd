import React, { useEffect, useState } from 'react';
import { MonitorPlay, Music, Pause, Play, SkipBack, SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ASSET_IMAGES } from '../data/defaults';
import type { SongConfig } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface Scene1PlanetProps {
  songs: SongConfig[];
  selectedSongId: SongConfig['id'] | null;
  onSelectSong: (song: SongConfig) => void;
  onEnterPortal: () => void;
}

export const Scene1Planet: React.FC<Scene1PlanetProps> = ({
  songs,
  selectedSongId,
  onSelectSong,
  onEnterPortal,
}) => {
  const [portalReady, setPortalReady] = useState(Boolean(selectedSongId));
  const [planetLoadError, setPlanetLoadError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(() => audioEngine.getPlaying());
  const [isMuted, setIsMuted] = useState(() => audioEngine.getMuted());
  const [volume, setVolume] = useState(() => audioEngine.getVolume());
  const [sourceMode, setSourceMode] = useState(() => audioEngine.getSourceMode());
  const [noteBurstKey, setNoteBurstKey] = useState(0);

  useEffect(() => {
    const sync = () => {
      setIsPlaying(audioEngine.getPlaying());
      setIsMuted(audioEngine.getMuted());
      setVolume(audioEngine.getVolume());
      setSourceMode(audioEngine.getSourceMode());
    };
    return audioEngine.subscribe(sync);
  }, []);

  const activeSong = songs.find((s) => s.id === selectedSongId) ?? null;

  const handleChooseSong = (song: SongConfig) => {
    audioEngine.startSong(song);
    audioEngine.playStarChime(songs.findIndex((s) => s.id === song.id));
    onSelectSong(song);
    setNoteBurstKey((k) => k + 1);
    window.setTimeout(() => {
      setPortalReady(true);
    }, 520);
  };

  const handleStepSong = (dir: -1 | 1) => {
    const currentIdx = activeSong ? songs.findIndex((s) => s.id === activeSong.id) : 0;
    const nextIdx = (currentIdx + dir + songs.length) % songs.length;
    handleChooseSong(songs[nextIdx]);
  };

  return (
    <section className="relative w-full max-w-5xl mx-auto px-4 pt-3 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left / Top Hero Planet Illustration with Note-to-Star Portal Ring */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative w-full max-w-[340px] sm:max-w-[390px] aspect-square flex items-center justify-center">
            <div
              className={`absolute inset-2 rounded-full border-2 border-dashed transition-all duration-700 ${
                portalReady
                  ? 'border-[#C9A462]/90 scale-105 animate-spin-slow shadow-[0_0_32px_rgba(139,182,224,0.45)]'
                  : 'border-[#8BB6E0]/55 scale-100'
              }`}
            />

            {portalReady && (
              <div className="absolute inset-5 rounded-full bg-gradient-to-tr from-[#8BB6E0]/25 via-[#FBF8F3]/20 to-[#F3CDD6]/25 blur-md pointer-events-none" />
            )}

            {[
              { top: '6%', left: '16%', delay: '0s', size: 'w-4 h-4' },
              { top: '14%', right: '12%', delay: '0.7s', size: 'w-5 h-5' },
              { bottom: '18%', left: '10%', delay: '1.2s', size: 'w-4 h-4' },
              { bottom: '12%', right: '16%', delay: '0.4s', size: 'w-5 h-5' },
            ].map((star, idx) => (
              <svg
                key={idx}
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{
                  top: star.top,
                  left: star.left,
                  right: star.right,
                  bottom: star.bottom,
                  animationDelay: star.delay,
                }}
                className={`absolute ${star.size} text-[#C9A462] animate-twinkle pointer-events-none z-10`}
                aria-hidden="true"
              >
                <path d="M12 2L14.4 8.8L21.5 9.6L16.2 14.3L17.8 21.3L12 17.6L6.2 21.3L7.8 14.3L2.5 9.6L9.6 8.8L12 2Z" />
              </svg>
            ))}

            {/* Musical notes rising & morphing into stars when a song is selected */}
            {selectedSongId && isPlaying && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-20" aria-hidden="true">
                {['♪', '✦', '♫', '★', '♬', '✧', '♪', '★'].map((glyph, idx) => (
                  <span
                    key={`${noteBurstKey}-${idx}`}
                    style={{
                      left: `${12 + idx * 10.5}%`,
                      bottom: '12%',
                      animationDelay: `${idx * 0.28}s`,
                    }}
                    className={`absolute text-lg sm:text-xl font-serif-story animate-note-star ${
                      idx % 2 === 0 ? 'text-[#4E7DAD]' : 'text-[#C9A462]'
                    }`}
                  >
                    {glyph}
                  </span>
                ))}
              </div>
            )}

            <div className="relative w-[84%] h-[84%] rounded-full overflow-hidden filigree-frame bg-[#FBF8F3] animate-float-slow">
              {!planetLoadError ? (
                <img
                  src={ASSET_IMAGES.planetHero}
                  alt="18歲生日小星球與小老鼠插畫"
                  referrerPolicy="no-referrer"
                  onError={() => setPlanetLoadError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#C6DCF2] via-[#FBF8F3] to-[#F3CDD6] p-6 text-center">
                  <Sparkles className="w-10 h-10 text-[#C9A462] mb-2" />
                  <p className="font-serif-story text-lg text-[#2A354B]">18th Birthday Planet</p>
                </div>
              )}
            </div>
          </div>

          <div className="text-center mt-2">
            <p className="font-script text-3xl sm:text-4xl text-[#4E7DAD] leading-tight px-2">
              A Little Universe for Your 18th Birthday
            </p>
            <p className="text-xs sm:text-sm tracking-widest text-[#536480] mt-1">
              星球邀請函
            </p>
          </div>
        </div>

        {/* Right / Bottom Background Music Player & Star Portal */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="bg-[#FBF8F3]/88 filigree-frame rounded-3xl p-5 sm:p-6">
            <h1 className="font-serif-story text-2xl sm:text-3xl font-semibold text-[#2A354B] leading-snug">
              選擇今天星球的背景旋律
            </h1>
            <p className="text-sm text-[#536480] mt-1.5 leading-relaxed">
              點擊試聽並挑選妳最喜歡的一首原聲歌曲，跳動的音符會化作星辰，為我們凝聚前往回憶地圖的傳送門。
            </p>

            {/* Track Selector List */}
            <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="試聽並選擇生日背景歌曲">
              {songs.map((song, idx) => {
                const isSelected = selectedSongId === song.id;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleChooseSong(song)}
                    className={`w-full min-h-[58px] text-left rounded-2xl px-4 py-3 transition-all duration-200 flex items-center justify-between gap-3 border cursor-pointer active:scale-[0.99] ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#C6DCF2]/90 via-[#DCEAF7]/80 to-[#F3CDD6]/45 border-[#C9A462] shadow-md'
                        : 'bg-white/75 border-[#8BB6E0]/40 hover:border-[#C9A462]/75 hover:bg-[#DCEAF7]/35'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-[#4E7DAD] text-[#FBF8F3] border-[#C9A462]'
                            : 'bg-[#DCEAF7] text-[#4E7DAD] border-[#8BB6E0]/50'
                        }`}
                      >
                        {isSelected && isPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Music className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-serif-story text-base sm:text-lg font-semibold text-[#2A354B] truncate">
                          0{idx + 1}. {song.title}
                        </p>
                        <p className="text-xs text-[#536480] truncate">
                          {song.customAudioName ? `自訂音檔 · ${song.customAudioName}` : song.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-medium text-[#4E7DAD] whitespace-nowrap shrink-0">
                      {isSelected ? (isPlaying ? '正在播放' : '已暫停') : '試聽原曲'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Smooth Music Player Control Bar */}
            <div className="mt-4 rounded-2xl bg-[#DCEAF7]/70 border border-[#8BB6E0]/55 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#4E7DAD]">
                    {activeSong
                      ? sourceMode === 'custom'
                        ? '自訂音檔播放中'
                        : sourceMode === 'synth'
                          ? '星光八音盒伴奏'
                          : 'YouTube 原曲播放中'
                      : '尚未選擇歌曲'}
                  </p>
                  <p className="text-sm font-serif-story font-semibold text-[#2A354B] truncate">
                    {activeSong ? activeSong.title : '請點選上方任一首旋律開始試聽'}
                  </p>
                </div>

                {/* Transport Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepSong(-1)}
                    aria-label="上一首"
                    className="w-10 h-10 rounded-xl bg-[#FBF8F3]/85 border border-[#8BB6E0]/45 flex items-center justify-center text-[#2A354B] hover:bg-[#FBF8F3] cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!activeSong) {
                        handleChooseSong(songs[0]);
                      } else {
                        audioEngine.togglePlayPause();
                      }
                    }}
                    aria-label={isPlaying ? '暫停音樂' : '播放音樂'}
                    className="w-11 h-11 rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] flex items-center justify-center shadow-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSong(1)}
                    aria-label="下一首"
                    className="w-10 h-10 rounded-xl bg-[#FBF8F3]/85 border border-[#8BB6E0]/45 flex items-center justify-center text-[#2A354B] hover:bg-[#FBF8F3] cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Volume Control + Optional YouTube Mini Window Toggle */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => audioEngine.toggleMute()}
                  aria-label={isMuted ? '取消靜音' : '靜音'}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4E7DAD] hover:bg-[#FBF8F3]/70 cursor-pointer shrink-0"
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (isMuted && v > 0) audioEngine.toggleMute();
                    audioEngine.setVolume(v);
                  }}
                  aria-label="調整音量"
                  className="flex-1 accent-[#4E7DAD] h-1.5 cursor-pointer"
                />
                <span className="text-xs text-[#536480] w-9 text-right tabular-nums">
                  {Math.round((isMuted ? 0 : volume) * 100)}%
                </span>
                {activeSong?.youtubeId && !activeSong.customAudioDataUrl && (
                  <button
                    type="button"
                    onClick={() => audioEngine.setShowYtHelper(!audioEngine.getShowYtHelper())}
                    title="顯示/收起 YouTube 播放器視窗"
                    className="min-h-[34px] px-2.5 rounded-lg bg-[#FBF8F3]/90 border border-[#8BB6E0]/50 text-[11px] font-medium text-[#4E7DAD] flex items-center gap-1 cursor-pointer hover:bg-[#FBF8F3] shrink-0"
                  >
                    <MonitorPlay className="w-3.5 h-3.5" />
                    <span>原聲視窗</span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Star Portal Gate */}
            <div className="mt-5 pt-4 border-t border-[#C9A462]/30">
              {portalReady ? (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playStarChime(4);
                    onEnterPortal();
                  }}
                  className="group relative w-full min-h-[56px] rounded-2xl bg-gradient-to-r from-[#6A98C8] via-[#8BB6E0] to-[#C9A462] p-[1.5px] shadow-lg shadow-[#6A98C8]/30 cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <div className="w-full h-full rounded-[14.5px] bg-gradient-to-r from-[#4E7DAD] via-[#6694C4] to-[#7DA6CF] px-5 py-3.5 flex items-center justify-between text-[#FBF8F3]">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#FBF8F3]/20 flex items-center justify-center animate-spin-slow">
                        <Sparkles className="w-4 h-4 text-[#EBDBB4]" />
                      </span>
                      <div className="text-left">
                        <span className="block text-sm sm:text-base font-medium">
                          音符已化作星辰傳送門
                        </span>
                        <span className="block text-xs text-[#FBF8F3]/90">
                          點擊啟程 · 前往 Our Memory Map
                        </span>
                      </div>
                    </div>
                    <span className="text-lg font-serif-story group-hover:translate-x-1 transition-transform">
                      ✦
                    </span>
                  </div>
                </button>
              ) : (
                <div className="text-center py-3 px-4 rounded-2xl border border-dashed border-[#8BB6E0]/60 bg-[#DCEAF7]/40 text-xs sm:text-sm text-[#536480]">
                  點選上方任一首背景音樂試聽，音符將化作星光開啟傳送門
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
