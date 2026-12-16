import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoMercator, geoPath } from 'd3-geo';
import { Compass, Expand, MapPin, Pause, Plane, Play, Sparkles, X, ZoomIn, ZoomOut } from 'lucide-react';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-50m.json';
import type { MemoryLocation } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface Scene2MemoryMapProps {
  locations: MemoryLocation[];
  onEnterGacha: () => void;
}

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  kind: 'star' | 'cloud';
}

const SVG_W = 800;
const SVG_H = 560;

// Sample point on quadratic bezier curve
function evalQuadBezier(
  p0: [number, number],
  ctrl: [number, number],
  p1: [number, number],
  t: number
): { x: number; y: number; angleDeg: number } {
  const u = 1 - t;
  const x = u * u * p0[0] + 2 * u * t * ctrl[0] + t * t * p1[0];
  const y = u * u * p0[1] + 2 * u * t * ctrl[1] + t * t * p1[1];
  const dx = 2 * u * (ctrl[0] - p0[0]) + 2 * t * (p1[0] - ctrl[0]);
  const dy = 2 * u * (ctrl[1] - p0[1]) + 2 * t * (p1[1] - ctrl[1]);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

function getControlPoint(p0: [number, number], p1: [number, number]): [number, number] {
  const mx = (p0[0] + p1[0]) / 2;
  const my = (p0[1] + p1[1]) / 2;
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dist = Math.hypot(dx, dy);
  const arcOffset = Math.max(18, Math.min(75, dist * 0.25));
  // Curve gently northward/upward for dreamy flight arcs
  return [mx - dy * 0.14, my - arcOffset];
}

// Storybook fallback photo illustration per destination when user hasn't uploaded a real photo yet
const TravelKeepSakeArt: React.FC<{ loc: MemoryLocation; variant?: 1 | 2 }> = ({ loc, variant = 1 }) => (
  <svg
    viewBox="0 0 240 200"
    fill="none"
    className={`w-full h-full ${
      variant === 1
        ? 'bg-gradient-to-b from-[#C6DCF2] via-[#DCEAF7] to-[#FBF8F3]'
        : 'bg-gradient-to-b from-[#F3CDD6]/55 via-[#DCEAF7] to-[#FBF8F3]'
    }`}
  >
    {/* Clouds */}
    <path d="M18 46C18 39 25 34 32 37C36 29 48 29 53 37C60 37 64 44 60 50H22C19 50 18 48 18 46Z" fill="#FBF8F3" fillOpacity="0.9" />
    <path d="M174 38C174 31 181 27 188 30C192 23 203 23 208 30C214 30 218 37 214 43H178C175 43 174 41 174 38Z" fill="#FBF8F3" fillOpacity="0.9" />
    {/* Stars */}
    <path d="M120 24L123 32L131 33L125 38L126 46L120 42L114 46L115 38L109 33L117 32Z" fill="#EBDBB4" stroke="#C9A462" strokeWidth="1.2" />
    <circle cx="76" cy="40" r="2.5" fill="#C9A462" />
    <circle cx="164" cy="52" r="2" fill="#F3CDD6" />
    {/* Rolling pastel hills & sea */}
    <path d="M0 144C45 120 92 130 140 142C185 152 214 132 240 136V200H0V144Z" fill="#9EC2E6" fillOpacity="0.58" />
    <path d="M0 164C60 150 115 172 180 158C208 152 226 156 240 162V200H0V164Z" fill="#DCEAF7" />
    {/* Cute landmark silhouette + little mouse traveler */}
    <g transform="translate(90, 82)">
      <circle cx="30" cy="34" r="26" fill="#FBF8F3" stroke="#C9A462" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="20" cy="24" r="7" fill="#FBF8F3" stroke="#536480" strokeWidth="1.5" />
      <circle cx="20" cy="24" r="3.5" fill="#F3CDD6" />
      <circle cx="40" cy="24" r="7" fill="#FBF8F3" stroke="#536480" strokeWidth="1.5" />
      <circle cx="40" cy="24" r="3.5" fill="#F3CDD6" />
      <ellipse cx="30" cy="36" rx="13" ry="11" fill="#FBF8F3" stroke="#536480" strokeWidth="1.5" />
      <circle cx="25" cy="34" r="1.6" fill="#2A354B" />
      <circle cx="35" cy="34" r="1.6" fill="#2A354B" />
      <ellipse cx="22" cy="38" rx="2.5" ry="1.4" fill="#F3CDD6" />
      <ellipse cx="38" cy="38" rx="2.5" ry="1.4" fill="#F3CDD6" />
      <circle cx="30" cy="37" r="1.5" fill="#D995A6" />
      <path
        d="M21 44C26 47 34 47 39 44"
        stroke={variant === 1 ? '#6A98C8' : '#D995A6'}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </g>
    <text x="120" y="182" textAnchor="middle" fill="#4E7DAD" fontSize="10.5" fontFamily="serif">
      {loc.englishName} · 0{variant}
    </text>
  </svg>
);

export const Scene2MemoryMap: React.FC<Scene2MemoryMapProps> = ({
  locations,
  onEnterGacha,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visitedIds, setVisitedIds] = useState<string[]>([locations[0]?.id ?? 'loc-seoul']);
  const [isAutoTour, setIsAutoTour] = useState(true);
  const [isFlying, setIsFlying] = useState(false);
  const [showPopup, setShowPopup] = useState(true);
  const [enlargedPhotoLoc, setEnlargedPhotoLoc] = useState<MemoryLocation | null>(null);

  // Interactive Pan & Zoom Camera state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  // Airplane flight state
  const [planePos, setPlanePos] = useState<{ x: number; y: number; angle: number } | null>(null);
  const [trail, setTrail] = useState<TrailParticle[]>([]);
  const trailIdRef = useRef(0);

  // Build real GeoJSON landmasses & graticule from world-atlas
  const { landPaths, graticulePath, projectedPoints } = useMemo(() => {
    const projection = geoMercator()
      .center([117.5, 29.8])
      .scale(1080)
      .translate([SVG_W / 2, SVG_H / 2]);

    const pathGen = geoPath(projection);
    const topology = worldAtlas as unknown as Topology;
    const countriesObj = topology.objects.countries;
    const geoCountries = feature(topology, countriesObj as Parameters<typeof feature>[1]);

    const landPathsList: string[] = [];
    if ('features' in geoCountries) {
      for (const f of geoCountries.features) {
        const d = pathGen(f);
        if (d) landPathsList.push(d);
      }
    } else {
      const d = pathGen(geoCountries);
      if (d) landPathsList.push(d);
    }

    const grat = pathGen(geoGraticule10()) ?? '';

    const pts = locations.map((loc) => {
      const p = projection(loc.coordinates);
      return p ? ([p[0], p[1]] as [number, number]) : ([SVG_W / 2, SVG_H / 2] as [number, number]);
    });

    return { landPaths: landPathsList, graticulePath: grat, projectedPoints: pts };
  }, [locations]);

  // Initialize airplane at stop 0
  useEffect(() => {
    if (!planePos && projectedPoints.length > 0) {
      setPlanePos({ x: projectedPoints[0][0], y: projectedPoints[0][1], angle: 20 });
    }
  }, [planePos, projectedPoints]);

  // Helper to smoothly focus camera on Greater Bay Area vs East Asia
  const focusCameraForStop = (idx: number) => {
    const loc = locations[idx];
    if (!loc) return;
    const pt = projectedPoints[idx];
    if (!pt) return;

    // Guangdong / HK cluster (indices 3..6) benefits from 2.2x zoom so HK/SZ/ZH/Yingde are super clear
    if (['loc-hongkong', 'loc-shenzhen', 'loc-zhuhai', 'loc-yingde'].includes(loc.id)) {
      const targetZoom = 2.25;
      setZoom(targetZoom);
      setPan({
        x: (SVG_W / 2 - pt[0]) * targetZoom * 0.55,
        y: (SVG_H / 2 - pt[1]) * targetZoom * 0.55,
      });
    } else {
      setZoom(1.08);
      setPan({
        x: (SVG_W / 2 - pt[0]) * 0.25,
        y: (SVG_H / 2 - pt[1]) * 0.25,
      });
    }
  };

  // Fly airplane from current index to target index
  const flyToStop = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= locations.length) return;
    const fromPt = planePos
      ? ([planePos.x, planePos.y] as [number, number])
      : projectedPoints[activeIndex];
    const toPt = projectedPoints[targetIdx];
    if (!fromPt || !toPt) return;

    setShowPopup(false);
    setIsFlying(true);
    focusCameraForStop(targetIdx);

    const ctrl = getControlPoint(fromPt, toPt);
    const dist = Math.hypot(toPt[0] - fromPt[0], toPt[1] - fromPt[1]);
    const duration = Math.max(950, Math.min(2000, dist * 5.2));
    const startTime = performance.now();
    let lastTrailTime = 0;

    let rafId = 0;
    const step = (now: number) => {
      const rawT = Math.min(1, (now - startTime) / duration);
      // Smooth ease-in-out
      const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
      const pos = evalQuadBezier(fromPt, ctrl, toPt, t);
      setPlanePos({ x: pos.x, y: pos.y, angle: pos.angleDeg });

      if (now - lastTrailTime > 95 && rawT < 0.95) {
        lastTrailTime = now;
        const nextId = ++trailIdRef.current;
        setTrail((prev) => [
          ...prev.slice(-14),
          {
            id: nextId,
            x: pos.x + (Math.random() - 0.5) * 12,
            y: pos.y + (Math.random() - 0.5) * 12,
            kind: nextId % 3 === 0 ? 'cloud' : 'star',
          },
        ]);
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setIsFlying(false);
        setActiveIndex(targetIdx);
        setShowPopup(true);
        audioEngine.playPlaneChime(targetIdx);
        setVisitedIds((prev) =>
          prev.includes(locations[targetIdx].id) ? prev : [...prev, locations[targetIdx].id]
        );
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  };

  // Auto-tour pause timer when docked at a stop
  useEffect(() => {
    if (!isAutoTour || isFlying || enlargedPhotoLoc) return;
    if (activeIndex >= locations.length - 1) return;

    const timer = window.setTimeout(() => {
      flyToStop(activeIndex + 1);
    }, 4500);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, isAutoTour, isFlying, enlargedPhotoLoc]);

  // Pointer drag pan handlers on map viewport
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const currentLoc = locations[activeIndex];
  const allVisited = visitedIds.length >= locations.length;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 pt-2 pb-12">
      {/* Header */}
      <div className="text-center mb-4">
        <p className="font-script text-3xl sm:text-4xl text-[#4E7DAD]">Our Memory Map</p>
        <h2 className="font-serif-story text-xl sm:text-2xl font-semibold text-[#2A354B]">
          我們一起去過的地方
        </h2>
        <p className="text-xs sm:text-sm text-[#536480] mt-1">
          可自由拖曳與縮放的淡藍童話航線地圖 · 小飛機每抵達一站便會停靠彈出回憶相框（已探索 {visitedIds.length} / {locations.length}）
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Map Stage */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden filigree-frame bg-gradient-to-br from-[#CFE3F6] via-[#DCEAF7] to-[#BBD5EE] select-none">
            {/* Map Controls Overlay (Top-Right) */}
            <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3.4, +(z + 0.45).toFixed(2)))}
                aria-label="放大地圖"
                className="w-10 h-10 rounded-xl bg-[#FBF8F3]/90 border border-[#C9A462]/55 flex items-center justify-center text-[#2A354B] shadow-sm hover:bg-[#FBF8F3] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.45).toFixed(2)))}
                aria-label="縮小地圖"
                className="w-10 h-10 rounded-xl bg-[#FBF8F3]/90 border border-[#C9A462]/55 flex items-center justify-center text-[#2A354B] shadow-sm hover:bg-[#FBF8F3] cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="重置全覽視角"
                title="全覽路線"
                className="w-10 h-10 rounded-xl bg-[#FBF8F3]/90 border border-[#C9A462]/55 flex items-center justify-center text-[#4E7DAD] shadow-sm hover:bg-[#FBF8F3] cursor-pointer"
              >
                <Compass className="w-4 h-4" />
              </button>
            </div>

            {/* Auto-Tour Play/Pause + Bay Area Focus Strip (Top-Left) */}
            <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsAutoTour((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl bg-[#FBF8F3]/92 border border-[#C9A462]/55 text-xs font-medium text-[#2A354B] flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-[#FBF8F3]"
              >
                {isAutoTour ? <Pause className="w-3.5 h-3.5 text-[#4E7DAD]" /> : <Play className="w-3.5 h-3.5 text-[#4E7DAD]" />}
                <span>{isAutoTour ? '自動巡航中' : '已暫停巡航'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const hkIdx = locations.findIndex((l) => l.id === 'loc-hongkong');
                  focusCameraForStop(hkIdx >= 0 ? hkIdx : 0);
                }}
                className="min-h-[40px] px-3 rounded-xl bg-[#4E7DAD]/90 text-[#FBF8F3] text-xs font-medium shadow-sm cursor-pointer hover:bg-[#4E7DAD]"
              >
                放大粵港澳區
              </button>
            </div>

            {/* Interactive SVG Pan/Zoom Map Viewport */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
            >
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="w-full h-full"
                aria-label="我們一起去過的地方互動旅行地圖"
              >
                <defs>
                  <radialGradient id="oceanGlow" cx="50%" cy="45%" r="65%">
                    <stop offset="0%" stopColor="#E4F0FB" />
                    <stop offset="100%" stopColor="#B8D3EE" />
                  </radialGradient>
                </defs>

                {/* Pastel Blue Ocean */}
                <rect width={SVG_W} height={SVG_H} fill="url(#oceanGlow)" />

                {/* Transformed World Layer */}
                <g
                  style={{
                    transform: `translate(${SVG_W / 2 + pan.x}px, ${SVG_H / 2 + pan.y}px) scale(${zoom}) translate(${-SVG_W / 2}px, ${-SVG_H / 2}px)`,
                    transition: dragRef.current ? 'none' : 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Latitude / Longitude Graticule */}
                  <path d={graticulePath} fill="none" stroke="#8BB6E0" strokeOpacity="0.28" strokeWidth={0.8 / zoom} />

                  {/* Real World Continents & Countries in Storybook Cream/Soft Sky Blue */}
                  {landPaths.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="#F6F1E6"
                      stroke="#92B6DA"
                      strokeWidth={1.1 / zoom}
                    />
                  ))}

                  {/* Decorative Storybook Clouds floating over the sea */}
                  {[
                    { x: 615, y: 120, s: 1.0 },
                    { x: 170, y: 410, s: 0.9 },
                    { x: 580, y: 440, s: 1.1 },
                  ].map((c, idx) => (
                    <g key={idx} transform={`translate(${c.x}, ${c.y}) scale(${c.s / Math.sqrt(zoom)})`} opacity="0.82">
                      <path
                        d="M-24 6C-24 -2 -15 -7 -7 -4C-2 -12 12 -12 17 -4C25 -4 29 4 25 10H-20C-23 10 -24 8 -24 6Z"
                        fill="#FBF8F3"
                        stroke="#9EC2E6"
                        strokeWidth="1"
                      />
                    </g>
                  ))}

                  {/* Curved Flight Route Segments */}
                  {projectedPoints.slice(0, -1).map((p0, idx) => {
                    const p1 = projectedPoints[idx + 1];
                    const ctrl = getControlPoint(p0, p1);
                    const isCompleted = idx < activeIndex;
                    return (
                      <path
                        key={idx}
                        d={`M ${p0[0]} ${p0[1]} Q ${ctrl[0]} ${ctrl[1]} ${p1[0]} ${p1[1]}`}
                        fill="none"
                        stroke={isCompleted ? '#C9A462' : '#5E8BB3'}
                        strokeOpacity={isCompleted ? 0.92 : 0.55}
                        strokeWidth={(isCompleted ? 2.6 : 1.8) / zoom}
                        strokeDasharray={`${5 / zoom} ${5 / zoom}`}
                      />
                    );
                  })}

                  {/* Cloud & Star Contrails around the airplane */}
                  {trail.map((item) => (
                    <g
                      key={item.id}
                      transform={`translate(${item.x}, ${item.y}) scale(${1 / Math.sqrt(zoom)})`}
                      className="pointer-events-none"
                    >
                      {item.kind === 'star' ? (
                        <path
                          d="M0 -6L1.8 -1.8L6 0L1.8 1.8L0 6L-1.8 1.8L-6 0L-1.8 -1.8Z"
                          fill="#EBDBB4"
                          stroke="#C9A462"
                          strokeWidth="0.7"
                        />
                      ) : (
                        <circle cx="0" cy="0" r="4.5" fill="#FBF8F3" fillOpacity="0.85" />
                      )}
                    </g>
                  ))}

                  {/* 7 Destination Markers */}
                  {locations.map((loc, idx) => {
                    const pt = projectedPoints[idx];
                    const isActive = idx === activeIndex && !isFlying;
                    const isVisited = visitedIds.includes(loc.id);
                    const invScale = 1 / Math.pow(zoom, 0.78);
                    return (
                      <g
                        key={loc.id}
                        transform={`translate(${pt[0]}, ${pt[1]}) scale(${invScale})`}
                        onClick={() => {
                          setIsAutoTour(false);
                          flyToStop(idx);
                        }}
                        className="cursor-pointer"
                      >
                        {isActive && (
                          <circle r="18" fill="#EBDBB4" fillOpacity="0.45" className="animate-ping" />
                        )}
                        <circle
                          r={isActive ? 10 : 7.5}
                          fill={isActive ? '#C9A462' : isVisited ? '#F3CDD6' : '#FBF8F3'}
                          stroke="#4E7DAD"
                          strokeWidth="2"
                        />
                        <text
                          y="3.5"
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          fill="#2A354B"
                        >
                          {loc.order}
                        </text>
                        <rect
                          x="-30"
                          y="-26"
                          width="60"
                          height="16"
                          rx="6"
                          fill="#FBF8F3"
                          fillOpacity="0.92"
                          stroke="#C9A462"
                          strokeOpacity="0.6"
                          strokeWidth="0.8"
                        />
                        <text
                          y="-15"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="600"
                          fill="#2A354B"
                        >
                          {loc.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* Cute Little Storybook Airplane */}
                  {planePos && (
                    <g
                      transform={`translate(${planePos.x}, ${planePos.y}) scale(${1 / Math.pow(zoom, 0.72)}) rotate(${planePos.angle})`}
                      className="pointer-events-none"
                    >
                      {/* Surrounding soft clouds */}
                      <circle cx="-18" cy="-8" r="5" fill="#FBF8F3" fillOpacity="0.8" />
                      <circle cx="-22" cy="6" r="4" fill="#FBF8F3" fillOpacity="0.75" />
                      {/* Plane wings & fuselage */}
                      <path
                        d="M-12 -3L6 -3L14 0L6 3L-12 3L-15 8L-18 8L-15 0L-18 -8L-15 -8Z"
                        fill="#FBF8F3"
                        stroke="#4E7DAD"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M-3 -3L3 -13L7 -13L4 -3Z"
                        fill="#C6DCF2"
                        stroke="#4E7DAD"
                        strokeWidth="1.3"
                      />
                      <path
                        d="M-3 3L3 13L7 13L4 3Z"
                        fill="#C6DCF2"
                        stroke="#4E7DAD"
                        strokeWidth="1.3"
                      />
                      {/* Little pink nose & star tail */}
                      <circle cx="13" cy="0" r="2.2" fill="#F3CDD6" />
                      <circle cx="-2" cy="0" r="2.5" fill="#EBDBB4" />
                    </g>
                  )}
                </g>
              </svg>
            </div>
          </div>

          {/* Interactive 7-Stop Route Strip for Quick Re-viewing */}
          <div className="mt-3 grid grid-cols-4 sm:grid-cols-7 gap-1.5">
            {locations.map((loc, idx) => {
              const isCurrent = idx === activeIndex;
              const isVisited = visitedIds.includes(loc.id);
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setIsAutoTour(false);
                    flyToStop(idx);
                  }}
                  className={`min-h-[44px] rounded-xl px-1.5 py-1.5 text-center border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#4E7DAD] text-[#FBF8F3] border-[#C9A462] shadow-sm'
                      : isVisited
                        ? 'bg-[#FBF8F3]/90 text-[#2A354B] border-[#C9A462]/55 hover:bg-[#C6DCF2]/50'
                        : 'bg-[#FBF8F3]/60 text-[#536480] border-[#8BB6E0]/40 hover:bg-[#FBF8F3]'
                  }`}
                >
                  <span className="block text-[10px] opacity-75 tabular-nums">0{loc.order}</span>
                  <span className="block text-xs font-medium truncate">{loc.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Vintage Photo Frame Popup & Portal to Gacha */}
        <div className="lg:col-span-5 space-y-4">
          {showPopup && currentLoc ? (
            <div className="bg-[#FBF8F3]/95 filigree-frame rounded-3xl p-5 transition-all animate-capsule-bounce">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#C9A462]/30">
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-[#4E7DAD] shrink-0" />
                  <h3 className="font-serif-story text-xl font-bold text-[#2A354B] truncate">
                    {currentLoc.name}
                  </h3>
                </div>
                <span className="text-xs text-[#9E7836] font-serif-story shrink-0">
                  {currentLoc.dateLabel}
                </span>
              </div>

              {/* Clickable Vintage Twin-Photo Stitched Collage Frame */}
              <button
                type="button"
                onClick={() => setEnlargedPhotoLoc(currentLoc)}
                className="group relative w-full mt-3.5 rounded-2xl overflow-hidden bg-[#FBF8F3] p-2 border-2 border-[#C9A462]/60 shadow-md block cursor-zoom-in"
                aria-label={`點擊放大 ${currentLoc.name} 雙人拼貼旅行照片`}
              >
                {/* Cute Pastel Washi Tape Joining the Twin Photos */}
                <span
                  aria-hidden="true"
                  className="absolute top-1 left-1/2 -translate-x-1/2 z-20 w-10 h-3.5 rounded-sm bg-[#F3CDD6]/85 border border-[#C9A462]/45 shadow-xs -rotate-2"
                />

                <div className="grid grid-cols-2 gap-1.5 aspect-[16/10] w-full">
                  <div className="relative rounded-xl overflow-hidden border border-[#8BB6E0]/45 bg-[#DCEAF7]">
                    {currentLoc.customPhotoDataUrl ? (
                      <img
                        src={currentLoc.customPhotoDataUrl}
                        alt={`${currentLoc.name} 旅行照片 1`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <TravelKeepSakeArt loc={currentLoc} variant={1} />
                    )}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#2A354B]/60 text-[#FBF8F3] text-[9px] tabular-nums">
                      01
                    </span>
                  </div>

                  <div className="relative rounded-xl overflow-hidden border border-[#8BB6E0]/45 bg-[#DCEAF7]">
                    {currentLoc.customPhotoDataUrl2 ? (
                      <img
                        src={currentLoc.customPhotoDataUrl2}
                        alt={`${currentLoc.name} 旅行照片 2`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <TravelKeepSakeArt loc={currentLoc} variant={2} />
                    )}
                    <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#2A354B]/60 text-[#FBF8F3] text-[9px] tabular-nums">
                      02
                    </span>
                  </div>
                </div>

                <span className="absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-lg bg-[#2A354B]/72 text-[#FBF8F3] text-[11px] flex items-center gap-1 backdrop-blur-sm">
                  <Expand className="w-3 h-3" />
                  <span>點擊放大拼貼</span>
                </span>
              </button>

              {/* Memory Narrative */}
              <p className="mt-3.5 text-sm text-[#2A354B] leading-relaxed bg-[#DCEAF7]/45 p-3.5 rounded-2xl border border-[#8BB6E0]/35">
                {currentLoc.memoryText}
              </p>

              {/* Flight Navigation Controls */}
              <div className="mt-4 flex items-center gap-2.5">
                {activeIndex < locations.length - 1 ? (
                  <button
                    type="button"
                    disabled={isFlying}
                    onClick={() => flyToStop(activeIndex + 1)}
                    className="flex-1 min-h-[48px] rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] font-medium text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
                  >
                    <Plane className="w-4 h-4" />
                    <span>飛往下一站 · {locations[activeIndex + 1].name}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoTour(false);
                      flyToStop(0);
                    }}
                    className="flex-1 min-h-[48px] rounded-xl bg-[#DCEAF7] hover:bg-[#C6DCF2] text-[#2A354B] border border-[#8BB6E0] font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plane className="w-4 h-4 text-[#4E7DAD]" />
                    <span>從{locations[0]?.name ?? '起點'}再飛一次</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#FBF8F3]/85 filigree-frame rounded-3xl p-7 text-center flex flex-col items-center justify-center min-h-[280px]">
              <Plane className="w-10 h-10 text-[#4E7DAD] animate-float-slow mb-3" />
              <p className="font-serif-story text-lg font-semibold text-[#2A354B]">
                小飛機正在穿越雲朵與星光尾跡…
              </p>
              <p className="text-xs text-[#536480] mt-1">
                即將降落在下一個我們一起去過的地方
              </p>
            </div>
          )}

          {/* Portal Transition to Page 3 (Gacha Lab) */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playStarChime(4);
              onEnterGacha();
            }}
            className={`w-full min-h-[54px] rounded-2xl px-5 py-3 flex items-center justify-between text-left transition-all cursor-pointer shadow-md active:scale-[0.98] ${
              allVisited
                ? 'bg-gradient-to-r from-[#4E7DAD] via-[#6A98C8] to-[#C9A462] text-[#FBF8F3]'
                : 'bg-[#FBF8F3]/90 hover:bg-[#FBF8F3] text-[#2A354B] border border-[#C9A462]/65'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className={`w-5 h-5 shrink-0 ${allVisited ? 'text-[#EBDBB4]' : 'text-[#C9A462]'}`} />
              <div>
                <span className="block text-sm font-semibold">
                  {allVisited ? '七段回憶航線已收集完成' : '收好旅行地圖回憶'}
                </span>
                <span className="block text-xs opacity-85">
                  乘著星光飛機 · 前往星際扭蛋研究所
                </span>
              </div>
            </div>
            <span className="font-serif-story text-lg">✦</span>
          </button>
        </div>
      </div>

      {/* Enlarged Dual-Photo Collage Lightbox Modal */}
      {enlargedPhotoLoc && (
        <div
          className="fixed inset-0 z-50 bg-[#1F2A3E]/78 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEnlargedPhotoLoc(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${enlargedPhotoLoc.name} 放大旅行拼貼相框`}
        >
          <div
            className="w-full max-w-2xl bg-[#FBF8F3] filigree-frame rounded-3xl p-4 sm:p-6 relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEnlargedPhotoLoc(null)}
              aria-label="關閉放大照片"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#FBF8F3]/95 border border-[#C9A462]/55 flex items-center justify-center text-[#2A354B] cursor-pointer shadow-sm"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#DCEAF7]/55 p-2.5 rounded-2xl border border-[#C9A462]/55">
              <div className="rounded-xl overflow-hidden border-2 border-[#FBF8F3] shadow aspect-[4/3] bg-[#DCEAF7]">
                {enlargedPhotoLoc.customPhotoDataUrl ? (
                  <img
                    src={enlargedPhotoLoc.customPhotoDataUrl}
                    alt={`${enlargedPhotoLoc.name} 照片 1`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <TravelKeepSakeArt loc={enlargedPhotoLoc} variant={1} />
                )}
              </div>

              <div className="rounded-xl overflow-hidden border-2 border-[#FBF8F3] shadow aspect-[4/3] bg-[#DCEAF7]">
                {enlargedPhotoLoc.customPhotoDataUrl2 ? (
                  <img
                    src={enlargedPhotoLoc.customPhotoDataUrl2}
                    alt={`${enlargedPhotoLoc.name} 照片 2`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <TravelKeepSakeArt loc={enlargedPhotoLoc} variant={2} />
                )}
              </div>
            </div>

            <div className="mt-4 text-center">
              <p className="text-xs text-[#9E7836] font-serif-story">{enlargedPhotoLoc.dateLabel}</p>
              <h4 className="font-serif-story text-2xl font-bold text-[#2A354B] mt-0.5">
                {enlargedPhotoLoc.name}
              </h4>
              <p className="text-sm text-[#536480] mt-2 leading-relaxed">
                {enlargedPhotoLoc.memoryText}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
