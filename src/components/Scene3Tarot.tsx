import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { PROP_CROPS, TAROT_CARDS, TAROT_CARD_CROPS, USER_ASSETS } from '../data/defaults';
import type { TarotCardData } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { useCroppedSprite } from '../utils/cropSprite';
import { MouseMascotStamp, TarotCardEmblem } from './StorybookArt';

interface Scene3TarotProps {
  drawnCardIds: string[];
  onDrawCard: (cardId: string) => void;
  onEnterCakePortal: () => void;
}

const TarotCardFrontSprite: React.FC<{ card: TarotCardData }> = ({ card }) => {
  const crop = TAROT_CARD_CROPS[card.id];
  const imgUrl = useCroppedSprite(USER_ASSETS.tarotSheet, crop, false);

  if (imgUrl) {
    return (
      <img
        src={imgUrl}
        alt={`${card.name} 塔羅牌面`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-2.5 bg-gradient-to-b from-[#DCEAF7] to-[#FBF8F3]">
      <span className="text-[10px] font-serif-story text-[#4E7DAD]">{card.numeral}</span>
      <div className="w-20 h-20">
        <TarotCardEmblem motif={card.motif} />
      </div>
      <p className="font-serif-story text-sm font-bold text-[#2A354B]">{card.name}</p>
    </div>
  );
};

export const Scene3Tarot: React.FC<Scene3TarotProps> = ({
  drawnCardIds,
  onDrawCard,
  onEnterCakePortal,
}) => {
  const [focusedCard, setFocusedCard] = useState<TarotCardData | null>(() => {
    const lastId = drawnCardIds[drawnCardIds.length - 1];
    return TAROT_CARDS.find((c) => c.id === lastId) ?? null;
  });
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const tarotBackUrl = useCroppedSprite(USER_ASSETS.propsSheet, PROP_CROPS.tarotBack, false);

  const maxDraws = 3;
  const drawsComplete = drawnCardIds.length >= maxDraws;
  const drawnCards = drawnCardIds
    .map((id) => TAROT_CARDS.find((c) => c.id === id))
    .filter((c): c is TarotCardData => Boolean(c));

  const handleCardTap = (card: TarotCardData) => {
    const alreadyDrawn = drawnCardIds.includes(card.id);
    if (alreadyDrawn) {
      setFocusedCard(card);
      audioEngine.playStarChime(1);
      return;
    }
    if (drawsComplete) return;

    audioEngine.playCardFlip();
    onDrawCard(card.id);
    setFocusedCard(card);
  };

  const scrollDeck = (dir: -1 | 1) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 210, behavior: 'smooth' });
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 pt-2 pb-12">
      {/* Header */}
      <div className="text-center mb-4">
        <p className="font-script text-3xl sm:text-4xl text-[#4E7DAD]">Celestial Tarot Parlor</p>
        <h2 className="font-serif-story text-xl sm:text-2xl font-semibold text-[#2A354B]">
          命運占卜室
        </h2>
        <p className="text-xs sm:text-sm text-[#536480] mt-1">
          {drawsComplete
            ? '三張命運牌已集結成星星傳送陣，點擊陣心即可前往月亮蛋糕屋'
            : `左右滑動牌桌，從六張星辰塔羅牌中抽出三張專屬祝福（已抽 ${drawnCardIds.length} / ${maxDraws}）`}
        </p>
      </div>

      {/* Horizontal Swipeable Tarot Deck */}
      <div className="relative bg-[#C6DCF2]/45 filigree-frame rounded-3xl py-5 px-2 sm:px-5">
        <div className="flex items-center justify-between px-3 mb-3">
          <span className="text-xs text-[#2A354B]/80">
            左右滑動選牌 · 點擊 3D 翻牌（不重複）
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollDeck(-1)}
              aria-label="向左滑動牌組"
              className="w-9 h-9 rounded-full bg-[#FBF8F3] border border-[#C9A462]/55 flex items-center justify-center text-[#2A354B] hover:bg-[#DCEAF7] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollDeck(1)}
              aria-label="向右滑動牌組"
              className="w-9 h-9 rounded-full bg-[#FBF8F3] border border-[#C9A462]/55 flex items-center justify-center text-[#2A354B] hover:bg-[#DCEAF7] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory px-3 pb-2 no-scrollbar lg:grid lg:grid-cols-6 lg:overflow-visible"
        >
          {TAROT_CARDS.map((card) => {
            const isFlipped = drawnCardIds.includes(card.id);
            const isDisabled = !isFlipped && drawsComplete;
            const isFocused = focusedCard?.id === card.id;

            return (
              <div
                key={card.id}
                className="snap-center shrink-0 w-[148px] sm:w-[162px] lg:w-full aspect-[3/4.3] perspective-1200"
              >
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleCardTap(card)}
                  aria-label={isFlipped ? `查看 ${card.name}` : '翻開命運塔羅牌'}
                  className={`relative w-full h-full preserve-3d transition-transform duration-700 ease-out cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
                    isFlipped ? 'rotate-y-180' : 'hover:-translate-y-1.5'
                  }`}
                >
                  {/* Card Back (User's Exact Pastel Blue & Crescent Mouse Back) */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden border-2 border-[#C9A462]/75 shadow-lg bg-[#C6DCF2]">
                    {tarotBackUrl ? (
                      <img
                        src={tarotBackUrl}
                        alt="童話小老鼠塔羅牌背面"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#C6DCF2] to-[#8BB6E0]">
                        <MouseMascotStamp className="w-12 h-12" />
                      </div>
                    )}
                    {!isDisabled && (
                      <span className="absolute bottom-2 inset-x-2 py-1 rounded-lg bg-[#FBF8F3]/90 text-[11px] font-medium text-[#2A354B] border border-[#C9A462]/50">
                        點擊翻牌
                      </span>
                    )}
                  </div>

                  {/* Card Front (User's Exact 6 Hand-Drawn Tarot Cards) */}
                  <div
                    className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl overflow-hidden border-2 shadow-lg bg-[#FBF8F3] ${
                      isFocused ? 'border-[#4E7DAD] ring-2 ring-[#C9A462]/70' : 'border-[#C9A462]/75'
                    }`}
                  >
                    <TarotCardFrontSprite card={card} />
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lower Area: Active Card Blessing & 3-Card Star Formation Portal */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-[#FBF8F3]/92 filigree-frame rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          {focusedCard ? (
            <div>
              <div className="flex items-center justify-between border-b border-[#C9A462]/25 pb-3">
                <div>
                  <span className="text-xs text-[#4E7DAD] font-serif-story">
                    ARCANA {focusedCard.numeral} · {focusedCard.englishName}
                  </span>
                  <h3 className="font-serif-story text-2xl font-bold text-[#2A354B]">
                    {focusedCard.name}
                  </h3>
                </div>
                <div className="w-14 h-14 shrink-0">
                  <TarotCardEmblem motif={focusedCard.motif} />
                </div>
              </div>

              <div className="mt-4">
                <p className="text-sm font-semibold text-[#4E7DAD]">
                  牌義：{focusedCard.meaning}
                </p>
                <p className="mt-2.5 text-sm sm:text-base text-[#2A354B] leading-relaxed bg-[#DCEAF7]/55 p-4 rounded-2xl border border-[#8BB6E0]/40">
                  {focusedCard.blessing}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-6">
              <div className="w-24 h-36 rounded-xl overflow-hidden border-2 border-[#C9A462]/65 shadow-sm mb-3 bg-[#C6DCF2]">
                {tarotBackUrl ? (
                  <img src={tarotBackUrl} alt="塔羅牌背面" className="w-full h-full object-cover" />
                ) : (
                  <MouseMascotStamp className="w-12 h-12 m-auto" />
                )}
              </div>
              <p className="font-serif-story text-lg font-semibold text-[#2A354B]">
                牌桌已鋪好藍金星辰絨布
              </p>
              <p className="text-xs sm:text-sm text-[#536480] mt-1 max-w-xs">
                請憑直覺翻開三張塔羅牌，小老鼠會為妳解讀十八歲的運勢與祝福。
              </p>
            </div>
          )}
        </div>

        {/* 3-Card Star Formation Portal */}
        <div className="lg:col-span-6 bg-gradient-to-b from-[#C6DCF2]/60 via-[#DCEAF7]/80 to-[#FBF8F3]/85 filigree-frame rounded-3xl p-5 sm:p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="text-center mb-3">
            <h3 className="font-serif-story text-lg font-semibold text-[#2A354B]">
              三牌星星傳送陣
            </h3>
            <p className="text-xs text-[#536480]">
              {drawsComplete ? '星陣已點亮 · 點擊中央星芒開啟傳送門' : `尚須翻開 ${maxDraws - drawnCardIds.length} 張牌完成星陣`}
            </p>
          </div>

          <div className="relative w-full max-w-[300px] h-[230px] flex items-center justify-center">
            <svg viewBox="0 0 260 210" fill="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
              <circle
                cx="130"
                cy="115"
                r="82"
                stroke={drawsComplete ? '#C9A462' : '#4E7DAD'}
                strokeOpacity={drawsComplete ? 0.9 : 0.38}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <polygon
                points="130,28 42,174 218,174"
                stroke={drawsComplete ? '#C9A462' : '#4E7DAD'}
                strokeOpacity={drawsComplete ? 0.92 : 0.38}
                strokeWidth="1.8"
                fill={drawsComplete ? 'rgba(235, 219, 180, 0.22)' : 'none'}
              />
            </svg>

            {[
              { pos: 'top-1 left-1/2 -translate-x-1/2', label: '第一星位' },
              { pos: 'bottom-1 left-3 sm:left-4', label: '第二星位' },
              { pos: 'bottom-1 right-3 sm:right-4', label: '第三星位' },
            ].map((slot, idx) => {
              const card = drawnCards[idx];
              return (
                <button
                  key={slot.label}
                  type="button"
                  disabled={!card}
                  onClick={() => card && setFocusedCard(card)}
                  className={`absolute ${slot.pos} w-20 py-2 px-1.5 rounded-xl border text-center transition-all ${
                    card
                      ? 'bg-[#FBF8F3] border-[#C9A462] shadow-md cursor-pointer hover:scale-105'
                      : 'bg-[#FBF8F3]/70 border-dashed border-[#8BB6E0]/70'
                  }`}
                >
                  <p className="text-[10px] text-[#4E7DAD]">{slot.label}</p>
                  <p className="font-serif-story text-xs font-bold text-[#2A354B] truncate mt-0.5">
                    {card ? card.name : '待抽取'}
                  </p>
                </button>
              );
            })}

            {drawsComplete ? (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playStarChime(5);
                  onEnterCakePortal();
                }}
                className="relative z-10 mt-6 w-24 h-24 rounded-full bg-gradient-to-br from-[#EBDBB4] via-[#FBF8F3] to-[#C6DCF2] border-2 border-[#C9A462] shadow-xl flex flex-col items-center justify-center text-[#2A354B] cursor-pointer hover:scale-105 active:scale-95 transition-transform"
              >
                <Sparkles className="w-6 h-6 text-[#4E7DAD] animate-twinkle" />
                <span className="text-[11px] font-semibold mt-1 leading-tight px-2">
                  踏入星陣
                </span>
              </button>
            ) : (
              <div className="relative z-10 mt-6 w-14 h-14 rounded-full bg-[#FBF8F3]/75 border border-dashed border-[#8BB6E0]/60 flex items-center justify-center text-xs text-[#536480]">
                ✦
              </div>
            )}
          </div>

          {drawsComplete && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playStarChime(5);
                onEnterCakePortal();
              }}
              className="mt-3 w-full min-h-[46px] rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] text-sm font-medium cursor-pointer active:scale-[0.98] transition-all"
            >
              前往月亮蛋糕屋 ✦
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
