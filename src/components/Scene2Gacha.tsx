import React, { useRef, useState } from 'react';
import { RotateCw, Sparkles } from 'lucide-react';
import { PROP_CROPS, USER_ASSETS } from '../data/defaults';
import type { GiftItem } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { useCroppedSprite } from '../utils/cropSprite';
import { GiftIllustration, MouseMascotStamp } from './StorybookArt';

interface Scene2GachaProps {
  gifts: GiftItem[];
  openedGiftCount: number;
  onGiftOpened: (newCount: number) => void;
  onEnterStarGate: () => void;
}

type CapsuleStage = 'idle' | 'turning' | 'dropped' | 'revealed';

export const Scene2Gacha: React.FC<Scene2GachaProps> = ({
  gifts,
  openedGiftCount,
  onGiftOpened,
  onEnterStarGate,
}) => {
  const [stage, setStage] = useState<CapsuleStage>('idle');
  const [crankRotation, setCrankRotation] = useState(0);
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const dragStartAngleRef = useRef<number | null>(null);

  const gachaCutoutUrl = useCroppedSprite(USER_ASSETS.propsSheet, PROP_CROPS.gachaMachine, true);

  const allCompleted = openedGiftCount >= gifts.length;
  const nextGift = gifts[Math.min(openedGiftCount, gifts.length - 1)];

  const triggerCrankDispense = () => {
    if (stage === 'turning' || stage === 'dropped' || allCompleted) return;

    setStage('turning');
    audioEngine.playCrankClick();
    setCrankRotation((prev) => prev + 360);

    window.setTimeout(() => {
      audioEngine.playCrankClick();
    }, 260);

    window.setTimeout(() => {
      setActiveGift(nextGift);
      setStage('dropped');
      audioEngine.playStarChime(openedGiftCount);
    }, 760);
  };

  const handleOpenCapsule = () => {
    if (stage !== 'dropped' || !activeGift) return;
    audioEngine.playCapsulePop();
    setStage('revealed');
    if (openedGiftCount < gifts.length && activeGift.id === gifts[openedGiftCount].id) {
      onGiftOpened(openedGiftCount + 1);
    }
  };

  const handleCollectAndContinue = () => {
    setStage('idle');
    setActiveGift(null);
  };

  const handleCrankPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    dragStartAngleRef.current = Math.atan2(e.clientY - cy, e.clientX - cx);
  };

  const handleCrankPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartAngleRef.current === null || stage !== 'idle' || allCompleted) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const current = Math.atan2(e.clientY - cy, e.clientX - cx);
    const diff = Math.abs(current - dragStartAngleRef.current);
    if (diff > 0.45) {
      dragStartAngleRef.current = null;
      triggerCrankDispense();
    }
  };

  const capsuleGradient = (color: GiftItem['capsuleColor']) => {
    if (color === 'pink') return 'from-[#F3CDD6] via-[#FBF8F3] to-[#C6DCF2]';
    if (color === 'cream') return 'from-[#FBF8F3] via-[#EBDBB4] to-[#C6DCF2]';
    return 'from-[#9EC2E6] via-[#FBF8F3] to-[#F3CDD6]';
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 pt-2 pb-12">
      {/* Header without act numbers */}
      <div className="text-center mb-4">
        <p className="font-script text-3xl sm:text-4xl text-[#4E7DAD]">Starlight Gacha Lab</p>
        <h2 className="font-serif-story text-xl sm:text-2xl font-semibold text-[#2A354B]">
          星際扭蛋研究所
        </h2>
        <p className="text-xs sm:text-sm text-[#536480] mt-1">
          轉動藍金扭蛋機把手，依序解鎖十八歲星際禮物（已收集 {openedGiftCount} / {gifts.length}）
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Frameless Gacha Machine */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative w-full max-w-[330px] sm:max-w-[360px] flex flex-col items-center">
            <div className="relative w-full aspect-[3/4] flex items-center justify-center">
              <div
                className={`absolute inset-6 rounded-full bg-radial from-[#FBF8F3]/60 via-[#9EC2E6]/25 to-transparent blur-xl pointer-events-none transition-all duration-700 ${
                  allCompleted && stage === 'idle' ? 'scale-110 opacity-100' : 'opacity-80'
                }`}
              />

              {gachaCutoutUrl ? (
                <img
                  src={gachaCutoutUrl}
                  alt="粉藍色夢幻童話扭蛋機與小老鼠"
                  referrerPolicy="no-referrer"
                  className={`relative z-10 w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(62,98,142,0.22)] transition-transform duration-500 ${
                    stage === 'turning' ? 'rotate-[-1.8deg] scale-[1.02]' : ''
                  }`}
                />
              ) : (
                <div className="w-48 h-64 rounded-full bg-[#C6DCF2]/60 flex items-center justify-center">
                  <Sparkles className="w-10 h-10 text-[#C9A462] animate-spin-slow" />
                </div>
              )}

              {/* Star Gate Transformation once all 9 gifts are collected */}
              {allCompleted && stage === 'idle' && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-4">
                  <div className="bg-[#2A354B]/75 backdrop-blur-sm rounded-3xl p-5 border border-[#EBDBB4]/80 shadow-2xl max-w-[270px]">
                    <div className="w-12 h-12 mx-auto rounded-full bg-[#FBF8F3]/20 border border-[#EBDBB4] flex items-center justify-center mb-2.5 animate-spin-slow">
                      <Sparkles className="w-6 h-6 text-[#EBDBB4]" />
                    </div>
                    <p className="font-serif-story text-lg text-[#FBF8F3] font-semibold">
                      九顆星願扭蛋已全數喚醒
                    </p>
                    <p className="text-xs text-[#FBF8F3]/85 mt-1 mb-3">
                      扭蛋機已化作通往命運占卜室的星門
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playStarChime(5);
                        onEnterStarGate();
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#EBDBB4] to-[#C6DCF2] text-[#2A354B] font-semibold text-sm shadow-lg cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      穿過星門 · 前往命運占卜室
                    </button>
                  </div>
                </div>
              )}

              {/* Dropped Bouncing Capsule */}
              {stage === 'dropped' && activeGift && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-end pb-8">
                  <button
                    type="button"
                    onClick={handleOpenCapsule}
                    className="animate-capsule-bounce group flex flex-col items-center cursor-pointer focus:outline-none"
                    aria-label={`打開 ${activeGift.indexNumber} 號扭蛋`}
                  >
                    <div
                      className={`w-28 h-28 rounded-full bg-gradient-to-br ${capsuleGradient(
                        activeGift.capsuleColor
                      )} border-2 border-[#C9A462] shadow-2xl relative flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform`}
                    >
                      <div className="absolute inset-x-0 top-1/2 h-[2px] bg-[#C9A462]/85" />
                      <span className="relative z-10 w-10 h-10 rounded-full bg-[#FBF8F3] border border-[#C9A462] flex items-center justify-center font-serif-story text-base font-bold text-[#2A354B] tabular-nums">
                        {activeGift.indexNumber}
                      </span>
                    </div>
                    <span className="mt-3 px-4 py-2 rounded-xl bg-[#FBF8F3]/95 text-[#2A354B] font-medium text-sm shadow-lg border border-[#C9A462]/65">
                      點擊打開 {activeGift.indexNumber} 號扭蛋殼
                    </span>
                  </button>
                </div>
              )}
            </div>

            {!allCompleted && (
              <div className="w-full mt-2 flex items-center justify-between gap-3 bg-[#FBF8F3]/85 backdrop-blur-sm rounded-2xl p-3 border border-[#8BB6E0]/55 shadow-sm">
                <div className="min-w-0">
                  <p className="text-xs text-[#4E7DAD] font-medium tabular-nums">
                    下一顆待扭出 · 編號 {nextGift.indexNumber} / 0{gifts.length}
                  </p>
                  <p className="text-sm font-serif-story font-semibold text-[#2A354B] truncate">
                    {stage === 'turning'
                      ? '小老鼠正在用力轉動把手…'
                      : stage === 'dropped'
                        ? '扭蛋掉出來了！點擊球殼打開'
                        : '點擊或滑動轉動把手'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={stage !== 'idle'}
                  onClick={triggerCrankDispense}
                  onPointerDown={handleCrankPointerDown}
                  onPointerMove={handleCrankPointerMove}
                  className="min-h-[50px] min-w-[50px] px-4 rounded-2xl bg-gradient-to-br from-[#6A98C8] to-[#4E7DAD] text-[#FBF8F3] font-semibold text-sm flex items-center gap-2 shadow-md disabled:opacity-50 cursor-pointer active:scale-95 transition-transform shrink-0"
                >
                  <RotateCw
                    style={{ transform: `rotate(${crankRotation}deg)` }}
                    className="w-5 h-5 transition-transform duration-700"
                  />
                  <span className="whitespace-nowrap">轉動把手</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Gift Reveal Card Only (no gift list panel below!) */}
        <div className="lg:col-span-6">
          {stage === 'revealed' && activeGift ? (
            <div className="bg-[#FBF8F3]/95 filigree-frame rounded-3xl p-5 sm:p-7 transition-all animate-capsule-bounce">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C9A462]/30">
                <span className="font-serif-story text-sm text-[#4E7DAD] font-semibold tabular-nums">
                  NO. {activeGift.indexNumber} · 星際禮物揭曉
                </span>
                <MouseMascotStamp className="w-9 h-9" />
              </div>

              <div className="mt-5 flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-40 h-40 shrink-0">
                  <GiftIllustration
                    giftId={activeGift.id}
                    customUrl={activeGift.customImageDataUrl}
                    alt={activeGift.name}
                  />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-serif-story text-2xl font-bold text-[#2A354B]">
                    {activeGift.name}
                  </h3>
                  <div className="mt-3 p-4 rounded-2xl bg-[#DCEAF7]/60 border border-[#8BB6E0]/45 text-sm text-[#2A354B] leading-relaxed">
                    {activeGift.blessing}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleCollectAndContinue}
                  className="w-full min-h-[48px] rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] font-medium text-sm cursor-pointer active:scale-[0.98] transition-all"
                >
                  {allCompleted ? '收下最後一份禮物，啟動星門' : '收好祝福紙條，繼續扭下一顆'}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#FBF8F3]/85 filigree-frame rounded-3xl p-7 text-center">
              <MouseMascotStamp className="w-14 h-14 mx-auto mb-3" />
              <p className="font-serif-story text-xl font-semibold text-[#2A354B]">
                {allCompleted ? '九份十八歲心意已全數收到' : '星際扭蛋祝福檯'}
              </p>
              <p className="text-sm text-[#536480] mt-2 leading-relaxed max-w-sm mx-auto">
                {allCompleted
                  ? '九顆扭蛋已經全數開啟，點擊左側扭蛋機上的星門即可前往命運占卜室。'
                  : '每一顆粉藍、粉色與奶油扭蛋裡，都藏著一份十八歲的小心意。轉動把手把它們一顆顆扭出來吧！'}
              </p>
              <div className="mt-4 flex items-center justify-center gap-1.5">
                {gifts.map((g, idx) => (
                  <span
                    key={g.id}
                    className={`w-2.5 h-2.5 rounded-full transition-colors ${
                      idx < openedGiftCount ? 'bg-[#C9A462]' : 'bg-[#8BB6E0]/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
