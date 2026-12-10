import React, { useEffect, useRef, useState } from "react";
import dragonCutinArt from "../assets/images/dragon_cutin_banner_1796778227217.jpg";
import oniCutinArt from "../assets/images/oni_cutin_banner_1796778228346.jpg";
import shadowCutinArt from "../assets/images/shadow_cutin_banner_1796820977994.jpg";
import shrineDawnVictoryArt from "../assets/images/shrine_dawn_victory_1796820979356.jpg";
import witchCutinArt from "../assets/images/witch_cutin_banner_1796820977566.jpg";
import { AMBIENT_TRACKS } from "../game/shrineAudio";
import { BLOODMOON_AWAKENING_ART, getSkillIconUrl } from "../game/shrineBossArt";
import {
  type ButtonBackdropKey,
  DRAGON_CLOUDS_EMBLEM_ART,
  SAMURAI_TITLE_KEYART,
  getButtonBackdropArtUrl,
  getCharacterPortraitUrl,
  getCombatSkill2DGraphicUrl,
  getInventoryItem2DIconUrl,
} from "../game/shrineComicArt";
import { SHRINE_UI_TEXT } from "../game/shrineI18n";
import {
  BLOODMOON_OATHS,
  MAZE_BLUEPRINTS,
  MAZE_CARD_SPECS,
  checkBiomeClanSynergy,
  computeDualDragonCombo,
  getBiomePhysicsRule,
  getChapterForFloor,
  getCompanionStarLevel,
  getDragonEvolutionName,
  getDragonSpeciesById,
  getMazeBiomeForFloor,
  getMazeBlueprintSpec,
  getMazeCardLevel,
} from "../game/shrineProgression";
import {
  FLOOR_MODE_ORDER,
  FLOOR_MODE_SPECS,
} from "../game/shrineRoguelite";
import {
  getCombatSkillSpec,
  getInventoryItemSpec,
} from "../game/shrineSkillsCatalog";
import type {
  AdRewardKind,
  AmbientTrackId,
  AppLanguage,
  BloodmoonOathId,
  CameraViewMode,
  CharacterId,
  DragonEvoPath,
  FloorMode,
  GameTestConfig,
  HudSnapshot,
  MazeBlueprintId,
  MazeCardId,
  MazeSizeMode,
  SkillMasteryId,
  UpgradeId,
} from "../game/shrineTypes";
import { DefeatVisualCard } from "./DefeatVisualCard";
import { DragonCompanionArtwork } from "./DragonVisual";
import { InventoryBagModal } from "./InventoryBagModal";
import { MinimalistMinimap } from "./MinimalistMinimap";
import { SanctuaryModal, type SanctuaryTab } from "./SanctuaryModal";
import { StoryGuideModal } from "./StoryGuideModal";

interface ShrineHudProps {
  hud: HudSnapshot;
  onStartNewRun: (floorOverride?: number) => void;
  onAdvancePendingFloor: () => void;
  onOpenSanctuaryAfterClear: () => void;
  onRestartFloor: () => void;
  onTogglePause: () => void;
  onExitToMenu: () => void;
  onExitToStudio?: () => void;
  onUpdateTestConfig: (patch: Partial<GameTestConfig>) => void;
  onRerollMaze: () => void;
  onSetLanguage: (lang: AppLanguage) => void;
  onSetAudio: (volume: number, muted: boolean) => void;
  onEquipSpecies: (speciesId: string) => void;
  onEquipSubSpecies: (speciesId: string | null) => void;
  onSetEvoPath: (speciesId: string, path: DragonEvoPath) => void;
  onToggleOath: (oathId: BloodmoonOathId) => void;
  onUnlockSpecies: (speciesId: string) => void;
  onBuyUpgrade: (upgradeId: UpgradeId) => void;
  onUpgradeSkillMastery: (skillId: SkillMasteryId) => void;
  onUpgradeCard: (cardId: MazeCardId) => void;
  onToggleCard: (cardId: MazeCardId) => void;
  onSelectBlueprint: (blueprint: MazeBlueprintId) => void;
  onPerformFusion: (speciesAId: string, speciesBId: string) => void;
  onExchangeEgg: () => void;
  onBuyBattlePack: () => void;
  onAscendWithPoints: () => void;
  onUnlockCombatSkill: (skillId: string) => void;
  onUpgradeCombatSkillWithEgg: (skillId: string) => void;
  onToggleEquipCombatSkill: (skillId: string) => void;
  onUnlockCharacter: (charId: CharacterId) => void;
  onEquipCharacter: (charId: CharacterId) => void;
  onUpgradeCharacterWithEgg: (charId: CharacterId) => void;
  onBuyConsumable: (itemId: string) => void;
  onToggleEquipConsumable: (itemId: string) => void;
  onUnlockOrUpgradeRelic: (itemId: string) => void;
  onToggleEquipRelic: (itemId: string) => void;
  onResolveAltar: (choice: boolean | "dismantle") => void;
  onTriggerLoadoutSkill: (slotIndex: number) => void;
  onUseConsumable: (slotIndex: number) => void;
  onToggleAmbientMusic: () => void;
  onSelectAmbientTrack: (trackId: AmbientTrackId) => void;
  onToggleComicAutoPlay: () => void;
  onTriggerDash: () => void;
  onTriggerAttack: () => void;
  onTriggerWallBreach: () => void;
  onTriggerFrostNova: () => void;
  onTriggerSpiritFlare: () => void;
  onTriggerSkill: () => void;
  onTriggerUltimate: () => void;
  onTriggerDecoy: () => void;
  onToggleLight: () => void;
  onWatchAd: (kind: AdRewardKind) => void;
  onJoystickMove: (x: number, y: number) => void;
  onHoldRun: (held: boolean) => void;
  onHoldHide: (held: boolean) => void;
}

const CAMERA_MODES: CameraViewMode[] = ["top_down", "standard", "wide", "tactical"];

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

const ButtonArtLayer: React.FC<{
  artKey: ButtonBackdropKey;
  scrimClass?: string;
  imgOpacityClass?: string;
}> = ({
  artKey,
  scrimClass = "from-[#060912]/80 via-[#080c18]/48 to-[#060912]/28",
  imgOpacityClass = "opacity-90",
}) => (
  <>
    <img
      src={getButtonBackdropArtUrl(artKey)}
      alt=""
      referrerPolicy="no-referrer"
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 ${imgOpacityClass}`}
    />
    <span
      className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${scrimClass}`}
    />
  </>
);

/**
 * East Asian Dark Fantasy Serpentine Dragon Coiling Through Swirling Kumo Clouds.
 */
const CircularDragonRingSvg: React.FC<{
  primaryHex?: string;
  accentHex?: string;
  active?: boolean;
}> = ({ primaryHex = "#fbbf24", accentHex = "#f59e0b", active = false }) => {
  const uid = React.useId().replace(/:/g, "");
  const gradId = `drg-grad-${uid}`;
  const cloudId = `drg-cld-${uid}`;
  const pearlId = `drg-prl-${uid}`;
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className="pointer-events-none absolute -inset-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+0.75rem)] drop-shadow-[0_3px_8px_rgba(0,0,0,0.92)]"
    >
      <defs>
        <linearGradient id={gradId} x1="12%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="28%" stopColor={primaryHex} />
          <stop offset="70%" stopColor={accentHex} />
          <stop offset="100%" stopColor="#451a03" />
        </linearGradient>
        <linearGradient id={cloudId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#1e293b" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#090d16" stopOpacity="0.98" />
        </linearGradient>
        <radialGradient id={pearlId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#fef08a" />
          <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Swirling Traditional East Asian Kumo Clouds behind & around the Ring */}
      <g stroke={primaryHex} strokeOpacity={active ? "0.68" : "0.42"} strokeWidth="1.2">
        {/* Top-Left Kumo Cloud Bank */}
        <path
          d="M 14 70 C 4 64 5 49 16 46 C 21 37 35 37 41 44 C 50 40 60 47 57 57 C 49 62 39 60 32 63 C 27 71 19 73 14 70 Z"
          fill={`url(#${cloudId})`}
        />
        <path
          d="M 22 57 C 20 51 28 47 32 52 C 35 55 30 59 27 56"
          fill="none"
          stroke="#fde68a"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Bottom-Right Kumo Cloud Bank */}
        <path
          d="M 185 130 C 195 137 192 152 181 155 C 175 166 160 166 154 158 C 145 161 136 153 140 144 C 148 139 158 141 165 137 C 171 129 179 127 185 130 Z"
          fill={`url(#${cloudId})`}
        />
        <path
          d="M 176 144 C 178 150 170 154 166 149 C 163 145 168 142 172 145"
          fill="none"
          stroke="#fde68a"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        {/* Bottom-Left Mist Swirl */}
        <path
          d="M 22 154 C 14 146 19 132 30 133 C 38 126 50 131 50 141 C 57 146 53 158 42 158 C 35 160 27 159 22 154 Z"
          fill={`url(#${cloudId})`}
        />
        {/* Right-Side Cloud Puff */}
        <path
          d="M 178 58 C 190 61 193 74 184 82 C 189 90 181 99 172 95 C 168 88 172 79 169 72 C 166 64 171 57 178 58 Z"
          fill={`url(#${cloudId})`}
        />
      </g>

      {/* Inner Engraved Brass Rim */}
      <circle
        cx="100"
        cy="100"
        r="77"
        fill="none"
        stroke={primaryHex}
        strokeOpacity={active ? "0.7" : "0.35"}
        strokeWidth="1.4"
      />

      {/* Sinuous Serpentine Dragon Body Coiling Through Clouds */}
      <path
        d="M 134 31 C 168 48 187 86 179 125 C 171 163 134 188 94 186 C 53 184 19 154 16 113 C 14 82 28 52 53 34 C 49 45 40 57 34 71 C 25 94 27 123 41 144 C 58 169 89 179 119 171 C 149 162 169 133 170 101 C 171 74 155 49 129 38 Z"
        fill={`url(#${gradId})`}
        fillOpacity={active ? "0.98" : "0.92"}
        stroke="#07090e"
        strokeWidth="1.8"
      />

      {/* Layered Dragon Scale Arches & Ventral Belly Ribbing */}
      <path
        d="M 155 54 A 67 67 0 0 1 169 123 M 151 154 A 67 67 0 0 1 61 166 M 38 144 A 67 67 0 0 1 39 58"
        fill="none"
        stroke="#fffbeb"
        strokeOpacity="0.62"
        strokeWidth="1.8"
        strokeDasharray="3.5 5"
        strokeLinecap="round"
      />

      {/* Dynamic Sweeping Dorsal Fin Spines (Flame Crest Ridges) */}
      <path
        d="M 150 40 L 164 31 L 158 47 M 172 64 L 188 59 L 179 75 M 181 97 L 196 98 L 182 110 M 175 132 L 188 141 L 171 146 M 153 164 L 161 178 L 143 173 M 119 183 L 122 196 L 107 186 M 80 183 L 76 196 L 67 181 M 44 166 L 34 177 L 34 159 M 20 134 L 7 139 L 16 122 M 16 96 L 3 93 L 16 83 M 28 60 L 18 49 L 34 49"
        fill={primaryHex}
        fillOpacity={active ? "0.95" : "0.85"}
        stroke="#07090e"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />

      {/* Front Cloud Scroll Overlapping Dragon Body for True Depth */}
      <path
        d="M 158 112 C 169 107 181 112 181 121 C 190 123 189 135 178 136 C 170 139 162 134 157 128 C 151 124 151 115 158 112 Z"
        fill={`url(#${cloudId})`}
        stroke={primaryHex}
        strokeOpacity="0.72"
        strokeWidth="1.2"
      />
      <path
        d="M 28 84 C 18 81 11 90 16 98 C 9 103 14 114 25 112 C 32 114 39 108 38 100 C 42 92 36 84 28 84 Z"
        fill={`url(#${cloudId})`}
        stroke={primaryHex}
        strokeOpacity="0.65"
        strokeWidth="1.1"
      />

      {/* Grasping Dragon Claws Clutching Pearl & Clouds */}
      <path
        d="M 156 76 L 142 71 L 136 79 M 154 81 L 139 83 M 153 86 L 142 93 M 47 148 L 57 137 L 66 141 M 52 152 L 64 149"
        fill="none"
        stroke="#fef9c3"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Flaming Tail Plume (Top-Left) */}
      <path
        d="M 53 34 C 41 18 25 18 16 28 C 28 26 36 31 38 38 C 26 35 16 41 14 52 C 25 47 36 49 44 55"
        fill={primaryHex}
        fillOpacity="0.94"
        stroke="#07090e"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Fierce Horned East Asian Dragon Head (Top-Right facing Spirit Pearl) */}
      <g>
        <path
          d="M 139 33 L 156 21 L 147 40 L 165 34 L 149 47"
          fill={accentHex}
          stroke="#07090e"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M 134 26 C 139 13 150 6 161 5 M 142 15 L 138 6 M 127 27 C 130 17 134 11 140 7"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M 138 29 C 129 20 116 20 105 26 L 112 31 L 119 29 L 124 35 L 133 33 Z"
          fill={`url(#${gradId})`}
          stroke="#07090e"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M 134 37 C 125 43 115 43 108 37 L 115 35 L 123 39 Z"
          fill={accentHex}
          stroke="#07090e"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <ellipse cx="123" cy="26.5" rx="2.7" ry="1.6" fill="#fef08a" />
        <circle cx="122.5" cy="26.5" r="1" fill="#dc2626" />
        <path
          d="M 109 26 C 97 16 88 22 81 17 M 110 31 C 99 34 91 43 82 39"
          fill="none"
          stroke="#fef3c7"
          strokeOpacity="0.92"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* Luminous Flaming Spirit Pearl at Top-Center */}
      <circle cx="92" cy="19" r="14" fill={`url(#${pearlId})`} opacity={active ? "1" : "0.82"} />
      <path
        d="M 92 5 C 96 10 99 13 95 18 M 90 8 C 86 12 86 16 90 19"
        fill="none"
        stroke="#fef08a"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="92"
        cy="19"
        r={active ? "5.2" : "4.5"}
        fill="#fffbeb"
        stroke={accentHex}
        strokeWidth="1.6"
      />
    </svg>
  );
};

export const ShrineHud: React.FC<ShrineHudProps> = ({
  hud,
  onStartNewRun,
  onAdvancePendingFloor,
  onOpenSanctuaryAfterClear,
  onRestartFloor,
  onTogglePause,
  onExitToMenu,
  onExitToStudio,
  onUpdateTestConfig,
  onRerollMaze,
  onSetLanguage,
  onSetAudio,
  onEquipSpecies,
  onEquipSubSpecies,
  onSetEvoPath,
  onToggleOath,
  onUnlockSpecies,
  onBuyUpgrade,
  onUpgradeSkillMastery,
  onUpgradeCard,
  onToggleCard,
  onSelectBlueprint,
  onPerformFusion,
  onExchangeEgg,
  onBuyBattlePack,
  onAscendWithPoints,
  onUnlockCombatSkill,
  onUpgradeCombatSkillWithEgg,
  onToggleEquipCombatSkill,
  onUnlockCharacter,
  onEquipCharacter,
  onUpgradeCharacterWithEgg,
  onBuyConsumable,
  onToggleEquipConsumable,
  onUnlockOrUpgradeRelic,
  onToggleEquipRelic,
  onResolveAltar,
  onTriggerLoadoutSkill,
  onUseConsumable,
  onToggleAmbientMusic,
  onSelectAmbientTrack,
  onToggleComicAutoPlay,
  onTriggerDash,
  onTriggerAttack,
  onTriggerWallBreach,
  onTriggerFrostNova,
  onTriggerSpiritFlare,
  onTriggerSkill,
  onTriggerUltimate,
  onTriggerDecoy,
  onToggleLight,
  onWatchAd,
  onJoystickMove,
  onHoldRun,
  onHoldHide,
}) => {
  const lang = hud.sanctum.language;
  const t = SHRINE_UI_TEXT[lang];
  const equippedSpecies = getDragonSpeciesById(hud.sanctum.equippedSpeciesId);
  const equippedStar = getCompanionStarLevel(
    equippedSpecies.id,
    hud.sanctum.speciesStars
  );

  const [showStoryModal, setShowStoryModal] = useState(false);
  const [showInventoryBag, setShowInventoryBag] = useState(false);
  const [sanctuaryTab, setSanctuaryTab] = useState<SanctuaryTab | null>(null);
  const [showMenuSettings, setShowMenuSettings] = useState(false);

  useEffect(() => {
    if (hud.phase === "menu" && hud.sanctumOpenAfterClear) {
      setSanctuaryTab("upgrades");
    }
  }, [hud.phase, hud.sanctumOpenAfterClear]);

  useEffect(() => {
    if (!sanctuaryTab && !showStoryModal && !showInventoryBag) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showInventoryBag) setShowInventoryBag(false);
        else if (sanctuaryTab) setSanctuaryTab(null);
        else if (showStoryModal) setShowStoryModal(false);
      }
    };
    window.addEventListener("keydown", onEsc, true);
    return () => window.removeEventListener("keydown", onEsc, true);
  }, [sanctuaryTab, showStoryModal, showInventoryBag]);

  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joyPointerId = useRef<number | null>(null);

  const handleJoyUpdate = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.38;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxR, dist);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0.01 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0.01 ? Math.sin(angle) * clamped : 0;
    setJoyKnob({ x: kx, y: ky });
    onJoystickMove(kx / maxR, ky / maxR);
  };

  const resetJoy = () => {
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  const cameraLabel = (mode: CameraViewMode) =>
    mode === "top_down"
      ? t.cameraTopDown
      : mode === "standard"
        ? t.cameraStandard
        : mode === "wide"
          ? t.cameraWide
          : t.cameraTactical;

  const unlockedDragons = hud.sanctum.unlockedSpeciesIds
    .slice(0, 5)
    .map((id) => getDragonSpeciesById(id));

  // ================= 1. TITLE / SANCTUARY MENU OVERLAY (STREAMLINED + DRAGON VS ONI KEY ART) =================
  if (hud.phase === "menu") {
    const targetPreviewFloor = hud.pendingNextFloor ?? hud.testConfig.startFloor;
    const previewChapter = getChapterForFloor(targetPreviewFloor);
    const previewBiome = getMazeBiomeForFloor(targetPreviewFloor);
    const previewBiomeRule = getBiomePhysicsRule(previewBiome);
    const previewDualCombo = computeDualDragonCombo(
      hud.sanctum.equippedSpeciesId,
      hud.sanctum.subSpeciesId
    );
    const maxUnlockedFloor = Math.max(1, hud.sanctum.highestUnlockedFloor ?? 1);
    const hasSynergy = checkBiomeClanSynergy(equippedSpecies.clan, previewBiome);
    const activeOaths = hud.sanctum.activeOaths ?? [];

    const coreLoopGuide =
      lang === "vi"
        ? "1. Chọn Tướng & 4 Chiêu → 2. Phá Ấn Xanh & Nhặt Trứng 1/1 → 3. Chạy Cổng Torii & Diệt Boss"
        : lang === "ja"
          ? "1. 英雄とスキル準備 → 2. 青封印解除＆龍卵1/1 → 3. 鳥居脱出＆ボス決戦"
          : "1. Equip Samurai & Skills → 2. Shatter Blue Seals & Claim 1/1 Egg → 3. Escape Torii & Slay Boss";

    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-[#05070d] p-3 sm:p-5">
        {/* Razor-Sharp Full-Bleed Samurai & Dragon in Swirling Clouds Key Art Backdrop */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src={SAMURAI_TITLE_KEYART}
            alt="Shrine Of Wyrm Samurai and Dragon Key Art"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070d] via-[#05070d]/25 to-[#05070d]/55" />
        </div>

        {/* Top Utility Bar */}
        <div className="pointer-events-auto relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="eadf-hud flex flex-wrap items-center gap-2 px-3 py-1.5 text-xs font-bold">
            {onExitToStudio && (
              <button
                type="button"
                onClick={onExitToStudio}
                className="eadf-btn px-2.5 py-1 text-xs font-semibold"
              >
                {t.backToStudio}
              </button>
            )}
            <span className="text-amber-300 tabular-nums">
              🥚 {hud.sanctum.bankedEggs}
            </span>
            <span className="text-amber-500/40">·</span>
            <span className="text-sky-300 tabular-nums">
              ★ {(hud.sanctum.spiritPoints ?? 0).toLocaleString()}đ
            </span>
            {(hud.sanctum.starterPacks ?? 0) > 0 && (
              <>
                <span className="text-amber-500/40">·</span>
                <span className="text-purple-300 tabular-nums">
                  🎒 {hud.sanctum.starterPacks}
                </span>
              </>
            )}
            <span className="text-amber-500/40">·</span>
            <span className="text-emerald-300 tabular-nums">
              {lang === "vi"
                ? `Mở khóa: ${maxUnlockedFloor}F`
                : lang === "ja"
                  ? `解放: ${maxUnlockedFloor}層`
                  : `Unlocked: ${maxUnlockedFloor}F`}
            </span>
            {activeOaths.length > 0 && (
              <span className="text-[10px] font-black text-rose-300">
                🩸 {activeOaths.length} Oath (+{activeOaths.length} 🥚)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleAmbientMusic}
              className={`whitespace-nowrap px-2.5 py-1.5 text-xs font-bold ${
                hud.sanctum.ambientMusicEnabled ?? true
                  ? "eadf-btn-jade"
                  : "eadf-btn"
              }`}
              title={lang === "vi" ? "Nhạc thiền Á Đông thư giãn" : "Relaxing Ambient Music"}
            >
              {hud.sanctum.ambientMusicEnabled ?? true ? "🎵 Nhạc Bật" : "🔇 Tắt Nhạc"}
            </button>
            <select
              value={hud.sanctum.ambientTrackId ?? "rainy_temple"}
              onChange={(e) => onSelectAmbientTrack(e.target.value as AmbientTrackId)}
              aria-label={lang === "vi" ? "Chọn bài nhạc" : "Select Music Track"}
              className="eadf-select max-w-[155px] truncate px-2 py-1.5 text-xs font-bold"
            >
              {AMBIENT_TRACKS.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.name[lang]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onToggleComicAutoPlay}
              className={`whitespace-nowrap px-2.5 py-1.5 text-xs font-bold ${
                hud.sanctum.comicAutoPlay ?? true
                  ? "eadf-btn-gold"
                  : "eadf-btn"
              }`}
              title={lang === "vi" ? "Chế độ Truyện 2D tự động khi chơi" : "Auto 2D Comic Story"}
            >
              {hud.sanctum.comicAutoPlay ?? true ? "📖 Truyện 2D" : "📖 Tắt Truyện"}
            </button>
            <button
              type="button"
              onClick={() => setShowMenuSettings((prev) => !prev)}
              aria-expanded={showMenuSettings}
              className={`whitespace-nowrap px-2.5 py-1.5 text-xs font-bold ${
                showMenuSettings
                  ? "eadf-btn-crimson"
                  : "eadf-btn"
              }`}
              title={lang === "vi" ? "Cài đặt mê cung & Khế Ước Huyết Nguyệt" : "Maze Settings & Bloodmoon Oaths"}
            >
              ⚙ {lang === "vi" ? "Cài đặt & Khế Ước" : "Settings & Oaths"}
            </button>
            {/* EN JA VI Language Switcher Order */}
            <div className="eadf-hud flex items-center gap-0.5 p-0.5">
              {(["en", "ja", "vi"] as AppLanguage[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSetLanguage(code)}
                  className={`px-2 py-1 text-[11px] font-bold uppercase ${
                    lang === code
                      ? "eadf-btn-gold"
                      : "rounded-md text-amber-100/80 hover:bg-amber-950/50"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clear, Spacious Lower-Center Shrine Card (Keeps Upper Samurai & Dragon Keyart Crisp & Visible) */}
        <div className="eadf-panel pointer-events-auto relative z-10 mx-auto mt-auto mb-2 flex w-full max-w-2xl flex-col gap-2.5 p-3.5 sm:p-5">
          {/* Hero Title + 2D Samurai & Dragon Duo + Clear 3-Step Flow */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="relative flex shrink-0 items-center">
                <img
                  src={getCharacterPortraitUrl(hud.equippedCharacter.id)}
                  alt={hud.equippedCharacter.name}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-xl border border-sky-400/60 object-cover shadow-md sm:h-16 sm:w-16"
                />
                <div className="-ml-4 rounded-xl border border-amber-400/60 bg-[#090b10]/95 p-0.5 shadow-lg">
                  <DragonCompanionArtwork
                    species={equippedSpecies}
                    star={equippedStar}
                    size={54}
                  />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="eadf-display text-2xl font-black tracking-wide text-amber-50 sm:text-3xl">
                  {t.titleMain}
                </h1>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] font-bold text-amber-300">
                  <span>{hud.equippedCharacter.name} Lv.{hud.equippedCharacter.level}</span>
                  <span>·</span>
                  <span>
                    {equippedSpecies.companionName[lang]} ({equippedStar}★ {getDragonEvolutionName(equippedStar, lang)})
                  </span>
                  {previewDualCombo && (
                    <>
                      <span>·</span>
                      <span className="text-yellow-200">✦ {previewDualCombo.name[lang]}</span>
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-[10.5px] font-bold text-cyan-200/95">
                  ⚔ {hud.characterArchetypeLabel}
                </p>
                <p className="mt-0.5 text-[11px]">
                  <span className="font-bold text-emerald-300">
                    {previewBiome.name[lang]} ({previewBiomeRule.label[lang]})
                  </span>
                  {hasSynergy ? (
                    <span className="font-extrabold text-amber-300">
                      {" "}· ⚡ {lang === "vi" ? "Cộng Hưởng +20% Boss" : "Biome Synergy +20%"}
                    </span>
                  ) : (
                    <span className="text-slate-300"> · {previewBiomeRule.summary[lang]}</span>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInventoryBag(true)}
              className="eadf-btn-azure group relative shrink-0 overflow-hidden px-3.5 py-2.5 text-xs font-black tracking-wide"
            >
              <ButtonArtLayer
                artKey="inventory"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#06182c]/78 via-[#0a2342]/45 to-[#06182c]/30"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi"
                  ? "🎒 Túi Đồ & Kho Báu"
                  : lang === "ja"
                    ? "🎒 戦利品＆倉庫"
                    : "🎒 Bag & Vault"}
              </span>
            </button>
          </div>

          {/* Beginner-Friendly 3-Step Core Loop Summary */}
          <div className="eadf-card border-amber-500/30 px-3 py-1.5 text-center text-[11px] font-semibold text-amber-100/90">
            {coreLoopGuide}
          </div>

          {/* Pending Next Floor Alert */}
          {hud.pendingNextFloor !== null && (
            <button
              type="button"
              onClick={onAdvancePendingFloor}
              className="eadf-btn-jade group relative w-full overflow-hidden py-3 text-sm font-black uppercase tracking-wider"
            >
              <ButtonArtLayer
                artKey="continue_run"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#042b20]/78 via-[#064e3b]/48 to-[#042b20]/30"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {t.pendingBtn} ({hud.pendingNextFloor}F)
              </span>
            </button>
          )}

          {/* Floor Selector + Primary Play CTA */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div className="eadf-card flex items-center justify-between px-3 py-2 text-xs sm:w-44">
              <button
                type="button"
                disabled={hud.testConfig.startFloor <= 1}
                onClick={() =>
                  onUpdateTestConfig({
                    startFloor: Math.max(1, hud.testConfig.startFloor - 1),
                  })
                }
                aria-label="Previous floor"
                className="eadf-btn px-2.5 py-1 font-black"
              >
                −
              </button>
              <div className="text-center">
                <span className="block text-[9px] font-semibold text-amber-200/80">
                  {t.startFloorLabel} (1–{maxUnlockedFloor}F)
                </span>
                <span className="eadf-display text-sm font-black text-amber-100 tabular-nums">
                  {hud.testConfig.startFloor}F
                </span>
              </div>
              <button
                type="button"
                disabled={hud.testConfig.startFloor >= maxUnlockedFloor}
                onClick={() =>
                  onUpdateTestConfig({
                    startFloor: Math.min(
                      maxUnlockedFloor,
                      hud.testConfig.startFloor + 1
                    ),
                  })
                }
                aria-label="Next unlocked floor"
                title={
                  lang === "vi"
                    ? "Qua tầng hiện tại để mở khóa tầng tiếp theo"
                    : "Clear current floor to unlock the next floor"
                }
                className="eadf-btn px-2.5 py-1 font-black"
              >
                {hud.testConfig.startFloor >= maxUnlockedFloor ? "🔒" : "+"}
              </button>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={() => onStartNewRun(hud.testConfig.startFloor)}
              className="eadf-btn-gold group relative flex-1 overflow-hidden py-3.5 text-sm font-black uppercase tracking-wider text-amber-50"
            >
              <ButtonArtLayer
                artKey="start_run"
                imgOpacityClass="opacity-95"
                scrimClass="from-[#3f1903]/76 via-[#713f12]/42 to-[#3f1903]/30"
              />
              <span className="relative z-10 text-amber-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                ⚔ {t.startBtn} ({hud.testConfig.startFloor}F)
              </span>
            </button>

            {maxUnlockedFloor > 1 && hud.pendingNextFloor === null && (
              <button
                type="button"
                onClick={() => onStartNewRun(maxUnlockedFloor)}
                className="eadf-btn-jade group relative overflow-hidden px-4 py-3 text-xs font-extrabold uppercase tracking-wide"
              >
                <ButtonArtLayer
                  artKey="continue_run"
                  imgOpacityClass="opacity-90"
                  scrimClass="from-[#042b20]/78 via-[#064e3b]/48 to-[#042b20]/30"
                />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                  {t.continueBtn} {maxUnlockedFloor}F
                </span>
              </button>
            )}
          </div>

          {/* Maze Architecture Blueprint + Floor Mode + Reroll Seed + Maze Cards Deck Strip */}
          <div className="eadf-card flex flex-col gap-1.5 p-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                aria-label="Floor Mode"
                value={hud.testConfig.preferredFloorMode ?? "auto"}
                onChange={(e) =>
                  onUpdateTestConfig({
                    preferredFloorMode: e.target.value as "auto" | FloorMode,
                  })
                }
                className="eadf-select min-w-0 flex-1 px-2 py-1.5 text-[11px] font-bold text-amber-200"
              >
                <option value="auto">
                  {lang === "vi"
                    ? "🎲 Chế độ Tầng: Luân Phiên 5 Kiểu"
                    : lang === "ja"
                      ? "🎲 階層モード: 5種ローテーション"
                      : "🎲 Floor Mode: 5-Mode Cycle"}
                </option>
                {FLOOR_MODE_ORDER.map((mode) => (
                  <option key={mode} value={mode}>
                    {FLOOR_MODE_SPECS[mode].name[lang]}
                  </option>
                ))}
              </select>
              <select
                aria-label="Maze Blueprint"
                value={hud.testConfig.mazeBlueprint}
                onChange={(e) => onSelectBlueprint(e.target.value as MazeBlueprintId)}
                className="eadf-select min-w-0 flex-1 px-2 py-1.5 text-[11px] font-bold"
              >
                {MAZE_BLUEPRINTS.map((bp) => (
                  <option key={bp.id} value={bp.id}>
                    {bp.name[lang]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={onRerollMaze}
                title={lang === "vi" ? "Đổi cốt & bản đồ mê cung mới" : "Generate a fresh maze layout"}
                className="eadf-btn group relative shrink-0 overflow-hidden px-3 py-1.5 text-[11px] font-black text-amber-100"
              >
                <ButtonArtLayer artKey="reroll" imgOpacityClass="opacity-85" />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                  🔀 {lang === "vi" ? "Đổi Bản Đồ" : "New Map"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSanctuaryTab("cards")}
                className="eadf-btn-azure group relative shrink-0 overflow-hidden px-3 py-1.5 text-[11px] font-black"
              >
                <ButtonArtLayer
                  artKey="cards"
                  imgOpacityClass="opacity-85"
                  scrimClass="from-[#06182c]/78 via-[#0a2342]/45 to-[#06182c]/30"
                />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                  🃏 {lang === "vi" ? `Thẻ (${hud.equippedCards.length}/3)` : `Cards (${hud.equippedCards.length}/3)`}
                </span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-200">
              <span className="font-black text-amber-300">{hud.floorModeLabel}</span>
              <span className="text-amber-500/40">·</span>
              <span className="text-slate-300">{hud.floorModeHint}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-200">
              <span className="font-bold text-emerald-300">
                {getMazeBlueprintSpec(hud.blueprintUsed).name[lang]}
              </span>
              <span className="text-amber-500/40">·</span>
              <span className="text-cyan-200">
                {hud.equippedCards.length > 0
                  ? hud.equippedCards
                      .map((id) => {
                        const sp = MAZE_CARD_SPECS.find((c) => c.id === id);
                        const lv = getMazeCardLevel(id, hud.sanctum.cardLevels);
                        return `${sp?.name[lang] ?? id} Lv.${lv}`;
                      })
                      .join(" · ")
                  : lang === "vi"
                    ? "Chưa gắn Thẻ Mê Cung (bấm nút Thẻ để gắn)"
                    : "No Maze Cards equipped"}
              </span>
            </div>
          </div>

          {/* 6-Button Sanctuary Dock (Crisp 2D Dark Fantasy Painted Artwork Backdrops) */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setSanctuaryTab("skills100")}
              className="eadf-btn-crimson group relative overflow-hidden whitespace-nowrap px-2.5 py-2.5 text-[11px] font-extrabold sm:text-xs"
            >
              <ButtonArtLayer
                artKey="skills100"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#3b0712]/78 via-[#450a0a]/45 to-[#1f0409]/30"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi"
                  ? `⚔ 100 Chiêu (${hud.loadoutSkills.length}/4)`
                  : lang === "ja"
                    ? `⚔ 100スキル (${hud.loadoutSkills.length}/4)`
                    : `⚔ 100 Skills (${hud.loadoutSkills.length}/4)`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSanctuaryTab("heroes_items")}
              className="eadf-btn-azure group relative overflow-hidden whitespace-nowrap px-2.5 py-2.5 text-[11px] font-extrabold sm:text-xs"
            >
              <ButtonArtLayer
                artKey="heroes_items"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#081b33]/78 via-[#0c2647]/45 to-[#071121]/30"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi" ? "🎭 Tướng & Đồ" : lang === "ja" ? "🎭 英雄と道具" : "🎭 Heroes & Gear"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSanctuaryTab("upgrades")}
              className="eadf-btn group relative overflow-hidden whitespace-nowrap px-2.5 py-2.5 text-[11px] font-extrabold text-amber-100 sm:text-xs"
            >
              <ButtonArtLayer artKey="upgrades" imgOpacityClass="opacity-90" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi"
                  ? `⚡ Thánh Địa (${hud.sanctum.unlockedSpeciesIds.length}/100)`
                  : lang === "ja"
                    ? `⚡ 聖域 (${hud.sanctum.unlockedSpeciesIds.length}/100)`
                    : `⚡ Sanctum (${hud.sanctum.unlockedSpeciesIds.length}/100)`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSanctuaryTab("skills")}
              className="eadf-btn group relative overflow-hidden whitespace-nowrap px-2.5 py-2 text-[11px] font-extrabold text-orange-100 sm:text-xs"
            >
              <ButtonArtLayer artKey="wyrm_skills" imgOpacityClass="opacity-90" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi" ? "🐉 Chiêu Rồng (12)" : "🐉 Wyrm Skills (12)"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSanctuaryTab("fusion")}
              className="eadf-btn-violet group relative overflow-hidden whitespace-nowrap px-2.5 py-2 text-[11px] font-extrabold sm:text-xs"
            >
              <ButtonArtLayer
                artKey="fusion"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#240a3d]/78 via-[#3b0764]/45 to-[#140724]/30"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi"
                  ? "🔮 Kết Hợp Trứng"
                  : lang === "ja"
                    ? "🔮 龍卵合成"
                    : "🔮 Egg Fusion"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowStoryModal(true)}
              className="eadf-btn-jade group relative overflow-hidden whitespace-nowrap px-2.5 py-2 text-[11px] font-extrabold sm:text-xs"
            >
              <ButtonArtLayer
                artKey="story"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#042b20]/78 via-[#064e3b]/45 to-[#051b15]/30"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {lang === "vi"
                  ? "📖 Truyện & Hướng Dẫn"
                  : lang === "ja"
                    ? "📖 物語・攻略"
                    : "📖 Story & Guide"}
              </span>
            </button>
          </div>

          {/* Spacious 4-Slot Equipped Loadout Skills (Painted Art Inside Each Slot, Untruncated Names) */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {hud.loadoutSkills.map((sk, idx) => (
              <button
                key={sk.id}
                type="button"
                onClick={() => setSanctuaryTab("skills100")}
                title={`${sk.name} (Lv.${sk.level})`}
                className="eadf-btn group relative flex min-h-[44px] items-center gap-2 overflow-hidden px-2.5 py-1.5 text-left"
              >
                <img
                  src={getCombatSkill2DGraphicUrl(getCombatSkillSpec(sk.id), sk.level)}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85 transition-transform duration-300 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060912]/88 via-[#080d1a]/62 to-[#060912]/35" />
                <span className="relative z-10 min-w-0 text-[11px] font-black leading-tight text-amber-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                  [{idx + 1}] {sk.name}
                </span>
              </button>
            ))}
          </div>

          {/* Unlocked Dragon Quick Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {unlockedDragons.map((sp) => {
              const equipped = hud.sanctum.equippedSpeciesId === sp.id;
              const star = getCompanionStarLevel(sp.id, hud.sanctum.speciesStars);
              const spSyn = checkBiomeClanSynergy(sp.clan, previewBiome);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onEquipSpecies(sp.id)}
                  className={`flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-left ${
                    equipped ? "eadf-btn-gold" : "eadf-btn"
                  }`}
                >
                  <DragonCompanionArtwork species={sp} star={star} size={28} />
                  <div>
                    <p className={`text-[10.5px] font-extrabold ${equipped ? "text-slate-950" : "text-white"}`}>
                      {sp.companionName[lang]}
                    </p>
                    <p className={`text-[9.5px] font-bold ${equipped ? "text-amber-950" : "text-amber-300"}`}>
                      #{String(sp.index).padStart(3, "0")} · {star}★
                      {spSyn ? " ⚡" : ""}
                    </p>
                  </div>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSanctuaryTab("codex")}
              className="eadf-btn-jade shrink-0 px-3 py-2 text-[10.5px] font-extrabold"
            >
              {lang === "vi" ? "100 Trứng →" : "All 100 →"}
            </button>
          </div>

          {/* Expandable Settings & Ad Perks Drawer (Larger, Comfortable Touch Targets) */}
          {showMenuSettings && (
            <div className="space-y-3 border-t border-amber-500/25 pt-3">
              <div className="grid gap-2.5 text-xs sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-amber-100/80">
                  <span>{t.mazeSizeLabel}</span>
                  <select
                    value={hud.testConfig.mazeSizeMode}
                    onChange={(e) =>
                      onUpdateTestConfig({
                        mazeSizeMode: e.target.value as MazeSizeMode,
                      })
                    }
                    className="eadf-select min-h-[42px] px-3 py-2 text-xs font-bold"
                  >
                    <option value="auto">{t.mazeAuto}</option>
                    <option value="medium_51">{t.mazeMedium}</option>
                    <option value="mega_100">{t.mazeMega}</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-semibold text-amber-100/80">
                  <span>{t.cameraViewLabel}</span>
                  <select
                    value={hud.testConfig.cameraViewMode}
                    onChange={(e) =>
                      onUpdateTestConfig({
                        cameraViewMode: e.target.value as CameraViewMode,
                      })
                    }
                    className="eadf-select min-h-[42px] px-3 py-2 text-xs font-bold"
                  >
                    <option value="top_down">{t.cameraTopDown}</option>
                    <option value="standard">{t.cameraStandard}</option>
                    <option value="wide">{t.cameraWide}</option>
                    <option value="tactical">{t.cameraTactical}</option>
                  </select>
                </label>
              </div>

              {/* Bloodmoon Risk/Reward Oaths with 2D Painted Artwork Inside */}
              <div className="space-y-2 border-t border-amber-500/25 pt-2.5">
                <p className="eadf-display text-xs font-black uppercase tracking-wider text-rose-300">
                  {lang === "vi"
                    ? "Khế Ước Huyết Nguyệt (Tăng Độ Khó = Thêm Trứng Kho)"
                    : "Bloodmoon Oaths (Extra Challenge = +Bonus Eggs)"}
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {BLOODMOON_OATHS.map((oath) => {
                    const active = activeOaths.includes(oath.id);
                    const artKey: ButtonBackdropKey =
                      oath.id === "dim_lantern"
                        ? "oath_dim_lantern"
                        : oath.id === "fragile_ward"
                          ? "oath_silent_bell"
                          : "oath_swift_shadows";
                    return (
                      <button
                        key={oath.id}
                        type="button"
                        onClick={() => onToggleOath(oath.id)}
                        className={`group relative min-h-[84px] overflow-hidden px-3 py-2.5 text-left transition-all ${
                          active
                            ? "eadf-btn-crimson ring-2 ring-amber-400/80"
                            : "eadf-btn hover:ring-1 hover:ring-rose-400/50"
                        }`}
                      >
                        <ButtonArtLayer
                          artKey={artKey}
                          imgOpacityClass={active ? "opacity-65" : "opacity-45"}
                          scrimClass={
                            active
                              ? "from-[#2d040e]/92 via-[#4c0519]/75 to-[#1f050b]/48"
                              : "from-[#070911]/92 via-[#090d18]/80 to-[#070911]/52"
                          }
                        />
                        <div className="relative z-10">
                          <p className="text-xs font-black text-amber-50 drop-shadow">
                            {active ? "✓ " : ""}
                            {oath.name[lang]}
                          </p>
                          <p className="mt-1 text-[11px] font-medium leading-snug text-amber-100/90 drop-shadow">
                            {oath.desc[lang]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onWatchAd("pre_run_blessing")}
                  className={`group relative min-h-[46px] overflow-hidden px-3 py-2.5 text-xs font-extrabold ${
                    hud.hasPreRunBlessing ? "eadf-btn-jade" : "eadf-btn-gold text-amber-50"
                  }`}
                >
                  <ButtonArtLayer
                    artKey="blessing"
                    imgOpacityClass="opacity-55"
                    scrimClass={
                      hud.hasPreRunBlessing
                        ? "from-[#042b20]/90 via-[#064e3b]/72 to-[#042b20]/55"
                        : "from-[#451a03]/88 via-[#78350f]/70 to-[#451a03]/50"
                    }
                  />
                  <span className="relative z-10 drop-shadow">
                    {hud.hasPreRunBlessing ? "✓ +1 Bùa & Radar Sẵn Sàng" : t.preRunBlessingBtn}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onWatchAd("mystery_egg")}
                  className="eadf-btn-azure group relative min-h-[46px] overflow-hidden px-3 py-2.5 text-xs font-extrabold"
                >
                  <ButtonArtLayer
                    artKey="mystery_egg"
                    imgOpacityClass="opacity-55"
                    scrimClass="from-[#081b33]/90 via-[#0c2647]/72 to-[#071121]/52"
                  />
                  <span className="relative z-10 drop-shadow">{t.mysteryEggBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Clean Borderless Bottom Control Hint */}
        <p className="pointer-events-none relative z-10 mx-auto text-center text-[11px] font-medium text-slate-300 drop-shadow">
          <span className="hidden sm:inline">{t.controlDesktopHint}</span>
          <span className="sm:hidden">{t.controlMobileHint}</span>
        </p>

        {showStoryModal && (
          <StoryGuideModal
            language={lang}
            highestUnlockedFloor={maxUnlockedFloor}
            unlockedLoreChapters={hud.sanctum.unlockedLoreChapters ?? []}
            equippedSpeciesId={hud.sanctum.equippedSpeciesId}
            onClose={() => setShowStoryModal(false)}
          />
        )}

        {showInventoryBag && (
          <InventoryBagModal
            hud={hud}
            onClose={() => setShowInventoryBag(false)}
            onUseConsumable={onUseConsumable}
            onBuyConsumable={onBuyConsumable}
            onToggleEquipConsumable={onToggleEquipConsumable}
            onUnlockOrUpgradeRelic={onUnlockOrUpgradeRelic}
            onToggleEquipRelic={onToggleEquipRelic}
            onOpenSanctuaryTab={(nextTab) => {
              setShowInventoryBag(false);
              setSanctuaryTab(nextTab);
            }}
            onOpenStory={() => {
              setShowInventoryBag(false);
              setShowStoryModal(true);
            }}
          />
        )}

        {sanctuaryTab && (
          <SanctuaryModal
            sanctum={hud.sanctum}
            language={lang}
            selectedBlueprint={hud.testConfig.mazeBlueprint}
            initialTab={sanctuaryTab}
            onClose={() => setSanctuaryTab(null)}
            onBuyUpgrade={onBuyUpgrade}
            onUpgradeSkillMastery={onUpgradeSkillMastery}
            onUpgradeCard={onUpgradeCard}
            onToggleCard={onToggleCard}
            onSelectBlueprint={onSelectBlueprint}
            onEquipSpecies={onEquipSpecies}
            onEquipSubSpecies={onEquipSubSpecies}
            onSetEvoPath={onSetEvoPath}
            onUnlockSpecies={onUnlockSpecies}
            onPerformFusion={onPerformFusion}
            onExchangeEgg={onExchangeEgg}
            onBuyBattlePack={onBuyBattlePack}
            onAscendWithPoints={onAscendWithPoints}
            onUnlockCombatSkill={onUnlockCombatSkill}
            onUpgradeCombatSkillWithEgg={onUpgradeCombatSkillWithEgg}
            onToggleEquipCombatSkill={onToggleEquipCombatSkill}
            onUnlockCharacter={onUnlockCharacter}
            onEquipCharacter={onEquipCharacter}
            onUpgradeCharacterWithEgg={onUpgradeCharacterWithEgg}
            onBuyConsumable={onBuyConsumable}
            onToggleEquipConsumable={onToggleEquipConsumable}
            onUnlockOrUpgradeRelic={onUnlockOrUpgradeRelic}
            onToggleEquipRelic={onToggleEquipRelic}
          />
        )}
      </div>
    );
  }

  // ================= 2. CAUGHT / TIMEOUT GAMEOVER (ANIMATED DEFEAT DIAGRAM) =================
  if (hud.phase === "caught" || hud.phase === "timeout") {
    const isTimeout = hud.phase === "timeout";
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06080d]/95 p-3 sm:p-4">
        <div className="eadf-panel max-h-[95vh] w-full max-w-lg overflow-y-auto p-4 text-center sm:p-5">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-rose-400">
            {hud.floor}F · {hud.biome.name[lang]} · {hud.floorModeLabel}
          </p>
          <h2 className="eadf-display mt-1 text-xl font-black text-amber-50 sm:text-2xl">
            {isTimeout ? t.timeoutTitle : t.caughtTitle}
          </h2>

          <div className="mt-3">
            <DefeatVisualCard
              isTimeout={isTimeout}
              caughtBy={hud.caughtBy}
              floorMode={hud.floorMode}
              language={lang}
              sealsBroken={hud.sealsBroken}
              sealsTotal={hud.sealsTotal}
              greedChestsOpened={hud.greedChestsOpened}
              greedChestsTotal={hud.greedChestsTotal}
              talismans={hud.talismans}
              fuel01={hud.fuel01}
            />
          </div>

          <div className="eadf-card mt-3 grid grid-cols-3 gap-2 p-2.5 text-xs">
            <div>
              <p className="text-[10px] text-slate-400">{t.floorLabel}</p>
              <p className="text-base font-black tabular-nums text-white">{hud.floor}F</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">{t.scoreLabel}</p>
              <p className="text-base font-black tabular-nums text-amber-300">{hud.score}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">UNLOCKED</p>
              <p className="text-base font-black tabular-nums text-emerald-300">
                {hud.sanctum.highestUnlockedFloor}F
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onWatchAd("revive")}
              className="eadf-btn-jade w-full py-3 text-sm font-black uppercase tracking-wider"
            >
              {t.reviveAdBtn}
            </button>
            <button
              type="button"
              onClick={() => onWatchAd("rescue_eggs")}
              className="eadf-btn-gold w-full py-2.5 text-xs font-black uppercase tracking-wide"
            >
              {t.rescueEggsAdBtn}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-start="true"
                onClick={() => onStartNewRun(1)}
                className="eadf-btn-crimson py-2.5 text-xs font-black uppercase tracking-wider"
              >
                {t.retryFloorOne}
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="eadf-btn py-2.5 text-xs font-bold"
              >
                {t.exitMenuBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= 3. FLOOR CLEAR SUMMARY =================
  if (hud.phase === "floor_clear") {
    const nextFloor = hud.pendingNextFloor ?? hud.floor + 1;
    const nextBiome = getMazeBiomeForFloor(nextFloor);
    const clearHeadline = hud.lastBossWon
      ? t.sanctuaryWinSub
      : hud.hadBossOnFloor
        ? t.sanctuaryLoseSub
        : lang === "vi"
          ? "Vượt ải thành công! Cổng Torii đã mở đường sang tầng mới."
          : lang === "ja"
            ? "階層突破成功！緑の鳥居から次の階層へ進めます。"
            : "Floor cleared! Emerald Torii unlocked the path forward.";
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06080d]/95 p-3 sm:p-5">
        <div className="eadf-panel flex max-h-[95vh] w-full max-w-xl flex-col gap-3.5 overflow-y-auto p-5">
          {/* Dawn Victory Banner */}
          <div className="eadf-card relative h-28 overflow-hidden">
            <img
              src={shrineDawnVictoryArt}
              alt="Sanctuary Dawn Clear"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090b10] via-[#090b10]/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                  {hud.floor}F COMPLETE · MỞ KHÓA TẦNG {nextFloor}F
                </p>
                <h2 className="eadf-display text-lg font-black text-white sm:text-xl">
                  {clearHeadline}
                </h2>
                <p className="text-xs font-semibold text-sky-300">
                  {nextFloor}F: {nextBiome.name[lang]}
                </p>
              </div>
              <div className="eadf-hud px-3 py-1.5 text-right">
                <p className="text-[10px] font-bold text-amber-200/70">
                  {t.eggsBankLabel}
                </p>
                <p className="text-base font-black text-amber-300 tabular-nums">
                  {hud.sanctum.bankedEggs}
                </p>
              </div>
            </div>
          </div>

          <div className="eadf-card grid grid-cols-3 gap-2 p-3 text-center text-xs">
            <div>
              <p className="text-[10px] text-slate-400">{t.scoreLabel}</p>
              <p className="font-black text-amber-300 tabular-nums">
                {hud.score}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">
                {equippedSpecies.companionName[lang]}
              </p>
              <p className="font-black text-emerald-300">
                {equippedStar}★ ({getDragonEvolutionName(equippedStar, lang)})
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">BOUNTY</p>
              <p
                className={`font-black ${
                  hud.bounty.completed ? "text-emerald-300" : "text-slate-400"
                }`}
              >
                {hud.bounty.completed ? "+1 Egg ✓" : "—"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onWatchAd("double_clear")}
            className="eadf-btn-gold w-full py-3 text-xs font-black uppercase tracking-wider"
          >
            {t.doubleClearAdBtn}
          </button>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onAdvancePendingFloor}
              className="eadf-btn-jade flex-1 py-3.5 text-sm font-black uppercase tracking-wider"
            >
              {t.nextFloorBtn} ({nextFloor}F)
            </button>
            <button
              type="button"
              onClick={onOpenSanctuaryAfterClear}
              className="eadf-btn-violet px-4 py-3.5 text-xs font-black uppercase tracking-wide"
            >
              {t.openSanctuaryBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ================= 4. IN-GAME HUD + PAUSE + ALTAR =================
  const sealsLeft = Math.max(0, hud.sealsTotal - hud.sealsBroken);
  const questLine =
    hud.floorMode === "boss_arena" && hud.realtimeBoss?.active && !hud.realtimeBoss.defeated
      ? lang === "vi"
        ? `Diệt Boss 3D: ${hud.realtimeBoss.name}`
        : `Slay 3D Boss: ${hud.realtimeBoss.name}`
      : hud.floorMode === "survival_arena" && !hud.isCrimsonPhase
        ? lang === "vi"
          ? `Sinh Tồn: ${Math.ceil(hud.survivalTimer)}s / ${hud.survivalTotal}s`
          : `Survive: ${Math.ceil(hud.survivalTimer)}s / ${hud.survivalTotal}s`
        : hud.floorMode === "collapse_chase"
          ? lang === "vi"
            ? `Chạy Vực Sập: ${Math.ceil(hud.collapseTimer)}s · ${Math.round(hud.collapseProgress01 * 100)}%`
            : `Outrun Collapse: ${Math.ceil(hud.collapseTimer)}s · ${Math.round(hud.collapseProgress01 * 100)}%`
          : hud.floorMode === "greed_vault"
            ? lang === "vi"
              ? `Rương Tham Lam ${hud.greedChestsOpened}/${hud.greedChestsTotal} · Cuồng Nộ ${hud.greedStacks}`
              : `Vault Chests ${hud.greedChestsOpened}/${hud.greedChestsTotal} · Frenzy ${hud.greedStacks}`
            : hud.isCrimsonPhase
              ? t.questEscapeTorii
              : t.questBreakSeals.replace("{n}", String(sealsLeft));

  const nextCameraMode =
    CAMERA_MODES[
      (CAMERA_MODES.indexOf(hud.testConfig.cameraViewMode) + 1) %
        CAMERA_MODES.length
    ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {(hud.isCrimsonPhase || hud.danger01 > 0.35 || hud.inAlcove) && (
        <div
          className="pointer-events-none fixed inset-0 transition-opacity duration-300"
          style={{
            boxShadow: hud.inAlcove
              ? "inset 0 0 95px rgba(16, 185, 129, 0.36)"
              : `inset 0 0 ${hud.isCrimsonPhase ? 120 : 80}px rgba(225, 29, 72, ${Math.max(
                  hud.isCrimsonPhase ? 0.28 : 0,
                  hud.danger01 * 0.45
                )})`,
          }}
        />
      )}

      {/* IN-WORLD PROJECTED ENEMY HP BARS & FLOATING DAMAGE NUMBERS */}
      {(hud.phase === "playing_seals" || hud.phase === "playing_escape") && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {hud.projectedEnemies
            .filter((en) => en.role !== "boss")
            .map((en) => {
              const hpPct = Math.max(0, Math.min(100, (en.hp / Math.max(1, en.maxHp)) * 100));
              return (
                <div
                  key={en.id}
                  className="absolute -translate-x-1/2 -translate-y-full"
                  style={{ left: `${en.xPct}%`, top: `${en.yPct}%` }}
                >
                  <div className="mb-0.5 flex items-center justify-center gap-1 text-[9px] font-black drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                    {en.frozen && <span className="text-cyan-300">❄</span>}
                    {en.burning && <span className="text-orange-400">🔥</span>}
                    <span className="tabular-nums text-slate-100">{Math.ceil(en.hp)}</span>
                  </div>
                  <div className="h-1.5 w-12 overflow-hidden rounded-sm border border-black/80 bg-slate-950/90 shadow">
                    <div
                      className={`h-full transition-all duration-75 ${
                        en.frozen
                          ? "bg-cyan-400"
                          : en.role === "witch"
                            ? "bg-purple-500"
                            : en.role === "shadow"
                              ? "bg-sky-400"
                              : "bg-rose-500"
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                </div>
              );
            })}

          {hud.projectedPopups.map((pop) => {
            const colorClass =
              pop.kind === "crit"
                ? "text-yellow-300 text-base sm:text-lg"
                : pop.kind === "steam"
                  ? "text-orange-300 text-sm sm:text-base"
                  : pop.kind === "fire"
                    ? "text-orange-400 text-xs sm:text-sm"
                    : pop.kind === "frost"
                      ? "text-cyan-300 text-xs sm:text-sm"
                      : pop.kind === "thunder"
                        ? "text-sky-300 text-xs sm:text-sm"
                        : pop.kind === "armor"
                          ? "text-slate-100 text-xs sm:text-sm"
                          : pop.kind === "heal"
                            ? "text-emerald-300 text-xs sm:text-sm"
                            : "text-amber-50 text-xs sm:text-sm";
            return (
              <div
                key={pop.id}
                className={`absolute -translate-x-1/2 -translate-y-1/2 font-black tabular-nums tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)] ${colorClass}`}
                style={{
                  left: `${pop.xPct}%`,
                  top: `${pop.yPct}%`,
                  opacity: pop.alpha,
                }}
              >
                {pop.kind === "heal" ? `+${pop.amount}` : pop.amount}
                {pop.kind === "crit" ? "!" : ""}
                {pop.kind === "armor" ? " 🛡" : ""}
              </div>
            );
          })}
        </div>
      )}

      {/* DRAGON / ONI / WITCH / SHADOW / BLOODMOON / ULTIMATE CUT-IN FLASH BANNER */}
      {hud.cutinEvent && (
        <div
          key={hud.cutinEvent.seq}
          className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-3 sm:top-20"
        >
          <div
            className={`relative h-20 w-full max-w-md overflow-hidden rounded-xl border-2 shadow-2xl transition-transform duration-200 sm:h-24 ${
              hud.cutinEvent.kind === "dragon"
                ? "border-amber-400 bg-[#090b12]"
                : hud.cutinEvent.kind === "ultimate"
                  ? "border-purple-300 bg-[#140724] shadow-purple-500/40"
                  : hud.cutinEvent.kind === "bloodmoon"
                    ? "border-rose-400 bg-[#1c040a] shadow-rose-500/40"
                    : hud.cutinEvent.kind === "witch"
                      ? "border-purple-400 bg-[#14091d]"
                      : hud.cutinEvent.kind === "shadow"
                        ? "border-cyan-400 bg-[#07131a]"
                        : "border-rose-500 bg-[#14070b]"
            }`}
          >
            <img
              src={
                hud.cutinEvent.kind === "dragon" || hud.cutinEvent.kind === "ultimate"
                  ? dragonCutinArt
                  : hud.cutinEvent.kind === "bloodmoon"
                    ? BLOODMOON_AWAKENING_ART
                    : hud.cutinEvent.kind === "witch"
                      ? witchCutinArt
                      : hud.cutinEvent.kind === "shadow"
                        ? shadowCutinArt
                        : oniCutinArt
              }
              alt={hud.cutinEvent.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-95"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#06080f]/92 via-[#06080f]/48 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex flex-col justify-center px-4">
              <p
                className={`text-xs font-black uppercase tracking-[0.2em] ${
                  hud.cutinEvent.kind === "dragon"
                    ? "text-amber-300"
                    : hud.cutinEvent.kind === "ultimate"
                      ? "text-purple-200"
                      : hud.cutinEvent.kind === "bloodmoon"
                        ? "text-rose-300"
                        : hud.cutinEvent.kind === "witch"
                          ? "text-purple-300"
                          : hud.cutinEvent.kind === "shadow"
                            ? "text-cyan-300"
                            : "text-rose-400"
                }`}
              >
                {hud.cutinEvent.title}
              </p>
              <p className="text-sm font-black text-white drop-shadow sm:text-base">
                {hud.cutinEvent.subtitle}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-1 sm:gap-2">
        {/* Top-Left: Carved Obsidian HUD Cluster */}
        <div className="eadf-hud pointer-events-auto flex min-w-0 max-w-[144px] flex-col gap-0.5 px-2 py-1.5 text-[10px] sm:max-w-[260px] sm:gap-1 sm:px-2.5 sm:py-2 sm:text-[11px]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate font-black text-amber-300">
              {hud.floor}F · {hud.biome.name[lang]}
            </span>
            <span className="hidden shrink-0 text-[10px] font-bold text-amber-200/60 sm:inline">
              {hud.mazeDimensions}
            </span>
          </div>

          <p className="hidden truncate text-[9.5px] font-semibold text-amber-200/90 sm:block">
            {hud.floorModeLabel} · {hud.equippedCharacter.name} Lv.{hud.equippedCharacter.level}
          </p>

          <p
            className={`truncate font-extrabold ${
              hud.isCrimsonPhase ? "text-rose-300" : "text-sky-300"
            }`}
          >
            {questLine}
          </p>

          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-bold sm:gap-x-2 sm:text-[11px]">
            <span
              className={`tabular-nums ${
                hud.talismans > 0 ? "text-emerald-300" : "text-rose-400 font-black"
              }`}
              title={
                lang === "vi"
                  ? "Bùa Hộ Thân chặn 1 đòn chí mạng (0 Bùa = trúng đòn sẽ thua!)"
                  : "Talismans block 1 lethal hit (0 = next hit defeats you)"
              }
            >
              {hud.talismans > 0
                ? `🛡 ${hud.talismans} ${lang === "vi" ? "Bùa" : "Shield"}`
                : `⚠ 0 ${lang === "vi" ? "Bùa (Nguy!)" : "Shield!"}`}
            </span>
            <span className="text-amber-500/40">·</span>
            <span className="text-amber-300 tabular-nums">🪙 {hud.runGold}</span>
            <span className="text-amber-500/40">·</span>
            <span className="text-rose-300 tabular-nums">☠ {hud.runKills}</span>
            <span className="text-amber-500/40">·</span>
            <span className={hud.floorEggCollected ? "text-yellow-300" : "text-slate-300"}>
              {hud.floorEggCollected ? "🥚 1/1" : "🥚 0/1"}
            </span>
            <span className="text-amber-500/40">·</span>
            <span className="text-sky-300 tabular-nums">★ {hud.score}</span>
          </div>

          <p
            className={`truncate border-t border-amber-500/20 pt-0.5 text-[9.5px] sm:pt-1 sm:text-[10px] ${
              hud.bounty.completed
                ? "font-bold text-emerald-400"
                : hud.bounty.failed
                  ? "line-through text-slate-500"
                  : "text-amber-100/80"
            }`}
          >
            {hud.bounty.title[lang]}
          </p>
        </div>

        {/* Top-Center: Timer, Compass & Real-Time 3D Boss HP / Armor Bar */}
        <div className="flex shrink-0 flex-col items-center gap-1">
          <div className="flex items-center gap-1.5">
            <div
              className={`px-2.5 py-0.5 text-center sm:px-3 sm:py-1 ${
                hud.timeRemaining < 25 ? "eadf-btn-crimson" : "eadf-hud"
              }`}
            >
              <span className="eadf-display text-xs font-black tabular-nums sm:text-sm">
                {formatClock(hud.timeRemaining)}
              </span>
            </div>

            <div className="eadf-hud flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold text-amber-100 sm:gap-2 sm:px-2.5 sm:py-1 sm:text-[11px]">
              <span
                className="inline-block text-emerald-400"
                style={{ transform: `rotate(${Math.round(hud.compassAngleDeg)}deg)` }}
              >
                ↑
              </span>
              <span className="tabular-nums">{Math.round(hud.compassDistM)}m</span>
              {hud.eggCompassDeg !== null && !hud.floorEggCollected && (
                <>
                  <span className="text-amber-500/40">|</span>
                  <span
                    className="inline-block text-yellow-300"
                    style={{ transform: `rotate(${Math.round(hud.eggCompassDeg)}deg)` }}
                  >
                    ◆
                  </span>
                </>
              )}
            </div>
          </div>

          {/* REAL-TIME 3D BOSS HP & ARMOR BAR */}
          {hud.realtimeBoss && hud.realtimeBoss.active && !hud.realtimeBoss.defeated && (
            <div className="eadf-hud mt-0.5 w-[210px] px-3 py-1.5 sm:w-[340px]">
              <div className="flex items-center justify-between gap-2 text-[10px] font-black sm:text-xs">
                <span className="truncate text-rose-200">
                  👹 {hud.realtimeBoss.name} · {hud.realtimeBoss.title}
                </span>
                <span className="shrink-0 tabular-nums text-amber-200">
                  {Math.ceil(hud.realtimeBoss.hp)}/{hud.realtimeBoss.maxHp}
                </span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm border border-rose-500/40 bg-slate-950">
                <div
                  className="h-full bg-gradient-to-r from-rose-700 via-red-500 to-amber-500 transition-all duration-100"
                  style={{
                    width: `${Math.max(0, Math.min(100, (hud.realtimeBoss.hp / Math.max(1, hud.realtimeBoss.maxHp)) * 100))}%`,
                  }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[9px] font-extrabold">
                <span
                  className={
                    hud.realtimeBoss.staggered
                      ? "text-yellow-300"
                      : hud.realtimeBoss.enraged
                        ? "text-rose-400"
                        : "text-slate-200"
                  }
                >
                  {hud.realtimeBoss.staggered
                    ? lang === "vi"
                      ? "⚡ PHÁ GIÁP — 2× SÁT THƯƠNG!"
                      : "⚡ STAGGERED — 2× DMG!"
                    : hud.realtimeBoss.enraged
                      ? lang === "vi"
                        ? "🔥 CUỒNG NỘ"
                        : "🔥 ENRAGED"
                      : lang === "vi"
                        ? "🛡 Thanh Giáp Boss"
                        : "🛡 Boss Armor"}
                </span>
                <span className="tabular-nums text-slate-300">
                  {Math.ceil(hud.realtimeBoss.armor)}/{hud.realtimeBoss.maxArmor}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-900">
                <div
                  className={`h-full transition-all duration-100 ${
                    hud.realtimeBoss.staggered ? "bg-yellow-300" : "bg-slate-100"
                  }`}
                  style={{
                    width: `${Math.max(0, Math.min(100, (hud.realtimeBoss.armor / Math.max(1, hud.realtimeBoss.maxArmor)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-Right: Camera + Quick Ad Utilities + Pause + Minimap */}
        <div className="flex shrink-0 flex-col items-end gap-1 sm:gap-1.5">
          <div className="pointer-events-auto flex max-w-[144px] flex-wrap items-center justify-end gap-1 sm:max-w-none">
            {(hud.fuel01 < 0.45 || hud.isWitchCursed) && (
              <button
                type="button"
                onClick={() => onWatchAd("battery")}
                className="eadf-btn-gold whitespace-nowrap px-1.5 py-0.5 text-[9px] font-black sm:px-2 sm:py-1 sm:text-[10px]"
              >
                {t.batteryAdBtn}
              </button>
            )}
            {!hud.eggRadarRevealed && (
              <button
                type="button"
                onClick={() => onWatchAd("radar")}
                className="eadf-btn-azure whitespace-nowrap px-1.5 py-0.5 text-[9px] font-black sm:px-2 sm:py-1 sm:text-[10px]"
              >
                <span className="sm:hidden">RADAR (QC)</span>
                <span className="hidden sm:inline">{t.radarAdBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowInventoryBag(true)}
              title={lang === "vi" ? "Mở Túi Đồ & Kho Báu" : "Open Bag & Vault"}
              className="eadf-btn-azure whitespace-nowrap px-1.5 py-0.5 text-[9px] font-black sm:px-2 sm:py-1 sm:text-[10px]"
            >
              🎒 <span className="hidden sm:inline">{lang === "vi" ? "Túi Đồ" : lang === "ja" ? "袋" : "Bag"}</span>
            </button>
            <button
              type="button"
              onClick={onToggleAmbientMusic}
              title={lang === "vi" ? "Bật/tắt nhạc thư giãn" : "Toggle Ambient Music"}
              className={`whitespace-nowrap px-1.5 py-0.5 text-[9px] font-bold sm:px-2 sm:py-1 sm:text-[10px] ${
                hud.sanctum.ambientMusicEnabled ?? true ? "eadf-btn-jade" : "eadf-btn"
              }`}
            >
              {hud.sanctum.ambientMusicEnabled ?? true ? "🎵" : "🔇"}
            </button>
            <button
              type="button"
              onClick={() => onUpdateTestConfig({ cameraViewMode: nextCameraMode })}
              title={t.cameraViewLabel}
              className="eadf-btn whitespace-nowrap px-1.5 py-0.5 text-[9px] font-bold sm:px-2 sm:py-1 sm:text-[10px]"
            >
              {cameraLabel(hud.testConfig.cameraViewMode)}
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={t.btnPause}
              className="eadf-btn whitespace-nowrap px-1.5 py-0.5 text-[9px] font-bold text-amber-300 sm:px-2 sm:py-1 sm:text-[10px]"
            >
              <span className="sm:hidden">⏸</span>
              <span className="hidden sm:inline">{t.btnPause}</span>
            </button>
          </div>
          <MinimalistMinimap snapshot={hud.minimap} language={lang} />
        </div>
      </div>

      {/* FLOATING CENTER SEAL PROGRESS, SHIELD / DANGER CUES & EVENT BANNER */}
      {(hud.sealBreakProgress > 0 ||
        hud.bannerText ||
        hud.invulnRemaining > 0 ||
        hud.isWitchCursed ||
        (hud.floorMode === "collapse_chase" && hud.collapseProgress01 > 0.2) ||
        hud.danger01 > 0.55) && (
        <div className="pointer-events-none fixed inset-x-0 top-28 z-20 flex flex-col items-start gap-1.5 pl-2.5 pr-4 sm:top-24 sm:items-center sm:px-4">
          {hud.invulnRemaining > 0 && (
            <div className="rounded-lg border border-emerald-400/80 bg-emerald-950/92 px-3 py-1 text-[11px] font-black tabular-nums text-emerald-100 shadow-lg">
              🛡 {lang === "vi"
                ? `KHIÊN BÙA ĐANG BẢO VỆ · ${hud.invulnRemaining.toFixed(1)}s (Còn ${hud.talismans} Bùa)`
                : `SHIELD INVULNERABLE · ${hud.invulnRemaining.toFixed(1)}s (${hud.talismans} Left)`}
            </div>
          )}

          {hud.isWitchCursed && (
            <div className="rounded-lg border border-purple-400/80 bg-purple-950/92 px-3 py-1 text-[11px] font-black text-purple-100 shadow-lg">
              🔮 {lang === "vi"
                ? `BỊ NGUYỀN TẮT ĐÈN (${Math.ceil(hud.curseRemaining)}s) — BẤM [Z] LỬA RỒNG GIẢI NGUYỀN!`
                : `CURSED DARKNESS (${Math.ceil(hud.curseRemaining)}s) — PRESS [Z] FLARE TO CLEANSE!`}
            </div>
          )}

          {hud.floorMode === "collapse_chase" && hud.collapseProgress01 > 0.2 && hud.invulnRemaining <= 0 && (
            <div className="rounded-lg border border-red-400/85 bg-red-950/92 px-3 py-1 text-[11px] font-black tabular-nums text-red-100 shadow-lg">
              🔥 {lang === "vi"
                ? `VỰC ĐỎ ĐUỔI (${Math.round(hud.collapseProgress01 * 100)}%) — CHẠY THẲNG LÊN BẮC!`
                : `VOID COLLAPSE (${Math.round(hud.collapseProgress01 * 100)}%) — RUN NORTH!`}
            </div>
          )}

          {hud.danger01 > 0.55 && hud.invulnRemaining <= 0 && !hud.bannerText && (
            <div className="rounded-lg border border-rose-500/80 bg-rose-950/90 px-3 py-1 text-[11px] font-black text-rose-100 shadow-lg">
              ⚠ {lang === "vi"
                ? `QUÁI ĐANG ÁP SÁT (${hud.talismans === 0 ? "0 BÙA!" : hud.talismans + " Bùa"}) — ĐÁNH [Click/J] · LƯỚT [C]`
                : `FOE CLOSING IN (${hud.talismans === 0 ? "0 SHIELDS!" : hud.talismans + " Shields"}) — ATTACK / DASH [C]`}
            </div>
          )}

          {hud.sealBreakProgress > 0 && (
            <div className="w-44 rounded-lg border border-sky-400/70 bg-[#090b10]/95 p-1.5 text-center shadow-lg">
              <p className="mb-1 text-[10px] font-black text-sky-300">
                {t.msgSealBreaking} {Math.round(hud.sealBreakProgress * 100)}%
              </p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-sky-400 transition-all duration-75"
                  style={{ width: `${Math.round(hud.sealBreakProgress * 100)}%` }}
                />
              </div>
            </div>
          )}

          {hud.bannerText && (
            <div
              className={`max-w-[228px] rounded-xl border px-2.5 py-1 text-left text-[11px] font-bold shadow-lg sm:max-w-[340px] sm:px-3 sm:text-center sm:text-xs ${
                hud.bannerTone === "danger"
                  ? "border-rose-500/70 bg-rose-950/92 text-rose-100"
                  : hud.bannerTone === "warn"
                    ? "border-amber-500/70 bg-amber-950/92 text-amber-100"
                    : hud.bannerTone === "good"
                      ? "border-emerald-500/70 bg-emerald-950/92 text-emerald-100"
                      : "border-sky-500/70 bg-slate-900/92 text-sky-100"
              }`}
            >
              {hud.bannerText}
            </div>
          )}
        </div>
      )}

      {/* IN-WORLD CHAPTER WHISPER + ACTIVE BOONS & SYNERGIES + MOBILE STATUS BARS */}
      <div className="mt-auto flex flex-col items-center gap-1.5">
        {(hud.activeSynergies.length > 0 || hud.activeBoons.length > 0) && (
          <div className="eadf-hud mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 px-3 py-1 text-[10px] font-bold">
            {hud.activeSynergies.map((syn) => (
              <span key={syn.id} style={{ color: syn.accentHex }}>
                ⚡ {syn.name}
              </span>
            ))}
            {hud.activeBoons.map((boon) => (
              <span key={boon.id} style={{ color: boon.accentHex }}>
                {boon.name} <span className="tabular-nums text-amber-200">×{boon.stacks}</span>
              </span>
            ))}
          </div>
        )}

        {hud.chapterWhisper && (
          <div className="pointer-events-none mx-auto max-w-md rounded-lg bg-[#090b10]/85 px-3 py-1 text-center text-[10px] font-medium italic text-amber-200/95 shadow sm:text-[11px]">
            {hud.chapterWhisper}
          </div>
        )}

          {/* Compact Mobile Resource Strip (Oil / Stamina / Breath) */}
        <div className="eadf-hud grid w-full max-w-[310px] grid-cols-3 gap-1.5 px-2.5 py-1.5 text-[9px] sm:hidden">
          <div>
            <div className="mb-0.5 flex justify-between font-bold text-amber-300">
              <span>{lang === "vi" ? "Dầu" : "Oil"}</span>
              <span>{Math.round(hud.fuel01 * 100)}%</span>
            </div>
            <div className="eadf-meter-track h-1.5 w-full">
              <div className="h-full bg-amber-400" style={{ width: `${Math.round(hud.fuel01 * 100)}%` }} />
            </div>
          </div>
          <div>
            <div className="mb-0.5 flex justify-between font-bold text-emerald-300">
              <span>{lang === "vi" ? "Lực" : "Stm"}</span>
              <span>{Math.round(hud.stamina01 * 100)}%</span>
            </div>
            <div className="eadf-meter-track h-1.5 w-full">
              <div className="h-full bg-emerald-400" style={{ width: `${Math.round(hud.stamina01 * 100)}%` }} />
            </div>
          </div>
          <div>
            <div className="mb-0.5 flex justify-between font-bold text-sky-300">
              <span>{lang === "vi" ? "Hơi" : "Br"}</span>
              <span>{Math.round(hud.breath01 * 100)}%</span>
            </div>
            <div className="eadf-meter-track h-1.5 w-full">
              <div className="h-full bg-sky-400" style={{ width: `${Math.round(hud.breath01 * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="flex items-end justify-between gap-2 pt-1">
        {/* Carved Dragon-in-Clouds Brass Compass Virtual Joystick (Left) */}
        <div
          ref={joyBaseRef}
          onPointerDown={(e) => {
            joyPointerId.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            handleJoyUpdate(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (joyPointerId.current === e.pointerId) {
              handleJoyUpdate(e.clientX, e.clientY);
            }
          }}
          onPointerUp={resetJoy}
          onPointerCancel={resetJoy}
          aria-label="Movement Joystick"
          className="pointer-events-auto relative flex h-24 w-24 shrink-0 touch-none items-center justify-center rounded-full bg-[#070911]/90 shadow-[0_6px_26px_rgba(0,0,0,0.85)] sm:h-28 sm:w-28"
        >
          <img
            src={DRAGON_CLOUDS_EMBLEM_ART}
            alt=""
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-1 h-[calc(100%-0.5rem)] w-[calc(100%-0.5rem)] rounded-full object-cover opacity-75"
          />
          <span className="pointer-events-none absolute inset-1 rounded-full bg-[#060811]/35" />
          <CircularDragonRingSvg primaryHex="#fbbf24" accentHex="#f59e0b" />
          <div className="pointer-events-none relative z-10 h-11 w-11 rounded-full border border-amber-400/35 bg-amber-950/25 sm:h-12 sm:w-12" />
          <div
            className="pointer-events-none absolute z-20 flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/85 bg-gradient-to-br from-amber-300 via-amber-500 to-orange-700 shadow-[0_0_16px_rgba(245,158,11,0.7)] sm:h-11 sm:w-11"
            style={{
              transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
            }}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-amber-50/95" />
          </div>
        </div>

        {/* Center Oil / Stamina / Breath Meters */}
        <div className="eadf-hud pointer-events-auto hidden w-56 flex-col gap-1.5 p-2.5 text-[10px] sm:flex">
          <div>
            <div className="mb-0.5 flex justify-between font-bold text-amber-300">
              <span>{t.oilLabel}</span>
              <span>{Math.round(hud.fuel01 * 100)}%</span>
            </div>
            <div className="eadf-meter-track h-2 w-full">
              <div
                className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all"
                style={{ width: `${Math.round(hud.fuel01 * 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-0.5 flex justify-between font-bold text-emerald-300">
              <span>{t.staminaLabel}</span>
              <span>{Math.round(hud.stamina01 * 100)}%</span>
            </div>
            <div className="eadf-meter-track h-2 w-full">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-teal-300 transition-all"
                style={{ width: `${Math.round(hud.stamina01 * 100)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-0.5 flex justify-between font-bold text-sky-300">
              <span>{t.breathLabel}</span>
              <span>{Math.round(hud.breath01 * 100)}%</span>
            </div>
            <div className="eadf-meter-track h-2 w-full">
              <div
                className="h-full bg-gradient-to-r from-sky-600 to-cyan-300 transition-all"
                style={{ width: `${Math.round(hud.breath01 * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Painted 2D Art-Backed 4-Skill Loadout [1-4], Belt Items [5-6], 7 Core Skills & Dragon-in-Clouds Touch Medallions */}
        <div className="pointer-events-auto flex flex-col items-end gap-1 sm:gap-1.5">
          {/* Custom 4-Skill Loadout [1]–[4] + 2 Consumables [5]–[6] */}
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {hud.loadoutSkills.map((sk, idx) => (
              <button
                key={sk.id}
                type="button"
                disabled={sk.cooldown > 0}
                onClick={() => onTriggerLoadoutSkill(idx)}
                title={`[${idx + 1}] ${sk.name} (Lv.${sk.level})`}
                className={`group relative flex min-h-[38px] items-center gap-1.5 overflow-hidden px-2.5 py-1 text-[10.5px] font-black sm:min-h-[42px] sm:px-3 sm:text-[11px] ${
                  sk.cooldown <= 0 ? "eadf-btn" : "eadf-btn opacity-65"
                }`}
              >
                <img
                  src={getCombatSkill2DGraphicUrl(getCombatSkillSpec(sk.id), sk.level)}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85 transition-transform duration-300 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060912]/88 via-[#090d1a]/58 to-[#060912]/35" />
                <span className="relative z-10 max-w-[82px] truncate text-amber-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)] sm:max-w-[112px]">
                  {sk.cooldown > 0 ? `${Math.ceil(sk.cooldown)}s` : `[${idx + 1}] ${sk.name}`}
                </span>
              </button>
            ))}
            {hud.consumableSlots.map((item, idx) => {
              const itemSpec = getInventoryItemSpec(item.id) ?? {
                id: item.id,
                kind: "consumable" as const,
                accentHex: item.accentHex,
                pointCost: 0,
                upgradeEggCost: 0,
                name: { vi: item.name, en: item.name, ja: item.name },
                desc: { vi: "", en: "", ja: "" },
                effectNote: { vi: "", en: "", ja: "" },
              };
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.charges <= 0 || item.cooldown > 0}
                  onClick={() => onUseConsumable(idx)}
                  title={`[${idx + 5}] ${item.name} (×${item.charges})`}
                  className={`group relative flex min-h-[38px] items-center gap-1.5 overflow-hidden px-2.5 py-1 text-[10.5px] font-black sm:min-h-[42px] sm:px-3 sm:text-[11px] ${
                    item.charges > 0 && item.cooldown <= 0 ? "eadf-btn-jade" : "eadf-btn opacity-55"
                  }`}
                >
                  <img
                    src={getInventoryItem2DIconUrl(itemSpec)}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#042b20]/86 via-[#064e3b]/55 to-[#042b20]/32" />
                  <span className="relative z-10 text-emerald-50 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                    [{idx + 5}]×{item.charges}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Micro-header */}
          <div className="eadf-hud flex items-center gap-1.5 px-2 py-0.5 text-[9.5px] font-black tracking-wider text-amber-200">
            <span>⚔ {lang === "vi" ? "CHIÊU THỨC" : lang === "ja" ? "スキル" : "SKILLS"}</span>
            <button
              type="button"
              onClick={() => {
                if (hud.phase !== "paused") onTogglePause();
                setSanctuaryTab("skills100");
              }}
              className="eadf-btn-crimson px-1.5 py-0.5 text-[9px]"
            >
              {lang === "vi" ? "100 Chiêu ?" : "100 Skills ?"}
            </button>
          </div>

          {/* Row 1: Decoy Bell [Q], Wall Breach [B], Shadow Dash [C], Frost Nova [X] (Full Painted 2D Backdrops) */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5">
            <button
              type="button"
              disabled={hud.decoyBells <= 0}
              onClick={onTriggerDecoy}
              title={`${t.btnDecoy} [Q]`}
              className={`group relative flex min-h-[36px] items-center gap-1 overflow-hidden px-2 py-1 text-[10px] font-black sm:min-h-[40px] sm:px-3 sm:text-[11px] ${
                hud.decoyBells > 0 ? "eadf-btn-gold text-amber-50" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="skill_bell"
                imgOpacityClass="opacity-85"
                scrimClass="from-[#3f1a03]/85 via-[#713f12]/52 to-[#3f1a03]/30"
              />
              <img src={getSkillIconUrl("bell")} alt="" className="relative z-10 h-3.5 w-3.5 rounded border border-amber-300/40 sm:h-4 sm:w-4" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                <span className="sm:hidden">{hud.decoyBells}</span>
                <span className="hidden sm:inline">
                  {t.btnDecoy} ({hud.decoyBells}) [Q]
                </span>
              </span>
            </button>

            <button
              type="button"
              disabled={hud.wallBreachesLeft <= 0}
              onClick={onTriggerWallBreach}
              title={`${t.btnBreach} [B]`}
              className={`group relative flex min-h-[36px] items-center gap-1 overflow-hidden px-2 py-1 text-[10px] font-black sm:min-h-[40px] sm:px-3 sm:text-[11px] ${
                hud.wallBreachesLeft > 0 ? "eadf-btn-crimson" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="skill_breach"
                imgOpacityClass="opacity-85"
                scrimClass="from-[#3b0712]/84 via-[#450a0a]/52 to-[#1f0409]/30"
              />
              <img src={getSkillIconUrl("breach")} alt="" className="relative z-10 h-3.5 w-3.5 shrink-0 rounded border border-rose-300/40 sm:h-4 sm:w-4" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                <span className="sm:hidden">{lang === "vi" ? `Phá ${hud.wallBreachesLeft}` : `Br ${hud.wallBreachesLeft}`}</span>
                <span className="hidden sm:inline">
                  {t.btnBreach} ({hud.wallBreachesLeft}) [B]
                </span>
              </span>
            </button>

            <button
              type="button"
              disabled={hud.dashCooldown > 0}
              onClick={onTriggerDash}
              title={`${t.btnDash} [C]`}
              className={`group relative flex min-h-[36px] items-center gap-1 overflow-hidden px-2.5 py-1 text-[10px] font-black sm:min-h-[40px] sm:px-3 sm:text-[11px] ${
                hud.dashCooldown <= 0 ? "eadf-btn-azure" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="skill_dash"
                imgOpacityClass="opacity-90"
                scrimClass="from-[#061b33]/82 via-[#0c2e54]/48 to-[#061b33]/28"
              />
              <img src={getSkillIconUrl("dash")} alt="" className="relative z-10 h-3.5 w-3.5 shrink-0 rounded border border-sky-300/40 sm:h-4 sm:w-4" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {hud.dashCooldown > 0 ? (
                  `${Math.ceil(hud.dashCooldown)}s`
                ) : (
                  <>
                    {t.btnDash}
                    <span className="hidden sm:inline"> [C]</span>
                  </>
                )}
              </span>
            </button>

            <button
              type="button"
              disabled={hud.frostCooldown > 0}
              onClick={onTriggerFrostNova}
              title={`${t.btnFrost} [X]`}
              className={`group relative flex min-h-[36px] items-center gap-1 overflow-hidden px-2.5 py-1 text-[10px] font-black sm:min-h-[40px] sm:px-3 sm:text-[11px] ${
                hud.frostCooldown <= 0 ? "eadf-btn-azure" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="skill_frost"
                imgOpacityClass="opacity-88"
                scrimClass="from-[#061b33]/82 via-[#0c2e54]/48 to-[#061b33]/28"
              />
              <img src={getSkillIconUrl("frost")} alt="" className="relative z-10 h-3.5 w-3.5 shrink-0 rounded border border-cyan-300/40 sm:h-4 sm:w-4" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {hud.frostCooldown > 0 ? (
                  `${Math.ceil(hud.frostCooldown)}s`
                ) : (
                  <>
                    {t.btnFrost}
                    <span className="hidden sm:inline"> [X]</span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Row 2: Spirit Flare [Z], Dragon Active Skill [E], Twin Wyrm Ult [R] (Full Painted 2D Backdrops) */}
          <div className="flex items-center justify-end gap-1 sm:gap-1.5">
            <button
              type="button"
              disabled={hud.flareCooldown > 0}
              onClick={onTriggerSpiritFlare}
              title={`${t.btnFlare} [Z]`}
              className={`group relative flex min-h-[38px] items-center gap-1 overflow-hidden px-2.5 py-1 text-[10px] font-black sm:min-h-[40px] sm:px-3 sm:text-[11px] ${
                hud.flareCooldown <= 0 ? "eadf-btn-gold text-amber-50" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="skill_flare"
                imgOpacityClass="opacity-88"
                scrimClass="from-[#3f1a03]/84 via-[#713f12]/50 to-[#3f1a03]/28"
              />
              <img src={getSkillIconUrl("flare")} alt="" className="relative z-10 h-4 w-4 shrink-0 rounded border border-amber-300/40" />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {hud.flareCooldown > 0 ? (
                  `${Math.ceil(hud.flareCooldown)}s`
                ) : (
                  <>
                    {t.btnFlare}
                    <span className="hidden sm:inline"> [Z]</span>
                  </>
                )}
              </span>
            </button>

            <button
              type="button"
              disabled={hud.activeSkillCooldown > 0}
              onClick={onTriggerSkill}
              title={`${equippedSpecies.skillName[lang]} [E]`}
              className={`group relative flex min-h-[38px] items-center gap-1.5 overflow-hidden px-2.5 py-1 text-[10px] font-extrabold sm:min-h-[40px] sm:px-3 sm:text-xs ${
                hud.activeSkillCooldown <= 0 ? "eadf-btn-jade" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="loadout"
                imgOpacityClass="opacity-88"
                scrimClass="from-[#042b20]/84 via-[#064e3b]/50 to-[#042b20]/28"
              />
              <span className="relative z-10">
                <DragonCompanionArtwork
                  species={equippedSpecies}
                  star={equippedStar}
                  size={20}
                />
              </span>
              <span className="relative z-10 max-w-[88px] truncate drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)] sm:max-w-none">
                {hud.activeSkillCooldown > 0 ? (
                  `${Math.ceil(hud.activeSkillCooldown)}s`
                ) : (
                  <>
                    {equippedSpecies.skillName[lang]}
                    <span className="hidden sm:inline"> [E]</span>
                  </>
                )}
              </span>
            </button>

            <button
              type="button"
              disabled={hud.resonanceGauge < 100}
              onClick={onTriggerUltimate}
              title={`${t.btnUlt} [R]`}
              className={`group relative flex min-h-[38px] items-center gap-1 overflow-hidden px-2.5 py-1 text-[10px] font-black sm:min-h-[40px] sm:px-3 sm:text-[11px] ${
                hud.resonanceGauge >= 100 ? "eadf-btn-violet" : "eadf-btn"
              }`}
            >
              <ButtonArtLayer
                artKey="skill_ult"
                imgOpacityClass="opacity-85"
                scrimClass="from-[#240a3d]/84 via-[#3b0764]/52 to-[#140724]/30"
              />
              <span
                className="pointer-events-none absolute inset-y-0 left-0 bg-purple-500/42 transition-all"
                style={{ width: `${Math.round(hud.resonanceGauge)}%` }}
              />
              <img
                src={getSkillIconUrl("ultimate")}
                alt=""
                className="relative z-10 h-4 w-4 shrink-0 rounded border border-purple-300/45"
              />
              <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                {hud.resonanceGauge >= 100 ? (
                  <>
                    {t.btnUlt}
                    <span className="hidden sm:inline"> [R]</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">Ult {Math.floor(hud.resonanceGauge)}%</span>
                    <span className="hidden sm:inline">
                      {t.btnUlt} {Math.floor(hud.resonanceGauge)}% [R]
                    </span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Circular Dragon-in-Clouds Touch Survival Medallions (Attack, Light, Hold Breath, Sprint) */}
          <div className="flex items-center gap-2 pt-1 sm:gap-3">
            <button
              type="button"
              onClick={onTriggerAttack}
              title={
                lang === "vi"
                  ? "Đòn Đánh Chính [Click / J / Space]"
                  : "Primary Attack [Click / J / Space]"
              }
              aria-label="Primary Attack"
              className="relative flex h-16 w-16 flex-col items-center justify-center rounded-full bg-[#19070c]/95 text-rose-100 shadow-[0_4px_22px_rgba(225,29,72,0.5)] transition-transform active:scale-95 sm:h-[72px] sm:w-[72px]"
            >
              <img
                src={DRAGON_CLOUDS_EMBLEM_ART}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0.5 h-[calc(100%-0.25rem)] w-[calc(100%-0.25rem)] rounded-full object-cover opacity-75"
              />
              <span className="pointer-events-none absolute inset-0.5 rounded-full bg-[#24050e]/55" />
              <CircularDragonRingSvg
                primaryHex="#fb7185"
                accentHex="#e11d48"
                active={hud.attackCooldown <= 0}
              />
              <span className="relative z-10 text-base leading-none drop-shadow sm:text-lg">⚔</span>
              <span className="relative z-10 mt-0.5 text-[9.5px] font-black tracking-tight text-rose-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)]">
                {lang === "vi" ? "Đánh" : lang === "ja" ? "攻撃" : "Attack"}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleLight}
              title={t.btnLight}
              aria-label={t.btnLight}
              className="relative flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[#070911]/92 text-amber-100 shadow-[0_4px_20px_rgba(0,0,0,0.85)] transition-transform active:scale-95 sm:h-16 sm:w-16"
            >
              <img
                src={DRAGON_CLOUDS_EMBLEM_ART}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0.5 h-[calc(100%-0.25rem)] w-[calc(100%-0.25rem)] rounded-full object-cover opacity-70"
              />
              <span className="pointer-events-none absolute inset-0.5 rounded-full bg-[#070911]/55" />
              <CircularDragonRingSvg primaryHex="#fbbf24" accentHex="#f59e0b" />
              <span className="relative z-10 text-sm leading-none drop-shadow sm:text-base">🏮</span>
              <span className="relative z-10 mt-0.5 text-[9px] font-black tracking-tight text-amber-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)]">
                {lang === "vi" ? "Đèn" : lang === "ja" ? "灯" : "Light"}
              </span>
            </button>
            <button
              type="button"
              onPointerDown={() => onHoldHide(true)}
              onPointerUp={() => onHoldHide(false)}
              onPointerLeave={() => onHoldHide(false)}
              onPointerCancel={() => onHoldHide(false)}
              title={t.btnHide}
              aria-label={t.btnHide}
              className={`relative flex h-14 w-14 flex-col items-center justify-center rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.85)] transition-transform active:scale-95 sm:h-16 sm:w-16 ${
                hud.isHoldBreath
                  ? "bg-sky-950/92 text-cyan-100"
                  : "bg-[#070911]/92 text-sky-200"
              }`}
            >
              <img
                src={DRAGON_CLOUDS_EMBLEM_ART}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0.5 h-[calc(100%-0.25rem)] w-[calc(100%-0.25rem)] rounded-full object-cover opacity-70"
              />
              <span className="pointer-events-none absolute inset-0.5 rounded-full bg-[#06111e]/60" />
              <CircularDragonRingSvg
                primaryHex="#38bdf8"
                accentHex="#0ea5e9"
                active={hud.isHoldBreath}
              />
              <span className="relative z-10 text-sm leading-none drop-shadow sm:text-base">🫧</span>
              <span className="relative z-10 mt-0.5 text-[9px] font-black tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)]">
                {lang === "vi" ? "Nín thở" : lang === "ja" ? "息止" : "Hide"}
              </span>
            </button>
            <button
              type="button"
              onPointerDown={() => onHoldRun(true)}
              onPointerUp={() => onHoldRun(false)}
              onPointerLeave={() => onHoldRun(false)}
              onPointerCancel={() => onHoldRun(false)}
              title={t.btnRun}
              aria-label={t.btnRun}
              className={`relative flex h-14 w-14 flex-col items-center justify-center rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.85)] transition-transform active:scale-95 sm:h-16 sm:w-16 ${
                hud.isSprinting
                  ? "bg-emerald-950/92 text-emerald-100"
                  : "bg-[#070911]/92 text-emerald-200"
              }`}
            >
              <img
                src={DRAGON_CLOUDS_EMBLEM_ART}
                alt=""
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0.5 h-[calc(100%-0.25rem)] w-[calc(100%-0.25rem)] rounded-full object-cover opacity-70"
              />
              <span className="pointer-events-none absolute inset-0.5 rounded-full bg-[#041712]/60" />
              <CircularDragonRingSvg
                primaryHex="#34d399"
                accentHex="#10b981"
                active={hud.isSprinting}
              />
              <span className="relative z-10 text-sm leading-none drop-shadow sm:text-base">💨</span>
              <span className="relative z-10 mt-0.5 text-[9px] font-black tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.98)]">
                {lang === "vi" ? "Chạy" : lang === "ja" ? "疾走" : "Run"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ALTAR CHOICE MODAL */}
      {hud.activeAltar && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#06080d]/92 p-4">
          <div className="eadf-panel w-full max-w-md p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-purple-300">
              SHRINE ALTAR
            </p>
            <h3 className="eadf-display mt-1 text-xl font-black text-white">
              {hud.activeAltar.title[lang]}
            </h3>
            <div className="eadf-card mt-3 space-y-2 p-3 text-xs">
              <p className="font-semibold text-emerald-300">
                ✓ {hud.activeAltar.boonText[lang]}
              </p>
              <p className="font-semibold text-rose-300">
                ⚠ {hud.activeAltar.curseText[lang]}
              </p>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onResolveAltar(true)}
                  className="eadf-btn-violet group relative flex-1 overflow-hidden py-3 text-xs font-black uppercase tracking-wider"
                >
                  <ButtonArtLayer
                    artKey="blessing"
                    scrimClass="from-[#240a3d]/90 via-[#3b0764]/75 to-[#140724]/55"
                  />
                  <span className="relative z-10 drop-shadow">{t.altarAccept}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onResolveAltar(false)}
                  className="eadf-btn group relative flex-1 overflow-hidden py-3 text-xs font-bold"
                >
                  <ButtonArtLayer artKey="story" imgOpacityClass="opacity-45" />
                  <span className="relative z-10 drop-shadow">{t.altarDecline}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => onResolveAltar("dismantle")}
                className="eadf-btn-crimson group relative w-full overflow-hidden py-2.5 text-xs font-extrabold"
              >
                <ButtonArtLayer
                  artKey="oath_silent_bell"
                  scrimClass="from-[#3b0712]/90 via-[#450a0a]/75 to-[#1f0409]/55"
                />
                <span className="relative z-10 drop-shadow">
                  {lang === "vi"
                    ? "🧱 Phá Đền Lấy Đá (+1 Phá Tường · +180đ · Không Nguyền)"
                    : "🧱 Dismantle Altar (+1 Wall Breach · +180 pts · No Curse)"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {hud.phase === "paused" && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#06080d]/92 p-4">
          <div className="eadf-panel w-full max-w-sm p-5">
            <h2 className="eadf-display text-center text-lg font-black text-amber-100">
              {t.pauseTitle}
            </h2>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-300">
                  {t.volumeLabel}
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={hud.sanctum.masterVolume}
                  onChange={(e) =>
                    onSetAudio(Number(e.target.value), hud.sanctum.muted)
                  }
                  className="w-36 accent-amber-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">
                  {t.muteLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSetAudio(hud.sanctum.masterVolume, !hud.sanctum.muted)
                  }
                  className={`px-3 py-1 font-bold ${
                    hud.sanctum.muted ? "eadf-btn-crimson" : "eadf-btn-jade"
                  }`}
                >
                  {hud.sanctum.muted ? "MUTED" : "SFX ON"}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">
                  {lang === "vi" ? "Nhạc Thư Giãn" : "Ambient Music"}
                </span>
                <button
                  type="button"
                  onClick={onToggleAmbientMusic}
                  className={`px-3 py-1 font-bold ${
                    hud.sanctum.ambientMusicEnabled ?? true ? "eadf-btn-jade" : "eadf-btn"
                  }`}
                >
                  {hud.sanctum.ambientMusicEnabled ?? true ? "🎵 ON" : "OFF"}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-300">
                  {lang === "vi" ? "Chọn Bài Nhạc" : "Music Track"}
                </span>
                <select
                  value={hud.sanctum.ambientTrackId ?? "rainy_temple"}
                  onChange={(e) =>
                    onSelectAmbientTrack(e.target.value as AmbientTrackId)
                  }
                  className="eadf-select max-w-[165px] truncate px-2 py-1 font-bold"
                >
                  {AMBIENT_TRACKS.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name[lang]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">
                  {lang === "vi" ? "Truyện Tranh 2D" : "Comic Auto"}
                </span>
                <button
                  type="button"
                  onClick={onToggleComicAutoPlay}
                  className={`px-3 py-1 font-bold ${
                    hud.sanctum.comicAutoPlay ?? true ? "eadf-btn-gold" : "eadf-btn"
                  }`}
                >
                  {hud.sanctum.comicAutoPlay ?? true ? "AUTO" : "OFF"}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">
                  {t.languageLabel}
                </span>
                <div className="flex gap-1">
                  {(["en", "ja", "vi"] as AppLanguage[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onSetLanguage(code)}
                      className={`px-2 py-1 font-bold uppercase ${
                        lang === code ? "eadf-btn-gold" : "eadf-btn"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={onTogglePause}
                className="eadf-btn-gold group relative w-full overflow-hidden py-3 text-xs font-black uppercase tracking-wider text-amber-50"
              >
                <ButtonArtLayer
                  artKey="continue_run"
                  imgOpacityClass="opacity-90"
                  scrimClass="from-[#451a03]/78 via-[#78350f]/45 to-[#451a03]/28"
                />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">{t.resumeBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowInventoryBag(true)}
                className="eadf-btn-azure group relative w-full overflow-hidden py-2.5 text-xs font-extrabold"
              >
                <ButtonArtLayer
                  artKey="inventory"
                  imgOpacityClass="opacity-90"
                  scrimClass="from-[#06182c]/78 via-[#0a2342]/45 to-[#06182c]/28"
                />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                  {lang === "vi" ? "🎒 Túi Đồ & Vật Phẩm Đã Nhặt" : "🎒 Bag & Collected Loot"}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSanctuaryTab("skills100")}
                  className="eadf-btn-crimson group relative overflow-hidden py-2.5 text-xs font-extrabold"
                >
                  <ButtonArtLayer
                    artKey="skills100"
                    imgOpacityClass="opacity-90"
                    scrimClass="from-[#3b0712]/78 via-[#450a0a]/45 to-[#1f0409]/28"
                  />
                  <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                    {lang === "vi" ? "⚔ 100 Chiêu" : "⚔ 100 Skills"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setSanctuaryTab("heroes_items")}
                  className="eadf-btn-azure group relative overflow-hidden py-2.5 text-xs font-extrabold"
                >
                  <ButtonArtLayer
                    artKey="heroes_items"
                    imgOpacityClass="opacity-90"
                    scrimClass="from-[#081b33]/78 via-[#0c2647]/45 to-[#071121]/28"
                  />
                  <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                    {lang === "vi" ? "🎭 Tướng & Đồ" : "🎭 Heroes"}
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setShowStoryModal(true)}
                className="eadf-btn-jade group relative w-full overflow-hidden py-2.5 text-xs font-bold"
              >
                <ButtonArtLayer
                  artKey="story"
                  imgOpacityClass="opacity-90"
                  scrimClass="from-[#042b20]/78 via-[#064e3b]/45 to-[#051b15]/28"
                />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">
                  {lang === "vi" ? "📖 Truyện & Hướng Dẫn" : "📖 Story & Guide"}
                </span>
              </button>
              <button
                type="button"
                onClick={onRestartFloor}
                className="eadf-btn group relative w-full overflow-hidden py-2.5 text-xs font-bold"
              >
                <ButtonArtLayer artKey="reroll" imgOpacityClass="opacity-85" />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">{t.restartFloorBtn}</span>
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="eadf-btn-crimson group relative w-full overflow-hidden py-2.5 text-xs font-bold"
              >
                <ButtonArtLayer
                  artKey="oath_dim_lantern"
                  imgOpacityClass="opacity-85"
                  scrimClass="from-[#3b0712]/78 via-[#450a0a]/45 to-[#1f0409]/28"
                />
                <span className="relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]">{t.exitMenuBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showStoryModal && (
        <StoryGuideModal
          language={lang}
          highestUnlockedFloor={Math.max(1, hud.sanctum.highestUnlockedFloor ?? 1)}
          unlockedLoreChapters={hud.sanctum.unlockedLoreChapters ?? []}
          equippedSpeciesId={hud.sanctum.equippedSpeciesId}
          onClose={() => setShowStoryModal(false)}
        />
      )}

      {showInventoryBag && (
        <InventoryBagModal
          hud={hud}
          onClose={() => setShowInventoryBag(false)}
          onUseConsumable={onUseConsumable}
          onBuyConsumable={onBuyConsumable}
          onToggleEquipConsumable={onToggleEquipConsumable}
          onUnlockOrUpgradeRelic={onUnlockOrUpgradeRelic}
          onToggleEquipRelic={onToggleEquipRelic}
          onOpenSanctuaryTab={(nextTab) => {
            setShowInventoryBag(false);
            setSanctuaryTab(nextTab);
          }}
          onOpenStory={() => {
            setShowInventoryBag(false);
            setShowStoryModal(true);
          }}
        />
      )}

      {sanctuaryTab && (
        <SanctuaryModal
          sanctum={hud.sanctum}
          language={lang}
          selectedBlueprint={hud.testConfig.mazeBlueprint}
          initialTab={sanctuaryTab}
          onClose={() => setSanctuaryTab(null)}
          onBuyUpgrade={onBuyUpgrade}
          onUpgradeSkillMastery={onUpgradeSkillMastery}
          onUpgradeCard={onUpgradeCard}
          onToggleCard={onToggleCard}
          onSelectBlueprint={onSelectBlueprint}
          onEquipSpecies={onEquipSpecies}
          onEquipSubSpecies={onEquipSubSpecies}
          onSetEvoPath={onSetEvoPath}
          onUnlockSpecies={onUnlockSpecies}
          onPerformFusion={onPerformFusion}
          onExchangeEgg={onExchangeEgg}
          onBuyBattlePack={onBuyBattlePack}
          onAscendWithPoints={onAscendWithPoints}
          onUnlockCombatSkill={onUnlockCombatSkill}
          onUpgradeCombatSkillWithEgg={onUpgradeCombatSkillWithEgg}
          onToggleEquipCombatSkill={onToggleEquipCombatSkill}
          onUnlockCharacter={onUnlockCharacter}
          onEquipCharacter={onEquipCharacter}
          onUpgradeCharacterWithEgg={onUpgradeCharacterWithEgg}
          onBuyConsumable={onBuyConsumable}
          onToggleEquipConsumable={onToggleEquipConsumable}
          onUnlockOrUpgradeRelic={onUnlockOrUpgradeRelic}
          onToggleEquipRelic={onToggleEquipRelic}
        />
      )}
    </div>
  );
};
