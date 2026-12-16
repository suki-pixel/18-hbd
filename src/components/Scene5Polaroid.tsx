import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, RotateCcw, Sparkles, Upload, X } from 'lucide-react';
import { ASSET_IMAGES } from '../data/defaults';
import type { ChildhoodPhotoConfig } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { readFileAsDataUrl } from '../utils/storage';

interface Scene5PolaroidProps {
  childhoodPhoto: ChildhoodPhotoConfig;
  onUpdateChildhoodPhoto: (dataUrl: string) => void;
  onEnterFilm: () => void;
}

type PolaroidStage = 'ready' | 'ejecting' | 'developed' | 'childhood_magic';
type StickerKind = 'hat' | 'glasses' | 'crown' | 'bow' | 'star' | 'mouse';

interface PlacedSticker {
  uid: string;
  kind: StickerKind;
  xPct: number; // 10..90
  yPct: number; // 10..90
}

const STICKER_CATALOG: Array<{ kind: StickerKind; label: string }> = [
  { kind: 'hat', label: '生日帽' },
  { kind: 'glasses', label: '俏皮墨鏡' },
  { kind: 'crown', label: '金色皇冠' },
  { kind: 'bow', label: '粉色蝴蝶結' },
  { kind: 'star', label: '魔法星星' },
  { kind: 'mouse', label: '小老鼠' },
];

const StickerGraphic: React.FC<{ kind: StickerKind; className?: string }> = ({
  kind,
  className = 'w-12 h-12',
}) => {
  switch (kind) {
    case 'hat':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <polygon points="30,6 49,48 11,48" fill="#C6DCF2" stroke="#4E7DAD" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 33L42 26M15 41L45 34" stroke="#F3CDD6" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="30" cy="6" r="5" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.6" />
        </svg>
      );
    case 'glasses':
      return (
        <svg viewBox="0 0 80 36" className={className}>
          <circle cx="23" cy="18" r="12" fill="#4E7DAD" fillOpacity="0.52" stroke="#2A354B" strokeWidth="2.5" />
          <circle cx="57" cy="18" r="12" fill="#4E7DAD" fillOpacity="0.52" stroke="#2A354B" strokeWidth="2.5" />
          <line x1="35" y1="18" x2="45" y2="18" stroke="#2A354B" strokeWidth="2.5" />
          <path d="M17 13L22 10" stroke="#FBF8F3" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M51 13L56 10" stroke="#FBF8F3" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 60 44" className={className}>
          <path
            d="M8 34L12 14L23 24L30 9L37 24L48 14L52 34H8Z"
            fill="#EBDBB4"
            stroke="#C9A462"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="30" cy="8" r="3" fill="#F3CDD6" stroke="#C9A462" strokeWidth="1.2" />
          <circle cx="12" cy="13" r="2.5" fill="#C6DCF2" stroke="#4E7DAD" strokeWidth="1" />
          <circle cx="48" cy="13" r="2.5" fill="#C6DCF2" stroke="#4E7DAD" strokeWidth="1" />
        </svg>
      );
    case 'bow':
      return (
        <svg viewBox="0 0 64 40" className={className}>
          <path d="M32 20C19 7 7 10 11 22C14 30 25 26 32 20Z" fill="#F3CDD6" stroke="#536480" strokeWidth="2" />
          <path d="M32 20C45 7 57 10 53 22C50 30 39 26 32 20Z" fill="#F3CDD6" stroke="#536480" strokeWidth="2" />
          <path d="M28 22L22 36M36 22L42 36" stroke="#D995A6" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="20" r="4" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.5" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 56 56" className={className}>
          <path
            d="M28 6L33.5 19.5L48 21L37 31L40 45.5L28 38L16 45.5L19 31L8 21L22.5 19.5Z"
            fill="#EBDBB4"
            stroke="#C9A462"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="27" r="4" fill="#FBF8F3" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 60 60" className={className}>
          <circle cx="19" cy="18" r="8.5" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
          <circle cx="19" cy="18" r="4.5" fill="#F3CDD6" />
          <circle cx="41" cy="18" r="8.5" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
          <circle cx="41" cy="18" r="4.5" fill="#F3CDD6" />
          <ellipse cx="30" cy="34" rx="15" ry="13" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
          <circle cx="24.5" cy="32" r="2" fill="#2A354B" />
          <circle cx="35.5" cy="32" r="2" fill="#2A354B" />
          <ellipse cx="21" cy="37" rx="3" ry="1.8" fill="#F3CDD6" />
          <ellipse cx="39" cy="37" rx="3" ry="1.8" fill="#F3CDD6" />
          <circle cx="30" cy="35.5" r="1.8" fill="#D995A6" />
        </svg>
      );
  }
};

export const Scene5Polaroid: React.FC<Scene5PolaroidProps> = ({
  childhoodPhoto,
  onUpdateChildhoodPhoto,
  onEnterFilm,
}) => {
  const [stage, setStage] = useState<PolaroidStage>('ready');
  const [flashActive, setFlashActive] = useState(false);
  const [shutterClosed, setShutterClosed] = useState(false);
  const [cameraRecoil, setCameraRecoil] = useState(false);
  const [ejectedOut, setEjectedOut] = useState(false);
  const [developLevel, setDevelopLevel] = useState(0); // 0..100
  const [todayPhotoUrl, setTodayPhotoUrl] = useState<string | null>(null);
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Dragging sticker state (supports dragging from tray OR repositioning placed sticker)
  const [dragging, setDragging] = useState<{
    kind: StickerKind;
    existingUid?: string;
    clientX: number;
    clientY: number;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photoDropZoneRef = useRef<HTMLDivElement | null>(null);

  const stopCamera = () => {
    setCameraActive(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Global pointer tracking while dragging a sticker
  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      setDragging((prev) => (prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : null));
    };

    const handleUp = (e: PointerEvent) => {
      const dropRect = photoDropZoneRef.current?.getBoundingClientRect();
      if (
        dropRect &&
        e.clientX >= dropRect.left &&
        e.clientX <= dropRect.right &&
        e.clientY >= dropRect.top &&
        e.clientY <= dropRect.bottom
      ) {
        const xPct = Math.max(10, Math.min(90, ((e.clientX - dropRect.left) / dropRect.width) * 100));
        const yPct = Math.max(10, Math.min(90, ((e.clientY - dropRect.top) / dropRect.height) * 100));

        audioEngine.playStarChime(2);
        if (dragging.existingUid) {
          setPlacedStickers((prev) =>
            prev.map((s) => (s.uid === dragging.existingUid ? { ...s, xPct, yPct } : s))
          );
        } else {
          setPlacedStickers((prev) => [
            ...prev,
            {
              uid: `${dragging.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              kind: dragging.kind,
              xPct,
              yPct,
            },
          ]);
        }
      } else if (dragging.existingUid) {
        // Dragged outside the Polaroid frame -> remove sticker nicely
        setPlacedStickers((prev) => prev.filter((s) => s.uid !== dragging.existingUid));
      }
      setDragging(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragging]);

  const startFrontCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('此瀏覽器不支援前置攝像頭，請點擊下方上傳今日照片。');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError('未取得攝像頭權限，可直接上傳一張今天的自拍或紀念照！');
      setCameraActive(false);
    }
  };

  const triggerShutter = (uploadedUrl?: string) => {
    let capturedUrl = uploadedUrl ?? todayPhotoUrl;

    if (!uploadedUrl && cameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      const size = Math.min(video.videoWidth, video.videoHeight);
      canvas.width = 640;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
        capturedUrl = canvas.toDataURL('image/jpeg', 0.9);
      }
      stopCamera();
    }

    if (capturedUrl) {
      setTodayPhotoUrl(capturedUrl);
    }

    // Real "Ka-Cha!" Camera Shutter Sound + Iris Close + Flash + Recoil + Polaroid Eject
    audioEngine.playCameraShutter();
    setShutterClosed(true);
    setCameraRecoil(true);
    setFlashActive(true);

    window.setTimeout(() => setShutterClosed(false), 160);
    window.setTimeout(() => setCameraRecoil(false), 200);
    window.setTimeout(() => setFlashActive(false), 320);

    setStage('ejecting');
    setEjectedOut(false);
    setDevelopLevel(0);

    // Slide Polaroid sheet downward out of the camera's bottom slot
    window.setTimeout(() => setEjectedOut(true), 80);

    window.setTimeout(() => {
      setDevelopLevel(40);
    }, 680);
    window.setTimeout(() => {
      setDevelopLevel(100);
      setStage('developed');
      audioEngine.playStarChime(3);
    }, 1850);
  };

  const handleUploadTodayPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    triggerShutter(dataUrl);
  };

  const handleUploadChildhoodPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    onUpdateChildhoodPhoto(dataUrl);
  };

  const triggerChildhoodMagic = () => {
    audioEngine.playFireworkSparkle();
    setStage('childhood_magic');
  };

  const childhoodDisplayUrl = childhoodPhoto.customPhotoDataUrl ?? ASSET_IMAGES.childhoodMouse;

  return (
    <section className="w-full max-w-5xl mx-auto px-4 pt-2 pb-12 relative">
      {/* Camera Flash Effect */}
      {flashActive && (
        <div className="fixed inset-0 z-50 bg-white pointer-events-none transition-opacity duration-300" />
      )}

      {/* Floating Ghost Sticker while Dragging */}
      {dragging && (
        <div
          style={{
            left: dragging.clientX,
            top: dragging.clientY,
          }}
          className="fixed z-50 -translate-x-1/2 -translate-y-1/2 pointer-events-none scale-125 drop-shadow-xl"
        >
          <StickerGraphic kind={dragging.kind} className="w-14 h-14" />
        </div>
      )}

      {/* Cream-Beige Vintage Paper Container */}
      <div className="bg-gradient-to-b from-[#FAF5EA] via-[#F4EEE1] to-[#E6EFF8] filigree-frame rounded-3xl p-5 sm:p-8 relative overflow-hidden">
        {/* Header */}
        <div className="text-center max-w-lg mx-auto mb-5">
          <p className="text-xs tracking-[0.22em] text-[#9E7836] font-semibold uppercase">
            TODAY&apos;S LITTLE STAR
          </p>
          <h2 className="font-serif-story text-2xl sm:text-3xl font-bold text-[#2A354B] mt-1">
            今天的壽星，先拍張照吧。
          </h2>
          <p className="text-xs sm:text-sm text-[#536480] mt-1.5">
            {stage === 'ready' && '點擊上方粉色快門「咔嚓」一聲拍照，拍立得會從相機下方吐出來喔！'}
            {stage === 'ejecting' && '咔嚓！相紙正從相機底槽吐出並慢慢顯影…'}
            {stage === 'developed' && '顯影完成！把隔壁或下方的可愛貼紙直接拖上拍立得照片吧！'}
            {stage === 'childhood_magic' && '星光閃爍之間，照片變回了妳小時候的那一天。'}
          </p>
        </div>

        {/* Enlarged Central Vintage Polaroid Camera + Ejection Slot */}
        <div className="flex flex-col items-center">
          <div
            className={`relative z-20 w-full max-w-[350px] sm:max-w-[390px] transition-transform duration-150 ${
              cameraRecoil ? 'scale-[0.97] translate-y-1' : 'scale-100 translate-y-0'
            }`}
          >
            {/* Camera Body (Enlarged Retro Polaroid with Pastel-Blue & Gold Trim) */}
            <div className="relative bg-gradient-to-b from-[#4B4039] via-[#3A312C] to-[#29221E] rounded-[2rem] p-5 sm:p-6 border-2 border-[#C9A462]/75 shadow-2xl text-[#FBF8F3]">
              {/* Top Row: Viewfinder, Flash Window & Big Clickable Shutter Button */}
              <div className="flex items-center justify-between gap-3 mb-4">
                {/* Optical Viewfinder */}
                <div className="w-12 h-8 rounded-lg bg-[#201A17] border-2 border-[#C9A462]/60 flex items-center justify-center shadow-inner">
                  <div className="w-4 h-4 rounded-full bg-[#C6DCF2]/75 border border-white/50" />
                </div>

                {/* Big Flash Lamp */}
                <div
                  className={`w-16 h-8 rounded-lg border-2 flex items-center justify-center transition-all duration-150 ${
                    flashActive
                      ? 'bg-white border-[#FFF5C0] shadow-[0_0_28px_10px_rgba(255,250,220,0.95)]'
                      : 'bg-gradient-to-br from-[#FBF8F3]/30 to-[#C6DCF2]/20 border-[#C9A462]/50'
                  }`}
                >
                  <div className="w-10 h-3 rounded-sm bg-[#EBDBB4]/55" />
                </div>

                {/* Big Tactile Shutter Button ("咔嚓") */}
                <button
                  type="button"
                  onClick={() => triggerShutter()}
                  aria-label="按下拍立得快門拍照"
                  className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#F3CDD6] via-[#E5A3B3] to-[#C97B8F] border-[3px] border-[#FBF8F3] shadow-lg hover:scale-105 active:scale-90 transition-transform cursor-pointer flex items-center justify-center"
                >
                  <span className="absolute -inset-1.5 rounded-full border border-[#F3CDD6]/65 animate-ping opacity-40 pointer-events-none" />
                  <span className="text-[11px] font-bold text-[#2A354B]">咔嚓</span>
                </button>
              </div>

              {/* Large Central Camera Lens with Real Shutter Iris Animation */}
              <div className="relative w-44 h-44 sm:w-48 sm:h-48 mx-auto rounded-full bg-[#1C1714] border-[6px] border-[#C9A462] shadow-[inset_0_4px_18px_rgba(0,0,0,0.85)] overflow-hidden flex items-center justify-center">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#2B374C] via-[#1B2230] to-[#12161F] flex flex-col items-center justify-center p-3 text-center">
                    <div className="w-24 h-24 rounded-full border border-[#8BB6E0]/35 flex flex-col items-center justify-center bg-[#2A354B]/45">
                      <Camera className="w-9 h-9 text-[#C6DCF2] mb-1" />
                      <span className="text-[11px] text-[#EBDBB4] font-medium">點擊「咔嚓」</span>
                    </div>
                  </div>
                )}

                {/* Glass Lens Reflection Ring */}
                <div className="absolute inset-2 rounded-full border border-white/15 pointer-events-none" />
                <div className="absolute top-4 left-7 w-7 h-3 rounded-full bg-white/20 -rotate-25 pointer-events-none" />

                {/* Mechanical Shutter Blades Overlay */}
                <div
                  className={`absolute inset-0 bg-[#14171D] transition-opacity duration-100 pointer-events-none flex items-center justify-center ${
                    shutterClosed ? 'opacity-95' : 'opacity-0'
                  }`}
                >
                  <span className="font-serif-story text-sm text-[#EBDBB4] tracking-widest">SNAP!</span>
                </div>
              </div>

              {/* Pastel Blue / Cream / Pink Fairytale Stripe & Bottom Film Slot Lip */}
              <div className="mt-4 flex flex-col items-center">
                <div className="h-2 w-36 rounded-full bg-gradient-to-r from-[#8BB6E0] via-[#EBDBB4] to-[#F3CDD6] shadow-xs" />
                <div className="mt-3 w-64 sm:w-72 h-2.5 rounded-full bg-[#16120F] border border-[#C9A462]/45 shadow-inner" />
              </div>
            </div>

            {/* Camera Input Controls while Ready */}
            {stage === 'ready' && (
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={cameraActive ? () => triggerShutter() : startFrontCamera}
                  className="min-h-[44px] px-4 rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] text-xs font-medium flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{cameraActive ? '立即咔嚓拍照' : '開啟前置鏡頭'}</span>
                </button>

                <label className="min-h-[44px] px-4 rounded-xl bg-[#FBF8F3] border border-[#C9A462]/60 text-[#2A354B] text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-[#DCEAF7]/50">
                  <Upload className="w-4 h-4 text-[#4E7DAD]" />
                  <span>上傳今日照片並吐出</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadTodayPhoto}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
            {cameraError && (
              <p className="text-xs text-[#4E7DAD] text-center mt-2">{cameraError}</p>
            )}
          </div>

          {/* Ejected Polaroid Sheet + Side/Bottom Draggable Sticker Tray */}
          {stage !== 'ready' && (
            <div className="mt-2 w-full max-w-3xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left / Center: Ejected Polaroid Sheet sliding down from the Camera Slot */}
              <div
                className={`lg:col-span-7 flex flex-col items-center transition-all duration-700 ease-out ${
                  ejectedOut ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0'
                }`}
              >
                <div className="relative w-full max-w-[300px] bg-[#FBF8F3] rounded-md p-3.5 pb-6 shadow-2xl border border-[#C9A462]/45">
                  {/* Magic Sparkles during Childhood Magic Transition */}
                  {stage === 'childhood_magic' && (
                    <div className="absolute -inset-4 pointer-events-none z-20" aria-hidden="true">
                      {['✦', '★', '✧', '✦', '★', '✧'].map((s, idx) => (
                        <span
                          key={idx}
                          style={{
                            top: `${(idx % 3) * 38}%`,
                            left: idx < 3 ? '-6px' : undefined,
                            right: idx >= 3 ? '-6px' : undefined,
                            animationDelay: `${idx * 0.25}s`,
                          }}
                          className="absolute text-lg text-[#C9A462] animate-twinkle"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Photo Window (Drop Target for Draggable Stickers) */}
                  <div
                    ref={photoDropZoneRef}
                    className={`relative aspect-square w-full bg-[#1C1F26] overflow-hidden rounded-sm ${
                      dragging ? 'ring-2 ring-[#4E7DAD] ring-offset-2' : ''
                    }`}
                  >
                    {/* Today's Photo Layer */}
                    <div
                      style={{
                        opacity: stage === 'childhood_magic' ? 0 : developLevel / 100,
                        filter: `blur(${stage === 'ejecting' ? 4 : 0}px)`,
                      }}
                      className="absolute inset-0 transition-all duration-1000"
                    >
                      {todayPhotoUrl ? (
                        <img
                          src={todayPhotoUrl}
                          alt="今天的壽星拍立得照片"
                          className="w-full h-full object-cover select-none pointer-events-none"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#C6DCF2] via-[#FBF8F3] to-[#F3CDD6] flex flex-col items-center justify-center p-4 text-center">
                          <Sparkles className="w-10 h-10 text-[#C9A462] mb-2" />
                          <p className="font-serif-story text-lg font-bold text-[#2A354B]">
                            18歲的閃耀時刻
                          </p>
                          <p className="text-xs text-[#536480] mt-1">
                            （尚未開啟鏡頭或上傳今日照片）
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Childhood Photo Layer (Pre-uploaded by creator) */}
                    <div
                      className={`absolute inset-0 transition-all duration-1000 ${
                        stage === 'childhood_magic'
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    >
                      <img
                        src={childhoodDisplayUrl}
                        alt="壽星小時候吹生日蠟燭的照片"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover select-none pointer-events-none"
                      />
                    </div>

                    {/* Dropped & Freely Repositionable Stickers */}
                    {developLevel >= 100 &&
                      placedStickers.map((st) => (
                        <div
                          key={st.uid}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            setDragging({
                              kind: st.kind,
                              existingUid: st.uid,
                              clientX: e.clientX,
                              clientY: e.clientY,
                            });
                          }}
                          style={{
                            left: `${st.xPct}%`,
                            top: `${st.yPct}%`,
                          }}
                          title="按住拖曳移動位置，拖出相框可移除"
                          className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-grab active:cursor-grabbing touch-none select-none"
                        >
                          <StickerGraphic kind={st.kind} className="w-14 h-14 drop-shadow-md" />
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() =>
                              setPlacedStickers((prev) => prev.filter((item) => item.uid !== st.uid))
                            }
                            aria-label="移除貼紙"
                            className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#2A354B]/80 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}

                    {/* Drop Prompt Hint while dragging */}
                    {dragging && (
                      <div className="absolute inset-0 bg-[#4E7DAD]/15 border-2 border-dashed border-[#FBF8F3] pointer-events-none flex items-end justify-center pb-2">
                        <span className="px-2 py-0.5 rounded bg-[#2A354B]/75 text-white text-[10px]">
                          放開即可貼上相片
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Handwritten Caption */}
                  <div className="mt-3 text-center">
                    {stage === 'childhood_magic' ? (
                      <div className="space-y-1">
                        <p className="font-serif-story text-sm font-bold text-[#2A354B]">
                          「原來你也曾經是這麼小的小朋友。」
                        </p>
                        <p className="text-xs text-[#4E7DAD]">
                          「希望十八歲的你，依然可以一直快樂。」
                        </p>
                      </div>
                    ) : (
                      <p className="font-serif-story text-sm font-medium text-[#2A354B]">
                        最特別的你 ✦
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right / Below: Draggable Sticker Tray & Childhood Magic Transition */}
              <div className="lg:col-span-5 space-y-4">
                {stage === 'developed' && (
                  <div className="bg-[#FBF8F3]/92 filigree-frame rounded-3xl p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-serif-story text-base font-bold text-[#2A354B]">
                          童話貼紙盤
                        </h3>
                        <p className="text-[11px] text-[#536480]">
                          按住貼紙直接拖曳放到左側拍立得照片上（已貼 {placedStickers.length} 枚）
                        </p>
                      </div>
                      {placedStickers.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setPlacedStickers([])}
                          className="text-xs text-[#4E7DAD] flex items-center gap-1 underline cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>還原原圖</span>
                        </button>
                      )}
                    </div>

                    {/* Draggable Sticker Grid */}
                    <div className="grid grid-cols-3 gap-2.5">
                      {STICKER_CATALOG.map((item) => (
                        <div
                          key={item.kind}
                          onPointerDown={(e) => {
                            e.preventDefault();
                            setDragging({
                              kind: item.kind,
                              clientX: e.clientX,
                              clientY: e.clientY,
                            });
                          }}
                          className="bg-white/90 hover:bg-[#DCEAF7]/65 rounded-2xl p-2.5 border border-[#8BB6E0]/45 flex flex-col items-center justify-center gap-1 cursor-grab active:cursor-grabbing touch-none select-none shadow-xs transition-colors"
                        >
                          <StickerGraphic kind={item.kind} className="w-11 h-11 pointer-events-none" />
                          <span className="text-[11px] font-medium text-[#2A354B]">{item.label}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={triggerChildhoodMagic}
                      className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#4E7DAD] via-[#6A98C8] to-[#C9A462] text-[#FBF8F3] font-medium text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <Sparkles className="w-4 h-4 text-[#EBDBB4]" />
                      <span>觸發童年魔法轉場 · 看看小時候的你</span>
                    </button>
                  </div>
                )}

                {stage === 'childhood_magic' && (
                  <div className="bg-[#FBF8F3]/95 filigree-frame rounded-3xl p-5 space-y-3">
                    <p className="font-serif-story text-lg font-bold text-[#2A354B] text-center">
                      「原來你也曾經是這麼小的小朋友。」
                    </p>
                    <p className="text-xs text-[#536480] text-center leading-relaxed">
                      希望十八歲的你，依然可以一直快樂、被好多溫柔的愛包圍。
                    </p>

                    <div className="flex items-center justify-center gap-2.5 pt-1">
                      <label className="min-h-[42px] px-3.5 rounded-xl bg-[#FBF8F3] border border-[#C9A462]/55 text-xs font-medium text-[#2A354B] flex items-center gap-1.5 cursor-pointer hover:bg-[#DCEAF7]/50">
                        <Upload className="w-3.5 h-3.5 text-[#4E7DAD]" />
                        <span>替換童年照片</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadChildhoodPhoto}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setStage('ready');
                          setDevelopLevel(0);
                          setEjectedOut(false);
                        }}
                        className="min-h-[42px] px-3.5 rounded-xl bg-[#FBF8F3] border border-[#8BB6E0]/55 text-xs font-medium text-[#536480] flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>再拍一張</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playStarChime(4);
                        onEnterFilm();
                      }}
                      className="w-full min-h-[52px] rounded-2xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] font-medium text-sm shadow-md cursor-pointer active:scale-[0.98] transition-all"
                    >
                      收好拍立得記憶 · 前往 Birthday Film ✦
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
