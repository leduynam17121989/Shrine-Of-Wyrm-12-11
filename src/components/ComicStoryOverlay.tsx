import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Music2,
  RotateCcw,
  X,
} from "lucide-react";
import { AMBIENT_TRACKS } from "../game/shrineAudio";
import {
  getCharacterPortraitUrl,
  getComicPanelArtworkUrl,
} from "../game/shrineComicArt";
import { getDragonSpeciesById } from "../game/shrineProgression";
import {
  getCharacterSpec,
  getFloorComicEpisode,
} from "../game/shrineSkillsCatalog";
import type {
  AmbientTrackId,
  AppLanguage,
  CharacterId,
  ComicTriggerEvent,
  MazeBiomeSpec,
} from "../game/shrineTypes";

interface ComicStoryOverlayProps {
  floor: number;
  biome: MazeBiomeSpec;
  characterId: CharacterId;
  dragonSpeciesId: string;
  language: AppLanguage;
  isPlaying: boolean;
  isPaused: boolean;
  triggerSeq: number;
  triggerEvent: ComicTriggerEvent | null;
  autoPlay: boolean;
  ambientMusicEnabled: boolean;
  ambientTrackId: AmbientTrackId;
  onToggleAutoPlay: () => void;
  onToggleAmbientMusic: () => void;
  onSelectAmbientTrack: (trackId: AmbientTrackId) => void;
}

export const ComicStoryOverlay: React.FC<ComicStoryOverlayProps> = ({
  floor,
  biome,
  characterId,
  dragonSpeciesId,
  language,
  isPlaying,
  isPaused,
  triggerSeq,
  triggerEvent,
  autoPlay,
  ambientMusicEnabled,
  ambientTrackId,
  onToggleAutoPlay,
  onToggleAmbientMusic,
  onSelectAmbientTrack,
}) => {
  const character = useMemo(() => getCharacterSpec(characterId), [characterId]);
  const dragon = useMemo(
    () => getDragonSpeciesById(dragonSpeciesId),
    [dragonSpeciesId]
  );

  const episode = useMemo(
    () =>
      getFloorComicEpisode(
        floor,
        biome,
        character,
        dragon.companionName[language],
        language
      ),
    [floor, biome, character, dragon, language]
  );

  const [panelIdx, setPanelIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [flipping, setFlipping] = useState(false);
  const [progress01, setProgress01] = useState(1);

  const shownPanelsRef = useRef<Set<number>>(new Set());
  const hideTimerRef = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const tickTimerRef = useRef<number | null>(null);
  const lastSeqRef = useRef<number>(-1);
  const lastFloorRef = useRef<number>(-1);

  const clearTimers = () => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (flipTimerRef.current) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    if (tickTimerRef.current) {
      window.clearInterval(tickTimerRef.current);
      tickTimerRef.current = null;
    }
  };

  const showPanel = (idx: number, scheduleNextAuto: boolean) => {
    clearTimers();
    const total = episode.panels.length;
    const clampedIdx = Math.max(0, Math.min(total - 1, idx));
    shownPanelsRef.current.add(clampedIdx);
    setPanelIdx(clampedIdx);
    setVisible(true);
    setFlipping(false);
    setProgress01(1);

    const pageDurationMs = 6600;
    const startedAt = Date.now();
    tickTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setProgress01(Math.max(0, 1 - elapsed / pageDurationMs));
    }, 120);

    if (scheduleNextAuto && autoPlay) {
      if (clampedIdx < total - 1) {
        flipTimerRef.current = window.setTimeout(() => {
          setFlipping(true);
        }, pageDurationMs - 260);

        hideTimerRef.current = window.setTimeout(() => {
          showPanel(clampedIdx + 1, true);
        }, pageDurationMs);
      } else {
        flipTimerRef.current = window.setTimeout(() => {
          setFlipping(true);
        }, pageDurationMs - 400);

        hideTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          setFlipping(false);
          clearTimers();
        }, pageDurationMs);
      }
    } else {
      const manualWaitMs = 15000;
      flipTimerRef.current = window.setTimeout(() => {
        setFlipping(true);
      }, manualWaitMs - 400);
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        setFlipping(false);
        clearTimers();
      }, manualWaitMs);
    }
  };

  useEffect(() => {
    if (floor !== lastFloorRef.current) {
      lastFloorRef.current = floor;
      lastSeqRef.current = -1;
      shownPanelsRef.current = new Set();
    }
  }, [floor]);

  useEffect(() => {
    if (!isPlaying || isPaused) return;
    if (!autoPlay) return;
    if (triggerSeq === lastSeqRef.current) return;
    lastSeqRef.current = triggerSeq;

    const targetEvent = triggerEvent ?? "floor_enter";
    const matchedIdx = episode.panels.findIndex(
      (p) => p.trigger === targetEvent
    );
    const idxToShow = matchedIdx >= 0 ? matchedIdx : 0;
    showPanel(idxToShow, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, isPaused, autoPlay, triggerSeq, triggerEvent, floor]);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  if (!isPlaying) return null;

  const panel = episode.panels[panelIdx] ?? episode.panels[0];
  const artUrl = getComicPanelArtworkUrl(panel.artKey);
  const avatarUrl = getCharacterPortraitUrl(characterId);
  const currentTrack =
    AMBIENT_TRACKS.find((tr) => tr.id === ambientTrackId) ?? AMBIENT_TRACKS[0];
  const episodeLabel =
    language === "vi"
      ? `${autoPlay ? "Tự lật" : "Tự đọc"} · Trang ${panel.panelNumber}/${episode.panels.length}`
      : language === "ja"
        ? `${autoPlay ? "自動" : "手動"} · ${panel.panelNumber}/${episode.panels.length}`
        : `${autoPlay ? "Auto" : "Manual"} · Page ${panel.panelNumber}/${episode.panels.length}`;

  if (!visible) {
    return (
      <div className="pointer-events-none fixed left-2.5 top-[122px] z-20 sm:left-3 sm:top-[136px]">
        <button
          type="button"
          onClick={() => showPanel(panelIdx, autoPlay)}
          className="eadf-btn pointer-events-auto flex min-h-[38px] items-center gap-2 px-3 py-1.5 text-xs font-bold text-amber-200"
          title={episode.episodeTitle[language]}
        >
          <BookOpen className="h-4 w-4 text-rose-400" />
          <span className="eadf-display max-w-[205px] truncate">
            {episode.episodeTitle[language]} ({panelIdx + 1}/{episode.panels.length})
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none fixed left-2.5 top-[120px] z-20 w-[294px] transition-all duration-300 sm:left-3 sm:top-[136px] sm:w-[376px] ${
        flipping ? "-translate-x-2 opacity-20" : "translate-x-0 opacity-100"
      }`}
    >
      {/* East Asian Dark Fantasy Obsidian Lacquer Scroll Frame */}
      <div className="eadf-panel pointer-events-auto overflow-hidden">
        {/* Nocturnal Header Strip */}
        <div className="flex items-center justify-between border-b border-amber-500/25 bg-[#05070c] px-3 py-2">
          <div className="min-w-0 pr-2">
            <div className="eadf-display truncate text-[11px] font-black tracking-wide text-amber-300 sm:text-xs">
              {episode.episodeTitle[language]}
            </div>
            <div className="text-[10px] font-semibold text-amber-200/65">
              {episodeLabel}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onToggleAmbientMusic}
              title={
                language === "vi"
                  ? "Bật/tắt nhạc nền thư giãn"
                  : "Toggle relaxing ambient music"
              }
              className={`p-1.5 ${
                ambientMusicEnabled
                  ? "eadf-btn-gold"
                  : "eadf-btn opacity-75"
              }`}
            >
              <Music2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleAutoPlay();
                if (!autoPlay) {
                  showPanel(panelIdx, true);
                }
              }}
              className={`px-2 py-1 text-[10px] font-black whitespace-nowrap ${
                autoPlay
                  ? "eadf-btn-gold"
                  : "eadf-btn"
              }`}
            >
              {autoPlay ? "AUTO ✓" : "AUTO"}
            </button>
            <button
              type="button"
              onClick={() => {
                clearTimers();
                setVisible(false);
              }}
              className="eadf-btn p-1.5 text-amber-200"
              aria-label="Close story panel"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Dark Fantasy Scene Artwork */}
        <div className="relative h-36 w-full overflow-hidden border-b border-amber-500/25 bg-[#04060b] sm:h-44">
          <img
            src={artUrl}
            alt={panel.speaker[language]}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080b12] via-black/25 to-black/35" />

          {/* Cinnabar Seal Stamp */}
          <div
            className="eadf-display absolute right-2.5 top-2.5 border border-rose-400/60 bg-[#3a0912]/90 px-2 py-0.5 text-[10px] font-black tracking-wider text-amber-200 shadow"
            style={{ borderColor: panel.accentHex }}
          >
            {panel.sfxBadge[language]}
          </div>

          {/* Character Lacquer Portrait & Nameplate */}
          <div className="absolute bottom-2 left-2.5 flex items-center gap-2">
            <img
              src={avatarUrl}
              alt={panel.speaker[language]}
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-lg border border-amber-400/60 bg-[#080b12] object-cover shadow-md"
            />
            <span className="eadf-display border border-amber-500/45 bg-[#080b12]/92 px-2.5 py-0.5 text-[11px] font-black text-amber-200 shadow">
              {panel.speaker[language]}
            </span>
          </div>
        </div>

        {/* Obsidian Scroll Prose & Quick Music Track Selector */}
        <div className="px-3 py-2.5 text-amber-50">
          <div className="eadf-card px-2.5 py-2">
            <p className="text-[11.5px] font-medium leading-relaxed text-amber-50/95 sm:text-xs">
              {panel.caption[language]}
            </p>
          </div>

          {/* Track Quick Selector Bar */}
          <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
            <label className="flex min-w-0 flex-1 items-center gap-1.5 text-amber-300/90">
              <span className="shrink-0 font-bold">🎵</span>
              <select
                value={currentTrack.id}
                onChange={(e) =>
                  onSelectAmbientTrack(e.target.value as AmbientTrackId)
                }
                aria-label={language === "vi" ? "Chọn nhạc nền" : "Select music track"}
                className="eadf-select min-w-0 flex-1 truncate px-1.5 py-0.5 text-[10px] font-semibold"
              >
                {AMBIENT_TRACKS.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tr.name[language]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Pagination & Navigation Controls */}
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {episode.panels.map((p, idx) => (
                <button
                  key={p.panelNumber}
                  type="button"
                  onClick={() => showPanel(idx, autoPlay)}
                  className={`h-2 rounded-full transition-all ${
                    idx === panelIdx
                      ? "w-5 bg-amber-400"
                      : shownPanelsRef.current.has(idx)
                        ? "w-2 bg-rose-500/80"
                        : "w-1.5 bg-slate-700"
                  }`}
                  title={`${p.panelNumber}/${episode.panels.length}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => showPanel(0, autoPlay)}
                className="eadf-btn flex items-center px-1.5 py-1 text-[10px] font-bold"
                title={language === "vi" ? "Xem lại từ trang 1" : "Replay from page 1"}
              >
                <RotateCcw className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() =>
                  showPanel(
                    (panelIdx - 1 + episode.panels.length) % episode.panels.length,
                    autoPlay
                  )
                }
                className="eadf-btn flex items-center px-1.5 py-1 text-[10px] font-bold"
                title={language === "vi" ? "Trang trước" : "Prev page"}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  showPanel((panelIdx + 1) % episode.panels.length, autoPlay)
                }
                className="eadf-btn-gold flex items-center gap-0.5 px-2 py-1 text-[10px] font-black"
              >
                <span>{language === "vi" ? "Lật tiếp" : "Next"}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Auto-Flip Countdown Ember Strip */}
        <div className="eadf-meter-track h-1.5 w-full rounded-none border-x-0 border-b-0">
          <div
            className="h-full bg-gradient-to-r from-rose-600 via-amber-500 to-amber-300 transition-all duration-150"
            style={{ width: `${Math.round(progress01 * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
