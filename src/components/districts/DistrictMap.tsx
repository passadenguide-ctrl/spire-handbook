import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronDown, ChevronUp,
  ZoomIn, ZoomOut, RotateCcw, Maximize2, Minimize2
} from 'lucide-react';
import { District } from '../../types/game';
import districtsData from '../../data/districts.json';
import { useRouter } from '../../router/RouterContext';
import { useTheme } from '../../theme/ThemeContext';
import { SpireButton, SpireCard, SpireTabs } from '@/components/ui';

interface StratumConfig {
  id: string;
  name: string;
  mobileName: string;
  height: string;
  mobileHeaderTier: string;
  tier: string;
  tag: string;
  centerX: number;
  centerY: number;
  zoom: number;
  mobileCenterX: number;
  mobileCenterY: number;
  mobileZoom: number;
}

// 11 Official Districts ordered by altitude from Spire Peak to the Under-Spire Abyss
const SPIRE_STRATA: StratumConfig[] = [
  {
    id: 'new-heaven',
    name: 'Новые Небеса',
    mobileName: 'Новые Небеса',
    height: '900-1000м',
    mobileHeaderTier: 'ВЕРХНИЙ ШПИЛЬ · 900–1000М',
    tier: 'Верхний Шпиль',
    tag: 'Солнце и знать',
    centerX: 58,
    centerY: 9,
    zoom: 2.2,
    mobileCenterX: 66,
    mobileCenterY: 7,
    mobileZoom: 2.2,
  },
  {
    id: 'amaranth',
    name: 'Амарант',
    mobileName: 'Амарант',
    height: '800-900м',
    mobileHeaderTier: 'ВЕРХНИЙ ШПИЛЬ · 800–900М',
    tier: 'Верхний Шпиль',
    tag: 'Лёд и маски',
    centerX: 68,
    centerY: 25,
    zoom: 2.1,
    mobileCenterX: 68,
    mobileCenterY: 21,
    mobileZoom: 2.2,
  },
  {
    id: 'silver-quarter',
    name: 'Серебряный Квартал',
    mobileName: 'Серебр. Квартал',
    height: '600-800м',
    mobileHeaderTier: 'СРЕДНИЙ ШПИЛЬ · 600–800М',
    tier: 'Средний Шпиль',
    tag: 'Банки и стража',
    centerX: 46,
    centerY: 36,
    zoom: 2.0,
    mobileCenterX: 43,
    mobileCenterY: 35,
    mobileZoom: 2.2,
  },
  {
    id: 'perch',
    name: 'Насест (3 Сектора)',
    mobileName: 'Насест (3 Сект.)',
    height: '500-600м',
    mobileHeaderTier: 'ВНЕШНИЕ УСТУПЫ · 500–600М',
    tier: 'Внешние уступы',
    tag: 'Верхний, Средний, Нижний',
    centerX: 59.5,
    centerY: 51.5,
    zoom: 1.65,
    mobileCenterX: 60,
    mobileCenterY: 42,
    mobileZoom: 1.9,
  },
  {
    id: 'the-works',
    name: 'Заводы',
    mobileName: 'Заводы',
    height: '350-500м',
    mobileHeaderTier: 'СРЕДНИЙ ШПИЛЬ · 350–500М',
    tier: 'Средний Шпиль',
    tag: 'Чугун и пар',
    centerX: 66,
    centerY: 70,
    zoom: 2.0,
    mobileCenterX: 72,
    mobileCenterY: 60,
    mobileZoom: 2.2,
  },
  {
    id: 'north-docks',
    name: 'Северные Доки',
    mobileName: 'Северные Доки',
    height: '250-350м',
    mobileHeaderTier: 'СРЕДНИЙ ШПИЛЬ · 250–350М',
    tier: 'Средний Шпиль',
    tag: 'Небесные корабли',
    centerX: 58,
    centerY: 82,
    zoom: 2.1,
    mobileCenterX: 60,
    mobileCenterY: 74,
    mobileZoom: 2.2,
  },
  {
    id: 'the-garden-district',
    name: 'Садовый Квартал',
    mobileName: 'Садовый Квартал',
    height: '200-350м',
    mobileHeaderTier: 'СРЕДНИЙ ШПИЛЬ · 200–350М',
    tier: 'Средний Шпиль',
    tag: 'Агро-своды и грибы',
    centerX: 52,
    centerY: 74,
    zoom: 2.1,
    mobileCenterX: 42,
    mobileCenterY: 76,
    mobileZoom: 2.2,
  },
  {
    id: 'red-row',
    name: 'Красный Квартал',
    mobileName: 'Красный Квартал',
    height: '100-250м',
    mobileHeaderTier: 'НИЖНИЙ ШПИЛЬ · 100–250М',
    tier: 'Нижний Шпиль',
    tag: 'Кровь и криминал',
    centerX: 46,
    centerY: 92,
    zoom: 2.3,
    mobileCenterX: 45,
    mobileCenterY: 88,
    mobileZoom: 2.2,
  },
  {
    id: 'derelictus',
    name: 'Дереликтус',
    mobileName: 'Дереликтус',
    height: '0-100м',
    mobileHeaderTier: 'НИЖНИЙ ШПИЛЬ · 0–100М',
    tier: 'Нижний Шпиль',
    tag: 'Трущобы дроу',
    centerX: 28,
    centerY: 92,
    zoom: 2.3,
    mobileCenterX: 26,
    mobileCenterY: 89,
    mobileZoom: 2.2,
  },
  {
    id: 'vermissian',
    name: 'Вермисиан',
    mobileName: 'Вермисиан',
    height: '-100м',
    mobileHeaderTier: 'ПОДШПИЛЬЕ · −100М',
    tier: 'Подшпилье',
    tag: 'Проклятое метро',
    centerX: 10,
    centerY: 83,
    zoom: 2.5,
    mobileCenterX: 20,
    mobileCenterY: 94,
    mobileZoom: 2.2,
  },
  {
    id: 'the-heart',
    name: 'Сердце',
    mobileName: 'Сердце (−300м · Бездна)',
    height: '-300м',
    mobileHeaderTier: 'БЕЗДНА · −300М',
    tier: 'Бездна',
    tag: 'Оккультный разлом',
    centerX: 10,
    centerY: 93,
    zoom: 2.5,
    mobileCenterX: 48,
    mobileCenterY: 97,
    mobileZoom: 2.2,
  },
];

interface DistrictMapProps {
  isCompactScreen?: boolean;
  initialDistrictId?: string;
  onNavigateToLore?: (districtId: string) => void;
}

export const DistrictMap: React.FC<DistrictMapProps> = ({
  initialDistrictId,
  onNavigateToLore,
}) => {
  const { navigate } = useRouter();
  const { isGoingDark } = useTheme();
  const districts: District[] = districtsData as District[];
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(initialDistrictId || 'amaranth');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [expandedLandmark, setExpandedLandmark] = useState<string | null>(null);
  const [activePerchSector, setActivePerchSector] = useState<'all' | 'middle' | 'upper' | 'lower'>('all');

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  // Desktop Zoom & Pan State (center-origin smooth workspace)
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const zoomRef = useRef<number>(1);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const singleDragRef = useRef<{ startX: number; startY: number; panStartX: number; panStartY: number } | null>(null);
  const pinchStateRef = useRef<{ dist: number; startZoom: number; midX: number; midY: number; startPanX: number; startPanY: number } | null>(null);
  const desktopContainerRef = useRef<HTMLDivElement>(null);
  const desktopWrapperRef = useRef<HTMLDivElement>(null);

  // Mobile Zoom & Pan State (a_2_4.html 0,0-origin clamped stage)
  const [mobScale, setMobScale] = useState<number>(1);
  const [mobPan, setMobPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [mobDragging, setMobDragging] = useState<boolean>(false);

  const mobScaleRef = useRef<number>(1);
  const mobPanRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const mobPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const mobSingleDragRef = useRef<{ startX: number; startY: number; panStartX: number; panStartY: number } | null>(null);
  const mobPinchRef = useRef<{ dist: number; startScale: number; midX: number; midY: number; startPanX: number; startPanY: number } | null>(null);
  const mobViewportRef = useRef<HTMLDivElement>(null);
  const mobStageRef = useRef<HTMLDivElement>(null);

  const activeDistrict = districts.find(d => d.id === selectedDistrictId) || districts[0];
  const activeStratumIdx = SPIRE_STRATA.findIndex(s => s.id === activeDistrict.id);
  const activeStratum = SPIRE_STRATA[activeStratumIdx >= 0 ? activeStratumIdx : 1];
  const isPerchActive = activeDistrict.id === 'perch';

  // Sync breakpoint cleanly between Desktop (<> 1024px) Mobile
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      setIsFullscreen(false);
    };
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  // Helper: Clamp Mobile pan to stage bounds (from a_2_4.html)
  const clampMobilePan = useCallback((nextScale: number, rawPanX: number, rawPanY: number) => {
    const vp = mobViewportRef.current;
    const st = mobStageRef.current;
    const vw = vp?.clientWidth || 350;
    const vh = vp?.clientHeight || 330;
    const sw = st?.offsetWidth || vw;
    const sh = st?.offsetHeight || vh;

    const minX = Math.min(0, vw - sw * nextScale);
    const minY = Math.min(0, vh - sh * nextScale);
    return {
      x: Math.max(minX, Math.min(0, rawPanX)),
      y: Math.max(minY, Math.min(0, rawPanY)),
    };
  }, []);

  const applyMobileTransform = useCallback(
    (nextScale: number, rawPanX: number, rawPanY: number) => {
      const boundedScale = Math.min(Math.max(nextScale, 1), 3.5);
      const clamped = clampMobilePan(boundedScale, rawPanX, rawPanY);
      mobScaleRef.current = boundedScale;
      mobPanRef.current = clamped;
      setMobScale(boundedScale);
      setMobPan(clamped);
    },
    [clampMobilePan]
  );

  // Isolated Mouse Wheel Zoom (Desktop)
  useEffect(() => {
    if (!isDesktop || viewMode !== 'map') return;
    const container = desktopContainerRef.current;
    if (!container) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const zoomFactor = e.deltaY < 0 ? 0.18 : -0.18;
      setZoom(prev => {
        const next = Math.min(Math.max(prev + zoomFactor, 0.7), 4.5);
        zoomRef.current = next;
        return next;
      });
    };

    container.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleNativeWheel);
    };
  }, [isDesktop, viewMode]);

  // Desktop Zoom / Pan helpers
  const applyDesktopZoomPan = (nextZoom: number, nextPan: { x: number; y: number }) => {
    zoomRef.current = nextZoom;
    panRef.current = nextPan;
    setZoom(nextZoom);
    setPan(nextPan);
  };

  const handleDesktopZoomIn = () => {
    const next = Math.min(zoomRef.current + 0.35, 4.5);
    zoomRef.current = next;
    setZoom(next);
  };

  const handleDesktopZoomOut = () => {
    const next = Math.max(zoomRef.current - 0.35, 0.7);
    zoomRef.current = next;
    setZoom(next);
  };

  const handleDesktopReset = () => {
    applyDesktopZoomPan(1, { x: 0, y: 0 });
  };

  // Mobile Zoom / Reset helpers (matching a_2_4.html + centered step)
  const handleMobileZoomStep = (delta: number) => {
    const prevScale = mobScaleRef.current;
    const nextScale = Math.min(Math.max(prevScale + delta, 1), 3.5);
    if (nextScale === 1) {
      applyMobileTransform(1, 0, 0);
      return;
    }
    const vp = mobViewportRef.current;
    const vw = vp?.clientWidth || 350;
    const vh = vp?.clientHeight || 330;
    const ratio = nextScale / prevScale;
    const rawX = vw / 2 - (vw / 2 - mobPanRef.current.x) * ratio;
    const rawY = vh / 2 - (vh / 2 - mobPanRef.current.y) * ratio;
    applyMobileTransform(nextScale, rawX, rawY);
  };

  const handleMobileReset = () => {
    applyMobileTransform(1, 0, 0);
  };

  // Unified Desktop Pointer Drag & Pinch
  const handleDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      singleDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        panStartX: panRef.current.x,
        panStartY: panRef.current.y,
      };
      setIsDragging(true);
    } else if (activePointersRef.current.size === 2) {
      singleDragRef.current = null;
      setIsDragging(true);
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      pinchStateRef.current = {
        dist: Math.max(dist, 1),
        startZoom: zoomRef.current,
        midX,
        midY,
        startPanX: panRef.current.x,
        startPanY: panRef.current.y,
      };
    }
  };

  const handleDesktopPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStateRef.current && desktopContainerRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const newDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const newMidX = (pts[0].x + pts[1].x) / 2;
      const newMidY = (pts[0].y + pts[1].y) / 2;

      const scaleRatio = newDist / pinchStateRef.current.dist;
      const nextZoom = Math.min(Math.max(pinchStateRef.current.startZoom * scaleRatio, 0.7), 4.5);

      const rect = desktopContainerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const worldX = (pinchStateRef.current.midX - cx - pinchStateRef.current.startPanX) / pinchStateRef.current.startZoom;
      const worldY = (pinchStateRef.current.midY - cy - pinchStateRef.current.startPanY) / pinchStateRef.current.startZoom;

      applyDesktopZoomPan(nextZoom, {
        x: newMidX - cx - worldX * nextZoom,
        y: newMidY - cy - worldY * nextZoom,
      });
      return;
    }

    if (activePointersRef.current.size === 1 && singleDragRef.current) {
      const dx = e.clientX - singleDragRef.current.startX;
      const dy = e.clientY - singleDragRef.current.startY;
      const nextPan = {
        x: singleDragRef.current.panStartX + dx,
        y: singleDragRef.current.panStartY + dy,
      };
      panRef.current = nextPan;
      setPan(nextPan);
    }
  };

  const handleDesktopPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStateRef.current = null;
    }

    if (activePointersRef.current.size === 1) {
      const remaining = Array.from(activePointersRef.current.values())[0];
      singleDragRef.current = {
        startX: remaining.x,
        startY: remaining.y,
        panStartX: panRef.current.x,
        panStartY: panRef.current.y,
      };
      return;
    }

    if (activePointersRef.current.size === 0) {
      singleDragRef.current = null;
      setIsDragging(false);
    }
  };

  // Unified Mobile Pointer Drag & Pinch (from a_2_4.html with pinch zoom support)
  const handleMobilePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }

    mobPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (mobPointersRef.current.size === 1) {
      mobSingleDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        panStartX: mobPanRef.current.x,
        panStartY: mobPanRef.current.y,
      };
      setMobDragging(true);
    } else if (mobPointersRef.current.size === 2) {
      mobSingleDragRef.current = null;
      setMobDragging(true);
      const pts = Array.from(mobPointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      mobPinchRef.current = {
        dist: Math.max(dist, 1),
        startScale: mobScaleRef.current,
        midX,
        midY,
        startPanX: mobPanRef.current.x,
        startPanY: mobPanRef.current.y,
      };
    }
  };

  const handleMobilePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!mobPointersRef.current.has(e.pointerId)) return;
    mobPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (mobPointersRef.current.size === 2 && mobPinchRef.current && mobViewportRef.current) {
      const pts = Array.from(mobPointersRef.current.values());
      const newDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const newMidX = (pts[0].x + pts[1].x) / 2;
      const newMidY = (pts[0].y + pts[1].y) / 2;

      const scaleRatio = newDist / mobPinchRef.current.dist;
      const nextScale = Math.min(Math.max(mobPinchRef.current.startScale * scaleRatio, 1), 3.5);
      const rect = mobViewportRef.current.getBoundingClientRect();

      const worldX = (mobPinchRef.current.midX - rect.left - mobPinchRef.current.startPanX) / mobPinchRef.current.startScale;
      const worldY = (mobPinchRef.current.midY - rect.top - mobPinchRef.current.startPanY) / mobPinchRef.current.startScale;

      applyMobileTransform(
        nextScale,
        newMidX - rect.left - worldX * nextScale,
        newMidY - rect.top - worldY * nextScale
      );
      return;
    }

    if (mobPointersRef.current.size === 1 && mobSingleDragRef.current) {
      const dx = e.clientX - mobSingleDragRef.current.startX;
      const dy = e.clientY - mobSingleDragRef.current.startY;
      applyMobileTransform(
        mobScaleRef.current,
        mobSingleDragRef.current.panStartX + dx,
        mobSingleDragRef.current.panStartY + dy
      );
    }
  };

  const handleMobilePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    mobPointersRef.current.delete(e.pointerId);
    if (mobPointersRef.current.size < 2) {
      mobPinchRef.current = null;
    }

    if (mobPointersRef.current.size === 1) {
      const remaining = Array.from(mobPointersRef.current.values())[0];
      mobSingleDragRef.current = {
        startX: remaining.x,
        startY: remaining.y,
        panStartX: mobPanRef.current.x,
        panStartY: mobPanRef.current.y,
      };
      return;
    }

    if (mobPointersRef.current.size === 0) {
      mobSingleDragRef.current = null;
      setMobDragging(false);
    }
  };

  const computeDesktopFocus = (stratum: StratumConfig) => {
    const baseW = desktopWrapperRef.current?.offsetWidth || 850;
    const baseH = desktopWrapperRef.current?.offsetHeight || Math.round((baseW * 2200) / 1700);
    const targetZoom = stratum.zoom;
    const dx = ((50 - stratum.centerX) / 100) * baseW * targetZoom;
    const dy = ((50 - stratum.centerY) / 100) * baseH * targetZoom;
    return { targetZoom, dx, dy };
  };

  const focusMobilePoint = useCallback(
    (xPct: number, yPct: number, targetScale: number) => {
      const vp = mobViewportRef.current;
      const st = mobStageRef.current;
      const vw = vp?.clientWidth || 350;
      const vh = vp?.clientHeight || 330;
      const sw = st?.offsetWidth || vw;
      const sh = st?.offsetHeight || vh;
      const rawX = vw / 2 - (xPct / 100) * sw * targetScale;
      const rawY = vh / 2 - (yPct / 100) * sh * targetScale;
      applyMobileTransform(targetScale, rawX, rawY);
    },
    [applyMobileTransform]
  );

  // Select stratum cleanly for both Desktop and Mobile
  const handleSelectStratum = (stratum: StratumConfig) => {
    setSelectedDistrictId(stratum.id);
    navigate({ tab: 'map', districtId: stratum.id }, { replace: true });
    setExpandedLandmark(null);
    if (stratum.id === 'perch') {
      setActivePerchSector('all');
    }

    if (isDesktop) {
      const { targetZoom, dx, dy } = computeDesktopFocus(stratum);
      applyDesktopZoomPan(targetZoom, { x: dx, y: dy });
    } else {
      focusMobilePoint(stratum.mobileCenterX, stratum.mobileCenterY, stratum.mobileZoom);
    }
  };

  useEffect(() => {
    if (initialDistrictId) {
      const cfg = SPIRE_STRATA.find(s => s.id === initialDistrictId);
      if (cfg) {
        handleSelectStratum(cfg);
      }
    }
  }, [initialDistrictId]);

  // Recalculate desktop focus cleanly if container resizes
  useEffect(() => {
    if (!isDesktop || viewMode !== 'map') return;
    const wrapper = desktopWrapperRef.current;
    if (!wrapper || typeof ResizeObserver === 'undefined') return;
    let lastW = wrapper.offsetWidth;
    const ro = new ResizeObserver(() => {
      const w = wrapper.offsetWidth;
      if (Math.abs(w - lastW) > 60) {
        lastW = w;
        const cfg = SPIRE_STRATA.find(s => s.id === selectedDistrictId);
        if (cfg && zoomRef.current > 1.05) {
          const { targetZoom, dx, dy } = computeDesktopFocus(cfg);
          applyDesktopZoomPan(targetZoom, { x: dx, y: dy });
        }
      }
    });
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, [isDesktop, selectedDistrictId, viewMode]);

  const handleSelectPerchSector = (sector: 'all' | 'middle' | 'upper' | 'lower') => {
    setActivePerchSector(sector);
    let targetX = 59.5;
    let targetY = 51.5;
    let targetZoom = 1.65;

    if (sector === 'middle') {
      targetX = 40.0;
      targetY = 46.3;
      targetZoom = 2.45;
    } else if (sector === 'upper') {
      targetX = 58.3;
      targetY = 47.6;
      targetZoom = 2.45;
    } else if (sector === 'lower') {
      targetX = 80.6;
      targetY = 60.2;
      targetZoom = 2.45;
    }

    if (isDesktop) {
      const baseW = desktopWrapperRef.current?.offsetWidth || 850;
      const baseH = desktopWrapperRef.current?.offsetHeight || Math.round((baseW * 2200) / 1700);
      const dx = ((50 - targetX) / 100) * baseW * targetZoom;
      const dy = ((50 - targetY) / 100) * baseH * targetZoom;
      applyDesktopZoomPan(targetZoom, { x: dx, y: dy });
    } else {
      focusMobilePoint(targetX, targetY, sector === 'all' ? 1.9 : 2.35);
    }
  };

  const currentZoomValue = isDesktop ? zoom : mobScale;

  // Shared Dossier Details Renderer (used by both Desktop Right Column and Mobile Bottom Panel)
  const renderDossierDetails = (scrollableDesktop: boolean) => (
    <div className={scrollableDesktop ? 'flex-1 overflow-y-auto space-y-3.5 pr-1' : 'space-y-3.5'}>
      <div className="w-full overflow-hidden border-2 border-stone-slate bg-ink-void h-36">
        <img
          src={`./assets/images/districts/${activeDistrict.id}.jpg`}
          alt={`Карта ${activeDistrict.nameRu}`}
          className={`w-full h-full object-cover object-center ${
            isGoingDark ? 'spire-map-artwork' : ''
          }`}
          onError={e => {
            (e.target as HTMLImageElement).src = './assets/images/spire-map-full.jpg';
          }}
        />
      </div>

      {activeDistrict.bookQuote && (
        <blockquote
          className={`border-l-4 p-3 bg-ink-void border border-stone-slate space-y-1 ${
            isGoingDark ? 'border-l-[#38BDF8]' : 'border-l-hellboy-crimson'
          }`}
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-spire-gold">
            Книга правил Spire
          </div>
          <p className="font-display text-[15px] italic leading-relaxed text-bone-parchment">
            «{activeDistrict.bookQuote}»
          </p>
        </blockquote>
      )}

      <div className="space-y-1.5 p-3.5 bg-ink-void border-2 border-stone-slate">
        <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-spire-gold">
          Описание и сущность
        </h3>
        <p className="font-body text-[13px] leading-relaxed text-bone-parchment">
          {activeDistrict.longDescription || activeDistrict.description}
        </p>
      </div>

      {activeDistrict.atmosphere && (
        <div className="p-3 bg-ink-void border border-stone-slate space-y-1">
          <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-spire-gold">
            Атмосфера и ритм
          </h3>
          <p className="font-body text-[13px] leading-relaxed italic text-ash-muted">
            {activeDistrict.atmosphere}
          </p>
        </div>
      )}

      {activeDistrict.landmarks && activeDistrict.landmarks.length > 0 && (
        <div className="space-y-2 p-3 bg-ink-void border-2 border-stone-slate">
          <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-spire-gold">
            Ключевые места ({activeDistrict.landmarks.length})
          </h3>

          <div className="space-y-1.5">
            {activeDistrict.landmarks.map((lm, i) => {
              const isExpanded = expandedLandmark === lm.name;
              return (
                <div
                  key={i}
                  onClick={() => setExpandedLandmark(isExpanded ? null : lm.name)}
                  className={`p-2.5 border transition-colors cursor-pointer ${
                    isExpanded
                      ? 'bg-ink-charcoal border-spire-gold'
                      : 'bg-ink-charcoal border-stone-slate hover:border-spire-gold'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold text-spire-gold">
                    <span>{lm.name}</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </div>
                  <p className="mt-1 font-body text-[12px] leading-relaxed text-bone-parchment">
                    {lm.desc}
                  </p>
                  {isExpanded && lm.details && (
                    <div className="mt-2 pt-1.5 border-t border-stone-slate font-body text-[12px] text-ash-muted">
                      {lm.details}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeDistrict.rumorsAndDangers && activeDistrict.rumorsAndDangers.length > 0 && (
        <div className="p-3 bg-ink-void border-2 border-stone-slate border-l-4 border-l-hellboy-crimson space-y-1.5">
          <h3 className="font-condensed text-sm font-bold uppercase tracking-wider text-spire-gold">
            Слухи и зацепки
          </h3>
          <ul className="space-y-1 font-body text-[12px] text-bone-parchment">
            {activeDistrict.rumorsAndDangers.map((rumor, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="font-bold text-hellboy-crimson">•</span>
                <span>{rumor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-5 text-bone-parchment">
      {/* Frameless Top Header Bar (Title + Zoom Readout + Карта / Список Mode) */}
      <section className="flex flex-wrap items-center justify-between gap-3 py-1">
        <div className="min-w-0">
          <h1
            className={`font-condensed text-[26px] sm:text-[32px] md:text-[38px] font-bold uppercase tracking-wide leading-tight ${
              isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
            }`}
          >
            Интерактивная Карта Шпиля
          </h1>
          <span className="font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-ash-muted block mt-1">
            11 ярусов высоты • Автофокус и зум • Без пинов поверх карты
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div
            aria-label="Текущий масштаб карты"
            className={`px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider border-2 lining-nums ${
              isGoingDark
                ? 'bg-[#03050b] border-black shadow-[3px_3px_0px_#000000] text-[#7dd3fc]'
                : 'chamfer-tag bg-ink-void border-stone-slate text-spire-gold'
            }`}
          >
            Масштаб: <span className="text-pure-white">{currentZoomValue.toFixed(1)}x</span>
          </div>

          <SpireTabs<'map' | 'list'>
            aria-label="Режим отображения карты"
            value={viewMode}
            onValueChange={setViewMode}
            size="sm"
            options={[
              { value: 'map', label: 'Карта' },
              { value: 'list', label: 'Список' },
            ]}
          />
        </div>
      </section>

      {/* =================================================================== */}
      {/* DESKTOP VIEW (>= 1024px): 3-Column Workspace matching main branch   */}
      {/* [Left: Срез Шпиля 11 ярусов] [Center: Clean Map] [Right: Справка]   */}
      {/* =================================================================== */}
      {viewMode === 'map' && isDesktop && (
        <div className="grid grid-cols-[290px_1fr_360px] xl:grid-cols-[310px_1fr_380px] gap-4 items-stretch h-[680px] xl:h-[720px]">
          {/* LEFT COLUMN: Срез Шпиля (11 Ярусов) — Clickable buttons that move & zoom the map */}
          <SpireCard
            interactive={false}
            className={`h-full flex flex-col overflow-hidden ${
              isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
            }`}
          >
            <div
              className={`px-3.5 py-2.5 border-b-2 flex items-center justify-between gap-2 shrink-0 ${
                isGoingDark ? 'bg-[#03050b] border-black' : 'bg-ink-void border-stone-slate'
              }`}
            >
              <span
                className={`font-mono text-[11px] font-bold uppercase tracking-wider ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                Срез Шпиля (11 ярусов)
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ash-muted">
                Высота
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1.5" role="listbox" aria-label="11 ярусов Шпиля">
              {SPIRE_STRATA.map((stratum, idx) => {
                const isSelected = activeDistrict.id === stratum.id;
                return (
                  <button
                    key={stratum.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectStratum(stratum)}
                    className={`w-full text-left px-3 py-2.5 border-2 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? isGoingDark
                          ? 'bg-[#b91c1c] border-black text-white shadow-[3px_3px_0px_#000000]'
                          : 'bg-hellboy-crimson border-spire-gold text-pure-white ink-shadow'
                        : isGoingDark
                          ? 'bg-[#03050b] border-black text-[#e2e8f0] hover:border-[#38bdf8]'
                          : 'bg-ink-void border-stone-slate text-bone-parchment hover:border-spire-gold'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`font-mono text-[11px] font-bold lining-nums shrink-0 ${
                            isSelected ? 'text-pure-white' : isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                          }`}
                        >
                          {idx + 1}.
                        </span>
                        <span className="font-condensed text-[15px] font-bold uppercase tracking-wide leading-tight truncate">
                          {stratum.name}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-wider block mt-0.5 truncate ${
                          isSelected ? 'text-bone-parchment' : 'text-ash-muted'
                        }`}
                      >
                        {stratum.tier}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono text-[10px] font-bold lining-nums block ${
                          isSelected ? 'text-pure-white' : isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                        }`}
                      >
                        {stratum.height}
                      </span>
                      <span
                        className={`font-mono text-[9px] uppercase tracking-wider block mt-0.5 max-w-[115px] truncate ${
                          isSelected ? 'text-bone-parchment' : 'text-ash-muted'
                        }`}
                      >
                        {stratum.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </SpireCard>

          {/* CENTER COLUMN: Clean Map Viewport (Zero pins on artwork) */}
          <div
            className={`relative overflow-hidden flex flex-col border-2 ${
              isGoingDark
                ? 'bg-[#03050b] border-black shadow-[6px_6px_0px_#000000]'
                : 'double-frame crimson-shadow bg-ink-void border-stone-slate'
            } ${isFullscreen ? 'fixed inset-0 z-50 h-[100dvh]' : 'h-full w-full'}`}
          >
            {/* Top Overlay Row: Zoom Toolbar (Left) + Selected Stratum Readout & Perch Sectors (Right) */}
            <div className="absolute top-3 left-3 right-3 z-30 flex items-start justify-between gap-2 pointer-events-none">
              <div
                className={`pointer-events-auto shrink-0 flex items-center gap-1 p-1 border-2 ${
                  isGoingDark ? 'bg-[#03050b] border-black shadow-[4px_4px_0_#000000]' : 'bg-ink-charcoal border-stone-slate ink-shadow'
                }`}
              >
                <button
                  type="button"
                  onClick={handleDesktopZoomIn}
                  className="p-2 bg-ink-void border border-stone-slate text-spire-gold hover:bg-hellboy-crimson hover:text-pure-white hover:border-hellboy-crimson transition-colors cursor-pointer"
                  title="Приблизить (+)"
                  aria-label="Приблизить"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleDesktopZoomOut}
                  className="p-2 bg-ink-void border border-stone-slate text-spire-gold hover:bg-hellboy-crimson hover:text-pure-white hover:border-hellboy-crimson transition-colors cursor-pointer"
                  title="Отдалить (−)"
                  aria-label="Отдалить"
                >
                  <ZoomOut size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleDesktopReset}
                  className="p-2 bg-ink-void border border-stone-slate text-ash-muted hover:text-bone-parchment hover:border-spire-gold transition-colors cursor-pointer"
                  title="Сбросить масштаб"
                  aria-label="Сбросить масштаб"
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 bg-ink-void border border-stone-slate text-ash-muted hover:text-bone-parchment hover:border-spire-gold transition-colors cursor-pointer"
                  title={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
                  aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'Полноэкранный режим'}
                >
                  {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>
                <span className="px-2 font-mono text-[11px] font-bold text-bone-parchment tabular-nums lining-nums">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <div className="min-w-0 flex flex-col items-end gap-1.5">
                <div
                  className={`max-w-[200px] xl:max-w-[260px] px-3 py-1 border-2 ${
                    isGoingDark ? 'bg-[#03050b] border-black shadow-[4px_4px_0_#000000]' : 'bg-ink-void border-spire-gold ink-shadow'
                  }`}
                >
                  <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-ash-muted block">
                    Выбранный ярус:
                  </span>
                  <span
                    title={activeDistrict.nameRu}
                    className={`font-condensed text-base font-bold uppercase tracking-wide block truncate ${
                      isGoingDark ? 'text-[#7DD3FC]' : 'text-spire-gold'
                    }`}
                  >
                    {activeStratum.name}
                  </span>
                </div>

                {isPerchActive && (
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-ink-void border-2 border-stone-slate ink-shadow pointer-events-auto">
                    {(['all', 'middle', 'upper', 'lower'] as const).map(sector => (
                      <button
                        key={sector}
                        type="button"
                        onClick={() => handleSelectPerchSector(sector)}
                        className={`px-2 py-0.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                          activePerchSector === sector
                            ? 'bg-hellboy-crimson text-pure-white'
                            : 'text-ash-muted hover:text-bone-parchment'
                        }`}
                      >
                        {sector === 'all'
                          ? 'Все 3'
                          : sector === 'middle'
                            ? 'Средний'
                            : sector === 'upper'
                              ? 'Верхний'
                              : 'Нижний'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Map Stage */}
            <div
              ref={desktopContainerRef}
              onPointerDown={handleDesktopPointerDown}
              onPointerMove={handleDesktopPointerMove}
              onPointerUp={handleDesktopPointerUp}
              onPointerCancel={handleDesktopPointerUp}
              className="w-full flex-1 overflow-hidden relative flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
            >
              <div
                ref={desktopWrapperRef}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transformOrigin: 'center center',
                  willChange: isDragging ? 'transform' : 'auto',
                  transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative w-[850px] aspect-[1700/2200] max-w-none flex-shrink-0"
              >
                <img
                  src="./assets/images/spire-map-full.jpg"
                  alt="Официальная карта Шпиля"
                  loading="eager"
                  decoding="async"
                  className={`w-full h-full object-contain pointer-events-none ${
                    isGoingDark ? 'spire-map-artwork' : ''
                  }`}
                  draggable={false}
                />
              </div>
            </div>

            {/* Bottom Controls Tip */}
            <div
              className={`px-3 py-1.5 border-t-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                isGoingDark ? 'bg-[#03050b] border-black text-[#94a3b8]' : 'bg-ink-void border-stone-slate text-ash-muted'
              }`}
            >
              <span>Колёсико: зум • Перетаскивание: панорама</span>
              <span className={isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'}>
                {activeStratum.height}
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: District Dossier / Справка */}
          <SpireCard
            interactive={false}
            className={`h-full p-4 md:p-5 space-y-4 flex flex-col overflow-hidden ${
              isGoingDark ? '' : 'double-frame ink-shadow border-stone-slate'
            }`}
          >
            <div className="flex-shrink-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="chamfer-tag px-2.5 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider lining-nums">
                  {activeDistrict.level}
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ash-muted">
                  {activeDistrict.nameEn}
                </span>
              </div>

              <h2
                className={`font-condensed text-2xl font-bold uppercase tracking-wide leading-tight ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                {activeDistrict.nameRu}
              </h2>

              <div className="flex flex-wrap items-center gap-1">
                <span className="font-mono text-[10px] font-bold uppercase text-ash-muted mr-1">
                  Сферы:
                </span>
                {activeDistrict.domains.map((dom, i) => (
                  <span
                    key={i}
                    className={`px-2 py-0.5 font-mono text-[10px] font-bold uppercase border ${
                      isGoingDark
                        ? 'bg-[#03050b] text-[#7dd3fc] border-black'
                        : 'bg-ink-void text-bone-parchment border-stone-slate'
                    }`}
                  >
                    {dom}
                  </span>
                ))}
              </div>

              {isPerchActive && (
                <div className="p-2.5 bg-ink-void border border-spire-gold font-body text-[12px] text-bone-parchment">
                  <span className="leading-snug">
                    <strong>Опоясывающий район:</strong> Насест огибает внешнюю границу Шпиля на высоте полумили над землёй.
                  </span>
                </div>
              )}

              {onNavigateToLore && (
                <SpireButton
                  variant="crimson"
                  size="sm"
                  onClick={() => onNavigateToLore(activeDistrict.id)}
                  className="w-full"
                >
                  Читать в Хрониках Шпиля
                </SpireButton>
              )}
            </div>

            {renderDossierDetails(true)}
          </SpireCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* MOBILE / TABLET VIEW (< 1024px): Integrated a_2_4.html Layout       */}
      {/* 2-col Grid (11 Districts) -> Clamped Map Frame -> Lore Panel Below  */}
      {/* =================================================================== */}
      {viewMode === 'map' && !isDesktop && (
        <div className="flex flex-col gap-4">
          {/* All 11 Districts Visible in 2-Column Grid (a_2_4.html Pattern) */}
          <section
            aria-label="Навигация по 11 районам"
            className={`border-2 px-3.5 py-3 flex flex-col gap-2 ${
              isGoingDark ? 'bg-[#0a1224] border-black shadow-[5px_5px_0_#000000]' : 'double-frame ink-shadow bg-ink-charcoal border-stone-slate'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-widest ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                РАЙОНЫ ШПИЛЯ (11)
              </span>
              <button
                type="button"
                onClick={handleMobileReset}
                className="font-mono text-[10px] font-bold text-ash-muted hover:text-bone-parchment uppercase underline cursor-pointer lining-nums"
              >
                Сброс 1.0x
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {SPIRE_STRATA.map((stratum, idx) => {
                const isSelected = activeDistrict.id === stratum.id;
                const isHeart = stratum.id === 'the-heart';
                return (
                  <button
                    key={stratum.id}
                    type="button"
                    onClick={() => handleSelectStratum(stratum)}
                    className={`${isHeart ? 'col-span-2 text-center' : 'text-left'} px-2 py-1.5 border-2 font-mono text-[10px] font-bold uppercase tracking-wider truncate lining-nums transition-colors cursor-pointer ${
                      isSelected
                        ? isGoingDark
                          ? 'bg-[#b91c1c] border-black text-white shadow-[2px_2px_0_#000000]'
                          : 'bg-hellboy-crimson border-hellboy-crimson text-pure-white'
                        : isGoingDark
                          ? 'bg-[#03050b] border-black text-[#94a3b8] hover:border-[#38bdf8] hover:text-white'
                          : 'bg-ink-void border-stone-slate text-ash-muted hover:border-spire-gold hover:text-bone-parchment'
                    }`}
                  >
                    {isHeart ? `11. ${stratum.mobileName}` : `${idx + 1}. ${stratum.mobileName}`}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Interactive Map Frame (a_2_4.html 0,0-origin bounded viewport) */}
          <div
            className={`border-2 p-2 relative ${
              isGoingDark ? 'bg-[#0a1224] border-black shadow-[6px_6px_0_#000000]' : 'double-frame crimson-shadow bg-ink-charcoal border-stone-slate'
            }`}
          >
            <div
              ref={mobViewportRef}
              onPointerDown={handleMobilePointerDown}
              onPointerMove={handleMobilePointerMove}
              onPointerUp={handleMobilePointerUp}
              onPointerCancel={handleMobilePointerUp}
              className="relative w-full h-[330px] sm:h-[420px] bg-ink-void overflow-hidden border border-stone-slate cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <div
                ref={mobStageRef}
                style={{
                  transform: `translate3d(${mobPan.x}px, ${mobPan.y}px, 0) scale(${mobScale})`,
                  transformOrigin: '0 0',
                  willChange: mobDragging ? 'transform' : 'auto',
                  transition: mobDragging ? 'none' : 'transform 0.22s ease-out',
                }}
                className="w-full h-full flex items-center justify-center"
              >
                <img
                  src="./assets/images/spire-map-full.jpg"
                  alt="Карта Шпиля"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className={`max-h-full w-auto object-contain pointer-events-none select-none ${
                    isGoingDark ? 'spire-map-artwork' : ''
                  }`}
                />
              </div>

              {/* Optional Perch Sector Switcher */}
              {isPerchActive && (
                <div className="absolute top-2 left-2 z-20 flex flex-wrap items-center gap-1 p-1 bg-ink-void border border-stone-slate ink-shadow">
                  {(['all', 'middle', 'upper', 'lower'] as const).map(sector => (
                    <button
                      key={sector}
                      type="button"
                      onClick={() => handleSelectPerchSector(sector)}
                      className={`px-2 py-0.5 font-mono text-[9px] font-bold uppercase cursor-pointer ${
                        activePerchSector === sector
                          ? 'bg-hellboy-crimson text-pure-white'
                          : 'text-ash-muted hover:text-bone-parchment'
                      }`}
                    >
                      {sector === 'all'
                        ? 'Все 3'
                        : sector === 'middle'
                          ? 'Средн.'
                          : sector === 'upper'
                            ? 'Верхн.'
                            : 'Нижн.'}
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom-Right Thumb Zoom Buttons (+ / −) from a_2_4.html */}
              <div className="absolute bottom-3 right-3 z-20 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMobileZoomStep(0.5)}
                  aria-label="Приблизить"
                  className={`w-9 h-9 border-2 font-mono text-base font-bold flex items-center justify-center ink-shadow cursor-pointer transition-colors ${
                    isGoingDark
                      ? 'bg-[#05070E] border-[#38BDF8] text-[#7DD3FC] active:bg-[#38BDF8] active:text-[#05070E]'
                      : 'bg-ink-void border-spire-gold text-bone-parchment active:bg-spire-gold active:text-ink-void'
                  }`}
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => handleMobileZoomStep(-0.5)}
                  aria-label="Отдалить"
                  className="w-9 h-9 bg-ink-void border-2 border-stone-slate text-bone-parchment font-mono text-base font-bold flex items-center justify-center ink-shadow cursor-pointer active:border-spire-gold"
                >
                  −
                </button>
              </div>
            </div>
          </div>

          {/* District Lore Panel Below Map (a_2_4.html structure + full dossier) */}
          <SpireCard
            interactive={false}
            aria-label="Лор выбранного района"
            className={`p-5 flex flex-col gap-3.5 ${
              isGoingDark ? '' : 'ink-shadow double-frame border-stone-slate'
            }`}
          >
            <div className={`flex items-center justify-between gap-2 border-b pb-2.5 ${isGoingDark ? 'border-black' : 'border-stone-slate'}`}>
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-wider lining-nums ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-spire-gold'
                }`}
              >
                {activeStratum.mobileHeaderTier}
              </span>
              <span className="chamfer-tag px-2 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider shrink-0">
                {activeStratum.tag}
              </span>
            </div>

            <div className="space-y-2">
              <h2
                className={`font-condensed text-[26px] leading-tight font-bold uppercase ${
                  isGoingDark ? 'text-[#7dd3fc]' : 'text-bone-parchment'
                }`}
              >
                {(activeStratumIdx >= 0 ? activeStratumIdx + 1 : 1)}. {activeDistrict.nameRu}
              </h2>

              <div className="flex flex-wrap items-center gap-1">
                <span className="font-mono text-[10px] font-bold uppercase text-ash-muted mr-1">
                  Сферы:
                </span>
                {activeDistrict.domains.map((dom, i) => (
                  <span
                    key={i}
                    className={`px-2 py-0.5 font-mono text-[10px] font-bold uppercase border ${
                      isGoingDark
                        ? 'bg-[#03050b] text-[#7dd3fc] border-black'
                        : 'bg-ink-void text-bone-parchment border-stone-slate'
                    }`}
                  >
                    {dom}
                  </span>
                ))}
              </div>

              {onNavigateToLore && (
                <div className="pt-1">
                  <SpireButton
                    variant="crimson"
                    size="sm"
                    onClick={() => onNavigateToLore(activeDistrict.id)}
                    className="w-full"
                  >
                    Читать в Хрониках Шпиля
                  </SpireButton>
                </div>
              )}
            </div>

            {renderDossierDetails(false)}
          </SpireCard>
        </div>
      )}

      {/* VIEW: DISTRICTS LIST (All 11 strata cards preserved) */}
      {viewMode === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {districts.map(dist => (
            <SpireCard
              key={dist.id}
              onClick={() => {
                setSelectedDistrictId(dist.id);
                setViewMode('map');
                const cfg = SPIRE_STRATA.find(s => s.id === dist.id);
                if (cfg) {
                  window.requestAnimationFrame(() => handleSelectStratum(cfg));
                }
              }}
              className="p-5 cursor-pointer space-y-3 group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="chamfer-tag px-2.5 py-0.5 bg-hellboy-crimson text-pure-white font-mono text-[10px] font-bold uppercase tracking-wider lining-nums">
                  {dist.level}
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ash-muted">
                  {dist.nameEn}
                </span>
              </div>

              <h3
                className={`font-condensed text-2xl font-bold uppercase tracking-wide ${
                  isGoingDark
                    ? 'text-[#7DD3FC] group-hover:text-pure-white'
                    : 'text-spire-gold group-hover:text-bone-parchment'
                }`}
              >
                {dist.nameRu}
              </h3>

              <p className="font-body text-[13px] line-clamp-3 leading-relaxed text-bone-parchment">
                {dist.description}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-stone-slate font-mono text-[11px] font-bold uppercase tracking-wider lining-nums text-spire-gold">
                <span>{dist.landmarks?.length || 0} локаций</span>
                <span className="group-hover:text-bone-parchment">
                  Показать на карте →
                </span>
              </div>
            </SpireCard>
          ))}
        </div>
      )}
    </div>
  );
};
