import React, { useEffect, useRef, useState } from 'react';
import { Camera, Eye, Mic, MicOff, Sparkles, Wind } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface Scene4CakeProps {
  onEnterPolaroid: () => void;
}

type WishPhase = 'cake_ready' | 'eyes_closed' | 'blow_ready' | 'extinguished';

export const Scene4Cake: React.FC<Scene4CakeProps> = ({ onEnterPolaroid }) => {
  const [phase, setPhase] = useState<WishPhase>('cake_ready');
  const [cakeEntered, setCakeEntered] = useState(false);
  const [blowProgress, setBlowProgress] = useState(0);
  const [isBlowingHold, setIsBlowingHold] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const flameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireworkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const blowIntensityRef = useRef(0);
  const blowProgressRef = useRef(0);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);

  // Little mouse pushes the cake into view smoothly on arrival
  useEffect(() => {
    const t = window.setTimeout(() => setCakeEntered(true), 80);
    return () => window.clearTimeout(t);
  }, []);

  const extinguishCandles = () => {
    if (phase === 'extinguished') return;
    setPhase('extinguished');
    setIsBlowingHold(false);
    stopMicrophone();
    audioEngine.playFireworkSparkle();
  };

  // Hold-to-blow / mic progress loop
  useEffect(() => {
    if (phase !== 'blow_ready') return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const activeForce = isBlowingHold ? 1 : blowIntensityRef.current;
      if (activeForce > 0.22) {
        blowProgressRef.current = Math.min(100, blowProgressRef.current + activeForce * 66 * dt);
      } else {
        blowProgressRef.current = Math.max(0, blowProgressRef.current - 20 * dt);
      }
      setBlowProgress(Math.round(blowProgressRef.current));

      if (blowProgressRef.current >= 100) {
        extinguishCandles();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, isBlowingHold]);

  // Real dynamic flickering flames rendered on Canvas directly atop the 3 candles
  useEffect(() => {
    const canvas = flameCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();

    const renderFlames = (now: number) => {
      const t = (now - startTime) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (phase === 'extinguished') return;

      const wind = Math.max(isBlowingHold ? 0.92 : 0, blowIntensityRef.current);
      const shrink = Math.max(0.22, 1 - blowProgressRef.current / 125);

      const candles = [
        { cx: w * 0.36, cy: h * 0.85, scale: 0.92 },
        { cx: w * 0.5, cy: h * 0.78, scale: 1.05 },
        { cx: w * 0.64, cy: h * 0.85, scale: 0.92 },
      ];

      candles.forEach((c, idx) => {
        const flickerX = Math.sin(t * 11.5 + idx * 2.1) * (2.0 + wind * 7) + wind * 14;
        const flickerH = (28 + Math.cos(t * 13.5 + idx) * 3.5) * c.scale * shrink;
        const flickerW = 9.5 * c.scale * shrink;

        const halo = ctx.createRadialGradient(
          c.cx,
          c.cy - flickerH * 0.55,
          2,
          c.cx,
          c.cy - flickerH * 0.55,
          30 * shrink
        );
        halo.addColorStop(0, 'rgba(255, 224, 130, 0.6)');
        halo.addColorStop(0.55, 'rgba(243, 205, 214, 0.28)');
        halo.addColorStop(1, 'rgba(198, 220, 242, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(c.cx, c.cy - flickerH * 0.55, 30 * shrink, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(c.cx, c.cy);
        ctx.bezierCurveTo(
          c.cx - flickerW,
          c.cy - flickerH * 0.3,
          c.cx - flickerW * 0.7 + flickerX * 0.5,
          c.cy - flickerH * 0.75,
          c.cx + flickerX,
          c.cy - flickerH
        );
        ctx.bezierCurveTo(
          c.cx + flickerW * 0.8 + flickerX * 0.5,
          c.cy - flickerH * 0.7,
          c.cx + flickerW,
          c.cy - flickerH * 0.3,
          c.cx,
          c.cy
        );
        const grad = ctx.createLinearGradient(c.cx, c.cy, c.cx + flickerX, c.cy - flickerH);
        grad.addColorStop(0, '#E89B3C');
        grad.addColorStop(0.55, '#F9CF6B');
        grad.addColorStop(1, '#FFF9E2');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(
          c.cx + flickerX * 0.2,
          c.cy - flickerH * 0.3,
          flickerW * 0.35,
          flickerH * 0.28,
          wind * 0.35,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = 'rgba(255, 253, 244, 0.94)';
        ctx.fill();
      });

      rafId = requestAnimationFrame(renderFlames);
    };

    rafId = requestAnimationFrame(renderFlames);
    return () => cancelAnimationFrame(rafId);
  }, [phase, isBlowingHold]);

  // Starlight & fireworks after candles extinguish
  useEffect(() => {
    if (phase !== 'extinguished') return;
    const canvas = fireworkCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
    }

    const colors = ['#EBDBB4', '#C9A462', '#8BB6E0', '#C6DCF2', '#F3CDD6'];
    const particles: Particle[] = [];

    const spawnBurst = (bx: number, by: number) => {
      for (let i = 0; i < 26; i++) {
        const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.2;
        const speed = 1.1 + Math.random() * 2.4;
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          alpha: 1,
          color: colors[i % colors.length],
          size: 2.2 + Math.random() * 2.4,
        });
      }
    };

    spawnBurst(canvas.width * 0.5, canvas.height * 0.35);
    const interval = window.setInterval(() => {
      spawnBurst(
        canvas.width * (0.2 + Math.random() * 0.6),
        canvas.height * (0.18 + Math.random() * 0.4)
      );
    }, 1150);

    let rafId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.alpha -= 0.013;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      window.clearInterval(interval);
      cancelAnimationFrame(rafId);
    };
  }, [phase]);

  const stopMicrophone = () => {
    setMicActive(false);
    blowIntensityRef.current = 0;
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close();
      micCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopMicrophone();
  }, []);

  const toggleMicrophone = async () => {
    if (micActive) {
      stopMicrophone();
      return;
    }
    setMicError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('此瀏覽器不支援麥克風吹氣，請長按或點擊下方燭火吹熄。');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      micCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      const sampleMic = () => {
        if (!micStreamRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 1; i < 20; i++) {
          sum += dataArray[i];
        }
        const avg = sum / 19;
        blowIntensityRef.current = avg > 40 ? Math.min(1, (avg - 40) / 68) : 0;
        requestAnimationFrame(sampleMic);
      };
      sampleMic();
    } catch {
      setMicError('未取得麥克風權限，可直接使用「長按吹氣」或點擊燭火吹熄。');
      setMicActive(false);
    }
  };

  return (
    <section className="w-full max-w-4xl mx-auto px-4 pt-2 pb-12 relative">
      {/* Header */}
      <div className="text-center mb-4">
        <p className="font-script text-4xl sm:text-5xl text-[#4E7DAD]">MAKE A WISH.</p>
        <h2 className="font-serif-story text-xl sm:text-2xl font-semibold text-[#2A354B] mt-1">
          「十八歲的願望，要好好許下喔。」
        </h2>
      </div>

      {/* Main Cake Stage (Unified Powder-Blue, Blush-Pink & Champagne-Gold Storybook Style) */}
      <div
        className={`relative max-w-[430px] mx-auto transition-all duration-1000 ease-out ${
          cakeEntered ? 'translate-x-0 opacity-100' : '-translate-x-16 opacity-0'
        }`}
      >
        <div
          className={`relative w-full aspect-square rounded-3xl overflow-hidden transition-colors duration-700 flex items-center justify-center ${
            phase === 'extinguished'
              ? 'bg-gradient-to-b from-[#1E2E4A] via-[#2D456B] to-[#41608C] filigree-frame'
              : 'bg-gradient-to-b from-[#DCEAF7]/85 via-[#C6DCF2]/65 to-[#FBF8F3]/90 filigree-frame'
          }`}
        >
          {/* Starlight Fireworks Canvas after blowing out candles */}
          {phase === 'extinguished' && (
            <canvas
              ref={fireworkCanvasRef}
              width={420}
              height={420}
              className="absolute inset-0 w-full h-full pointer-events-none z-20"
            />
          )}

          {/* Dynamic Flame Canvas positioned over the 3 candles */}
          <canvas
            ref={flameCanvasRef}
            width={260}
            height={110}
            className="absolute top-[13%] left-[21%] w-[58%] h-[20%] pointer-events-none z-20"
          />

          {/* Clickable candle area as an easy tap fallback during blow_ready */}
          {phase === 'blow_ready' && (
            <button
              type="button"
              onClick={extinguishCandles}
              aria-label="點擊蠟燭吹熄"
              className="absolute top-[12%] left-[28%] w-[44%] h-[24%] z-30 cursor-pointer bg-transparent"
            />
          )}

          {/* Unified Blue Fairytale Cake + Little Mouse Pushing Cake Cart */}
          <svg viewBox="0 0 380 380" fill="none" className="w-full h-full relative z-10" aria-label="淡藍色蝴蝶結與小老鼠十八歲生日蛋糕">
            {/* Soft starry sky sparkles */}
            <path d="M56 76L59 84L67 85L61 90L62 98L56 94L50 98L51 90L45 85L53 84Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.2" />
            <path d="M322 86L325 94L333 95L327 100L328 108L322 104L316 108L317 100L311 95L319 94Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.2" />
            <circle cx="92" cy="54" r="3" fill="#F3CDD6" />
            <circle cx="292" cy="58" r="3" fill="#8BB6E0" />

            {/* 18th Topper & 3 Candles */}
            <text x="190" y="92" textAnchor="middle" fill="#C9A462" fontSize="22" fontWeight="700" fontFamily="serif">
              18
            </text>
            {/* Left Candle */}
            <rect x="148" y="108" width="10" height="36" rx="3" fill="#F3CDD6" stroke="#536480" strokeWidth="1.6" />
            <line x1="153" y1="102" x2="153" y2="108" stroke="#536480" strokeWidth="1.6" />
            {/* Center Candle */}
            <rect x="185" y="100" width="10" height="44" rx="3" fill="#C6DCF2" stroke="#536480" strokeWidth="1.6" />
            <line x1="190" y1="94" x2="190" y2="100" stroke="#536480" strokeWidth="1.6" />
            {/* Right Candle */}
            <rect x="222" y="108" width="10" height="36" rx="3" fill="#F3CDD6" stroke="#536480" strokeWidth="1.6" />
            <line x1="227" y1="102" x2="227" y2="108" stroke="#536480" strokeWidth="1.6" />

            {/* Top Tier (Cream + Pastel Blue Frosting Drips + Pink Bow) */}
            <rect x="132" y="142" width="116" height="58" rx="14" fill="#FBF8F3" stroke="#536480" strokeWidth="2" />
            <path d="M132 152C146 164 158 148 172 158C186 168 198 150 212 160C226 170 238 154 248 158V142H132V152Z" fill="#C6DCF2" stroke="#536480" strokeWidth="1.8" />
            {/* Pink Bow & Gold Star */}
            <path d="M190 175C178 166 172 178 184 182L190 178L196 182C208 178 202 166 190 175Z" fill="#F3CDD6" stroke="#536480" strokeWidth="1.5" />
            <circle cx="190" cy="177" r="3.5" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.2" />

            {/* Bottom Tier (Powder Blue Cream + Pink Swag Ribbons + Gold Stars) */}
            <rect x="104" y="198" width="172" height="72" rx="16" fill="#C6DCF2" stroke="#536480" strokeWidth="2" />
            <path d="M104 214C126 230 148 230 170 214C192 230 214 230 236 214C250 225 264 225 276 214" stroke="#F3CDD6" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M104 214C126 230 148 230 170 214C192 230 214 230 236 214C250 225 264 225 276 214" stroke="#536480" strokeWidth="1.4" strokeLinecap="round" />
            {/* Gold stars on cake */}
            <path d="M138 242L140 247L145 248L141 251L142 256L138 253L134 256L135 251L131 248L136 247Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1" />
            <path d="M190 238L192.5 244L198.5 245L194 249L195 255L190 251.5L185 255L186 249L181.5 245L187.5 244Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1" />
            <path d="M242 242L244 247L249 248L245 251L246 256L242 253L238 256L239 251L235 248L240 247Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1" />

            {/* Ornate Cake Stand & Rolling Cart */}
            <rect x="88" y="270" width="204" height="12" rx="6" fill="#FBF8F3" stroke="#C9A462" strokeWidth="2" />
            <path d="M168 282L158 310H222L212 282H168Z" fill="#DCEAF7" stroke="#536480" strokeWidth="1.8" />
            <rect x="96" y="310" width="188" height="10" rx="5" fill="#FBF8F3" stroke="#C9A462" strokeWidth="1.8" />
            {/* Cart Wheels */}
            <circle cx="122" cy="330" r="10" fill="#EBDBB4" stroke="#536480" strokeWidth="1.8" />
            <circle cx="258" cy="330" r="10" fill="#EBDBB4" stroke="#536480" strokeWidth="1.8" />
            {/* Cart push handle on left */}
            <path d="M96 314H74C66 314 66 290 74 290H84" stroke="#C9A462" strokeWidth="2.5" strokeLinecap="round" />

            {/* Cute Little White Mouse Pushing the Cake Cart */}
            <g transform="translate(26, 250)">
              <circle cx="18" cy="14" r="9" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
              <circle cx="18" cy="14" r="4.8" fill="#F3CDD6" />
              <circle cx="38" cy="14" r="9" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
              <circle cx="38" cy="14" r="4.8" fill="#F3CDD6" />
              <ellipse cx="28" cy="31" rx="16" ry="14" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
              {/* Body */}
              <ellipse cx="26" cy="56" rx="14" ry="16" fill="#FBF8F3" stroke="#536480" strokeWidth="1.8" />
              {/* Blue Ribbon Cape */}
              <path d="M16 42C24 47 34 47 40 42L36 56L16 54Z" fill="#9EC2E6" stroke="#536480" strokeWidth="1.4" />
              {/* Face */}
              <circle cx="33" cy="29" r="2" fill="#2A354B" />
              <ellipse cx="36" cy="34" rx="3" ry="1.8" fill="#F3CDD6" />
              <circle cx="42" cy="31" r="2" fill="#D995A6" />
              {/* Little paws holding handle */}
              <path d="M36 46L48 41" stroke="#536480" strokeWidth="2" strokeLinecap="round" />
              {/* Tail */}
              <path d="M12 64C2 64 0 50 8 46" stroke="#D995A6" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </svg>

          {/* Post-Blowout Star -> Vintage Polaroid Camera Transformation Card */}
          {phase === 'extinguished' && (
            <div className="absolute inset-0 z-30 bg-[#1B2B45]/55 backdrop-blur-[2px] flex flex-col items-center justify-center p-5 text-center animate-capsule-bounce">
              <div className="bg-[#FBF8F3]/95 filigree-frame rounded-3xl p-5 max-w-[300px] shadow-2xl">
                {/* Vintage Polaroid Camera Mini Illustration */}
                <div className="w-24 h-24 mx-auto mb-2">
                  <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
                    <circle cx="60" cy="60" r="52" fill="#DCEAF7" stroke="#C9A462" strokeWidth="1.5" strokeDasharray="3 3" />
                    <rect x="24" y="34" width="72" height="52" rx="10" fill="#FBF8F3" stroke="#536480" strokeWidth="2.2" />
                    <rect x="24" y="64" width="72" height="22" rx="6" fill="#C6DCF2" stroke="#536480" strokeWidth="2" />
                    <circle cx="60" cy="54" r="15" fill="#2A354B" stroke="#C9A462" strokeWidth="2.5" />
                    <circle cx="60" cy="54" r="8" fill="#4E7DAD" />
                    <circle cx="56" cy="50" r="2.5" fill="#FBF8F3" />
                    <circle cx="80" cy="43" r="5" fill="#F3CDD6" stroke="#536480" strokeWidth="1.5" />
                  </svg>
                </div>
                <p className="font-serif-story text-lg font-bold text-[#2A354B]">
                  蛋糕上的星光變成了拍立得相機！
                </p>
                <p className="text-xs text-[#536480] mt-1 mb-4">
                  今天的壽星，先來拍一張閃閃發光紀念照吧
                </p>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playStarChime(4);
                    onEnterPolaroid();
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#4E7DAD] to-[#6A98C8] text-[#FBF8F3] font-medium text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Camera className="w-4 h-4" />
                  <span>開啟 Today's Little Star</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Action Panel Below Cake */}
        <div className="mt-4 bg-[#FBF8F3]/92 filigree-frame rounded-3xl p-4 sm:p-5">
          {phase === 'cake_ready' && (
            <div className="text-center space-y-3">
              <p className="text-sm text-[#536480]">
                小老鼠把粉藍蝴蝶結蛋糕推進房間了，先閉上眼睛許下十八歲的願望吧！
              </p>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playStarChime(2);
                  setPhase('eyes_closed');
                }}
                className="w-full min-h-[50px] rounded-2xl bg-gradient-to-r from-[#4E7DAD] to-[#6A98C8] text-[#FBF8F3] font-medium text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                <span>閉上眼睛，開始許願</span>
              </button>
            </div>
          )}

          {phase === 'blow_ready' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#536480]">
                <span>願望已封存進星光中！現在對著麥克風或長按吹熄蠟燭</span>
                <span className="tabular-nums font-medium text-[#4E7DAD]">
                  吹氣 {blowProgress}%
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-[#C6DCF2]/50 overflow-hidden">
                <div
                  style={{ width: `${blowProgress}%` }}
                  className="h-full bg-gradient-to-r from-[#4E7DAD] via-[#8BB6E0] to-[#C9A462] transition-all duration-75"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={toggleMicrophone}
                  className={`min-h-[48px] rounded-xl px-4 font-medium text-sm flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    micActive
                      ? 'bg-[#4E7DAD] border-[#4E7DAD] text-[#FBF8F3]'
                      : 'bg-white/90 border-[#C9A462]/55 text-[#2A354B] hover:bg-[#DCEAF7]/50'
                  }`}
                >
                  {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4 text-[#4E7DAD]" />}
                  <span>{micActive ? '麥克風吹氣偵測中' : '開啟麥克風吹氣'}</span>
                </button>

                <button
                  type="button"
                  onPointerDown={() => setIsBlowingHold(true)}
                  onPointerUp={() => setIsBlowingHold(false)}
                  onPointerLeave={() => setIsBlowingHold(false)}
                  onPointerCancel={() => setIsBlowingHold(false)}
                  className={`min-h-[48px] rounded-xl px-4 font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer select-none ${
                    isBlowingHold
                      ? 'bg-[#4E7DAD] text-[#FBF8F3] scale-[0.98]'
                      : 'bg-gradient-to-r from-[#8BB6E0] to-[#C6DCF2] text-[#2A354B] hover:brightness-105'
                  }`}
                >
                  <Wind className="w-4 h-4" />
                  <span>{isBlowingHold ? '正在吹熄燭火…' : '長按吹氣（或點擊燭火）'}</span>
                </button>
              </div>

              {micError && (
                <p className="text-xs text-[#4E7DAD] text-center">{micError}</p>
              )}
            </div>
          )}

          {phase === 'extinguished' && (
            <p className="text-center text-sm text-[#4E7DAD] font-medium">
              ✦ 燭火已化作星光與復古拍立得相機，點擊上方按鈕即可進入拍照環節
            </p>
          )}
        </div>
      </div>

      {/* Closed-Eyes Wish Ritual Full-Screen Midnight Overlay */}
      {phase === 'eyes_closed' && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1324]/97 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="閉眼許願時刻"
        >
          {/* Quiet twinkling stars in the dark */}
          {[
            { top: '18%', left: '20%', delay: '0s' },
            { top: '24%', right: '22%', delay: '0.8s' },
            { bottom: '28%', left: '26%', delay: '1.2s' },
            { bottom: '22%', right: '18%', delay: '0.4s' },
          ].map((s, idx) => (
            <span
              key={idx}
              style={{ top: s.top, left: s.left, right: s.right, bottom: s.bottom, animationDelay: s.delay }}
              className="absolute text-[#EBDBB4] text-lg animate-twinkle pointer-events-none"
              aria-hidden="true"
            >
              ✦
            </span>
          ))}

          <div className="max-w-sm space-y-6">
            <p className="font-script text-4xl text-[#8BB6E0]">Make a Wish</p>
            <h3 className="font-serif-story text-2xl sm:text-3xl font-semibold text-[#FBF8F3] leading-relaxed">
              閉上眼睛。許個願吧。
            </h3>
            <p className="text-xs sm:text-sm text-[#C6DCF2]/80 leading-relaxed">
              把十八歲最想實現的心願在心裡默念一遍，準備好了再睜開眼睛吹熄蠟燭。
            </p>

            <button
              type="button"
              onClick={() => {
                audioEngine.playStarChime(3);
                setPhase('blow_ready');
              }}
              className="w-full min-h-[54px] rounded-2xl bg-gradient-to-r from-[#EBDBB4] via-[#FBF8F3] to-[#C6DCF2] text-[#2A354B] font-semibold text-base flex items-center justify-center gap-2 shadow-xl cursor-pointer active:scale-[0.98] transition-transform"
            >
              <Eye className="w-5 h-5 text-[#4E7DAD]" />
              <span>我許好了，睜開眼睛</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
