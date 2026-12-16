import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Minimize2 } from 'lucide-react';
import { audioEngine, type YouTubePlayerInstance } from '../utils/audioEngine';

interface YTWindow extends Window {
  YT?: {
    Player: new (
      el: HTMLElement,
      opts: {
        width: string | number;
        height: string | number;
        videoId?: string;
        playerVars?: Record<string, string | number>;
        events?: {
          onReady?: (e: { target: YouTubePlayerInstance }) => void;
          onStateChange?: (e: { data: number }) => void;
          onError?: (e: { data: number }) => void;
        };
      }
    ) => YouTubePlayerInstance;
  };
  onYouTubeIframeAPIReady?: () => void;
}

export const YouTubeAudioBridge: React.FC = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YouTubePlayerInstance | null>(null);
  const [showHelper, setShowHelper] = useState(false);
  const [currentTitle, setCurrentTitle] = useState('');
  const [currentYtUrl, setCurrentYtUrl] = useState<string | undefined>(undefined);
  const [sourceMode, setSourceMode] = useState(audioEngine.getSourceMode());

  useEffect(() => {
    const sync = () => {
      setShowHelper(audioEngine.getShowYtHelper());
      const song = audioEngine.getCurrentSong();
      setCurrentTitle(song?.title ?? '');
      setCurrentYtUrl(song?.youtubeUrl ?? (song?.youtubeId ? `https://youtu.be/${song.youtubeId}` : undefined));
      setSourceMode(audioEngine.getSourceMode());
    };
    sync();
    return audioEngine.subscribe(sync);
  }, []);

  useEffect(() => {
    const win = window as YTWindow;
    let mounted = true;

    const initPlayer = () => {
      if (!mounted || !hostRef.current || playerRef.current || !win.YT?.Player) return;
      playerRef.current = new win.YT.Player(hostRef.current, {
        width: 260,
        height: 146,
        playerVars: {
          autoplay: 1,
          controls: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            audioEngine.attachYouTubePlayer(e.target);
          },
          onStateChange: (e) => {
            audioEngine.handleYouTubeStateChange(e.data);
          },
          onError: () => {
            audioEngine.handleYouTubeError();
          },
        },
      });
    };

    if (win.YT?.Player) {
      initPlayer();
    } else {
      const prevCallback = win.onYouTubeIframeAPIReady;
      win.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div
      className={`fixed bottom-3 right-3 z-50 transition-all duration-300 ${
        showHelper
          ? 'opacity-100 pointer-events-auto translate-y-0'
          : 'opacity-0 pointer-events-none translate-y-3'
      }`}
    >
      <div className="w-[268px] bg-[#FBF8F3]/95 backdrop-blur-md rounded-2xl border-2 border-[#C9A462]/75 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-[#DCEAF7]/85 border-b border-[#8BB6E0]/45">
          <span className="text-xs font-medium text-[#2A354B] truncate pr-2">
            {currentTitle || 'YouTube 原聲播放器'}
          </span>
          <div className="flex items-center gap-1 shrink-0">
            {currentYtUrl && (
              <a
                href={currentYtUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="在 YouTube 開啟"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#4E7DAD] hover:bg-white/70"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => audioEngine.setShowYtHelper(false)}
              aria-label="收起播放器視窗"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#2A354B] hover:bg-white/70 cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="w-full h-[146px] bg-[#DCEAF7] flex items-center justify-center">
          <div ref={hostRef} className="w-full h-full" />
        </div>

        {sourceMode === 'synth' && (
          <p className="px-3 py-1.5 text-[11px] text-[#536480] bg-[#FBF8F3] border-t border-[#8BB6E0]/30">
            若裝置阻擋嵌入播放，目前正以八音盒替代伴奏，亦可點右上外連圖示收聽原曲。
          </p>
        )}
      </div>
    </div>
  );
};
