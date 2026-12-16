import React, { useRef, useState } from 'react';
import { ArrowUp, RotateCcw, Sparkles } from 'lucide-react';
import { PROP_CROPS, USER_ASSETS } from '../data/defaults';
import type { LetterConfig } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { useCroppedSprite } from '../utils/cropSprite';
import { MouseMascotStamp } from './StorybookArt';

interface Scene5LetterProps {
  letter: LetterConfig;
  onReturnToAct1: () => void;
}

type EnvelopeStage = 'sealed' | 'pull_ready' | 'open';

export const Scene5Letter: React.FC<Scene5LetterProps> = ({
  letter,
  onReturnToAct1,
}) => {
  const [stage, setStage] = useState<EnvelopeStage>('sealed');
  const [pullPercent, setPullPercent] = useState(0); // 0 to 100
  const dragStartYRef = useRef<number | null>(null);
  const envelopeCutoutUrl = useCroppedSprite(USER_ASSETS.propsSheet, PROP_CROPS.envelope, true);

  const handleBreakSeal = () => {
    if (stage !== 'sealed') return;
    audioEngine.playSealBreak();
    setStage('pull_ready');
    setPullPercent(12);
  };

  const completePullOpen = () => {
    audioEngine.playStarChime(4);
    setPullPercent(100);
    setStage('open');
  };

  const handlePullPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'pull_ready') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartYRef.current = e.clientY;
  };

  const handlePullPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'pull_ready' || dragStartYRef.current === null) return;
    const dy = dragStartYRef.current - e.clientY; // positive when pulling upward
    const nextPct = Math.max(12, Math.min(100, 12 + (dy / 145) * 88));
    setPullPercent(Math.round(nextPct));
    if (nextPct >= 82) {
      dragStartYRef.current = null;
      completePullOpen();
    }
  };

  const handlePullPointerUp = () => {
    if (stage !== 'pull_ready') return;
    dragStartYRef.current = null;
    if (pullPercent >= 62) {
      completePullOpen();
    } else {
      setPullPercent(12);
    }
  };

  const handleReplayLetter = () => {
    audioEngine.playCardFlip();
    setPullPercent(0);
    setStage('sealed');
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 pt-2 pb-14">
      <div className="text-center mb-5">
        <p className="font-script text-3xl sm:text-4xl text-[#4E7DAD]">The Final Letter</p>
        <h2 className="font-serif-story text-xl sm:text-2xl font-semibold text-[#2A354B]">
          最後一封信
        </h2>
        <p className="text-xs sm:text-sm text-[#536480] mt-1">
          {stage === 'sealed' && '點擊粉藍信封上的粉色小老鼠封蠟，解開十八歲的最後驚喜'}
          {stage === 'pull_ready' && '封蠟已解開！按住信紙邊緣向上拉，親手把信抽出信封'}
          {stage === 'open' && '願這封寫給十八歲的信，陪伴妳走進更溫柔遼闊的明天'}
        </p>
      </div>

      {stage !== 'open' ? (
        <div className="max-w-md mx-auto flex flex-col items-center">
          <div className="relative w-full max-w-[360px] flex flex-col items-center pt-10">
            {/* Hand-Pulled Letter Sheet sliding out above/from envelope */}
            {stage === 'pull_ready' && (
              <div
                onPointerDown={handlePullPointerDown}
                onPointerMove={handlePullPointerMove}
                onPointerUp={handlePullPointerUp}
                onPointerCancel={handlePullPointerUp}
                style={{
                  transform: `translateY(${-Math.round((pullPercent - 12) * 1.05)}px)`,
                }}
                className="relative z-20 w-[76%] -mb-24 bg-[#FBF8F3] rounded-t-2xl border-2 border-[#C9A462]/80 px-5 pt-4 pb-8 shadow-xl text-center cursor-grab active:cursor-grabbing touch-none select-none transition-transform duration-75"
              >
                <div className="w-10 h-1 rounded-full bg-[#C9A462]/60 mx-auto mb-2" />
                <p className="font-script text-2xl text-[#4E7DAD]">For Your 18th</p>
                <p className="text-xs text-[#536480] mt-0.5">To: {letter.recipientName}</p>
                <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#4E7DAD] bg-[#DCEAF7]/80 px-3 py-1 rounded-lg">
                  <ArrowUp className="w-3.5 h-3.5 animate-bounce" />
                  <span>按住向上拉出信紙（{pullPercent}%）</span>
                </div>
              </div>
            )}

            {envelopeCutoutUrl ? (
              <div className="relative w-full aspect-[4/4.4] flex items-center justify-center z-10">
                <img
                  src={envelopeCutoutUrl}
                  alt="粉藍色花邊小老鼠火漆封蠟信封"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(62,98,142,0.22)]"
                />

                {stage === 'sealed' && (
                  <button
                    type="button"
                    onClick={handleBreakSeal}
                    aria-label="點擊小老鼠封蠟拆信"
                    className="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full cursor-pointer group focus:outline-none"
                  >
                    <span className="absolute inset-0 rounded-full border-2 border-[#C9A462]/75 animate-ping opacity-45" />
                    <span className="sr-only">點擊小老鼠封蠟</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="w-64 h-64 rounded-3xl bg-[#C6DCF2] flex items-center justify-center">
                <MouseMascotStamp className="w-16 h-16" />
              </div>
            )}

            <div className="mt-3 w-full max-w-[300px]">
              {stage === 'sealed' ? (
                <button
                  type="button"
                  onClick={handleBreakSeal}
                  className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#4E7DAD] to-[#6A98C8] text-[#FBF8F3] text-sm font-medium shadow-md cursor-pointer active:scale-[0.98] transition-transform"
                >
                  點擊小老鼠封蠟 · 解開絲帶
                </button>
              ) : (
                <div className="space-y-2 text-center">
                  <div className="w-full h-1.5 rounded-full bg-[#C6DCF2]/60 overflow-hidden">
                    <div
                      style={{ width: `${pullPercent}%` }}
                      className="h-full bg-gradient-to-r from-[#4E7DAD] to-[#C9A462] transition-all duration-75"
                    />
                  </div>
                  <p className="text-xs text-[#536480]">
                    按住上方米白信紙往上滑動即可拉出（或
                    <button
                      type="button"
                      onClick={completePullOpen}
                      className="underline text-[#4E7DAD] font-medium ml-1 cursor-pointer"
                    >
                      輕點展開
                    </button>
                    ）
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto">
          <article className="bg-[#FBF8F3] filigree-frame rounded-3xl p-6 sm:p-10 relative animate-capsule-bounce">
            <div className="flex items-center justify-between gap-4 border-b border-[#C9A462]/30 pb-4">
              <div>
                <p className="font-script text-3xl text-[#4E7DAD]">A Little Universe</p>
                <p className="text-xs text-[#9E7836] mt-0.5">{letter.dateLabel}</p>
              </div>
              <MouseMascotStamp className="w-12 h-12 shrink-0" />
            </div>

            <div className="mt-6 space-y-4">
              <p className="font-serif-story text-xl font-semibold text-[#2A354B]">
                {letter.recipientName}，{letter.salutation}
              </p>

              <div className="font-body-story text-sm sm:text-base text-[#2A354B] leading-[1.9] whitespace-pre-wrap">
                {letter.body}
              </div>

              <div className="pt-5 text-right border-t border-[#C9A462]/20">
                <p className="font-serif-story text-lg font-semibold text-[#4E7DAD]">
                  {letter.signature}
                </p>
              </div>
            </div>
          </article>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                audioEngine.playStarChime(0);
                onReturnToAct1();
              }}
              className="min-h-[52px] rounded-2xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] font-medium text-sm px-5 flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-[0.98] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>回到星球起點，重新探索</span>
            </button>

            <button
              type="button"
              onClick={handleReplayLetter}
              className="min-h-[52px] rounded-2xl bg-[#FBF8F3] hover:bg-[#DCEAF7]/60 text-[#2A354B] border border-[#C9A462]/60 font-medium text-sm px-5 flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
            >
              <RotateCcw className="w-4 h-4 text-[#4E7DAD]" />
              <span>再次拉開手寫信</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
