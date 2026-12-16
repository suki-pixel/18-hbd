import React from 'react';
import type { TarotCardData } from '../types';

export const MouseMascotStamp: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
    <circle cx="40" cy="40" r="36" fill="#FBF7EE" stroke="#C89E54" strokeWidth="1.8" strokeDasharray="3 2" />
    {/* Ears */}
    <circle cx="24" cy="27" r="10" fill="#FBF7EE" stroke="#5D6880" strokeWidth="1.8" />
    <circle cx="24" cy="27" r="5.5" fill="#F3CDD6" />
    <circle cx="56" cy="27" r="10" fill="#FBF7EE" stroke="#5D6880" strokeWidth="1.8" />
    <circle cx="56" cy="27" r="5.5" fill="#F3CDD6" />
    {/* Head */}
    <ellipse cx="40" cy="43" rx="18" ry="15" fill="#FBF7EE" stroke="#5D6880" strokeWidth="1.8" />
    {/* Little Crown / Star */}
    <path d="M40 16L42.5 21.5L48 22.3L44 26.2L45 31.8L40 29L35 31.8L36 26.2L32 22.3L37.5 21.5L40 16Z" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.3" />
    {/* Eyes & Cheeks */}
    <circle cx="33" cy="41" r="2.1" fill="#2D3548" />
    <circle cx="47" cy="41" r="2.1" fill="#2D3548" />
    <ellipse cx="29" cy="46" rx="3.4" ry="2" fill="#F3CDD6" />
    <ellipse cx="51" cy="46" rx="3.4" ry="2" fill="#F3CDD6" />
    {/* Nose & Smile */}
    <circle cx="40" cy="45" r="2" fill="#D995A6" />
    <path d="M36 49C37.5 51 42.5 51 44 49" stroke="#5D6880" strokeWidth="1.5" strokeLinecap="round" />
    {/* Whiskers */}
    <path d="M23 44L15 42M23 47L15 48M57 44L65 42M57 47L65 48" stroke="#8BB6D9" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const GiftIllustration: React.FC<{ giftId: string; customUrl?: string; alt: string }> = ({
  giftId,
  customUrl,
  alt,
}) => {
  if (customUrl) {
    return (
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#FBF7EE] border border-[#C89E54]/40">
        <img
          src={customUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-xl bg-gradient-to-b from-[#FBF7EE] to-[#EEF5FB] border border-[#C89E54]/35 flex items-center justify-center p-3">
      <svg viewBox="0 0 140 140" fill="none" className="w-full h-full" aria-label={alt}>
        {/* Soft aura circle */}
        <circle cx="70" cy="70" r="54" fill="#C7DBEE" fillOpacity="0.28" stroke="#C89E54" strokeWidth="1" strokeDasharray="3 3" />
        {/* Corner stars */}
        <path d="M24 30L26 35L31 36L27 39L28 44L24 41L20 44L21 39L17 36L22 35Z" fill="#E7CF9B" stroke="#C89E54" strokeWidth="0.9" />
        <path d="M114 102L115.5 106L119.5 106.5L116.5 109L117.3 113L114 111L110.7 113L111.5 109L108.5 106.5L112.5 106Z" fill="#F3CDD6" stroke="#C89E54" strokeWidth="0.9" />

        {giftId === 'gift-01' && (
          // 01. DIMOO 小猫静悄悄
          <g>
            <ellipse cx="70" cy="108" rx="28" ry="8" fill="#C7DBEE" fillOpacity="0.5" />
            {/* Cat hood & body */}
            <path d="M46 58C46 42 56 32 70 32C84 32 94 42 94 58V78C94 94 84 104 70 104C56 104 46 94 46 78V58Z" fill="#FBF7EE" stroke="#5D6880" strokeWidth="2" />
            {/* Cat ears on hood */}
            <path d="M48 48L44 26L61 36" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" strokeLinejoin="round" />
            <path d="M92 48L96 26L79 36" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="62" cy="64" r="3" fill="#2D3548" />
            <circle cx="78" cy="64" r="3" fill="#2D3548" />
            <ellipse cx="57" cy="70" rx="4" ry="2.2" fill="#F3CDD6" />
            <ellipse cx="83" cy="70" rx="4" ry="2.2" fill="#F3CDD6" />
            {/* Little finger hushing "quietly" */}
            <path d="M70 72V82" stroke="#5D6880" strokeWidth="2" strokeLinecap="round" />
            <circle cx="70" cy="71" r="2.6" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.2" />
            {/* Cloud curl */}
            <path d="M58 34C62 24 78 24 82 34" stroke="#C89E54" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {giftId === 'gift-02' && (
          // 02. instax pal
          <g>
            <rect x="38" y="42" width="64" height="58" rx="28" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2.2" />
            <circle cx="70" cy="71" r="19" fill="#FBF7EE" stroke="#C89E54" strokeWidth="2" />
            <circle cx="70" cy="71" r="12" fill="#8BB6D9" stroke="#5D6880" strokeWidth="1.8" />
            <circle cx="66" cy="67" r="3.5" fill="#FBF7EE" />
            {/* Viewfinder ring */}
            <circle cx="88" cy="40" r="8" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.8" />
            <circle cx="88" cy="40" r="3.5" fill="#FBF7EE" />
            {/* Cute strap & star charm */}
            <path d="M102 68C112 72 114 86 106 94" stroke="#C89E54" strokeWidth="2" strokeLinecap="round" />
            <circle cx="105" cy="96" r="4" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.2" />
          </g>
        )}

        {giftId === 'gift-03' && (
          // 03. 鲨鱼夹
          <g>
            <path d="M36 74C38 52 54 44 70 44C86 44 102 52 104 74L96 76C94 60 82 54 70 54C58 54 46 60 44 76L36 74Z" fill="#F3CDD6" stroke="#5D6880" strokeWidth="2" />
            {/* Claw teeth */}
            <path d="M46 76L49 94M56 75L58 95M66 74L67 96M74 74L73 96M84 75L82 95M94 76L91 94" stroke="#5D6880" strokeWidth="2.2" strokeLinecap="round" />
            {/* Pearl & bow inlay */}
            <circle cx="56" cy="54" r="4.5" fill="#FBF7EE" stroke="#C89E54" strokeWidth="1.5" />
            <circle cx="70" cy="50" r="5" fill="#FBF7EE" stroke="#C89E54" strokeWidth="1.5" />
            <circle cx="84" cy="54" r="4.5" fill="#FBF7EE" stroke="#C89E54" strokeWidth="1.5" />
          </g>
        )}

        {giftId === 'gift-04' && (
          // 04. 做自己的大女主 (Crown + Scepter / Mirror)
          <g>
            {/* Tiara / Crown */}
            <path d="M36 86L42 54L56 68L70 42L84 68L98 54L104 86H36Z" fill="#E7CF9B" stroke="#5D6880" strokeWidth="2" strokeLinejoin="round" />
            <rect x="35" y="86" width="70" height="10" rx="4" fill="#F3CDD6" stroke="#5D6880" strokeWidth="2" />
            <circle cx="70" cy="40" r="5" fill="#F3CDD6" stroke="#C89E54" strokeWidth="1.6" />
            <circle cx="42" cy="52" r="3.5" fill="#C7DBEE" stroke="#5D6880" strokeWidth="1.4" />
            <circle cx="98" cy="52" r="3.5" fill="#C7DBEE" stroke="#5D6880" strokeWidth="1.4" />
            <circle cx="70" cy="72" r="5" fill="#C7DBEE" stroke="#C89E54" strokeWidth="1.5" />
          </g>
        )}

        {giftId === 'gift-05' && (
          // 05. 拼裝
          <g>
            {/* Storybook castle/house blocks */}
            <rect x="40" y="66" width="60" height="36" rx="4" fill="#FBF7EE" stroke="#5D6880" strokeWidth="2" />
            <rect x="46" y="46" width="24" height="20" rx="2" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" />
            <rect x="74" y="50" width="22" height="16" rx="2" fill="#F3CDD6" stroke="#5D6880" strokeWidth="2" />
            {/* Studs & roof */}
            <path d="M44 46L58 30L72 46Z" fill="#E7CF9B" stroke="#5D6880" strokeWidth="2" strokeLinejoin="round" />
            <rect x="78" y="45" width="6" height="5" rx="1" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.5" />
            <rect x="87" y="45" width="6" height="5" rx="1" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.5" />
            {/* Cute arched door */}
            <path d="M62 102V84C62 79 78 79 78 84V102" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" />
          </g>
        )}

        {giftId === 'gift-06' && (
          // 06. 演唱会应急包
          <g>
            {/* Cute pastel pouch + lightstick */}
            <rect x="36" y="56" width="58" height="44" rx="10" fill="#F3CDD6" stroke="#5D6880" strokeWidth="2" />
            <path d="M36 70H94" stroke="#C89E54" strokeWidth="1.8" strokeDasharray="3 2" />
            <circle cx="65" cy="70" r="5" fill="#E7CF9B" stroke="#5D6880" strokeWidth="1.5" />
            {/* Lightstick */}
            <rect x="86" y="62" width="10" height="36" rx="4" fill="#FBF7EE" stroke="#5D6880" strokeWidth="2" transform="rotate(15 86 62)" />
            <circle cx="96" cy="48" r="14" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" />
            <path d="M96 40L98.5 45.5L104 46.5L100 50.5L101 56L96 53L91 56L92 50.5L88 46.5L93.5 45.5Z" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.2" />
          </g>
        )}

        {giftId === 'gift-07' && (
          // 07. tangle
          <g>
            <path
              d="M44 68C38 50 56 38 70 46C84 54 96 40 102 56C108 72 90 88 76 80C62 72 52 96 42 86C36 80 48 78 44 68Z"
              stroke="#8BB6D9"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M44 68C38 50 56 38 70 46C84 54 96 40 102 56C108 72 90 88 76 80C62 72 52 96 42 86C36 80 48 78 44 68Z"
              stroke="#5D6880"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="70" cy="46" r="4.5" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.5" />
            <circle cx="76" cy="80" r="4.5" fill="#E7CF9B" stroke="#5D6880" strokeWidth="1.5" />
          </g>
        )}

        {giftId === 'gift-08' && (
          // 08. 慵懒周末 (Perfume bottle + soft linen cloud)
          <g>
            <rect x="46" y="54" width="48" height="50" rx="8" fill="#FBF7EE" stroke="#5D6880" strokeWidth="2" />
            <rect x="54" y="64" width="32" height="30" rx="4" fill="#C7DBEE" fillOpacity="0.55" stroke="#C89E54" strokeWidth="1.4" />
            <rect x="61" y="42" width="18" height="12" rx="2" fill="#E7CF9B" stroke="#5D6880" strokeWidth="1.8" />
            <circle cx="70" cy="36" r="6" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.8" />
            <path d="M62 78H78M65 84H75" stroke="#5D6880" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {giftId === 'gift-09' && (
          // 09. 状元帽
          <g>
            {/* Graduation / Scholar mortarboard */}
            <polygon points="70,40 112,58 70,76 28,58" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" strokeLinejoin="round" />
            <path d="M46 66V84C46 90 94 90 94 84V66" fill="#8BB6D9" stroke="#5D6880" strokeWidth="2" />
            {/* Tassel */}
            <path d="M70 58L98 68V88" stroke="#C89E54" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="98" cy="91" r="4.5" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.5" />
            {/* Gold star pin */}
            <path d="M70 51L72 56L77 57L73 60L74 65L70 62L66 65L67 60L63 57L68 56Z" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const TarotCardEmblem: React.FC<{ motif: TarotCardData['motif'] }> = ({ motif }) => {
  return (
    <svg viewBox="0 0 120 120" fill="none" className="w-full h-full" aria-hidden="true">
      <circle cx="60" cy="60" r="48" fill="#FBF7EE" fillOpacity="0.88" stroke="#C89E54" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="42" stroke="#8BB6D9" strokeWidth="1" strokeDasharray="3 3" />

      {motif === 'wheel' && (
        <g>
          <circle cx="60" cy="60" r="28" fill="#C7DBEE" fillOpacity="0.35" stroke="#C89E54" strokeWidth="2" />
          <circle cx="60" cy="60" r="10" fill="#E7CF9B" stroke="#5D6880" strokeWidth="1.6" />
          <path d="M60 32V88M32 60H88M40 40L80 80M80 40L40 80" stroke="#C89E54" strokeWidth="1.5" />
          <circle cx="60" cy="24" r="3.5" fill="#F3CDD6" stroke="#5D6880" strokeWidth="1.2" />
        </g>
      )}

      {motif === 'sun' && (
        <g>
          <circle cx="60" cy="60" r="20" fill="#E7CF9B" stroke="#C89E54" strokeWidth="2" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 60 + Math.cos(angle) * 24;
            const y1 = 60 + Math.sin(angle) * 24;
            const x2 = 60 + Math.cos(angle) * 35;
            const y2 = 60 + Math.sin(angle) * 35;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C89E54" strokeWidth="2" strokeLinecap="round" />;
          })}
          {/* Cute tiny mouse silhouette smiling in sun */}
          <circle cx="53" cy="58" r="1.8" fill="#2D3548" />
          <circle cx="67" cy="58" r="1.8" fill="#2D3548" />
          <path d="M56 64C58 67 62 67 64 64" stroke="#2D3548" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {motif === 'pentacles' && (
        <g>
          <path d="M60 28L88 52V88H32V52L60 28Z" fill="#F3CDD6" fillOpacity="0.4" stroke="#5D6880" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="60" cy="54" r="8" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.5" />
          <circle cx="46" cy="72" r="7" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.5" />
          <circle cx="74" cy="72" r="7" fill="#E7CF9B" stroke="#C89E54" strokeWidth="1.5" />
          <path d="M60 49L62 53H66L63 55.5L64 59L60 57L56 59L57 55.5L54 53H58Z" fill="#FBF7EE" />
        </g>
      )}

      {motif === 'cups' && (
        <g>
          <path d="M44 44H76L71 64C69 71 51 71 49 64L44 44Z" fill="#C7DBEE" stroke="#5D6880" strokeWidth="2" />
          <path d="M60 69V86M48 86H72" stroke="#C89E54" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="50" cy="34" r="3" fill="#F3CDD6" />
          <circle cx="60" cy="30" r="3.5" fill="#E7CF9B" />
          <circle cx="70" cy="34" r="3" fill="#F3CDD6" />
        </g>
      )}

      {motif === 'star' && (
        <g>
          <path
            d="M60 24L67 48L92 52L72 67L78 92L60 77L42 92L48 67L28 52L53 48L60 24Z"
            fill="#E7CF9B"
            stroke="#C89E54"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="38" cy="36" r="3" fill="#C7DBEE" />
          <circle cx="84" cy="36" r="3" fill="#F3CDD6" />
        </g>
      )}

      {motif === 'world' && (
        <g>
          <ellipse cx="60" cy="60" rx="22" ry="30" stroke="#C89E54" strokeWidth="2" strokeDasharray="4 2" />
          <circle cx="60" cy="60" r="14" fill="#C7DBEE" stroke="#5D6880" strokeWidth="1.8" />
          <path d="M48 56C54 52 66 64 72 58" stroke="#FBF7EE" strokeWidth="2" strokeLinecap="round" />
          <circle cx="36" cy="36" r="4" fill="#F3CDD6" stroke="#C89E54" strokeWidth="1.2" />
          <circle cx="84" cy="36" r="4" fill="#F3CDD6" stroke="#C89E54" strokeWidth="1.2" />
          <circle cx="36" cy="84" r="4" fill="#F3CDD6" stroke="#C89E54" strokeWidth="1.2" />
          <circle cx="84" cy="84" r="4" fill="#F3CDD6" stroke="#C89E54" strokeWidth="1.2" />
        </g>
      )}
    </svg>
  );
};
