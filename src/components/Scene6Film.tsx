import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, GripHorizontal, Sparkles } from 'lucide-react';
import type { FilmFrame } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface Scene6FilmProps {
  frames: FilmFrame[];
  onEnterEnvelope: () => void;
}

const FRAME_STEP_PX = 216; // width (204) + gap (12) per 35mm frame

const DefaultFilmArt: React.FC<{ frame: FilmFrame }> = ({ frame }) => (
  <svg viewBox="0 0 240 160" fill="none" className="w-full h-full bg-gradient-to-br from-[#DCEAF7] via-[#FBF8F3] to-[#F3CDD6]/65">
    <circle cx="120" cy="74" r="40" fill="#C6DCF2" fillOpacity="0.45" stroke="#C9A462" strokeWidth="1.2" strokeDasharray="3 3" />
    <path d="M120 44L124 54L135 55L127 62L129 73L120 67L111 73L113 62L105 55L116 54Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.2" />
    <text x="120" y="102" textAnchor="middle" fill="#2A354B" fontSize="13" fontWeight="600" fontFamily="serif">
      FRAME {frame.indexNumber}
    </text>
    <text x="120" y="120" textAnchor="middle" fill="#4E7DAD" fontSize="9.5" fontFamily="sans-serif">
      可在「佈置內容」上傳第 {frame.indexNumber} 張照片
    </text>
  </svg>
);

export const Scene6Film: React.FC<Scene6FilmProps> = ({
  frames,
  onEnterEnvelope,
}) => {
  // pullAmount: 0 = only leader tab peeking out; 1..frames.length = number of frames pulled out (fractional during drag)
  const [pullCount, setPullCount] = useState(0);
  const [maxUnlockedCount, setMaxUnlockedCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isRollingIntoEnvelope, setIsRollingIntoEnvelope] = useState(false);

  const dragRef = useRef<{ startX: number; startPull: number; lastRatchetInt: number } | null>(null);

  const totalFrames = frames.length; // 13
  const clampedInt = Math.max(0, Math.min(totalFrames, Math.round(pullCount)));
  const activeFrameIndex = clampedInt > 0 ? clampedInt - 1 : -1;
  const currentFrame = activeFrameIndex >= 0 ? frames[activeFrameIndex] : null;
  const allUnrolled = maxUnlockedCount >= totalFrames;

  const snapToCount = (nextCount: number) => {
    const target = Math.max(0, Math.min(totalFrames, nextCount));
    if (target !== Math.round(pullCount)) {
      audioEngine.playFilmRatchet();
    }
    setPullCount(target);
    setMaxUnlockedCount((prev) => Math.max(prev, target));
  };

  const handleStripPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startPull: pullCount,
      lastRatchetInt: Math.round(pullCount),
    };
  };

  const handleStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    // Dragging rightward (positive dx) pulls MORE frames out of the left canister!
    const deltaFrames = dx / FRAME_STEP_PX;
    const nextPull = Math.max(0, Math.min(totalFrames, dragRef.current.startPull + deltaFrames));
    const rounded = Math.round(nextPull);
    if (rounded !== dragRef.current.lastRatchetInt) {
      dragRef.current.lastRatchetInt = rounded;
      audioEngine.playFilmRatchet();
    }
    setPullCount(nextPull);
    setMaxUnlockedCount((prev) => Math.max(prev, Math.floor(nextPull + 0.35)));
  };

  const handleStripPointerUp = () => {
    if (!dragRef.current) return;
    setIsDragging(false);
    const snapped = Math.max(0, Math.min(totalFrames, Math.round(pullCount)));
    setPullCount(snapped);
    setMaxUnlockedCount((prev) => Math.max(prev, snapped));
    dragRef.current = null;
  };

  const handleRollToEnvelope = () => {
    setIsRollingIntoEnvelope(true);
    audioEngine.playSealBreak();
    window.setTimeout(() => {
      onEnterEnvelope();
    }, 850);
  };

  // Film strip translateX so that when pullCount === 0, only the right leader tab peeks out of the canister slot;
  // as pullCount increases from 1..13, the film strip glides smoothly rightward out of the canister!
  // We lay out frames in reverse-exit order inside the moving strip [13, 12, ..., 02, 01, LEADER]
  // so frame 01 exits the canister first, followed by 02, 03, ..., 13!
  const reversedFrames = [...frames].reverse();
  const stripWidthPx = totalFrames * FRAME_STEP_PX + 112;
  // Offset when pullCount == 0: hide all 13 frames inside/behind the canister, leaving only the 108px leader peeking out
  const translateXPx = -totalFrames * FRAME_STEP_PX + pullCount * FRAME_STEP_PX;

  return (
    <section className="w-full max-w-5xl mx-auto px-4 pt-2 pb-12">
      <div className="bg-gradient-to-b from-[#FAF5EA] via-[#F4EEE1] to-[#E5EFF9] filigree-frame rounded-3xl p-4 sm:p-8 relative overflow-hidden">
        {/* Top Ribbon Bow & Film Badge */}
        <div className="flex items-center justify-between mb-2">
          <svg viewBox="0 0 64 40" className="w-12 h-8" aria-hidden="true">
            <path d="M32 20C20 8 8 10 12 22C15 30 25 26 32 20Z" fill="#F3CDD6" stroke="#536480" strokeWidth="1.6" />
            <path d="M32 20C44 8 56 10 52 22C49 30 39 26 32 20Z" fill="#F3CDD6" stroke="#536480" strokeWidth="1.6" />
            <path d="M28 22L22 36M36 22L42 36" stroke="#D995A6" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="32" cy="20" r="4" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.4" />
          </svg>

          <div className="flex items-center gap-2 text-xs text-[#4E7DAD] font-medium bg-[#FBF8F3]/90 px-3 py-1.5 rounded-xl border border-[#C9A462]/45">
            <Film className="w-4 h-4" />
            <span className="tabular-nums">
              已拉出 {Math.min(totalFrames, maxUnlockedCount)} / {totalFrames} 格
            </span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-5">
          <p className="text-xs tracking-[0.22em] text-[#9E7836] font-semibold uppercase">
            BIRTHDAY FILM
          </p>
          <h2 className="font-serif-story text-2xl sm:text-3xl font-bold text-[#2A354B] mt-1">
            這些小事，我都記得。
          </h2>
          <p className="text-xs sm:text-sm text-[#536480] mt-1">
            {pullCount < 0.5
              ? '按住右側「拉開膠卷」片頭向右拉動，把十三格回憶底片一格格從膠卷筒中拉出來 ✦'
              : '繼續向右拖曳膠片拉出下一格回憶，或向左推回重溫前面的每一刻'}
          </p>
        </div>

        {/* Seamless Horizontal Film Canister + Emerging Continuous 35mm Strip */}
        <div
          className={`relative flex items-center justify-start transition-all duration-700 ${
            isRollingIntoEnvelope ? 'scale-75 opacity-0 -translate-x-10' : 'scale-100 opacity-100'
          }`}
        >
          {/* Left: Fixed 3D Vintage Film Canister with Felt Exit Lip */}
          <div className="relative z-30 w-[108px] sm:w-[136px] shrink-0 select-none">
            {/* Top Brass Cap Spool */}
            <div className="h-3.5 w-12 sm:w-14 mx-auto bg-gradient-to-r from-[#8E7342] via-[#E5C989] to-[#8E7342] rounded-t-md border border-[#536480] shadow-xs" />

            {/* Cylindrical Canister Body */}
            <div className="relative h-[196px] sm:h-[214px] rounded-2xl bg-gradient-to-r from-[#232C3D] via-[#34425B] to-[#1D2432] border-2 border-[#C9A462]/85 px-2.5 py-4 flex flex-col justify-between text-center shadow-[8px_10px_24px_rgba(34,44,61,0.38)] text-[#FBF8F3]">
              {/* Canister vertical specular highlight for 3D cylinder feel */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-1 left-2.5 w-4 rounded-full bg-gradient-to-r from-white/15 to-transparent"
              />

              {/* Right-side Felt Light-Trap Exit Lip where the film seamlessly slides out */}
              <div
                aria-hidden="true"
                className="absolute top-2 bottom-2 -right-2 w-3 rounded-r-md bg-[#121418] border-y border-r border-[#C9A462]/65 shadow-md"
              />

              <div>
                <div className="h-1.5 rounded-full bg-gradient-to-r from-[#8BB6E0] via-[#EBDBB4] to-[#F3CDD6] mb-2.5" />
                <p className="text-[8px] sm:text-[9px] tracking-[0.16em] text-[#EBDBB4]">HAPPY BIRTHDAY</p>
              </div>

              <div>
                <p className="font-serif-story text-xl sm:text-2xl font-bold text-[#FBF8F3] leading-tight">
                  生日
                  <br />
                  膠卷
                </p>
              </div>

              <div className="border-t border-[#C9A462]/35 pt-2">
                <p className="text-[9px] sm:text-[10px] text-[#C6DCF2] tabular-nums">
                  35 mm · {totalFrames} EXP
                </p>
              </div>
            </div>
          </div>

          {/* Right: Flush Viewport Window Directly Connected to Canister Felt Lip */}
          <div
            onPointerDown={handleStripPointerDown}
            onPointerMove={handleStripPointerMove}
            onPointerUp={handleStripPointerUp}
            onPointerCancel={handleStripPointerUp}
            className="relative z-10 flex-1 -ml-1.5 h-[196px] sm:h-[214px] overflow-hidden flex items-center cursor-grab active:cursor-grabbing touch-pan-y select-none"
          >
            {/* Soft shadow cast by canister mouth onto emerging film */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-6 z-20 bg-gradient-to-r from-[#12161E]/55 to-transparent"
            />

            {/* Continuous Moving Black 35mm Celluloid Film Strip */}
            <div
              style={{
                width: `${stripWidthPx}px`,
                transform: `translateX(${translateXPx}px)`,
                transition: isDragging ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative h-[182px] sm:h-[198px] bg-[#1C1F26] border-y-2 border-r-2 border-[#2A354B] rounded-r-2xl shadow-xl flex items-center pl-2 pr-3 will-change-transform"
            >
              {/* Top Continuous Sprocket Holes */}
              <div
                aria-hidden="true"
                className="absolute top-2 left-2 right-16 h-2.5 flex gap-3 overflow-hidden pointer-events-none"
              >
                {Array.from({ length: totalFrames * 8 }).map((_, i) => (
                  <span key={i} className="w-3.5 h-2.5 rounded-[2px] bg-[#FAF5EA]/90 shrink-0" />
                ))}
              </div>

              {/* Bottom Continuous Sprocket Holes */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-2 right-16 h-2.5 flex gap-3 overflow-hidden pointer-events-none"
              >
                {Array.from({ length: totalFrames * 8 }).map((_, i) => (
                  <span key={i} className="w-3.5 h-2.5 rounded-[2px] bg-[#FAF5EA]/90 shrink-0" />
                ))}
              </div>

              {/* All 13 Frames in Exit Order (13..01) so #01 emerges first! */}
              <div className="flex items-center gap-3 z-10">
                {reversedFrames.map((frame) => {
                  const frameNum = Number(frame.indexNumber);
                  const isActive = frameNum === clampedInt;
                  return (
                    <div
                      key={frame.id}
                      style={{ width: `${FRAME_STEP_PX - 12}px` }}
                      className={`shrink-0 h-[136px] sm:h-[148px] rounded-md overflow-hidden bg-[#2D333F] border transition-all relative ${
                        isActive
                          ? 'border-[#EBDBB4] ring-2 ring-[#C9A462]/75 shadow-lg'
                          : 'border-[#C9A462]/35 opacity-85'
                      }`}
                    >
                      {frame.customPhotoDataUrl ? (
                        <img
                          src={frame.customPhotoDataUrl}
                          alt={`膠卷第 ${frame.indexNumber} 格`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover pointer-events-none"
                        />
                      ) : (
                        <DefaultFilmArt frame={frame} />
                      )}
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#1C1F26]/80 text-[#EBDBB4] text-[10px] font-mono tabular-nums">
                        #{frame.indexNumber}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Rounded Film Leader Pull-Tab on the far right tip */}
              <div className="ml-3 w-20 h-[142px] shrink-0 rounded-r-xl bg-[#272C36] border-l border-dashed border-[#C9A462]/45 flex flex-col items-center justify-center p-2 text-center gap-2">
                <GripHorizontal className="w-5 h-5 text-[#EBDBB4]" />
                <span className="text-[11px] font-semibold text-[#FBF8F3] leading-tight">
                  {pullCount < 0.5 ? '按住往右拉' : '拖曳拉動'}
                </span>
                <span className="text-[10px] text-[#C6DCF2]">→</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tactile Step Pull Bar + Active Frame Spotlight Caption */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={clampedInt <= 0}
            onClick={() => snapToCount(clampedInt - 1)}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#FBF8F3] border border-[#8BB6E0]/60 text-xs font-medium text-[#2A354B] flex items-center gap-1 disabled:opacity-40 cursor-pointer hover:bg-[#DCEAF7]/60"
          >
            <ChevronLeft className="w-4 h-4 text-[#4E7DAD]" />
            <span>往左捲回</span>
          </button>

          <button
            type="button"
            disabled={clampedInt >= totalFrames}
            onClick={() => snapToCount(clampedInt + 1)}
            className="min-h-[44px] px-5 rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] text-xs sm:text-sm font-medium flex items-center gap-1.5 shadow-sm disabled:opacity-40 cursor-pointer active:scale-[0.98] transition-transform"
          >
            <span>
              {clampedInt === 0
                ? '拉出第 01 格回憶'
                : clampedInt < totalFrames
                  ? `再往右拉一格（${String(clampedInt + 1).padStart(2, '0')}/${totalFrames}）`
                  : '十三格膠卷已全部拉出'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Current Frame Story Caption */}
        <div className="mt-4 min-h-[56px] flex items-center justify-center">
          {currentFrame ? (
            <div className="max-w-lg mx-auto text-center bg-[#FBF8F3]/85 px-5 py-3 rounded-2xl border border-[#C9A462]/35 shadow-xs">
              <span className="text-[11px] font-mono text-[#9E7836] tracking-wider block mb-0.5">
                FRAME #{currentFrame.indexNumber}
              </span>
              <p className="font-serif-story text-base sm:text-lg text-[#2A354B] leading-relaxed">
                {currentFrame.caption}
              </p>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#536480] italic">
              十三格珍藏底片正靜靜待在膠卷筒裡，拉開膠片即可逐格顯影回憶…
            </p>
          )}
        </div>

        {/* 13-Frame Quick Index Selector 01 .. 13 */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 max-w-xl mx-auto">
          {frames.map((frame, idx) => {
            const frameOrder = idx + 1;
            const isUnlocked = frameOrder <= maxUnlockedCount;
            const isCurrent = frameOrder === clampedInt;
            return (
              <button
                key={frame.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && snapToCount(frameOrder)}
                className={`min-w-[36px] h-9 px-2 rounded-lg text-xs font-medium tabular-nums border transition-all ${
                  isCurrent
                    ? 'bg-[#2A354B] text-[#FBF8F3] border-[#2A354B] shadow-xs'
                    : isUnlocked
                      ? 'bg-[#FBF8F3] text-[#2A354B] border-[#C9A462]/55 cursor-pointer hover:bg-[#DCEAF7]'
                      : 'bg-[#FBF8F3]/45 text-[#536480]/45 border-[#8BB6E0]/25'
                }`}
              >
                {frame.indexNumber}
              </button>
            );
          })}
        </div>

        {/* Final Blessing Card once all 13 frames have been unrolled */}
        {allUnrolled && (
          <div className="mt-6 bg-[#FBF8F3]/95 filigree-frame rounded-2xl p-5 text-center max-w-md mx-auto animate-capsule-bounce">
            <p className="font-serif-story text-lg font-bold text-[#2A354B]">
              「希望未來的每一年，都有值得收藏的瞬間。」
            </p>
            <p className="font-script text-3xl text-[#4E7DAD] mt-1">
              十八歲生日快樂。
            </p>
            <button
              type="button"
              onClick={handleRollToEnvelope}
              className="mt-4 w-full min-h-[50px] rounded-xl bg-gradient-to-r from-[#4E7DAD] via-[#6A98C8] to-[#F3CDD6] p-[1.5px] shadow-md cursor-pointer active:scale-[0.98] transition-transform"
            >
              <span className="w-full h-full rounded-[10.5px] bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] text-sm font-medium flex items-center justify-center gap-2 py-3 px-4">
                <Sparkles className="w-4 h-4 text-[#EBDBB4]" />
                <span>將十三格膠卷捲起 · 變成最後一封信</span>
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
