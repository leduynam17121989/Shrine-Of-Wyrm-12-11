import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ShrineAudioEngine } from "../game/shrineAudio";
import { SHRINE_UI_TEXT } from "../game/shrineI18n";
import {
  MazeFloorWorld,
  applyAdRewardInWorld,
  buildMinimapSnapshot,
  createMazeFloorWorld,
  getFloorModeLabel,
  initializeFloorModeState,
  pickRogueliteBoon,
  resolveAltarChoice,
  reviveMazePlayer,
  spawnRealtimeBossInWorld,
  stepBossDuel,
  stepMazeFloorWorld,
  triggerActiveDragonSkill,
  triggerBossBurn,
  triggerBossHeal,
  triggerBossParry,
  triggerBossStrike,
  triggerBossUltimate,
  triggerDashSkill,
  triggerDecoyBell,
  triggerFrostNovaSkill,
  triggerLoadoutSkillSlot,
  triggerPrimaryAttack,
  triggerSpiritFlareSkill,
  triggerTwinWyrmUltimate,
  triggerWallBreach,
  useConsumableSlot,
} from "../game/shrineMazeEngine";
import {
  FLOOR_MODE_SPECS,
  computeActiveSynergies,
  getCharacterPlaystyleLabel,
  getRogueliteBoonById,
} from "../game/shrineRoguelite";
import {
  buildBiomeDecorProp,
  buildBoneTrapModel,
  buildDecoyBellGroup,
  buildDragonEggModel,
  buildEvolvingDragonModel,
  buildLanternPlayerModel,
  buildMiniatureMountainModel,
  buildOrbitingTalismansGroup,
  buildPickupPropModel,
  buildRealtimeBossModel,
  buildSacredPondModel,
  buildSakuraGroveTree,
  buildSealModel,
  buildShrineAlcoveModel,
  buildStalkerModel,
  buildToriiGateModel,
  buildTreasureChestModel,
  buildWarpPortalModel,
  createBiomeTextures,
  createGlowParticleTexture,
  createMistSpriteTexture,
  detectSoftwareGl,
  disposeThreeObject,
} from "../game/shrineModels";
import {
  DEFAULT_TEST_CONFIG,
  UPGRADE_SPECS,
  ascendEquippedWithPoints,
  buyBattlePackWithPoints,
  exchangePointsForEgg,
  getChapterForFloor,
  getCompanionStarLevel,
  getDragonEvolutionTier,
  getDragonSpeciesById,
  getMazeBiomeForFloor,
  loadSanctumSave,
  performEggFusion,
  saveSanctumSave,
  toggleEquipMazeCard,
  upgradeMazeCard,
  upgradeSkillMastery,
} from "../game/shrineProgression";
import {
  DEFAULT_CONSUMABLE_IDS,
  DEFAULT_STARTER_SKILL_IDS,
  buyConsumableWithPoints,
  equipCharacter,
  getCharacterSpec,
  getCombatSkillLevel,
  getCombatSkillSpec,
  getInventoryItemSpec,
  toggleEquipCombatSkill,
  toggleEquipConsumable,
  toggleEquipRelic,
  unlockCharacterWithPoints,
  unlockCombatSkillWithPoints,
  unlockOrUpgradeRelic,
  upgradeCharacterWithEggs,
  upgradeCombatSkillWithEggs,
} from "../game/shrineSkillsCatalog";
import type {
  AdRewardKind,
  AmbientTrackId,
  AppLanguage,
  BloodmoonOathId,
  BossDuelState,
  CameraViewMode,
  CharacterId,
  DragonEvoPath,
  GamePhase,
  GameTestConfig,
  HudSnapshot,
  MazeBlueprintId,
  MazeCardId,
  SanctumSaveData,
  SkillMasteryId,
  UpgradeId,
} from "../game/shrineTypes";
import { BoonDraftModal } from "./BoonDraftModal";
import { BossDuelModal } from "./BossDuelModal";
import { ComicStoryOverlay } from "./ComicStoryOverlay";
import { RewardedAdModal } from "./RewardedAdModal";
import { ShrineHud } from "./ShrineHud";

interface Playtest3DViewProps {
  autostart?: boolean;
  onExitToStudio?: () => void;
}

const CAMERA_ORDER: CameraViewMode[] = ["top_down", "standard", "wide", "tactical"];

function buildHudExtras(world: MazeFloorWorld, sanctum: SanctumSaveData) {
  const lang = sanctum.language;
  const equippedSkillIds = (
    sanctum.equippedSkillIds && sanctum.equippedSkillIds.length > 0
      ? sanctum.equippedSkillIds
      : DEFAULT_STARTER_SKILL_IDS
  ).slice(0, 4);

  const loadoutSkills = equippedSkillIds.map((skillId, idx) => {
    const spec = getCombatSkillSpec(skillId);
    const level = getCombatSkillLevel(skillId, sanctum);
    return {
      id: spec.id,
      index: spec.index,
      name: spec.name[lang],
      effectKind: spec.effectKind,
      level,
      cooldown: world.loadoutCooldowns[idx] ?? 0,
      maxCooldown: world.loadoutMaxCooldowns[idx] ?? spec.cooldownSec,
      clan: spec.clan,
      accentHex: spec.accentHex,
      secondaryHex: spec.secondaryHex,
      summary: spec.summary[lang],
    };
  });

  const charSpec = getCharacterSpec(sanctum.equippedCharacterId ?? "warden_kaito");
  const equippedCharacter = {
    id: charSpec.id,
    level: Math.max(1, sanctum.characterLevels?.[charSpec.id] ?? 1),
    name: charSpec.name[lang],
    title: charSpec.title[lang],
    passiveSummary: charSpec.passiveSummary[lang],
    accentHex: charSpec.accentHex,
  };

  const beltIds = (sanctum.equippedConsumableIds ?? DEFAULT_CONSUMABLE_IDS).slice(0, 2);
  const consumableSlots = beltIds.map((itemId, idx) => {
    const spec = getInventoryItemSpec(itemId);
    return {
      id: itemId,
      name: spec ? spec.name[lang] : itemId,
      charges: sanctum.ownedConsumables?.[itemId] ?? 0,
      accentHex: spec?.accentHex ?? "#fbbf24",
      cooldown: world.consumableCooldowns[idx] ?? 0,
    };
  });

  const activeBoonsList = Object.entries(world.activeBoons ?? {})
    .filter(([, stacks]) => stacks > 0)
    .map(([id, stacks]) => {
      const spec = getRogueliteBoonById(id);
      return {
        id,
        name: spec ? spec.name[lang] : id,
        element: spec?.element ?? ("wyrm" as const),
        stacks,
        accentHex: spec?.accentHex ?? "#fbbf24",
        tagLabel: spec ? spec.tagLabel[lang] : id,
      };
    });

  const activeSynergiesList = computeActiveSynergies(world.activeBoons ?? {}).map((syn) => ({
    id: syn.id,
    name: syn.name[lang],
    summary: syn.summary[lang],
    accentHex: syn.accentHex,
  }));

  return {
    loadoutSkills,
    equippedCharacter,
    consumableSlots,
    comicTriggerSeq: world.comicTriggerSeq,
    comicTriggerEvent: world.comicTriggerEvent,
    floorMode: world.floorMode,
    floorModeLabel: getFloorModeLabel(world.floorMode, lang),
    floorModeHint: FLOOR_MODE_SPECS[world.floorMode].subtitle[lang],
    survivalTimer: world.survivalTimer,
    survivalTotal: world.survivalTotal,
    collapseTimer: world.collapseTimer,
    collapseTotal: world.collapseTotal,
    collapseProgress01: world.collapseProgress,
    greedStacks: world.greedStacks,
    greedChestsOpened: world.greedChestsOpened,
    greedChestsTotal: world.chests.length,
    runGold: world.runGold,
    runKills: world.runKills,
    attackCooldown: world.attackCooldown,
    attackMaxCooldown: world.attackMaxCooldown,
    activeBoons: activeBoonsList,
    activeSynergies: activeSynergiesList,
    pendingBoonDraft: world.pendingBoonDraft,
    realtimeBoss: world.boss
      ? {
          active: world.boss.active,
          archetype: world.boss.archetype,
          name: world.boss.name,
          title: world.boss.title,
          hp: world.boss.hp,
          maxHp: world.boss.maxHp,
          armor: world.boss.armor,
          maxArmor: world.boss.maxArmor,
          staggered: world.boss.staggerTimer > 0,
          enraged: world.boss.enraged,
          defeated: world.boss.defeated,
        }
      : null,
    characterArchetypeLabel: getCharacterPlaystyleLabel(
      sanctum.equippedCharacterId ?? "warden_kaito",
      lang
    ),
  };
}

function makeInitialHud(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  testConfig: GameTestConfig,
  phase: GamePhase
): HudSnapshot {
  const chapter = getChapterForFloor(world.floor);
  return {
    phase,
    floor: world.floor,
    pendingNextFloor: null,
    sanctumOpenAfterClear: false,
    chapter,
    biome: world.biome ?? getMazeBiomeForFloor(world.floor),
    biomeRule: world.biomeRule,
    dualCombo: world.dualCombo,
    activeOaths: world.activeOaths,
    mazeDimensions: `${world.gridSize}×${world.gridSize}`,
    testConfig,
    score: world.score,
    bestFloor: sanctum.bestFloor,
    bestScore: sanctum.bestScore,
    timeRemaining: world.timeRemaining,
    totalTime: world.totalTime,
    sealsBroken: world.seals.length - world.sealsRemaining,
    sealsTotal: world.seals.length,
    sealBreakProgress: world.activeSealProgress,
    talismans: world.player.talismans,
    decoyBells: world.player.decoyBells,
    inAlcove: world.player.inAlcove,
    loreFoundFloor: world.loreFoundFloor,
    floorEggCollected: world.floorEggCollected,
    floorEggSpeciesId: world.floorEggSpeciesId,
    adsWatchedThisRun: world.adsWatchedThisRun,
    revivesUsedThisRun: world.revivesUsedThisRun,
    hasPreRunBlessing: world.hasPreRunBlessing,
    sanctum,
    activeMutators: world.activeMutators,
    activeAltar: world.activeAltar,
    bounty: world.bounty,
    eggRadarRevealed: world.eggRadarRevealedTimer > 0,
    fuel01: world.player.oil / 100,
    breath01: world.player.breath / 100,
    stamina01: world.player.stamina / 100,
    danger01: 0,
    isSprinting: world.player.isRunning,
    isHoldBreath: world.player.isHiding,
    isWitchCursed: world.player.witchCurseTimer > 0,
    curseRemaining: world.player.witchCurseTimer,
    blackoutRemaining: world.blackoutTimer,
    invulnRemaining: world.player.invulnTimer,
    isCrimsonPhase: world.isCrimsonPhase,
    dashCooldown: world.dashCooldown,
    dashMaxCooldown: world.dashMaxCooldown,
    frostCooldown: world.frostCooldown,
    frostMaxCooldown: world.frostMaxCooldown,
    flareCooldown: world.flareCooldown,
    flareMaxCooldown: world.flareMaxCooldown,
    flareBuffRemaining: world.flareBuffTimer,
    activeSkillCooldown: world.activeSkillCooldown,
    activeSkillMaxCooldown: world.activeSkillMaxCooldown,
    resonanceGauge: world.resonanceGauge,
    twinBuffRemaining: world.twinBuffTimer,
    bannerText: null,
    bannerTone: "info",
    caughtBy: world.caughtBy,
    bossDuel: null,
    lastBossWon: false,
    hadBossOnFloor: false,
    minimap: buildMinimapSnapshot(world),
    compassAngleDeg: 0,
    compassDistM: 0,
    eggCompassDeg: null,
    blueprintUsed: world.blueprintUsed,
    wallBreachesLeft: world.wallBreachesLeft,
    maxWallBreaches: world.maxWallBreaches,
    warpPortalCount: world.warpPortals.length,
    equippedCards: world.equippedCards,
    biomeSynergyActive: world.biomeSynergyActive,
    chapterWhisper: null,
    cutinEvent: null,
    projectedPopups: [],
    projectedEnemies: [],
    ...buildHudExtras(world, sanctum),
  };
}

export const Playtest3DView: React.FC<Playtest3DViewProps> = ({
  autostart = false,
  onExitToStudio,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<ShrineAudioEngine | null>(null);

  const [sanctum, setSanctum] = useState<SanctumSaveData>(() => loadSanctumSave());
  const sanctumRef = useRef<SanctumSaveData>(sanctum);
  useEffect(() => {
    sanctumRef.current = sanctum;
    saveSanctumSave(sanctum);
    audioRef.current?.setVolume(sanctum.masterVolume, sanctum.muted);
    audioRef.current?.setAmbientMusic(
      sanctum.ambientMusicEnabled ?? true,
      sanctum.ambientMusicVolume ?? 0.45,
      sanctum.ambientTrackId ?? "rainy_temple"
    );
  }, [sanctum]);

  const [testConfig, setTestConfig] = useState<GameTestConfig>(() => ({
    ...DEFAULT_TEST_CONFIG,
    mazeBlueprint: sanctumRef.current.selectedBlueprint ?? DEFAULT_TEST_CONFIG.mazeBlueprint,
  }));
  const testConfigRef = useRef<GameTestConfig>(testConfig);
  useEffect(() => {
    testConfigRef.current = testConfig;
  }, [testConfig]);

  const initialPhase: GamePhase = autostart ? "playing_seals" : "menu";
  const phaseRef = useRef<GamePhase>(initialPhase);
  const worldRef = useRef<MazeFloorWorld>(
    createMazeFloorWorld(1, sanctumRef.current, testConfigRef.current, 0)
  );
  const duelRef = useRef<BossDuelState | null>(null);
  const pendingNextFloorRef = useRef<number | null>(null);
  const sanctumOpenAfterClearRef = useRef<boolean>(false);
  const preRunBlessingRef = useRef<boolean>(false);
  const lastBossWonRef = useRef<boolean>(false);
  const hadBossOnFloorRef = useRef<boolean>(false);
  const fatalFreezeTimerRef = useRef<number>(0);
  const pendingFatalPhaseRef = useRef<"caught" | "timeout" | null>(null);
  const rebuildWorldFlagRef = useRef<boolean>(true);
  const camYawRef = useRef<number>(worldRef.current.player.yaw);

  const [pendingAdKind, setPendingAdKind] = useState<AdRewardKind | null>(null);
  const adPausedGameRef = useRef<boolean>(false);

  const [hud, setHud] = useState<HudSnapshot>(() =>
    makeInitialHud(
      worldRef.current,
      sanctumRef.current,
      testConfigRef.current,
      initialPhase
    )
  );

  // Ultra-mode state contract
  useEffect(() => {
    const mapped =
      hud.phase === "menu"
        ? "title"
        : hud.phase === "paused"
          ? "paused"
          : hud.phase === "floor_clear" ||
              hud.phase === "caught" ||
              hud.phase === "timeout"
            ? "gameover"
            : "playing";
    document.body.dataset.state = mapped;
    return () => {
      delete document.body.dataset.state;
    };
  }, [hud.phase]);

  const keysPressedRef = useRef<Set<string>>(new Set());
  const joyVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchRunRef = useRef<boolean>(false);
  const touchHideRef = useRef<boolean>(false);
  const toggleLightQueuedRef = useRef<boolean>(false);
  const traumaRef = useRef<number>(0);
  const cutinRef = useRef<{
    seq: number;
    kind: "dragon" | "oni" | "witch" | "shadow" | "bloodmoon" | "ultimate";
    title: string;
    subtitle: string;
    ttl: number;
  } | null>(null);
  const cutinSeqRef = useRef<number>(0);
  const oniCutinCooldownRef = useRef<number>(0);
  const shadowCutinCooldownRef = useRef<number>(0);
  const whisperRef = useRef<{ text: string; ttl: number } | null>(null);
  const projectedPopupsRef = useRef<HudSnapshot["projectedPopups"]>([]);
  const projectedEnemiesRef = useRef<HudSnapshot["projectedEnemies"]>([]);
  const attackQueuedAimRef = useRef<{ dx?: number; dz?: number } | null>(null);

  const triggerCutin = useCallback(
    (
      kind: "dragon" | "oni" | "witch" | "shadow" | "bloodmoon" | "ultimate",
      title: string,
      subtitle: string,
      duration = 1.2
    ) => {
      cutinSeqRef.current += 1;
      cutinRef.current = {
        seq: cutinSeqRef.current,
        kind,
        title,
        subtitle,
        ttl: duration,
      };
    },
    []
  );

  const syncHudNow = useCallback(() => {
    const w = worldRef.current;
    const p = w.player;
    const s = sanctumRef.current;
    const tc = testConfigRef.current;
    const lang = s.language;

    let targetWx = w.gates[0].wx;
    let targetWz = w.gates[0].wz;
    if (!w.isCrimsonPhase) {
      let bestDist = Infinity;
      for (const seal of w.seals) {
        if (seal.collected) continue;
        const d = Math.hypot(seal.wx - p.wx, seal.wz - p.wz);
        if (d < bestDist) {
          bestDist = d;
          targetWx = seal.wx;
          targetWz = seal.wz;
        }
      }
    }
    const compassAngleDeg =
      (Math.atan2(targetWx - p.wx, -(targetWz - p.wz)) * 180) / Math.PI;
    const compassDistM = Math.hypot(targetWx - p.wx, targetWz - p.wz);

    const egg =
      w.pickups.find((pk) => pk.kind === "dragon_egg" && !pk.collected) ??
      w.pickups.find(
        (pk) => pk.kind === "bloodmoon_egg" && !pk.collected && w.isCrimsonPhase
      );
    const eggCompassDeg = egg
      ? (Math.atan2(egg.wx - p.wx, -(egg.wz - p.wz)) * 180) / Math.PI
      : null;

    let nearestStalker = Infinity;
    for (const st of w.stalkers) {
      const d = Math.hypot(st.wx - p.wx, st.wz - p.wz);
      if (d < nearestStalker) nearestStalker = d;
    }
    const danger01 =
      nearestStalker < 11 ? Math.max(0, Math.min(1, 1 - nearestStalker / 11)) : 0;

    const bannerText = w.bannerMessage
      ? SHRINE_UI_TEXT[lang][w.bannerMessage.key]
      : null;

    setHud({
      phase: phaseRef.current,
      floor: w.floor,
      pendingNextFloor: pendingNextFloorRef.current,
      sanctumOpenAfterClear: sanctumOpenAfterClearRef.current,
      chapter: getChapterForFloor(w.floor),
      biome: w.biome ?? getMazeBiomeForFloor(w.floor),
      biomeRule: w.biomeRule,
      dualCombo: w.dualCombo,
      activeOaths: w.activeOaths,
      mazeDimensions: `${w.gridSize}×${w.gridSize}`,
      testConfig: tc,
      score: w.score,
      bestFloor: s.bestFloor,
      bestScore: s.bestScore,
      timeRemaining: w.timeRemaining,
      totalTime: w.totalTime,
      sealsBroken: w.seals.length - w.sealsRemaining,
      sealsTotal: w.seals.length,
      sealBreakProgress: w.activeSealProgress,
      talismans: p.talismans,
      decoyBells: p.decoyBells,
      inAlcove: p.inAlcove,
      loreFoundFloor: w.loreFoundFloor,
      floorEggCollected: w.floorEggCollected,
      floorEggSpeciesId: w.floorEggSpeciesId,
      adsWatchedThisRun: w.adsWatchedThisRun,
      revivesUsedThisRun: w.revivesUsedThisRun,
      hasPreRunBlessing: preRunBlessingRef.current || w.hasPreRunBlessing,
      sanctum: s,
      activeMutators: w.activeMutators,
      activeAltar: w.activeAltar,
      bounty: { ...w.bounty },
      eggRadarRevealed: w.eggRadarRevealedTimer > 0,
      fuel01: p.oil / 100,
      breath01: p.breath / 100,
      stamina01: p.stamina / 100,
      danger01,
      isSprinting: p.isRunning,
      isHoldBreath: p.isHiding,
      isWitchCursed: p.witchCurseTimer > 0,
      curseRemaining: p.witchCurseTimer,
      blackoutRemaining: w.blackoutTimer,
      invulnRemaining: p.invulnTimer,
      isCrimsonPhase: w.isCrimsonPhase,
      dashCooldown: w.dashCooldown,
      dashMaxCooldown: w.dashMaxCooldown,
      frostCooldown: w.frostCooldown,
      frostMaxCooldown: w.frostMaxCooldown,
      flareCooldown: w.flareCooldown,
      flareMaxCooldown: w.flareMaxCooldown,
      flareBuffRemaining: w.flareBuffTimer,
      activeSkillCooldown: w.activeSkillCooldown,
      activeSkillMaxCooldown: w.activeSkillMaxCooldown,
      resonanceGauge: w.resonanceGauge,
      twinBuffRemaining: w.twinBuffTimer,
      bannerText,
      bannerTone: w.bannerMessage?.tone ?? "info",
      caughtBy: w.caughtBy,
      bossDuel: duelRef.current ? { ...duelRef.current } : null,
      lastBossWon: lastBossWonRef.current,
      hadBossOnFloor: hadBossOnFloorRef.current,
      minimap: buildMinimapSnapshot(w),
      compassAngleDeg,
      compassDistM,
      eggCompassDeg,
      blueprintUsed: w.blueprintUsed,
      wallBreachesLeft: w.wallBreachesLeft,
      maxWallBreaches: w.maxWallBreaches,
      warpPortalCount: w.warpPortals.length,
      equippedCards: w.equippedCards,
      biomeSynergyActive: w.biomeSynergyActive,
      chapterWhisper: whisperRef.current ? whisperRef.current.text : null,
      cutinEvent: cutinRef.current
        ? {
            seq: cutinRef.current.seq,
            kind: cutinRef.current.kind,
            title: cutinRef.current.title,
            subtitle: cutinRef.current.subtitle,
          }
        : null,
      projectedPopups: projectedPopupsRef.current,
      projectedEnemies: projectedEnemiesRef.current,
      ...buildHudExtras(w, s),
    });
  }, []);

  const completeRealtimeFloorClear = useCallback(
    (bossDefeated: boolean, hadBoss = false) => {
      const w = worldRef.current;
      const bonusScore = bossDefeated ? 450 : 220;
      const totalScore = w.score + bonusScore;
      w.score = totalScore;
      lastBossWonRef.current = bossDefeated;
      hadBossOnFloorRef.current = hadBoss;

      const bountyEggs = w.bounty.completed ? w.bounty.rewardEggs : 0;
      const oathEggs = w.activeOaths?.length ?? 0;
      const bonusClearEgg = w.floor % 5 === 0 || bossDefeated ? 1 : 0;
      const gainEggs = bountyEggs + oathEggs + bonusClearEgg;

      pendingNextFloorRef.current = w.floor + 1;
      sanctumOpenAfterClearRef.current = false;

      setSanctum((prev) => {
        const spId = prev.equippedSpeciesId;
        const curStar = getCompanionStarLevel(spId, prev.speciesStars);
        const nextStar =
          bossDefeated && curStar < 10 ? curStar + 1 : curStar;
        return {
          ...prev,
          bankedEggs: prev.bankedEggs + gainEggs,
          spiritPoints: (prev.spiritPoints ?? 0) + totalScore,
          speciesStars: {
            ...prev.speciesStars,
            [spId]: nextStar,
          },
          highestUnlockedFloor: Math.max(
            prev.highestUnlockedFloor ?? 1,
            w.floor + 1
          ),
          bestFloor: Math.max(prev.bestFloor, w.floor + 1),
          bestScore: Math.max(prev.bestScore, totalScore),
        };
      });
      phaseRef.current = "floor_clear";
      audioRef.current?.setPaused(true);
      syncHudNow();
    },
    [syncHudNow]
  );

  const loadFloor = useCallback(
    (
      targetFloor: number,
      activePhase: GamePhase,
      carryScore = 0,
      keepRunAds = false
    ) => {
      audioRef.current?.unlock();
      keysPressedRef.current.clear();
      touchRunRef.current = false;
      touchHideRef.current = false;
      hadBossOnFloorRef.current = false;
      lastBossWonRef.current = false;
      fatalFreezeTimerRef.current = 0;
      pendingFatalPhaseRef.current = null;
      const prevAds = keepRunAds ? worldRef.current.adsWatchedThisRun : 0;
      const prevRevives = keepRunAds ? worldRef.current.revivesUsedThisRun : 0;
      const blessing =
        activePhase !== "menu" ? preRunBlessingRef.current : false;
      const consumePack =
        activePhase !== "menu" && (sanctumRef.current.starterPacks ?? 0) > 0;
      if (activePhase !== "menu") {
        preRunBlessingRef.current = false;
        sanctumOpenAfterClearRef.current = false;
        pendingNextFloorRef.current = null;
        if (consumePack) {
          setSanctum((prev) => {
            const next: SanctumSaveData = {
              ...prev,
              starterPacks: Math.max(0, (prev.starterPacks ?? 0) - 1),
            };
            sanctumRef.current = next;
            return next;
          });
        }
      }

      const seedBase =
        targetFloor * 7919 +
        (testConfigRef.current.mazeSeedOffset ?? 0) * 104729 +
        42;
      worldRef.current = createMazeFloorWorld(
        targetFloor,
        sanctumRef.current,
        testConfigRef.current,
        carryScore,
        seedBase,
        {
          preRunBlessing: blessing,
          useStarterPack: consumePack,
          adsWatchedThisRun: prevAds + (blessing ? 1 : 0),
          revivesUsedThisRun: prevRevives,
          carryBoons: keepRunAds ? { ...worldRef.current.activeBoons } : {},
          carryKills: keepRunAds ? worldRef.current.runKills : 0,
          carryGold: keepRunAds ? worldRef.current.runGold : 0,
        }
      );
      if (activePhase !== "menu") {
        initializeFloorModeState(
          worldRef.current,
          sanctumRef.current,
          sanctumRef.current.language
        );
      }
      camYawRef.current = worldRef.current.player.yaw;
      duelRef.current = null;
      phaseRef.current = activePhase;
      rebuildWorldFlagRef.current = true;
      projectedPopupsRef.current = [];
      projectedEnemiesRef.current = [];
      cutinRef.current = null;
      oniCutinCooldownRef.current = 0;
      if (activePhase !== "menu") {
        const ch = getChapterForFloor(targetFloor);
        const lang = sanctumRef.current.language;
        whisperRef.current = {
          text: `${FLOOR_MODE_SPECS[worldRef.current.floorMode].name[lang]} · ${ch.storyText[lang]}`,
          ttl: 4.5,
        };
      } else {
        whisperRef.current = null;
      }
      audioRef.current?.setPaused(
        activePhase !== "playing_seals" && activePhase !== "playing_escape"
      );
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      syncHudNow();
    },
    [syncHudNow]
  );

  const handleStartNewRun = useCallback(
    (floorOverride?: number) => {
      pendingNextFloorRef.current = null;
      sanctumOpenAfterClearRef.current = false;
      const nextSeedOffset = (testConfigRef.current.mazeSeedOffset ?? 0) + 1;
      const nextCfg = { ...testConfigRef.current, mazeSeedOffset: nextSeedOffset };
      testConfigRef.current = nextCfg;
      setTestConfig(nextCfg);
      const f = floorOverride ?? nextCfg.startFloor;
      loadFloor(f, "playing_seals", 0, false);
    },
    [loadFloor]
  );

  const handleAdvancePendingFloor = useCallback(() => {
    const nextFloor =
      pendingNextFloorRef.current ?? worldRef.current.floor + 1;
    loadFloor(nextFloor, "playing_seals", worldRef.current.score, true);
  }, [loadFloor]);

  const handleOpenSanctuaryAfterClear = useCallback(() => {
    pendingNextFloorRef.current = worldRef.current.floor + 1;
    sanctumOpenAfterClearRef.current = true;
    phaseRef.current = "menu";
    audioRef.current?.setPaused(true);
    syncHudNow();
  }, [syncHudNow]);

  const handleRestartFloor = useCallback(() => {
    loadFloor(worldRef.current.floor, "playing_seals", worldRef.current.score, true);
  }, [loadFloor]);

  const handleExitToMenu = useCallback(() => {
    pendingNextFloorRef.current = null;
    sanctumOpenAfterClearRef.current = false;
    loadFloor(testConfigRef.current.startFloor, "menu", 0, false);
  }, [loadFloor]);

  const handleTogglePause = useCallback(() => {
    if (
      phaseRef.current === "playing_seals" ||
      phaseRef.current === "playing_escape"
    ) {
      phaseRef.current = "paused";
      keysPressedRef.current.clear();
      audioRef.current?.setPaused(true);
      syncHudNow();
    } else if (phaseRef.current === "paused") {
      phaseRef.current = worldRef.current.isCrimsonPhase
        ? "playing_escape"
        : "playing_seals";
      audioRef.current?.setPaused(false);
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleCompleteDuel = useCallback(() => {
    const duel = duelRef.current;
    if (!duel || duel.status === "fighting") return;
    const won = duel.status === "won";
    lastBossWonRef.current = won;
    hadBossOnFloorRef.current = true;
    const w = worldRef.current;
    const bonusScore = won ? 350 : 120;
    const totalScore = w.score + bonusScore;
    w.score = totalScore;

    const bountyEggs = w.bounty.completed ? w.bounty.rewardEggs : 0;
    const maxStarEggs = won && !duel.starAwarded ? 3 : 0;
    const oathEggs = w.activeOaths?.length ?? 0;
    const gainEggs = bountyEggs + maxStarEggs + oathEggs;

    pendingNextFloorRef.current = duel.bossFloor + 1;
    sanctumOpenAfterClearRef.current = false;

    setSanctum((prev) => {
      const spId = duel.speciesId;
      const curStar = getCompanionStarLevel(spId, prev.speciesStars);
      const nextStar = won ? Math.min(10, curStar + 1) : curStar;
      return {
        ...prev,
        bankedEggs: prev.bankedEggs + gainEggs,
        spiritPoints: (prev.spiritPoints ?? 0) + totalScore,
        speciesStars: {
          ...prev.speciesStars,
          [spId]: nextStar,
        },
        highestUnlockedFloor: Math.max(
          prev.highestUnlockedFloor ?? 1,
          duel.bossFloor + 1
        ),
        bestFloor: Math.max(prev.bestFloor, duel.bossFloor + 1),
        bestScore: Math.max(prev.bestScore, totalScore),
      };
    });
    phaseRef.current = "floor_clear";
    syncHudNow();
  }, [syncHudNow]);

  const handleTriggerDragonStrike = useCallback(() => {
    const duel = duelRef.current;
    if (!duel || phaseRef.current !== "boss_duel") return;
    if (triggerBossStrike(duel)) {
      if (duel.lastHitKind === "parry") {
        audioRef.current?.playParryClang();
      } else {
        audioRef.current?.playDragonBurst();
      }
      traumaRef.current = Math.min(1, traumaRef.current + 0.55);
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerBossParry = useCallback(() => {
    const duel = duelRef.current;
    if (!duel || phaseRef.current !== "boss_duel") return;
    if (triggerBossParry(duel)) {
      if (duel.lastHitKind === "parry") {
        audioRef.current?.playParryClang();
        traumaRef.current = Math.min(1, traumaRef.current + 0.65);
      } else {
        audioRef.current?.playBossSlash(true);
        traumaRef.current = Math.min(1, traumaRef.current + 0.25);
      }
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerBossUltimate = useCallback(() => {
    const duel = duelRef.current;
    if (!duel || phaseRef.current !== "boss_duel") return;
    if (triggerBossUltimate(duel)) {
      audioRef.current?.playTwinUltimateRoar();
      traumaRef.current = Math.min(1, traumaRef.current + 0.9);
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerBossBurn = useCallback(() => {
    const duel = duelRef.current;
    if (!duel || phaseRef.current !== "boss_duel") return;
    if (triggerBossBurn(duel)) {
      audioRef.current?.playDragonBurst();
      traumaRef.current = Math.min(1, traumaRef.current + 0.5);
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerBossHeal = useCallback(() => {
    const duel = duelRef.current;
    if (!duel || phaseRef.current !== "boss_duel") return;
    if (triggerBossHeal(duel)) {
      audioRef.current?.playHealChime();
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleOpenAdModal = useCallback(
    (kind: AdRewardKind) => {
      if (
        phaseRef.current === "playing_seals" ||
        phaseRef.current === "playing_escape"
      ) {
        adPausedGameRef.current = true;
        phaseRef.current = "paused";
        audioRef.current?.setPaused(true);
      } else {
        adPausedGameRef.current = false;
      }
      setPendingAdKind(kind);
      syncHudNow();
    },
    [syncHudNow]
  );

  const handleCompleteAd = useCallback(
    (kind: AdRewardKind) => {
      setPendingAdKind(null);
      const w = worldRef.current;

      setSanctum((prev) => {
        const nextAdStats = {
          totalAdsWatched: prev.adStats.totalAdsWatched + 1,
          reviveAdsWatched:
            prev.adStats.reviveAdsWatched + (kind === "revive" ? 1 : 0),
          bonusAdsWatched:
            prev.adStats.bonusAdsWatched + (kind !== "revive" ? 1 : 0),
        };
        let extraEggs = 0;
        if (kind === "mystery_egg" || kind === "rescue_eggs") extraEggs = 1;
        if (kind === "double_clear") extraEggs = 2;

        const next: SanctumSaveData = {
          ...prev,
          bankedEggs: prev.bankedEggs + extraEggs,
          totalHatched: prev.totalHatched + extraEggs,
          adStats: nextAdStats,
        };
        sanctumRef.current = next;
        return next;
      });

      if (kind === "revive") {
        reviveMazePlayer(w);
        phaseRef.current = w.isCrimsonPhase
          ? "playing_escape"
          : "playing_seals";
        audioRef.current?.playPickup("talisman");
        audioRef.current?.setPaused(false);
      } else if (kind === "pre_run_blessing") {
        preRunBlessingRef.current = true;
        audioRef.current?.playPickup("talisman");
      } else if (kind === "battery" || kind === "radar") {
        applyAdRewardInWorld(w, kind);
        audioRef.current?.playPickup("oil");
      } else if (kind === "double_clear") {
        applyAdRewardInWorld(w, "double_clear");
        w.score += 500;
        audioRef.current?.playPickup("egg");
      } else if (kind === "rescue_eggs") {
        audioRef.current?.playPickup("egg");
      }

      if (adPausedGameRef.current) {
        adPausedGameRef.current = false;
        phaseRef.current = w.isCrimsonPhase
          ? "playing_escape"
          : "playing_seals";
        audioRef.current?.setPaused(false);
      }
      syncHudNow();
    },
    [syncHudNow]
  );

  const handleCancelAd = useCallback(() => {
    setPendingAdKind(null);
    if (adPausedGameRef.current) {
      adPausedGameRef.current = false;
      phaseRef.current = worldRef.current.isCrimsonPhase
        ? "playing_escape"
        : "playing_seals";
      audioRef.current?.setPaused(false);
    }
    syncHudNow();
  }, [syncHudNow]);

  const handleUpdateTestConfig = useCallback(
    (patch: Partial<GameTestConfig>) => {
      const maxUnlocked = Math.max(1, sanctumRef.current.highestUnlockedFloor ?? 1);
      const safePatch =
        patch.startFloor !== undefined
          ? {
              ...patch,
              startFloor: Math.max(1, Math.min(maxUnlocked, patch.startFloor)),
            }
          : patch;
      setTestConfig((prev) => {
        const next = { ...prev, ...safePatch };
        testConfigRef.current = next;
        return next;
      });
      if (
        (safePatch.mazeSizeMode ||
          safePatch.startFloor !== undefined ||
          safePatch.mazeBlueprint !== undefined ||
          safePatch.preferredFloorMode !== undefined ||
          safePatch.mazeSeedOffset !== undefined) &&
        phaseRef.current === "menu"
      ) {
        loadFloor(safePatch.startFloor ?? testConfigRef.current.startFloor, "menu", 0);
        return;
      }
      syncHudNow();
    },
    [loadFloor, syncHudNow]
  );

  const handleRerollMaze = useCallback(() => {
    const nextOffset = (testConfigRef.current.mazeSeedOffset ?? 0) + 1;
    handleUpdateTestConfig({ mazeSeedOffset: nextOffset });
    audioRef.current?.playDashWhoosh();
  }, [handleUpdateTestConfig]);

  const handleSelectBlueprint = useCallback(
    (blueprint: MazeBlueprintId) => {
      setSanctum((prev) => {
        const next: SanctumSaveData = { ...prev, selectedBlueprint: blueprint };
        sanctumRef.current = next;
        return next;
      });
      handleUpdateTestConfig({ mazeBlueprint: blueprint });
      audioRef.current?.playPickup("talisman");
    },
    [handleUpdateTestConfig]
  );

  const handleSetLanguage = useCallback(
    (lang: AppLanguage) => {
      setSanctum((prev) => {
        const next = { ...prev, language: lang };
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleSetAudio = useCallback(
    (masterVolume: number, muted: boolean) => {
      setSanctum((prev) => {
        const next = { ...prev, masterVolume, muted };
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleEquipSpecies = useCallback(
    (speciesId: string) => {
      setSanctum((prev) => {
        if (!prev.unlockedSpeciesIds.includes(speciesId)) return prev;
        const next: SanctumSaveData = {
          ...prev,
          equippedSpeciesId: speciesId,
          subSpeciesId: prev.subSpeciesId === speciesId ? null : prev.subSpeciesId,
        };
        sanctumRef.current = next;
        return next;
      });
      rebuildWorldFlagRef.current = true;
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleEquipSubSpecies = useCallback(
    (speciesId: string | null) => {
      setSanctum((prev) => {
        if (
          speciesId &&
          (!prev.unlockedSpeciesIds.includes(speciesId) ||
            speciesId === prev.equippedSpeciesId)
        ) {
          return prev;
        }
        const next: SanctumSaveData = { ...prev, subSpeciesId: speciesId };
        sanctumRef.current = next;
        return next;
      });
      rebuildWorldFlagRef.current = true;
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleSetEvoPath = useCallback(
    (speciesId: string, path: DragonEvoPath) => {
      setSanctum((prev) => {
        const next: SanctumSaveData = {
          ...prev,
          evolutionPaths: { ...(prev.evolutionPaths ?? {}), [speciesId]: path },
        };
        sanctumRef.current = next;
        return next;
      });
      rebuildWorldFlagRef.current = true;
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleToggleOath = useCallback(
    (oathId: BloodmoonOathId) => {
      setSanctum((prev) => {
        const cur = prev.activeOaths ?? [];
        const exists = cur.includes(oathId);
        const nextOaths = exists ? cur.filter((id) => id !== oathId) : [...cur, oathId];
        const next: SanctumSaveData = { ...prev, activeOaths: nextOaths };
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleUnlockSpecies = useCallback(
    (speciesId: string) => {
      setSanctum((prev) => {
        if (prev.unlockedSpeciesIds.includes(speciesId) || prev.bankedEggs < 2) {
          return prev;
        }
        audioRef.current?.playPickup("egg");
        const next: SanctumSaveData = {
          ...prev,
          bankedEggs: prev.bankedEggs - 2,
          unlockedSpeciesIds: [...prev.unlockedSpeciesIds, speciesId],
          speciesStars: { ...prev.speciesStars, [speciesId]: 1 },
          equippedSpeciesId: speciesId,
        };
        sanctumRef.current = next;
        return next;
      });
      rebuildWorldFlagRef.current = true;
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleBuyUpgrade = useCallback(
    (upgradeId: UpgradeId) => {
      const spec = UPGRADE_SPECS.find((u) => u.id === upgradeId);
      if (!spec) return;
      setSanctum((prev) => {
        const curLv = prev.upgrades[upgradeId] ?? 0;
        const cost = spec.baseCost + curLv;
        if (curLv >= spec.maxLevel || prev.bankedEggs < cost) return prev;
        audioRef.current?.playPickup("egg");
        const next: SanctumSaveData = {
          ...prev,
          bankedEggs: prev.bankedEggs - cost,
          upgrades: {
            ...prev.upgrades,
            [upgradeId]: curLv + 1,
          },
        };
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handlePerformFusion = useCallback(
    (speciesAId: string, speciesBId: string) => {
      setSanctum((prev) => {
        const next = performEggFusion(speciesAId, speciesBId, prev);
        if (!next) return prev;
        audioRef.current?.playPickup("egg");
        sanctumRef.current = next;
        return next;
      });
      rebuildWorldFlagRef.current = true;
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleExchangeEgg = useCallback(() => {
    setSanctum((prev) => {
      const next = exchangePointsForEgg(prev);
      if (!next) return prev;
      audioRef.current?.playPickup("egg");
      sanctumRef.current = next;
      return next;
    });
    setTimeout(() => syncHudNow(), 0);
  }, [syncHudNow]);

  const handleBuyBattlePack = useCallback(() => {
    setSanctum((prev) => {
      const next = buyBattlePackWithPoints(prev);
      if (!next) return prev;
      audioRef.current?.playPickup("talisman");
      sanctumRef.current = next;
      return next;
    });
    setTimeout(() => syncHudNow(), 0);
  }, [syncHudNow]);

  const handleAscendWithPoints = useCallback(() => {
    setSanctum((prev) => {
      const next = ascendEquippedWithPoints(prev);
      if (!next) return prev;
      audioRef.current?.playTwinUltimateRoar();
      sanctumRef.current = next;
      return next;
    });
    rebuildWorldFlagRef.current = true;
    setTimeout(() => syncHudNow(), 0);
  }, [syncHudNow]);

  const handleUpgradeCard = useCallback(
    (cardId: MazeCardId) => {
      setSanctum((prev) => {
        const next = upgradeMazeCard(cardId, prev);
        if (!next) return prev;
        audioRef.current?.playPickup("egg");
        sanctumRef.current = next;
        return next;
      });
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleToggleCard = useCallback(
    (cardId: MazeCardId) => {
      setSanctum((prev) => {
        const next = toggleEquipMazeCard(cardId, prev);
        sanctumRef.current = next;
        return next;
      });
      audioRef.current?.playPickup("talisman");
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleUpgradeSkillMastery = useCallback(
    (skillId: SkillMasteryId) => {
      setSanctum((prev) => {
        const next = upgradeSkillMastery(skillId, prev);
        if (!next) return prev;
        audioRef.current?.playTwinUltimateRoar();
        sanctumRef.current = next;
        return next;
      });
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleUnlockCombatSkill = useCallback(
    (skillId: string) => {
      setSanctum((prev) => {
        const next = unlockCombatSkillWithPoints(skillId, prev);
        if (!next) return prev;
        audioRef.current?.playPickup("talisman");
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleUpgradeCombatSkillWithEgg = useCallback(
    (skillId: string) => {
      setSanctum((prev) => {
        const next = upgradeCombatSkillWithEggs(skillId, prev);
        if (!next) return prev;
        audioRef.current?.playTwinUltimateRoar();
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleToggleEquipCombatSkill = useCallback(
    (skillId: string) => {
      setSanctum((prev) => {
        const next = toggleEquipCombatSkill(skillId, prev);
        sanctumRef.current = next;
        return next;
      });
      audioRef.current?.playPickup("talisman");
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleUnlockCharacter = useCallback(
    (charId: CharacterId) => {
      setSanctum((prev) => {
        const next = unlockCharacterWithPoints(charId, prev);
        if (!next) return prev;
        audioRef.current?.playPickup("egg");
        sanctumRef.current = next;
        return next;
      });
      rebuildWorldFlagRef.current = true;
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleEquipCharacter = useCallback(
    (charId: CharacterId) => {
      setSanctum((prev) => {
        const next = equipCharacter(charId, prev);
        sanctumRef.current = next;
        return next;
      });
      audioRef.current?.playPickup("talisman");
      rebuildWorldFlagRef.current = true;
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleUpgradeCharacterWithEgg = useCallback(
    (charId: CharacterId) => {
      setSanctum((prev) => {
        const next = upgradeCharacterWithEggs(charId, prev);
        if (!next) return prev;
        audioRef.current?.playTwinUltimateRoar();
        sanctumRef.current = next;
        return next;
      });
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleBuyConsumable = useCallback(
    (itemId: string) => {
      setSanctum((prev) => {
        const next = buyConsumableWithPoints(itemId, prev);
        if (!next) return prev;
        audioRef.current?.playPickup("oil");
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleToggleEquipConsumable = useCallback(
    (itemId: string) => {
      setSanctum((prev) => {
        const next = toggleEquipConsumable(itemId, prev);
        sanctumRef.current = next;
        return next;
      });
      audioRef.current?.playPickup("talisman");
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleUnlockOrUpgradeRelic = useCallback(
    (itemId: string) => {
      setSanctum((prev) => {
        const next = unlockOrUpgradeRelic(itemId, prev);
        if (!next) return prev;
        audioRef.current?.playPickup("egg");
        sanctumRef.current = next;
        return next;
      });
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleToggleEquipRelic = useCallback(
    (itemId: string) => {
      setSanctum((prev) => {
        const next = toggleEquipRelic(itemId, prev);
        sanctumRef.current = next;
        return next;
      });
      audioRef.current?.playPickup("talisman");
      if (phaseRef.current === "menu") {
        setTimeout(() => loadFloor(testConfigRef.current.startFloor, "menu", 0), 0);
      } else {
        setTimeout(() => syncHudNow(), 0);
      }
    },
    [loadFloor, syncHudNow]
  );

  const handleToggleAmbientMusic = useCallback(() => {
    audioRef.current?.unlock();
    setSanctum((prev) => {
      const nextEnabled = !(prev.ambientMusicEnabled ?? true);
      const next: SanctumSaveData = { ...prev, ambientMusicEnabled: nextEnabled };
      sanctumRef.current = next;
      return next;
    });
    setTimeout(() => syncHudNow(), 0);
  }, [syncHudNow]);

  const handleSelectAmbientTrack = useCallback(
    (trackId: AmbientTrackId) => {
      audioRef.current?.unlock();
      setSanctum((prev) => {
        const next: SanctumSaveData = {
          ...prev,
          ambientMusicEnabled: true,
          ambientTrackId: trackId,
        };
        sanctumRef.current = next;
        return next;
      });
      setTimeout(() => syncHudNow(), 0);
    },
    [syncHudNow]
  );

  const handleToggleComicAutoPlay = useCallback(() => {
    setSanctum((prev) => {
      const next: SanctumSaveData = {
        ...prev,
        comicAutoPlay: !(prev.comicAutoPlay ?? true),
      };
      sanctumRef.current = next;
      return next;
    });
    setTimeout(() => syncHudNow(), 0);
  }, [syncHudNow]);

  const handleTriggerLoadoutSkill = useCallback(
    (slotIndex: number) => {
      if (
        phaseRef.current !== "playing_seals" &&
        phaseRef.current !== "playing_escape"
      ) {
        return;
      }
      const keys = keysPressedRef.current;
      let rawX = joyVecRef.current.x;
      let rawY = joyVecRef.current.y;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) rawX -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) rawX += 1;
      if (keys.has("KeyW") || keys.has("ArrowUp")) rawY -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) rawY += 1;

      if (triggerLoadoutSkillSlot(worldRef.current, sanctumRef.current, slotIndex, rawX, rawY)) {
        const kind = worldRef.current.lastShockwaveKind;
        if (kind === "frost") audioRef.current?.playFrostNova();
        else if (kind === "flare") audioRef.current?.playSpiritFlare();
        else if (kind === "dash") audioRef.current?.playDashWhoosh();
        else if (kind === "ultimate") audioRef.current?.playTwinUltimateRoar();
        else audioRef.current?.playSealChime(false);
        traumaRef.current = Math.min(1, traumaRef.current + 0.3);
        syncHudNow();
      }
    },
    [syncHudNow]
  );

  const handleUseConsumable = useCallback(
    (slotIndex: number) => {
      if (
        phaseRef.current !== "playing_seals" &&
        phaseRef.current !== "playing_escape"
      ) {
        return;
      }
      const nextSanctum = useConsumableSlot(worldRef.current, sanctumRef.current, slotIndex);
      if (nextSanctum) {
        sanctumRef.current = nextSanctum;
        setSanctum(nextSanctum);
        audioRef.current?.playPickup("talisman");
        traumaRef.current = Math.min(1, traumaRef.current + 0.25);
        syncHudNow();
      }
    },
    [syncHudNow]
  );

  const handleResolveAltar = useCallback(
    (choice: boolean | "dismantle") => {
      const res = resolveAltarChoice(worldRef.current, choice, sanctumRef.current);
      if (res.grantedBankedEgg) {
        setSanctum((prev) => ({
          ...prev,
          bankedEggs: prev.bankedEggs + 1,
          totalHatched: prev.totalHatched + 1,
        }));
      }
      if (choice === true || choice === "dismantle") {
        audioRef.current?.playPickup("talisman");
      }
      syncHudNow();
    },
    [syncHudNow]
  );

  const handleTriggerSkill = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    if (triggerActiveDragonSkill(worldRef.current, sanctumRef.current)) {
      const lang = sanctumRef.current.language;
      const sp = getDragonSpeciesById(sanctumRef.current.equippedSpeciesId);
      triggerCutin("dragon", sp.companionName[lang], sp.skillName[lang], 1.15);
      audioRef.current?.playSealChime(false);
      traumaRef.current = Math.min(1, traumaRef.current + 0.32);
      syncHudNow();
    }
  }, [syncHudNow, triggerCutin]);

  const handleTriggerDash = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    const keys = keysPressedRef.current;
    let rawX = joyVecRef.current.x;
    let rawY = joyVecRef.current.y;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) rawX -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) rawX += 1;
    if (keys.has("KeyW") || keys.has("ArrowUp")) rawY -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) rawY += 1;

    if (triggerDashSkill(worldRef.current, rawX, rawY)) {
      audioRef.current?.playDashWhoosh();
      traumaRef.current = Math.min(1, traumaRef.current + 0.22);
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerUltimate = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    if (triggerTwinWyrmUltimate(worldRef.current, sanctumRef.current)) {
      const lang = sanctumRef.current.language;
      const sp = getDragonSpeciesById(sanctumRef.current.equippedSpeciesId);
      const comboName = worldRef.current.dualCombo?.name[lang];
      triggerCutin(
        "ultimate",
        comboName ?? (lang === "vi" ? "SONG LONG HỢP KÍCH" : lang === "ja" ? "双龍共鳴奥義" : "TWIN WYRM RESONANCE"),
        `${sp.companionName[lang]} — ${SHRINE_UI_TEXT[lang].btnUlt}`,
        1.45
      );
      audioRef.current?.playTwinUltimateRoar();
      traumaRef.current = Math.min(1, traumaRef.current + 0.85);
      syncHudNow();
    }
  }, [syncHudNow, triggerCutin]);

  const handleTriggerDecoy = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    if (triggerDecoyBell(worldRef.current)) {
      audioRef.current?.playSealChime(false);
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerFrostNova = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    if (triggerFrostNovaSkill(worldRef.current)) {
      const lang = sanctumRef.current.language;
      triggerCutin(
        "shadow",
        lang === "vi" ? "BĂNG GIÁ ĐÔNG CỨNG" : lang === "ja" ? "氷結ノヴァ" : "FROST NOVA",
        SHRINE_UI_TEXT[lang].msgFrostUsed,
        1.0
      );
      audioRef.current?.playFrostNova();
      traumaRef.current = Math.min(1, traumaRef.current + 0.34);
      syncHudNow();
    }
  }, [syncHudNow, triggerCutin]);

  const handleTriggerSpiritFlare = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    if (triggerSpiritFlareSkill(worldRef.current)) {
      const lang = sanctumRef.current.language;
      triggerCutin(
        "dragon",
        lang === "vi" ? "QUANG MINH BỘC PHÁ" : lang === "ja" ? "神光フレア" : "SPIRIT FLARE",
        SHRINE_UI_TEXT[lang].msgFlareUsed,
        1.05
      );
      audioRef.current?.playSpiritFlare();
      traumaRef.current = Math.min(1, traumaRef.current + 0.3);
      syncHudNow();
    }
  }, [syncHudNow, triggerCutin]);

  const handleTriggerWallBreach = useCallback(() => {
    if (
      phaseRef.current !== "playing_seals" &&
      phaseRef.current !== "playing_escape"
    ) {
      return;
    }
    if (triggerWallBreach(worldRef.current)) {
      audioRef.current?.playWallShatter();
      traumaRef.current = Math.min(1, traumaRef.current + 0.42);
      syncHudNow();
    } else {
      syncHudNow();
    }
  }, [syncHudNow]);

  const handleTriggerAttack = useCallback(
    (aimDirX?: number, aimDirZ?: number) => {
      if (
        phaseRef.current !== "playing_seals" &&
        phaseRef.current !== "playing_escape"
      ) {
        return;
      }
      if (worldRef.current.pendingBoonDraft || worldRef.current.activeAltar) return;
      if (triggerPrimaryAttack(worldRef.current, aimDirX, aimDirZ)) {
        audioRef.current?.playBossSlash(true);
        traumaRef.current = Math.min(1, traumaRef.current + 0.14);
        syncHudNow();
      }
    },
    [syncHudNow]
  );

  const handlePickBoon = useCallback(
    (boonId: string) => {
      const prevSynIds = new Set(
        computeActiveSynergies(worldRef.current.activeBoons).map((s) => s.id)
      );
      if (pickRogueliteBoon(worldRef.current, boonId)) {
        audioRef.current?.playSealChime(true);
        const lang = sanctumRef.current.language;
        const newSyn = computeActiveSynergies(worldRef.current.activeBoons).find(
          (s) => !prevSynIds.has(s.id)
        );
        if (newSyn) {
          triggerCutin("ultimate", newSyn.name[lang], newSyn.summary[lang], 1.65);
        }
        syncHudNow();
      }
    },
    [syncHudNow, triggerCutin]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        e.preventDefault();
      }
      if (phaseRef.current === "menu" && (code === "Enter" || code === "Space")) {
        if (pendingNextFloorRef.current !== null) {
          handleAdvancePendingFloor();
        } else {
          handleStartNewRun();
        }
        return;
      }
      if (worldRef.current.pendingBoonDraft && !e.repeat) {
        if (code === "Digit1" && worldRef.current.pendingBoonDraft[0]) {
          handlePickBoon(worldRef.current.pendingBoonDraft[0].boon.id);
          return;
        }
        if (code === "Digit2" && worldRef.current.pendingBoonDraft[1]) {
          handlePickBoon(worldRef.current.pendingBoonDraft[1].boon.id);
          return;
        }
        if (code === "Digit3" && worldRef.current.pendingBoonDraft[2]) {
          handlePickBoon(worldRef.current.pendingBoonDraft[2].boon.id);
          return;
        }
      }
      if (code === "KeyP" || code === "Escape") {
        handleTogglePause();
        return;
      }
      if (phaseRef.current === "boss_duel") {
        if ((code === "Space" || code === "Enter") && !e.repeat) {
          handleTriggerDragonStrike();
          return;
        }
        if ((code === "KeyE" || code === "KeyK") && !e.repeat) {
          handleTriggerBossParry();
          return;
        }
        if (code === "KeyR" && !e.repeat) {
          handleTriggerBossUltimate();
          return;
        }
        if (code === "KeyQ" && !e.repeat) {
          handleTriggerBossBurn();
          return;
        }
        if (code === "KeyF" && !e.repeat) {
          handleTriggerBossHeal();
          return;
        }
      }
      if ((code === "KeyJ" || code === "Space") && !e.repeat) {
        handleTriggerAttack();
      }
      if (code === "Digit1" && !e.repeat) handleTriggerLoadoutSkill(0);
      if (code === "Digit2" && !e.repeat) handleTriggerLoadoutSkill(1);
      if (code === "Digit3" && !e.repeat) handleTriggerLoadoutSkill(2);
      if (code === "Digit4" && !e.repeat) handleTriggerLoadoutSkill(3);
      if (code === "Digit5" && !e.repeat) handleUseConsumable(0);
      if (code === "Digit6" && !e.repeat) handleUseConsumable(1);
      if (code === "KeyL" && !e.repeat) {
        toggleLightQueuedRef.current = true;
      }
      if (code === "KeyC" && !e.repeat) {
        handleTriggerDash();
      }
      if (code === "KeyX" && !e.repeat) {
        handleTriggerFrostNova();
      }
      if (code === "KeyZ" && !e.repeat) {
        handleTriggerSpiritFlare();
      }
      if (code === "KeyB" && !e.repeat) {
        handleTriggerWallBreach();
      }
      if (code === "KeyE" && !e.repeat) {
        handleTriggerSkill();
      }
      if (code === "KeyR" && !e.repeat) {
        handleTriggerUltimate();
      }
      if (code === "KeyQ" && !e.repeat) {
        handleTriggerDecoy();
      }
      if (code === "KeyV" && !e.repeat) {
        const cur = testConfigRef.current.cameraViewMode;
        const nextMode =
          CAMERA_ORDER[(CAMERA_ORDER.indexOf(cur) + 1) % CAMERA_ORDER.length];
        handleUpdateTestConfig({ cameraViewMode: nextMode });
      }
      if (code === "KeyM" && !e.repeat) {
        handleSetAudio(
          sanctumRef.current.masterVolume,
          !sanctumRef.current.muted
        );
      }
      keysPressedRef.current.add(code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.code);
    };
    const onBlur = () => {
      keysPressedRef.current.clear();
      touchRunRef.current = false;
      touchHideRef.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [
    handleAdvancePendingFloor,
    handlePickBoon,
    handleSetAudio,
    handleStartNewRun,
    handleTogglePause,
    handleTriggerAttack,
    handleTriggerBossBurn,
    handleTriggerBossHeal,
    handleTriggerBossParry,
    handleTriggerBossUltimate,
    handleTriggerDash,
    handleTriggerDecoy,
    handleTriggerDragonStrike,
    handleTriggerFrostNova,
    handleTriggerLoadoutSkill,
    handleTriggerSkill,
    handleTriggerSpiritFlare,
    handleTriggerUltimate,
    handleTriggerWallBreach,
    handleUpdateTestConfig,
    handleUseConsumable,
  ]);

  // Isolated Three.js WebGL Mount
  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const audio = new ShrineAudioEngine();
    audio.setVolume(sanctumRef.current.masterVolume, sanctumRef.current.muted);
    audio.setAmbientMusic(
      sanctumRef.current.ambientMusicEnabled ?? true,
      sanctumRef.current.ambientMusicVolume ?? 0.45,
      sanctumRef.current.ambientTrackId ?? "rainy_temple"
    );
    audioRef.current = audio;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    const isSoftwareGl = detectSoftwareGl(renderer.getContext());
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(
      Math.max(1, mountEl.clientWidth),
      Math.max(1, mountEl.clientHeight)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mountEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    const bgDark = new THREE.Color(0x020307);
    const bgCrimson = new THREE.Color(0x110307);
    const moonColorNormal = new THREE.Color(0x60a5fa);
    const moonColorCrimson = new THREE.Color(0xf43f5e);
    scene.background = bgDark.clone();
    const fog = new THREE.FogExp2(0x020307, 0.048);
    scene.fog = fog;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.24;

    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(1, mountEl.clientWidth) / Math.max(1, mountEl.clientHeight),
      0.2,
      180
    );
    camera.position.set(0, 15, 11);

    const hemiLight = new THREE.HemisphereLight(0x475569, 0x05070c, 0.14);
    scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight(0x60a5fa, 0.2);
    moonLight.position.set(16, 28, 12);
    moonLight.castShadow = !isSoftwareGl;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.near = 2;
    moonLight.shadow.camera.far = 75;
    moonLight.shadow.camera.left = -28;
    moonLight.shadow.camera.right = 28;
    moonLight.shadow.camera.top = 28;
    moonLight.shadow.camera.bottom = -28;
    moonLight.shadow.bias = -0.0005;
    scene.add(moonLight);

    const flashlight = new THREE.SpotLight(
      0xfde68a,
      94,
      29,
      Math.PI / 4.7,
      0.54,
      1.35
    );
    scene.add(flashlight);
    scene.add(flashlight.target);

    const lanternGlow = new THREE.PointLight(0xf59e0b, 3.6, 6.2, 1.85);
    scene.add(lanternGlow);

    const PARTICLE_CAP = 56;
    const particleGeo = new THREE.OctahedronGeometry(0.11, 0);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const particlesMesh = new THREE.InstancedMesh(
      particleGeo,
      particleMat,
      PARTICLE_CAP
    );
    particlesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(particlesMesh);

    const pLife = new Float32Array(PARTICLE_CAP);
    const pMaxLife = new Float32Array(PARTICLE_CAP);
    const pPos = new Float32Array(PARTICLE_CAP * 3);
    const pVel = new Float32Array(PARTICLE_CAP * 3);
    let pCursor = 0;

    const spawnBurst = (
      wx: number,
      wy: number,
      wz: number,
      count: number,
      colorHex: number
    ) => {
      particleMat.color.setHex(colorHex);
      for (let i = 0; i < count; i++) {
        const idx = pCursor % PARTICLE_CAP;
        pCursor++;
        pLife[idx] = 0.45 + Math.random() * 0.3;
        pMaxLife[idx] = pLife[idx];
        pPos[idx * 3] = wx;
        pPos[idx * 3 + 1] = wy;
        pPos[idx * 3 + 2] = wz;
        const a = Math.random() * Math.PI * 2;
        const spd = 2.2 + Math.random() * 3.8;
        pVel[idx * 3] = Math.cos(a) * spd;
        pVel[idx * 3 + 1] = 2.5 + Math.random() * 3.5;
        pVel[idx * 3 + 2] = Math.sin(a) * spd;
      }
    };

    // Zero-GC Expanding 3D Shockwave Ring Pool (Dash / Skill / Ultimate / Seal / Talisman)
    const RING_CAP = 5;
    const ringGeo = new THREE.RingGeometry(0.65, 1.0, 28);
    ringGeo.rotateX(-Math.PI * 0.5);
    const ringPool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    const ringLife = new Float32Array(RING_CAP);
    const ringMaxLife = new Float32Array(RING_CAP);
    const ringMaxScale = new Float32Array(RING_CAP);
    for (let i = 0; i < RING_CAP; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      ringPool.push({ mesh, mat });
    }
    let ringCursor = 0;
    let lastShockwaveSeq = 0;
    let heartbeatAccum = 0;
    const spawnShockwaveRing = (
      wx: number,
      wz: number,
      colorHex: number,
      maxScale: number,
      duration = 0.55
    ) => {
      const idx = ringCursor % RING_CAP;
      ringCursor++;
      ringLife[idx] = duration;
      ringMaxLife[idx] = duration;
      ringMaxScale[idx] = maxScale;
      const entry = ringPool[idx];
      entry.mat.color.setHex(colorHex);
      entry.mat.opacity = 0.9;
      entry.mesh.position.set(wx, 0.14, wz);
      entry.mesh.scale.setScalar(0.6);
      entry.mesh.visible = true;
    };

    // Zero-GC Ambient Biome Spirit Particles (Fireflies / Sakura Spirit Orbs / Frost / Embers)
    const glowParticleTex = createGlowParticleTexture();
    const mistTex = createMistSpriteTexture();
    const AMBIENT_COUNT = 160;
    const ambPos = new Float32Array(AMBIENT_COUNT * 3);
    const ambVel = new Float32Array(AMBIENT_COUNT * 3);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambPos[i * 3] = (Math.random() - 0.5) * 32;
      ambPos[i * 3 + 1] = 0.35 + Math.random() * 4.4;
      ambPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
      ambVel[i * 3] = (Math.random() - 0.5) * 0.65;
      ambVel[i * 3 + 1] = 0.16 + Math.random() * 0.38;
      ambVel[i * 3 + 2] = (Math.random() - 0.5) * 0.65;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute("position", new THREE.BufferAttribute(ambPos, 3));
    const ambMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      map: glowParticleTex,
      size: 0.36,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ambPoints = new THREE.Points(ambGeo, ambMat);
    scene.add(ambPoints);

    let currentTextures: ReturnType<typeof createBiomeTextures> | null = null;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    let playerRig: ReturnType<typeof buildLanternPlayerModel> | null = null;
    let companionDragonRig: THREE.Group | null = null;
    let talismanRingRig: THREE.Group | null = null;
    let decoyBellVisual: ReturnType<typeof buildDecoyBellGroup> | null = null;
    let lastShownTalismans = -1;
    let wallInstancedRef: THREE.InstancedMesh | null = null;
    let wallPlinthInstancedRef: THREE.InstancedMesh | null = null;
    let wallWaistInstancedRef: THREE.InstancedMesh | null = null;
    let wallCapInstancedRef: THREE.InstancedMesh | null = null;
    let wallRidgeInstancedRef: THREE.InstancedMesh | null = null;
    const wallInstanceMap = new Map<string, number>();
    let lastBreachSeq = 0;
    let lastWarpSeq = 0;
    const warpPortalVisuals: THREE.Group[] = [];
    const mistClouds: {
      mesh: THREE.Mesh;
      baseX: number;
      baseZ: number;
      baseY: number;
      speed: number;
      phase: number;
    }[] = [];
    const pondRipples: THREE.Object3D[] = [];
    const koiSchools: THREE.Object3D[] = [];
    const sealVisuals = new Map<string, { group: THREE.Group; crystal: THREE.Mesh }>();
    const pickupVisuals = new Map<string, { group: THREE.Group; inner?: THREE.Mesh }>();
    const trapVisuals = new Map<string, THREE.Group>();
    const gateVisuals = new Map<
      string,
      {
        group: THREE.Group;
        beaconMat: THREE.MeshStandardMaterial;
        portalRingMat: THREE.MeshBasicMaterial;
      }
    >();
    const stalkerVisuals = new Map<string, THREE.Group>();
    const chestVisuals = new Map<string, THREE.Group>();
    let realtimeBossRig: THREE.Group | null = null;
    let collapseWallMesh: THREE.Mesh | null = null;

    // Pooled 3D Action Combat Meshes (Projectiles, Traps, Red Ground Telegraphs, Magnetic Orbs, Orbiting Swords)
    const PROJ_CAP = 48;
    const projGeo = new THREE.OctahedronGeometry(0.32, 1);
    const projPool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    for (let i = 0; i < PROJ_CAP; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const mesh = new THREE.Mesh(projGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      projPool.push({ mesh, mat });
    }

    const TRAP_CAP = 18;
    const trapPoolGeo = new THREE.CylinderGeometry(0.45, 0.55, 0.25, 12);
    const trapPool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    for (let i = 0; i < TRAP_CAP; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
      const mesh = new THREE.Mesh(trapPoolGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      trapPool.push({ mesh, mat });
    }

    const TELE_CAP = 12;
    const teleOuterGeo = new THREE.RingGeometry(0.86, 1.0, 32);
    teleOuterGeo.rotateX(-Math.PI * 0.5);
    const teleFillGeo = new THREE.CircleGeometry(0.88, 32);
    teleFillGeo.rotateX(-Math.PI * 0.5);
    const telePool: { group: THREE.Group; fill: THREE.Mesh }[] = [];
    for (let i = 0; i < TELE_CAP; i++) {
      const group = new THREE.Group();
      const outer = new THREE.Mesh(
        teleOuterGeo,
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
      );
      const fill = new THREE.Mesh(
        teleFillGeo,
        new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
      );
      group.add(outer, fill);
      group.visible = false;
      scene.add(group);
      telePool.push({ group, fill });
    }

    const ORB_CAP = 40;
    const orbGeo = new THREE.OctahedronGeometry(0.24, 0);
    const orbPool: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[] = [];
    for (let i = 0; i < ORB_CAP; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const mesh = new THREE.Mesh(orbGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      orbPool.push({ mesh, mat });
    }

    const ORBIT_CAP = 6;
    const swordGeo = new THREE.BoxGeometry(0.14, 0.08, 1.05);
    const swordPool: THREE.Mesh[] = [];
    const swordMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    for (let i = 0; i < ORBIT_CAP; i++) {
      const mesh = new THREE.Mesh(swordGeo, swordMat);
      mesh.visible = false;
      scene.add(mesh);
      swordPool.push(mesh);
    }

    // Mouse Click Aiming on Ground Plane
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
    const hitVec = new THREE.Vector3();
    const ndcVec = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (
        phaseRef.current !== "playing_seals" &&
        phaseRef.current !== "playing_escape"
      ) {
        return;
      }
      if (worldRef.current.pendingBoonDraft || worldRef.current.activeAltar) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ndcVec.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndcVec.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndcVec, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitVec)) {
        attackQueuedAimRef.current = {
          dx: hitVec.x - worldRef.current.player.wx,
          dz: hitVec.z - worldRef.current.player.wz,
        };
      } else {
        attackQueuedAimRef.current = {};
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    const rebuildMazeScene = () => {
      while (worldGroup.children.length > 0) {
        const c = worldGroup.children[0];
        worldGroup.remove(c);
        disposeThreeObject(c);
      }
      if (currentTextures) {
        currentTextures.floorMap.dispose();
        currentTextures.floorBump.dispose();
        currentTextures.wallMap.dispose();
        currentTextures.wallBump.dispose();
      }
      sealVisuals.clear();
      pickupVisuals.clear();
      trapVisuals.clear();
      gateVisuals.clear();
      stalkerVisuals.clear();
      chestVisuals.clear();
      realtimeBossRig = null;
      collapseWallMesh = null;
      wallInstanceMap.clear();
      warpPortalVisuals.length = 0;
      mistClouds.length = 0;
      pondRipples.length = 0;
      koiSchools.length = 0;
      wallInstancedRef = null;
      wallPlinthInstancedRef = null;
      wallWaistInstancedRef = null;
      wallCapInstancedRef = null;
      wallRidgeInstancedRef = null;
      companionDragonRig = null;
      talismanRingRig = null;
      decoyBellVisual = null;
      lastShownTalismans = -1;

      const w = worldRef.current;
      lastBreachSeq = w.breachSeq;
      lastWarpSeq = w.warpSeq;
      const biome = w.biome ?? getMazeBiomeForFloor(w.floor);
      ambMat.color.set(biome.accentHex);
      bgDark.set(biome.fogHex);
      scene.background = (w.isCrimsonPhase ? bgCrimson : bgDark).clone();
      fog.color.copy(scene.background as THREE.Color);

      const textures = createBiomeTextures(biome);
      textures.floorMap.anisotropy = maxAniso;
      textures.wallMap.anisotropy = maxAniso;
      currentTextures = textures;

      const totalSpan = w.gridSize * w.tileSize;
      const half = (w.gridSize - 1) * 0.5;

      textures.floorMap.repeat.set(w.gridSize * 1.65, w.gridSize * 1.65);
      textures.floorBump.repeat.set(w.gridSize * 1.65, w.gridSize * 1.65);
      const floorGeo = new THREE.PlaneGeometry(totalSpan + 48, totalSpan + 48);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.floorMap,
        bumpMap: textures.floorBump,
        bumpScale: 0.14,
        roughness: 0.8,
        metalness: 0.08,
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI * 0.5;
      floorMesh.receiveShadow = !isSoftwareGl;
      worldGroup.add(floorMesh);

      let wallCount = 0;
      for (let z = 0; z < w.gridSize; z++) {
        for (let x = 0; x < w.gridSize; x++) {
          if (w.grid[z][x] === 1) wallCount++;
        }
      }
      const wallHeight = 3.25;
      const wallGeo = new THREE.BoxGeometry(w.tileSize, wallHeight, w.tileSize);
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.wallMap,
        bumpMap: textures.wallBump,
        bumpScale: 0.18,
        roughness: 0.72,
        metalness: 0.14,
      });
      const wallInstanced = new THREE.InstancedMesh(
        wallGeo,
        wallMat,
        Math.max(1, wallCount)
      );
      wallInstanced.castShadow = !isSoftwareGl;
      wallInstanced.receiveShadow = !isSoftwareGl;

      // 1) Tapered Granite Ishigaki Foundation Plinth under every Japanese castle wall block
      const plinthGeo = new THREE.BoxGeometry(
        w.tileSize + 0.16,
        0.32,
        w.tileSize + 0.16
      );
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.86,
        metalness: 0.12,
      });
      const wallPlinthInstanced = new THREE.InstancedMesh(
        plinthGeo,
        plinthMat,
        Math.max(1, wallCount)
      );
      wallPlinthInstanced.receiveShadow = !isSoftwareGl;

      // 2) Lacquered Crimson & Gold Nageshi Cornice Waist Belt circling fortress walls
      const waistGeo = new THREE.BoxGeometry(
        w.tileSize + 0.1,
        0.16,
        w.tileSize + 0.1
      );
      const waistMat = new THREE.MeshPhysicalMaterial({
        color: 0x7f1d1d,
        emissive: 0x450a0a,
        emissiveIntensity: 0.3,
        roughness: 0.34,
        metalness: 0.35,
        clearcoat: 0.7,
      });
      const wallWaistInstanced = new THREE.InstancedMesh(
        waistGeo,
        waistMat,
        Math.max(1, wallCount)
      );

      // 3) Sloped Overhanging Kawara Pagoda Eave Roofs (4-sided pyramid frustum rotated 45°)
      const capGeo = new THREE.CylinderGeometry(
        w.tileSize * 0.58,
        w.tileSize * 0.86,
        0.42,
        4
      );
      capGeo.rotateY(Math.PI * 0.25);
      const capMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b1220,
        roughness: 0.36,
        metalness: 0.45,
        clearcoat: 0.55,
      });
      const wallCapInstanced = new THREE.InstancedMesh(
        capGeo,
        capMat,
        Math.max(1, wallCount)
      );
      wallCapInstanced.castShadow = !isSoftwareGl;

      // 4) Antique Bronze Ridge Beam Crest along roof peak
      const ridgeGeo = new THREE.BoxGeometry(w.tileSize * 0.88, 0.14, 0.18);
      const ridgeMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0x78350f,
        emissiveIntensity: 0.28,
        roughness: 0.28,
        metalness: 0.82,
      });
      const wallRidgeInstanced = new THREE.InstancedMesh(
        ridgeGeo,
        ridgeMat,
        Math.max(1, wallCount)
      );

      const dummy = new THREE.Object3D();
      const plinthDummy = new THREE.Object3D();
      const waistDummy = new THREE.Object3D();
      const capDummy = new THREE.Object3D();
      const ridgeDummy = new THREE.Object3D();
      let wi = 0;
      for (let z = 0; z < w.gridSize; z++) {
        for (let x = 0; x < w.gridSize; x++) {
          if (w.grid[z][x] !== 1) continue;
          const wx = (x - half) * w.tileSize;
          const wz = (z - half) * w.tileSize;
          wallInstanceMap.set(`${x},${z}`, wi);

          dummy.position.set(wx, wallHeight * 0.5, wz);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          wallInstanced.setMatrixAt(wi, dummy.matrix);

          plinthDummy.position.set(wx, 0.16, wz);
          plinthDummy.scale.setScalar(1);
          plinthDummy.updateMatrix();
          wallPlinthInstanced.setMatrixAt(wi, plinthDummy.matrix);

          waistDummy.position.set(wx, 1.15, wz);
          waistDummy.scale.setScalar(1);
          waistDummy.updateMatrix();
          wallWaistInstanced.setMatrixAt(wi, waistDummy.matrix);

          capDummy.position.set(wx, wallHeight + 0.19, wz);
          capDummy.scale.setScalar(1);
          capDummy.updateMatrix();
          wallCapInstanced.setMatrixAt(wi, capDummy.matrix);

          ridgeDummy.position.set(wx, wallHeight + 0.44, wz);
          ridgeDummy.rotation.set(0, (x + z) % 2 === 0 ? 0 : Math.PI * 0.5, 0);
          ridgeDummy.scale.setScalar(1);
          ridgeDummy.updateMatrix();
          wallRidgeInstanced.setMatrixAt(wi, ridgeDummy.matrix);
          wi++;
        }
      }
      wallInstanced.instanceMatrix.needsUpdate = true;
      wallPlinthInstanced.instanceMatrix.needsUpdate = true;
      wallWaistInstanced.instanceMatrix.needsUpdate = true;
      wallCapInstanced.instanceMatrix.needsUpdate = true;
      wallRidgeInstanced.instanceMatrix.needsUpdate = true;
      wallInstancedRef = wallInstanced;
      wallPlinthInstancedRef = wallPlinthInstanced;
      wallWaistInstancedRef = wallWaistInstanced;
      wallCapInstancedRef = wallCapInstanced;
      wallRidgeInstancedRef = wallRidgeInstanced;
      worldGroup.add(
        wallPlinthInstanced,
        wallInstanced,
        wallWaistInstanced,
        wallCapInstanced,
        wallRidgeInstanced
      );

      // Scatter 18 rich Japanese courtyard props (Pines, Zen Lotus Basins, Yukimi Lanterns) tucked cleanly near walls
      let decorPlaced = 0;
      for (let z = 1; z < w.gridSize - 1 && decorPlaced < 18; z += 2) {
        for (let x = 1; x < w.gridSize - 1 && decorPlaced < 18; x += 2) {
          if (w.grid[z][x] !== 0) continue;
          if (Math.abs(x - w.centerCell.x) <= 2 && Math.abs(z - w.centerCell.z) <= 2) {
            continue;
          }
          // Find an adjacent wall to tuck prop cleanly toward edge
          let offX = 0;
          let offZ = 0;
          if (w.grid[z][x - 1] === 1) offX = -w.tileSize * 0.34;
          else if (w.grid[z][x + 1] === 1) offX = w.tileSize * 0.34;
          else if (w.grid[z - 1][x] === 1) offZ = -w.tileSize * 0.34;
          else if (w.grid[z + 1][x] === 1) offZ = w.tileSize * 0.34;
          else continue;

          const style =
            decorPlaced % 4 === 0
              ? "river"
              : decorPlaced % 3 === 0
                ? biome.hybridStyle
                : decorPlaced % 5 === 0
                  ? "amber"
                  : biome.propStyle;
          const prop = buildBiomeDecorProp(style, biome.accentHex);
          prop.position.set(
            (x - half) * w.tileSize + offX,
            0,
            (z - half) * w.tileSize + offZ
          );
          worldGroup.add(prop);
          decorPlaced++;
        }
      }

      // Scenic Outer Japanese Garden Ring: Sacred Reflecting Ponds (Hồ Nước + Hòn Non Bộ), Tsukiyama Mountains (Núi Non Nhỏ) & Sakura/Matsu Trees
      const outerSpan = (w.gridSize * 0.5) * w.tileSize;
      const pondCoords: [number, number, number][] = [
        [-(outerSpan + 5.6), 0, Math.PI * 0.5],
        [outerSpan + 5.6, 0, -Math.PI * 0.5],
        [0, -(outerSpan + 5.6), 0],
        [0, outerSpan + 5.6, Math.PI],
      ];
      for (const [px, pz, rotY] of pondCoords) {
        const pond = buildSacredPondModel(biome);
        pond.position.set(px, 0, pz);
        pond.rotation.y = rotY;
        const rip = pond.getObjectByName("pond_ripple");
        if (rip) pondRipples.push(rip);
        const koi = pond.getObjectByName("koi_school");
        if (koi) koiSchools.push(koi);
        worldGroup.add(pond);
      }

      const mountainCoords: [number, number, number][] = [
        [-(outerSpan + 7.6), -(outerSpan + 6.8), 0.7],
        [outerSpan + 7.6, -(outerSpan + 6.8), -0.7],
        [-(outerSpan + 7.6), outerSpan + 6.8, 2.3],
        [outerSpan + 7.6, outerSpan + 6.8, -2.3],
        [-(outerSpan + 9.6), -7.8, 1.4],
        [outerSpan + 9.6, 7.8, -1.7],
        [-7.8, -(outerSpan + 9.6), 0.15],
        [7.8, outerSpan + 9.6, Math.PI],
      ];
      for (let i = 0; i < mountainCoords.length; i++) {
        const [mx, mz, rotY] = mountainCoords[i];
        const crag = buildMiniatureMountainModel(biome, i);
        crag.position.set(mx, 0, mz);
        crag.rotation.y = rotY;
        worldGroup.add(crag);
      }

      // 12 Tall Blooming Sakura & Matsu Pine Courtyard Sanctuary Trees framing lakes & crags
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
        const dist = outerSpan + 7.4 + (i % 2) * 2.2;
        const tx = Math.cos(a) * dist;
        const tz = Math.sin(a) * dist;
        const tree = buildSakuraGroveTree(biome, i);
        tree.position.set(tx, 0, tz);
        tree.rotation.y = a + i * 0.5;
        worldGroup.add(tree);
      }

      // 22 Ethereal Drifting Low Mist Sprites across courtyard, ponds & mountain cascades
      const mistColor = new THREE.Color(biome.accentHex).lerp(
        new THREE.Color(0xcbd5e1),
        0.65
      );
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const ringR = i < 9 ? outerSpan * 0.45 : outerSpan + 5.6;
        const bx = Math.cos(a) * ringR + ((i * 17) % 5) - 2;
        const bz = Math.sin(a) * ringR + ((i * 23) % 5) - 2;
        const by = 0.24 + (i % 4) * 0.14;
        const mistMat = new THREE.MeshBasicMaterial({
          map: mistTex,
          color: mistColor,
          transparent: true,
          opacity: 0.22 + (i % 3) * 0.04,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const mistPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(6.8 + (i % 3) * 1.4, 6.8 + (i % 3) * 1.4),
          mistMat
        );
        mistPlane.rotation.x = -Math.PI * 0.5;
        mistPlane.position.set(bx, by, bz);
        worldGroup.add(mistPlane);
        mistClouds.push({
          mesh: mistPlane,
          baseX: bx,
          baseZ: bz,
          baseY: by,
          speed: 0.35 + (i % 4) * 0.12,
          phase: i * 0.85,
        });
      }

      for (const s of w.seals) {
        const sm = buildSealModel();
        sm.group.position.set(s.wx, 0, s.wz);
        worldGroup.add(sm.group);
        sealVisuals.set(s.id, sm);
      }

      for (const pk of w.pickups) {
        if (pk.kind === "dragon_egg" || pk.kind === "bloodmoon_egg") {
          const em = buildDragonEggModel();
          if (pk.kind === "bloodmoon_egg") {
            (em.egg.material as THREE.MeshStandardMaterial).color.setHex(0xf43f5e);
            (em.egg.material as THREE.MeshStandardMaterial).emissive.setHex(0xe11d48);
          }
          em.group.position.set(pk.wx, 0, pk.wz);
          worldGroup.add(em.group);
          pickupVisuals.set(pk.id, { group: em.group, inner: em.egg });
        } else {
          const pm = buildPickupPropModel(pk.kind);
          pm.position.set(pk.wx, 0, pk.wz);
          worldGroup.add(pm);
          pickupVisuals.set(pk.id, { group: pm });
        }
      }

      for (const trap of w.boneTraps) {
        const tm = buildBoneTrapModel();
        tm.position.set(trap.wx, 0, trap.wz);
        worldGroup.add(tm);
        trapVisuals.set(trap.id, tm);
      }

      for (const alc of w.alcoves) {
        const am = buildShrineAlcoveModel();
        am.position.set(alc.wx, 0, alc.wz);
        worldGroup.add(am);
      }

      decoyBellVisual = buildDecoyBellGroup();
      decoyBellVisual.group.visible = false;
      worldGroup.add(decoyBellVisual.group);

      for (const gate of w.gates) {
        const gm = buildToriiGateModel(gate.isTrueGate);
        gm.group.position.set(gate.wx, 0, gate.wz);
        worldGroup.add(gm.group);
        gateVisuals.set(gate.id, gm);
      }

      for (const wp of w.warpPortals) {
        const wpm = buildWarpPortalModel(wp.pairId);
        wpm.position.set(wp.wx, 0, wp.wz);
        worldGroup.add(wpm);
        warpPortalVisuals.push(wpm);
      }

      const activeCharSpec = getCharacterSpec(
        sanctumRef.current.equippedCharacterId ?? "warden_kaito"
      );
      playerRig = buildLanternPlayerModel({
        cloakHex: activeCharSpec.cloakHex,
        lanternHex: activeCharSpec.lanternHex,
        hatHex: activeCharSpec.hatHex,
        accentHex: activeCharSpec.accentHex,
      });
      playerRig.group.position.set(w.player.wx, 0, w.player.wz);
      worldGroup.add(playerRig.group);

      // Orbiting 3D Ward Talismans ring around player
      lastShownTalismans = w.player.talismans;
      if (lastShownTalismans > 0) {
        talismanRingRig = buildOrbitingTalismansGroup(lastShownTalismans);
        talismanRingRig.position.set(w.player.wx, 0, w.player.wz);
        worldGroup.add(talismanRingRig);
      }

      // Floating 3D Companion Dragon evolving at every 1..10★ + Evolution Path Crest!
      const sp = getDragonSpeciesById(sanctumRef.current.equippedSpeciesId);
      const star = getCompanionStarLevel(sp.id, sanctumRef.current.speciesStars);
      const tier = getDragonEvolutionTier(star);
      const evoPath = sanctumRef.current.evolutionPaths?.[sp.id] ?? "guardian";
      companionDragonRig = buildEvolvingDragonModel(tier, sp.hex, sp.secondaryHex, evoPath);
      const scale = 0.34 + tier * 0.025;
      companionDragonRig.scale.setScalar(scale);
      companionDragonRig.position.set(w.player.wx - 1.1, 1.45, w.player.wz + 0.9);
      worldGroup.add(companionDragonRig);

      for (const st of w.stalkers) {
        const stm = buildStalkerModel(st.role);
        stm.position.set(st.wx, 0, st.wz);
        worldGroup.add(stm);
        stalkerVisuals.set(st.id, stm);
      }

      for (const ch of w.chests) {
        const cm = buildTreasureChestModel();
        cm.position.set(ch.wx, 0, ch.wz);
        worldGroup.add(cm);
        chestVisuals.set(ch.id, cm);
      }

      if (w.boss) {
        const bm = buildRealtimeBossModel(w.boss.archetype);
        bm.position.set(w.boss.wx, 0, w.boss.wz);
        worldGroup.add(bm);
        realtimeBossRig = bm;
      }

      if (w.floorMode === "collapse_chase") {
        const cGeo = new THREE.BoxGeometry(w.gridSize * w.tileSize + 10, 5.2, 1.4);
        const cMat = new THREE.MeshBasicMaterial({
          color: 0xe11d48,
          transparent: true,
          opacity: 0.62,
        });
        collapseWallMesh = new THREE.Mesh(cGeo, cMat);
        collapseWallMesh.position.set(0, 2.5, (w.gridSize * 0.5) * w.tileSize);
        worldGroup.add(collapseWallMesh);
      }

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      const cw = Math.max(1, mountEl.clientWidth);
      const ch = Math.max(1, mountEl.clientHeight);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(mountEl);

    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;
    const pDummy = new THREE.Object3D();

    const tick = (now: number) => {
      if (rebuildWorldFlagRef.current) {
        rebuildMazeScene();
        rebuildWorldFlagRef.current = false;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now / 1000;
      const phase = phaseRef.current;

      if (traumaRef.current > 0) {
        traumaRef.current = Math.max(0, traumaRef.current - dt * 1.8);
      }
      if (cutinRef.current) {
        cutinRef.current.ttl -= dt;
        if (cutinRef.current.ttl <= 0) {
          cutinRef.current = null;
        }
      }
      if (oniCutinCooldownRef.current > 0) {
        oniCutinCooldownRef.current = Math.max(0, oniCutinCooldownRef.current - dt);
      }
      if (shadowCutinCooldownRef.current > 0) {
        shadowCutinCooldownRef.current = Math.max(0, shadowCutinCooldownRef.current - dt);
      }
      if (whisperRef.current) {
        whisperRef.current.ttl -= dt;
        if (whisperRef.current.ttl <= 0) {
          whisperRef.current = null;
        }
      }

      // 1. Dramatic fatal-impact freeze beat (lets player see who/what hit them before Defeat Card opens)
      if (pendingFatalPhaseRef.current) {
        fatalFreezeTimerRef.current -= dt;
        if (fatalFreezeTimerRef.current <= 0) {
          const targetPhase = pendingFatalPhaseRef.current;
          pendingFatalPhaseRef.current = null;
          phaseRef.current = targetPhase;
          syncHudNow();
        }
      } else if (
        (phase === "playing_seals" || phase === "playing_escape") &&
        !worldRef.current.pendingBoonDraft
      ) {
        if (attackQueuedAimRef.current) {
          const q = attackQueuedAimRef.current;
          attackQueuedAimRef.current = null;
          if (triggerPrimaryAttack(worldRef.current, q.dx, q.dz)) {
            audio.playBossSlash(true);
            traumaRef.current = Math.min(1, traumaRef.current + 0.14);
          }
        }

        const keys = keysPressedRef.current;
        let rawX = joyVecRef.current.x;
        let rawY = joyVecRef.current.y;
        if (keys.has("KeyA") || keys.has("ArrowLeft")) rawX -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight")) rawX += 1;
        if (keys.has("KeyW") || keys.has("ArrowUp")) rawY -= 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) rawY += 1;

        const wantRun =
          touchRunRef.current ||
          keys.has("ShiftLeft") ||
          keys.has("ShiftRight");
        const wantHide = touchHideRef.current || keys.has("KeyF");
        const toggleLight = toggleLightQueuedRef.current;
        toggleLightQueuedRef.current = false;

        const ev = stepMazeFloorWorld(
          worldRef.current,
          { moveX: rawX, moveZ: rawY, wantRun, wantHide, toggleLight },
          sanctumRef.current,
          dt
        );

        const w = worldRef.current;
        if (ev.footstepPulse) audio.playFootstep(w.player.isRunning);
        if (ev.pickedSeal) {
          audio.playSealChime(ev.crimsonTriggered);
          spawnBurst(w.player.wx, 1.1, w.player.wz, 22, 0x38bdf8);
          traumaRef.current = Math.min(1, traumaRef.current + (ev.crimsonTriggered ? 0.72 : 0.35));
          if (ev.crimsonTriggered) {
            phaseRef.current = "playing_escape";
            const lang = sanctumRef.current.language;
            triggerCutin(
              "bloodmoon",
              lang === "vi" ? "HUYẾT NGUYỆT GIÁNG LÂM" : lang === "ja" ? "紅月降臨" : "BLOODMOON RISES",
              SHRINE_UI_TEXT[lang].questEscapeTorii,
              1.6
            );
            whisperRef.current = {
              text: SHRINE_UI_TEXT[lang].msgCrimsonOpen,
              ttl: 4.5,
            };
          }
        }
        if (oniCutinCooldownRef.current <= 0) {
          const closeHunter = w.stalkers.find(
            (st) =>
              st.role === "blind_oni" &&
              st.state === "hunt" &&
              Math.hypot(st.wx - w.player.wx, st.wz - w.player.wz) <= 7.8
          );
          if (closeHunter) {
            oniCutinCooldownRef.current = 15;
            const lang = sanctumRef.current.language;
            triggerCutin(
              "oni",
              "BLIND ONI",
              lang === "vi"
                ? "Quỷ Oni đang lao tới sát bên!"
                : lang === "ja"
                  ? "オニがすぐ背後に迫っている！"
                  : "Oni locked onto your footsteps!",
              1.0
            );
          }
        }
        if (ev.pickedFirstEgg) {
          audio.playPickup("egg");
          spawnBurst(w.player.wx, 1.2, w.player.wz, 24, 0xfbbf24);
          setSanctum((prev) => ({
            ...prev,
            bankedEggs: prev.bankedEggs + 1,
            totalHatched: prev.totalHatched + 1,
          }));
        }
        if (ev.pickedExtraEgg || ev.pickedTalisman || ev.pickedDecoy) {
          audio.playPickup("talisman");
          spawnBurst(w.player.wx, 1.1, w.player.wz, 14, 0xfef08a);
        }
        if (ev.pickedLore) {
          audio.playPickup("egg");
          spawnBurst(w.player.wx, 1.25, w.player.wz, 22, 0x22d3ee);
          setSanctum((prev) => {
            const existing = prev.unlockedLoreChapters ?? [];
            if (existing.includes(w.chapterIndex)) return prev;
            const next: SanctumSaveData = {
              ...prev,
              unlockedLoreChapters: [...existing, w.chapterIndex].sort((a, b) => a - b),
            };
            sanctumRef.current = next;
            return next;
          });
        }
        if (ev.pickedOil) {
          audio.playPickup("oil");
          spawnBurst(w.player.wx, 1.0, w.player.wz, 12, 0xf97316);
        }
        if (ev.triggeredTrap || ev.fakeGateTriggered) {
          audio.playStalkerAlert();
          traumaRef.current = Math.min(1, traumaRef.current + 0.4);
          spawnBurst(w.player.wx, 0.8, w.player.wz, 16, 0xef4444);
        }
        if (ev.witchCursed) {
          audio.playStalkerAlert();
          traumaRef.current = Math.min(1, traumaRef.current + 0.35);
          const lang = sanctumRef.current.language;
          triggerCutin(
            "witch",
            "SHRINE WITCH",
            lang === "vi"
              ? "Lời Nguyền Hắc Ám dập tắt đèn pin!"
              : lang === "ja"
                ? "呪術が灯火を封じた！"
                : "Hexed! Flashlight snuffed out!",
            1.15
          );
        }
        if (shadowCutinCooldownRef.current <= 0) {
          const frozenShadow = w.stalkers.find(
            (st) =>
              st.role === "weeping_shadow" &&
              st.state === "frozen" &&
              Math.hypot(st.wx - w.player.wx, st.wz - w.player.wz) <= 12.0
          );
          if (frozenShadow) {
            shadowCutinCooldownRef.current = 18;
            const lang = sanctumRef.current.language;
            triggerCutin(
              "shadow",
              "WEEPING SHADOW",
              lang === "vi"
                ? "Ánh đèn đóng băng Bóng Khóc tại chỗ!"
                : lang === "ja"
                  ? "光が嘆きの影を静止させた！"
                  : "Frozen in your lantern beam!",
              1.0
            );
          }
        }
        if (ev.talismanBlocked) {
          audio.playDamageHit(true);
          traumaRef.current = Math.min(1, traumaRef.current + 0.45);
          spawnBurst(w.player.wx, 1.2, w.player.wz, 18, 0xfacc15);
        }
        if (ev.enemyKilled > 0) {
          audio.playBossSlash(true);
          spawnBurst(w.player.wx, 1.0, w.player.wz, 10, 0xfbbf24);
        }
        if (ev.chestOpened) {
          audio.playPickup("egg");
          spawnBurst(w.player.wx, 1.1, w.player.wz, 22, 0xfacc15);
        }
        if (ev.bossArmorBroken) {
          audio.playParryClang();
          traumaRef.current = Math.min(1, traumaRef.current + 0.65);
          if (w.boss) spawnShockwaveRing(w.boss.wx, w.boss.wz, 0xfacc15, 8.5, 0.55);
        }
        if (ev.boonDraftTriggered || ev.altarOpened) {
          syncHudNow();
        }
        if (ev.timeExpired) {
          audio.playDamageHit(false);
          traumaRef.current = Math.min(1, traumaRef.current + 0.6);
          spawnBurst(w.player.wx, 1.2, w.player.wz, 28, 0xf59e0b);
          const lang = sanctumRef.current.language;
          triggerCutin(
            "bloodmoon",
            "00:00",
            lang === "vi" ? "Hết thời gian mê cung!" : "Shrine timer expired!",
            0.65
          );
          pendingFatalPhaseRef.current = "timeout";
          fatalFreezeTimerRef.current = 0.55;
        } else if (ev.playerCaught) {
          audio.playDamageHit(false);
          traumaRef.current = Math.min(1, traumaRef.current + 0.85);
          spawnBurst(w.player.wx, 1.2, w.player.wz, 30, 0xef4444);
          spawnShockwaveRing(w.player.wx, w.player.wz, 0xef4444, 6.5, 0.5);
          const lang = sanctumRef.current.language;
          const killerTitle =
            w.caughtBy === "blind_oni"
              ? "BLIND ONI"
              : w.caughtBy === "shrine_witch"
                ? "SHRINE WITCH"
                : w.caughtBy === "weeping_shadow"
                  ? "WEEPING SHADOW"
                  : w.caughtBy === "collapse_void"
                    ? "COLLAPSE VOID"
                    : w.caughtBy ?? "BOSS 3D";
          triggerCutin(
            w.caughtBy === "shrine_witch"
              ? "witch"
              : w.caughtBy === "weeping_shadow"
                ? "shadow"
                : "oni",
            killerTitle,
            lang === "vi"
              ? "Hết Bùa Hộ Thân — Trúng đòn kết liễu!"
              : "0 Shields Left — Fatal Strike!",
            0.65
          );
          const consolationPts = Math.floor(w.score * 0.5);
          setSanctum((prev) => ({
            ...prev,
            spiritPoints: (prev.spiritPoints ?? 0) + consolationPts,
            bestFloor: Math.max(prev.bestFloor, w.floor),
            bestScore: Math.max(prev.bestScore, w.score),
          }));
          pendingFatalPhaseRef.current = "caught";
          fatalFreezeTimerRef.current = 0.55;
        } else if (ev.bossDefeated) {
          audio.playTwinUltimateRoar();
          traumaRef.current = Math.min(1, traumaRef.current + 0.85);
          completeRealtimeFloorClear(true, true);
        } else if (ev.enteredTrueGate) {
          if (w.floor % 5 === 0 && !w.boss) {
            const spawned = spawnRealtimeBossInWorld(
              w,
              sanctumRef.current,
              sanctumRef.current.language
            );
            triggerCutin("oni", spawned.name, spawned.title, 1.5);
            audio.playSealChime(true);
            syncHudNow();
          } else {
            audio.playSealChime(true);
            completeRealtimeFloorClear(Boolean(w.boss?.defeated), Boolean(w.boss));
          }
        }
      } else if (phase === "boss_duel" && duelRef.current) {
        const res = stepBossDuel(duelRef.current, dt);
        if (res.dragonStruck) {
          audio.playBossSlash(true);
        }
        if (res.bossStruck) {
          audio.playBossSlash(false);
          traumaRef.current = Math.min(1, traumaRef.current + 0.28);
        }
        if (res.resolved) {
          syncHudNow();
        }
      }

      // 2. Sync Three.js World Meshes + Dramatic Animations
      const w = worldRef.current;
      const p = w.player;

      // O(1) Remove breached wall instance + stone plinth + pagoda eave cap + ridge beam
      if (w.breachSeq !== lastBreachSeq) {
        lastBreachSeq = w.breachSeq;
        if (w.lastBreachedCell && wallInstancedRef) {
          const key = `${w.lastBreachedCell.x},${w.lastBreachedCell.z}`;
          const wi = wallInstanceMap.get(key);
          if (wi !== undefined) {
            pDummy.position.set(0, -100, 0);
            pDummy.scale.setScalar(0);
            pDummy.updateMatrix();
            wallInstancedRef.setMatrixAt(wi, pDummy.matrix);
            wallInstancedRef.instanceMatrix.needsUpdate = true;
            if (wallPlinthInstancedRef) {
              wallPlinthInstancedRef.setMatrixAt(wi, pDummy.matrix);
              wallPlinthInstancedRef.instanceMatrix.needsUpdate = true;
            }
            if (wallWaistInstancedRef) {
              wallWaistInstancedRef.setMatrixAt(wi, pDummy.matrix);
              wallWaistInstancedRef.instanceMatrix.needsUpdate = true;
            }
            if (wallCapInstancedRef) {
              wallCapInstancedRef.setMatrixAt(wi, pDummy.matrix);
              wallCapInstancedRef.instanceMatrix.needsUpdate = true;
            }
            if (wallRidgeInstancedRef) {
              wallRidgeInstancedRef.setMatrixAt(wi, pDummy.matrix);
              wallRidgeInstancedRef.instanceMatrix.needsUpdate = true;
            }
          }
          const half = (w.gridSize - 1) * 0.5;
          const bx = (w.lastBreachedCell.x - half) * w.tileSize;
          const bz = (w.lastBreachedCell.z - half) * w.tileSize;
          spawnBurst(bx, 1.4, bz, 30, 0xf97316);
          spawnShockwaveRing(bx, bz, 0xf97316, 6.2, 0.48);
        }
      }

      // Shrine Warp Portal teleport burst + chime
      if (w.warpSeq !== lastWarpSeq) {
        lastWarpSeq = w.warpSeq;
        audio.playWarpChime();
        traumaRef.current = Math.min(1, traumaRef.current + 0.34);
        spawnShockwaveRing(p.wx, p.wz, 0xc084fc, 8.2, 0.58);
        spawnBurst(p.wx, 1.2, p.wz, 28, 0xc084fc);
      }

      // Spin 3D Warp Portal runes
      for (const wpm of warpPortalVisuals) {
        const ring = wpm.getObjectByName("warp_ring");
        if (ring) {
          ring.rotation.z = tSec * 2.4;
          ring.rotation.y = Math.sin(tSec * 1.4) * 0.35;
        }
      }

      // Trigger expanding 3D shockwave ring whenever engine emits a new skill/seal/talisman wave
      if (w.shockwaveSeq !== lastShockwaveSeq) {
        lastShockwaveSeq = w.shockwaveSeq;
        if (w.lastShockwaveKind === "dash") {
          spawnShockwaveRing(p.wx, p.wz, 0x38bdf8, 4.2, 0.38);
          spawnBurst(p.wx, 0.7, p.wz, 14, 0x38bdf8);
        } else if (w.lastShockwaveKind === "frost") {
          spawnShockwaveRing(p.wx, p.wz, 0x22d3ee, 11.5, 0.72);
          spawnBurst(p.wx, 0.9, p.wz, 26, 0x67e8f9);
        } else if (w.lastShockwaveKind === "flare") {
          spawnShockwaveRing(p.wx, p.wz, 0xfde047, 13.0, 0.65);
          spawnBurst(p.wx, 1.3, p.wz, 28, 0xfef08a);
        } else if (w.lastShockwaveKind === "clan") {
          spawnShockwaveRing(p.wx, p.wz, 0xfbbf24, 10.5, 0.6);
          spawnBurst(p.wx, 1.2, p.wz, 22, 0xfbbf24);
        } else if (w.lastShockwaveKind === "ultimate") {
          spawnShockwaveRing(p.wx, p.wz, 0xc084fc, 16.5, 0.85);
          spawnShockwaveRing(p.wx, p.wz, 0xfde047, 11.0, 0.68);
          spawnBurst(p.wx, 1.35, p.wz, 36, 0xc084fc);
        } else if (w.lastShockwaveKind === "breach") {
          spawnShockwaveRing(p.wx, p.wz, 0xf97316, 5.5, 0.45);
        } else if (w.lastShockwaveKind === "warp") {
          spawnShockwaveRing(p.wx, p.wz, 0xc084fc, 7.5, 0.55);
        } else if (w.lastShockwaveKind === "talisman") {
          spawnShockwaveRing(p.wx, p.wz, 0xfacc15, 7.5, 0.5);
        } else if (w.lastShockwaveKind === "seal") {
          spawnShockwaveRing(p.wx, p.wz, 0x38bdf8, 9.5, 0.65);
        }
      }

      // Heartbeat pulse when Oni is close or during Bloodmoon
      let minOniDist = Infinity;
      for (const st of w.stalkers) {
        const d = Math.hypot(st.wx - p.wx, st.wz - p.wz);
        if (st.role === "blind_oni" && st.state === "hunt" && d < minOniDist) {
          minOniDist = d;
        }
      }
      if (minOniDist < 7.2) {
        const stompPulse = Math.max(0, Math.sin(tSec * 9.5));
        if (stompPulse > 0.94) {
          traumaRef.current = Math.max(traumaRef.current, 0.16 * (1 - minOniDist / 8));
        }
      }
      if (phase === "playing_seals" || phase === "playing_escape") {
        if (w.isCrimsonPhase || minOniDist < 9) {
          heartbeatAccum += dt;
          const interval = minOniDist < 7 ? 0.95 : 2.1;
          if (heartbeatAccum >= interval) {
            heartbeatAccum = 0;
            audio.playHeartbeatPulse();
          }
        }
      }

      const isMenuPhase = phase === "menu";
      const targetBg = w.isCrimsonPhase ? bgCrimson : bgDark;
      (scene.background as THREE.Color).lerp(targetBg, Math.min(1, dt * 2.5));
      fog.color.copy(scene.background as THREE.Color);
      fog.density = isMenuPhase
        ? 0.022
        : w.isCrimsonPhase
          ? 0.056 + Math.sin(tSec * 2.6) * 0.004
          : 0.048;

      // Flashlight-driven dark mysterious horror dungeon vs serene sanctuary menu
      hemiLight.intensity = isMenuPhase ? 0.62 : 0.08;
      moonLight.intensity = isMenuPhase ? 0.92 : 0.14;
      scene.environmentIntensity = isMenuPhase ? 0.68 : 0.14;
      moonLight.color.lerp(
        w.isCrimsonPhase ? moonColorCrimson : moonColorNormal,
        Math.min(1, dt * 2.0)
      );

      // Gentle drifting ground mist & lake shimmer animations
      for (let i = 0; i < mistClouds.length; i++) {
        const mc = mistClouds[i];
        mc.mesh.position.x = mc.baseX + Math.sin(tSec * mc.speed + mc.phase) * 1.4;
        mc.mesh.position.z = mc.baseZ + Math.cos(tSec * mc.speed * 0.8 + mc.phase) * 1.1;
        mc.mesh.rotation.z = tSec * 0.06 * (i % 2 === 0 ? 1 : -1);
      }
      for (let i = 0; i < pondRipples.length; i++) {
        const rip = pondRipples[i];
        const pulse = 0.85 + ((tSec * 0.38 + i * 0.25) % 1) * 0.8;
        rip.scale.set(pulse * 1.15, pulse * 0.9, 1);
      }
      for (let i = 0; i < koiSchools.length; i++) {
        koiSchools[i].rotation.y = tSec * 0.42 * (i % 2 === 0 ? 1 : -1);
      }

      if (playerRig) {
        const isMovingAnim =
          (phase === "playing_seals" || phase === "playing_escape") &&
          (Math.abs(joyVecRef.current.x) > 0.1 ||
            Math.abs(joyVecRef.current.y) > 0.1 ||
            keysPressedRef.current.has("KeyW") ||
            keysPressedRef.current.has("KeyS") ||
            keysPressedRef.current.has("KeyA") ||
            keysPressedRef.current.has("KeyD") ||
            keysPressedRef.current.has("ArrowUp") ||
            keysPressedRef.current.has("ArrowDown") ||
            keysPressedRef.current.has("ArrowLeft") ||
            keysPressedRef.current.has("ArrowRight"));
        const strideFreq = p.isRunning ? 14 : 9.2;
        const gaitBob = isMovingAnim && !p.isHiding ? Math.abs(Math.sin(tSec * strideFreq)) * 0.095 : 0;
        const dashSurge = w.dashTrailTimer > 0 ? 0.08 : 0;
        playerRig.group.position.set(p.wx, gaitBob + dashSurge, p.wz);
        playerRig.group.rotation.y = p.yaw;
        playerRig.group.rotation.x = w.dashTrailTimer > 0 ? -0.22 : p.isRunning && isMovingAnim ? -0.1 : 0;
        playerRig.group.scale.y = p.isHiding ? 0.68 : 1.0;
        playerRig.hat.rotation.z = isMovingAnim ? Math.sin(tSec * strideFreq * 0.5) * 0.05 : 0;

        const lanternLv = sanctumRef.current.upgrades.lantern ?? 0;
        const staminaLv = sanctumRef.current.upgrades.stamina ?? 0;
        const lanternOn =
          p.flashlightOn &&
          !p.isHiding &&
          p.witchCurseTimer <= 0 &&
          w.blackoutTimer <= 0 &&
          p.oil > 0;
        const fx = -Math.sin(p.yaw);
        const fz = -Math.cos(p.yaw);
        const flareMult = w.flareBuffTimer > 0 ? 1.55 : 1.0;
        flashlight.position.set(p.wx + fx * 0.45, 1.38 + gaitBob, p.wz + fz * 0.45);
        flashlight.target.position.set(
          p.wx + fx * ((7.8 + lanternLv * 0.75) * flareMult),
          0.18,
          p.wz + fz * ((7.8 + lanternLv * 0.75) * flareMult)
        );
        flashlight.distance = (29 + lanternLv * 3.8) * flareMult;
        flashlight.angle = Math.PI / (w.flareBuffTimer > 0 ? 3.3 : 4.7) + lanternLv * 0.028;
        flashlight.intensity = lanternOn ? (96 + lanternLv * 8) * (w.flareBuffTimer > 0 ? 1.4 : 1.0) : 0;
        lanternGlow.position.set(p.wx, 1.25 + gaitBob, p.wz);
        lanternGlow.distance = 6.2 + lanternLv * 0.45;
        lanternGlow.intensity = lanternOn
          ? (3.6 + lanternLv * 0.45) * (w.flareBuffTimer > 0 ? 1.35 : 1.0)
          : p.isHiding
            ? 0.35
            : 0.72;

        const lMat = playerRig.lanternCore.material as THREE.MeshStandardMaterial;
        lMat.emissiveIntensity = lanternOn ? 2.1 : 0.15;

        if (w.dashTrailTimer > 0) {
          spawnBurst(p.wx - fx * 0.35, 0.75, p.wz - fz * 0.35, 2, 0x38bdf8);
        } else if (w.twinBuffTimer > 0 && Math.random() < 0.45) {
          spawnBurst(p.wx, 1.2, p.wz, 1, 0xc084fc);
        } else if (staminaLv > 0 && p.isRunning && Math.random() < 0.35) {
          spawnBurst(p.wx - fx * 0.4, 0.3, p.wz - fz * 0.4, 1, 0x34d399);
        }
      }

      // Sync & rotate Orbiting 3D Ward Talismans ring around player
      if (p.talismans !== lastShownTalismans) {
        if (talismanRingRig) {
          worldGroup.remove(talismanRingRig);
          disposeThreeObject(talismanRingRig);
          talismanRingRig = null;
        }
        lastShownTalismans = p.talismans;
        if (lastShownTalismans > 0) {
          talismanRingRig = buildOrbitingTalismansGroup(lastShownTalismans);
          worldGroup.add(talismanRingRig);
        }
      }
      if (talismanRingRig) {
        talismanRingRig.position.set(p.wx, 0, p.wz);
        talismanRingRig.rotation.y = tSec * (w.twinBuffTimer > 0 ? 3.2 : 1.6);
      }

      // Floating Companion Dragon hover + wing flap + sinuous tail wag + star halo spin
      if (companionDragonRig) {
        const wingSpeed = w.twinBuffTimer > 0 || p.isRunning ? 11.5 : 7.2;
        const targetDx = p.wx - Math.cos(p.yaw) * 1.15;
        const targetDz = p.wz + Math.sin(p.yaw) * 1.15;
        const targetDy = 1.55 + Math.sin(tSec * 2.8) * 0.18 + (w.twinBuffTimer > 0 ? 0.25 : 0);
        companionDragonRig.position.x +=
          (targetDx - companionDragonRig.position.x) * Math.min(1, dt * 6.5);
        companionDragonRig.position.z +=
          (targetDz - companionDragonRig.position.z) * Math.min(1, dt * 6.5);
        companionDragonRig.position.y = targetDy;
        companionDragonRig.rotation.y = p.yaw;

        const wingL = companionDragonRig.getObjectByName("wing_L");
        const wingR = companionDragonRig.getObjectByName("wing_R");
        const flap = Math.sin(tSec * wingSpeed) * 0.42;
        if (wingL) wingL.rotation.z = flap;
        if (wingR) wingR.rotation.z = -flap;

        const tailRoot = companionDragonRig.getObjectByName("tail_root");
        if (tailRoot) tailRoot.rotation.y = Math.sin(tSec * 5.2) * 0.32;

        const haloSpin = companionDragonRig.getObjectByName("halo_spin");
        if (haloSpin) haloSpin.rotation.y = tSec * (w.twinBuffTimer > 0 ? 4.4 : 2.2);

        const spiritPearl = companionDragonRig.getObjectByName("dragon_pearl");
        if (spiritPearl) {
          spiritPearl.position.y = 2.24 + Math.sin(tSec * 4.2) * 0.08;
          spiritPearl.rotation.y = tSec * 2.8;
        }
      }

      if (decoyBellVisual) {
        if (w.activeDecoyWave) {
          decoyBellVisual.group.visible = true;
          decoyBellVisual.group.position.set(w.activeDecoyWave.wx, 0, w.activeDecoyWave.wz);
          const pulsePhase = (tSec * 2.2) % 1;
          decoyBellVisual.ring.scale.setScalar(1 + pulsePhase * 4.5);
          (decoyBellVisual.ring.material as THREE.MeshBasicMaterial).opacity =
            0.75 * (1 - pulsePhase);
        } else {
          decoyBellVisual.group.visible = false;
        }
      }

      for (const seal of w.seals) {
        const vis = sealVisuals.get(seal.id);
        if (!vis) continue;
        vis.group.visible = !seal.collected;
        if (!seal.collected) {
          vis.crystal.rotation.y = tSec * (1.8 + seal.progress * 6.5);
          vis.crystal.position.y = 1.08 + Math.sin(tSec * 2.8) * 0.14;
          vis.crystal.scale.setScalar(1 + seal.progress * 0.42);
          const outerRing = vis.group.getObjectByName("seal_outer_ring");
          if (outerRing) outerRing.rotation.z = -tSec * (1.4 + seal.progress * 4);
        }
      }

      for (const pk of w.pickups) {
        const vis = pickupVisuals.get(pk.id);
        if (!vis) continue;
        const visible =
          !pk.collected && (pk.kind !== "bloodmoon_egg" || w.isCrimsonPhase);
        vis.group.visible = visible;
        if (visible) {
          vis.group.rotation.y = tSec * 1.4;
          if (vis.inner) {
            vis.inner.position.y = 0.72 + Math.sin(tSec * 2.8) * 0.1;
          }
        }
      }

      for (const trap of w.boneTraps) {
        const vis = trapVisuals.get(trap.id);
        if (vis) vis.scale.y = trap.triggered ? 0.35 : 1.0;
      }

      for (const gate of w.gates) {
        const vis = gateVisuals.get(gate.id);
        if (!vis) continue;
        vis.group.visible = !gate.shattered;
        if (gate.isTrueGate) {
          vis.beaconMat.emissiveIntensity = w.isCrimsonPhase
            ? 2.2 + Math.sin(tSec * 4) * 0.45
            : 0.45;
          vis.portalRingMat.opacity = w.isCrimsonPhase
            ? 0.65 + Math.sin(tSec * 4) * 0.22
            : 0.15;
        }
      }

      for (const st of w.stalkers) {
        let vis = stalkerVisuals.get(st.id);
        if (!vis) {
          vis = buildStalkerModel(st.role);
          worldGroup.add(vis);
          stalkerVisuals.set(st.id, vis);
        }
        vis.visible = st.hp > 0;
        if (st.hp <= 0) continue;

        const hitScale = st.hitFlash > 0 ? 1.12 : 1.0;
        vis.scale.setScalar(hitScale);
        if (st.state === "stunned") {
          vis.position.set(st.wx, 0.1 + Math.sin(tSec * 18) * 0.03, st.wz);
          vis.rotation.set(0, st.yaw, Math.sin(tSec * 16) * 0.08);
        } else if (st.role === "blind_oni") {
          const stride = st.state === "hunt" ? 9.5 : 5.5;
          vis.position.set(st.wx, Math.abs(Math.sin(tSec * stride)) * 0.13, st.wz);
          vis.rotation.set(st.state === "hunt" ? -0.09 : 0, st.yaw, Math.sin(tSec * stride) * 0.07);
        } else if (st.role === "shrine_witch") {
          vis.position.set(st.wx, 0.16 + Math.sin(tSec * 2.8) * 0.12, st.wz);
          vis.rotation.set(0, st.yaw, 0);
          const ofuda = vis.getObjectByName("witch_ofuda");
          if (ofuda) ofuda.rotation.y = tSec * (st.curseExposeTimer > 0 ? 10 : 2.8);
        } else {
          // weeping_shadow
          const jitter = st.state === "hunt" ? Math.sin(tSec * 21) * 0.04 : 0;
          vis.position.set(st.wx, st.state === "frozen" ? 0 : 0.08 + Math.sin(tSec * 3.5) * 0.05, st.wz);
          vis.rotation.set(0, st.yaw + jitter, 0);
        }
      }

      // Chests Visual Sync
      for (const ch of w.chests) {
        const cm = chestVisuals.get(ch.id);
        if (!cm) continue;
        const lid = cm.getObjectByName("chestLid");
        if (lid) lid.rotation.x = ch.opened ? -0.85 : 0;
        cm.scale.setScalar(ch.opened ? 0.85 : 1 + Math.sin(tSec * 3.2) * 0.03);
      }

      // Real-Time 3D Boss Visual Sync
      if (w.boss && w.boss.active && !w.boss.defeated) {
        if (!realtimeBossRig) {
          realtimeBossRig = buildRealtimeBossModel(w.boss.archetype);
          worldGroup.add(realtimeBossRig);
        }
        realtimeBossRig.visible = true;
        realtimeBossRig.position.set(w.boss.wx, 0, w.boss.wz);
        realtimeBossRig.rotation.y = w.boss.yaw;
        realtimeBossRig.scale.setScalar(w.boss.hitFlash > 0 ? 1.07 : 1.0);
        const halo = realtimeBossRig.getObjectByName("bossHalo");
        if (halo) halo.rotation.z = tSec * 1.8;
        const armorRing = realtimeBossRig.getObjectByName("armorRing");
        if (armorRing) armorRing.visible = w.boss.armor > 0 && w.boss.staggerTimer <= 0;
      } else if (realtimeBossRig) {
        realtimeBossRig.visible = false;
      }

      // Collapse Void Wall Sync
      if (collapseWallMesh && w.floorMode === "collapse_chase") {
        const halfWorld = ((w.gridSize - 1) * 0.5) * w.tileSize;
        collapseWallMesh.position.z = halfWorld - w.collapseProgress * (halfWorld * 1.9);
      }

      // Pooled Action Combat Projectiles, Traps, Telegraphs, Orbs & Orbiting Swords
      for (let i = 0; i < PROJ_CAP; i++) {
        const entry = projPool[i];
        const proj = w.projectiles[i];
        if (!proj) {
          entry.mesh.visible = false;
        } else {
          entry.mesh.visible = true;
          entry.mesh.position.set(proj.wx, 0.85, proj.wz);
          entry.mesh.rotation.y = tSec * 12;
          entry.mesh.scale.setScalar(proj.kind === "flame_wave" ? 1.35 : 0.9);
          entry.mat.color.set(proj.accentHex);
        }
      }

      for (let i = 0; i < TRAP_CAP; i++) {
        const entry = trapPool[i];
        const trap = w.traps[i];
        if (!trap) {
          entry.mesh.visible = false;
        } else {
          entry.mesh.visible = true;
          entry.mesh.position.set(trap.wx, 0.16, trap.wz);
          entry.mesh.scale.setScalar(1 + Math.sin(tSec * 14) * 0.14);
          entry.mat.color.set(trap.accentHex);
        }
      }

      for (let i = 0; i < TELE_CAP; i++) {
        const entry = telePool[i];
        const tel = w.telegraphs[i];
        if (!tel) {
          entry.group.visible = false;
        } else {
          entry.group.visible = true;
          entry.group.position.set(tel.wx, 0.07, tel.wz);
          entry.group.scale.setScalar(tel.radius);
          const frac = Math.min(1, Math.max(0.08, tel.timer / Math.max(0.05, tel.duration)));
          entry.fill.scale.setScalar(frac);
        }
      }

      for (let i = 0; i < ORB_CAP; i++) {
        const entry = orbPool[i];
        const orb = w.lootOrbs[i];
        if (!orb) {
          entry.mesh.visible = false;
        } else {
          entry.mesh.visible = true;
          entry.mesh.position.set(orb.wx, 0.55 + Math.sin(tSec * 5 + i) * 0.14, orb.wz);
          entry.mesh.rotation.y = tSec * 3.5;
          entry.mat.color.setHex(
            orb.kind === "gold" ? 0xfacc15 : orb.kind === "healing" ? 0x34d399 : 0x38bdf8
          );
        }
      }

      const orbitCount = (w.activeBoons["spirit_orbit"] ?? 0) > 0 ? 1 + (w.activeBoons["spirit_orbit"] ?? 0) : 0;
      for (let i = 0; i < ORBIT_CAP; i++) {
        const mesh = swordPool[i];
        if (i >= orbitCount) {
          mesh.visible = false;
        } else {
          const a = w.orbitAngle + (i / orbitCount) * Math.PI * 2;
          mesh.visible = true;
          mesh.position.set(p.wx + Math.cos(a) * 2.25, 0.9, p.wz + Math.sin(a) * 2.25);
          mesh.rotation.y = -a;
        }
      }

      // 3. 4 Camera View Modes + Dynamic Dash/Ult FOV Kick
      const desiredFov = w.dashTrailTimer > 0 ? 53 : w.twinBuffTimer > 0 ? 51 : 48;
      if (Math.abs(camera.fov - desiredFov) > 0.04) {
        camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 8);
        camera.updateProjectionMatrix();
      }

      const shakeAmt = traumaRef.current * traumaRef.current * 0.46;
      const sx = shakeAmt * Math.sin(tSec * 53);
      const sy = shakeAmt * Math.cos(tSec * 47);

      if (phase === "menu") {
        const angle = tSec * 0.22;
        camera.position.set(Math.cos(angle) * 14, 13.5, Math.sin(angle) * 14);
        camera.lookAt(0, 0.8, 0);
      } else {
        const mode = testConfigRef.current.cameraViewMode;
        const offsets: Record<CameraViewMode, { h: number; back: number; lookY: number }> = {
          top_down: { h: 16.5, back: 7.2, lookY: 0.5 },
          standard: { h: 11.2, back: 10.0, lookY: 0.9 },
          wide: { h: 14.5, back: 13.8, lookY: 0.8 },
          tactical: { h: 25.0, back: 11.5, lookY: 0.2 },
        };
        const cfg = offsets[mode];
        const targetX = p.wx + sx;
        const targetZ = p.wz + cfg.back + sy;
        const damp = 1 - Math.exp(-9 * dt);
        camera.position.x += (targetX - camera.position.x) * damp;
        camera.position.y += (cfg.h - camera.position.y) * damp;
        camera.position.z += (targetZ - camera.position.z) * damp;
        camera.lookAt(p.wx, cfg.lookY, p.wz);
      }

      // 4. Update Expanding Shockwave Rings (Zero-GC)
      for (let i = 0; i < RING_CAP; i++) {
        if (ringLife[i] > 0) {
          ringLife[i] -= dt;
          const frac = Math.max(0, 1 - ringLife[i] / Math.max(0.01, ringMaxLife[i]));
          const entry = ringPool[i];
          if (ringLife[i] <= 0) {
            entry.mesh.visible = false;
          } else {
            entry.mesh.scale.setScalar(0.6 + frac * ringMaxScale[i]);
            entry.mat.opacity = 0.88 * (1 - frac);
          }
        }
      }

      // 4a. Zero-GC Ambient Biome Particles around player
      for (let i = 0; i < AMBIENT_COUNT; i++) {
        ambPos[i * 3] += ambVel[i * 3] * dt;
        ambPos[i * 3 + 1] += ambVel[i * 3 + 1] * dt;
        ambPos[i * 3 + 2] += ambVel[i * 3 + 2] * dt;
        if (ambPos[i * 3 + 1] > 4.6) ambPos[i * 3 + 1] = 0.25;
        if (ambPos[i * 3] - p.wx > 14) ambPos[i * 3] -= 28;
        else if (ambPos[i * 3] - p.wx < -14) ambPos[i * 3] += 28;
        if (ambPos[i * 3 + 2] - p.wz > 14) ambPos[i * 3 + 2] -= 28;
        else if (ambPos[i * 3 + 2] - p.wz < -14) ambPos[i * 3 + 2] += 28;
      }
      ambGeo.attributes.position.needsUpdate = true;

      // 4b. Pooled instanced burst particles
      for (let i = 0; i < PARTICLE_CAP; i++) {
        if (pLife[i] > 0) {
          pLife[i] -= dt;
          pVel[i * 3 + 1] -= 9.8 * dt;
          pPos[i * 3] += pVel[i * 3] * dt;
          pPos[i * 3 + 1] = Math.max(0.05, pPos[i * 3 + 1] + pVel[i * 3 + 1] * dt);
          pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
          const sc = Math.max(0.01, pLife[i] / Math.max(0.01, pMaxLife[i]));
          pDummy.position.set(pPos[i * 3], pPos[i * 3 + 1], pPos[i * 3 + 2]);
          pDummy.scale.setScalar(sc);
        } else {
          pDummy.scale.setScalar(0);
        }
        pDummy.updateMatrix();
        particlesMesh.setMatrixAt(i, pDummy.matrix);
      }
      particlesMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      hudTimer += dt;
      if (hudTimer >= 0.085) {
        hudTimer = 0;
        const projVec = new THREE.Vector3();
        const nextPopups: HudSnapshot["projectedPopups"] = [];
        for (const dmg of w.damageEvents) {
          projVec.set(dmg.wx, 1.9 + (1 - dmg.ttl / dmg.maxTtl) * 0.9, dmg.wz);
          projVec.project(camera);
          if (projVec.z < 1) {
            const xPct = (projVec.x * 0.5 + 0.5) * 100;
            const yPct = (-projVec.y * 0.5 + 0.5) * 100;
            if (xPct >= 2 && xPct <= 98 && yPct >= 2 && yPct <= 95) {
              nextPopups.push({
                id: dmg.id,
                xPct,
                yPct,
                amount: dmg.amount,
                kind: dmg.kind,
                alpha: Math.min(1, dmg.ttl / Math.max(0.1, dmg.maxTtl)),
              });
            }
          }
        }
        projectedPopupsRef.current = nextPopups;

        const nextEnemies: HudSnapshot["projectedEnemies"] = [];
        for (const st of w.stalkers) {
          if (st.hp <= 0 || Math.hypot(st.wx - p.wx, st.wz - p.wz) > 16) continue;
          projVec.set(st.wx, 2.15, st.wz);
          projVec.project(camera);
          if (projVec.z < 1) {
            const xPct = (projVec.x * 0.5 + 0.5) * 100;
            const yPct = (-projVec.y * 0.5 + 0.5) * 100;
            if (xPct >= 3 && xPct <= 97 && yPct >= 4 && yPct <= 94) {
              nextEnemies.push({
                id: st.id,
                xPct,
                yPct,
                hp: st.hp,
                maxHp: st.maxHp,
                role:
                  st.role === "blind_oni"
                    ? "oni"
                    : st.role === "shrine_witch"
                      ? "witch"
                      : "shadow",
                frozen: st.chillTimer > 0 || st.state === "frozen",
                burning: st.burnTimer > 0,
              });
            }
          }
        }
        projectedEnemiesRef.current = nextEnemies;
        syncHudNow();
      }

      if (isSoftwareGl) {
        const swDelay = phaseRef.current === "menu" ? 180 : 34;
        setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, swDelay);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const afterDraw = () => {
      rafId = requestAnimationFrame(tick);
    };
    afterDraw();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      disposeThreeObject(scene);
      projGeo.dispose();
      projPool.forEach((pItem) => pItem.mat.dispose());
      trapPoolGeo.dispose();
      trapPool.forEach((tItem) => tItem.mat.dispose());
      teleOuterGeo.dispose();
      teleFillGeo.dispose();
      orbGeo.dispose();
      orbPool.forEach((oItem) => oItem.mat.dispose());
      swordGeo.dispose();
      swordMat.dispose();
      ringGeo.dispose();
      ringPool.forEach((r) => r.mat.dispose());
      ambGeo.dispose();
      ambMat.dispose();
      glowParticleTex.dispose();
      mistTex.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      if (currentTextures) {
        currentTextures.floorMap.dispose();
        currentTextures.floorBump.dispose();
        currentTextures.wallMap.dispose();
        currentTextures.wallBump.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
      audio.dispose();
    };
  }, [completeRealtimeFloorClear, syncHudNow, triggerCutin]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#090b10] select-none">
      {/* Three.js WebGL Mount */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Layered Shrine-Of-Wyrm HUD & Modals */}
      <ShrineHud
        hud={hud}
        onStartNewRun={handleStartNewRun}
        onAdvancePendingFloor={handleAdvancePendingFloor}
        onOpenSanctuaryAfterClear={handleOpenSanctuaryAfterClear}
        onRestartFloor={handleRestartFloor}
        onTogglePause={handleTogglePause}
        onExitToMenu={handleExitToMenu}
        onExitToStudio={onExitToStudio}
        onUpdateTestConfig={handleUpdateTestConfig}
        onRerollMaze={handleRerollMaze}
        onSetLanguage={handleSetLanguage}
        onSetAudio={handleSetAudio}
        onEquipSpecies={handleEquipSpecies}
        onEquipSubSpecies={handleEquipSubSpecies}
        onSetEvoPath={handleSetEvoPath}
        onToggleOath={handleToggleOath}
        onUnlockSpecies={handleUnlockSpecies}
        onBuyUpgrade={handleBuyUpgrade}
        onUpgradeSkillMastery={handleUpgradeSkillMastery}
        onUpgradeCard={handleUpgradeCard}
        onToggleCard={handleToggleCard}
        onSelectBlueprint={handleSelectBlueprint}
        onPerformFusion={handlePerformFusion}
        onExchangeEgg={handleExchangeEgg}
        onBuyBattlePack={handleBuyBattlePack}
        onAscendWithPoints={handleAscendWithPoints}
        onUnlockCombatSkill={handleUnlockCombatSkill}
        onUpgradeCombatSkillWithEgg={handleUpgradeCombatSkillWithEgg}
        onToggleEquipCombatSkill={handleToggleEquipCombatSkill}
        onUnlockCharacter={handleUnlockCharacter}
        onEquipCharacter={handleEquipCharacter}
        onUpgradeCharacterWithEgg={handleUpgradeCharacterWithEgg}
        onBuyConsumable={handleBuyConsumable}
        onToggleEquipConsumable={handleToggleEquipConsumable}
        onUnlockOrUpgradeRelic={handleUnlockOrUpgradeRelic}
        onToggleEquipRelic={handleToggleEquipRelic}
        onResolveAltar={handleResolveAltar}
        onTriggerLoadoutSkill={handleTriggerLoadoutSkill}
        onUseConsumable={handleUseConsumable}
        onToggleAmbientMusic={handleToggleAmbientMusic}
        onSelectAmbientTrack={handleSelectAmbientTrack}
        onToggleComicAutoPlay={handleToggleComicAutoPlay}
        onTriggerDash={handleTriggerDash}
        onTriggerAttack={() => handleTriggerAttack()}
        onTriggerWallBreach={handleTriggerWallBreach}
        onTriggerFrostNova={handleTriggerFrostNova}
        onTriggerSpiritFlare={handleTriggerSpiritFlare}
        onTriggerSkill={handleTriggerSkill}
        onTriggerUltimate={handleTriggerUltimate}
        onTriggerDecoy={handleTriggerDecoy}
        onToggleLight={() => {
          toggleLightQueuedRef.current = true;
        }}
        onWatchAd={handleOpenAdModal}
        onJoystickMove={(x, y) => {
          joyVecRef.current = { x, y };
        }}
        onHoldRun={(held) => {
          touchRunRef.current = held;
        }}
        onHoldHide={(held) => {
          touchHideRef.current = held;
        }}
      />

      {/* Roguelite 3-Card Mid-Run Boon Draft Modal */}
      {hud.pendingBoonDraft &&
        (hud.phase === "playing_seals" || hud.phase === "playing_escape") && (
          <BoonDraftModal
            choices={hud.pendingBoonDraft}
            language={hud.sanctum.language}
            onSelectBoon={handlePickBoon}
          />
        )}

      {/* Episodic 2D East Asian Dark Fantasy Storyteller Overlay */}
      {(hud.phase === "playing_seals" ||
        hud.phase === "playing_escape" ||
        hud.phase === "paused") && (
        <ComicStoryOverlay
          floor={hud.floor}
          biome={hud.biome}
          characterId={hud.equippedCharacter.id}
          dragonSpeciesId={hud.sanctum.equippedSpeciesId}
          language={hud.sanctum.language}
          isPlaying={
            hud.phase === "playing_seals" || hud.phase === "playing_escape"
          }
          isPaused={hud.phase === "paused"}
          triggerSeq={hud.comicTriggerSeq}
          triggerEvent={hud.comicTriggerEvent}
          autoPlay={hud.sanctum.comicAutoPlay ?? true}
          ambientMusicEnabled={hud.sanctum.ambientMusicEnabled ?? true}
          ambientTrackId={hud.sanctum.ambientTrackId ?? "rainy_temple"}
          onToggleAutoPlay={handleToggleComicAutoPlay}
          onToggleAmbientMusic={handleToggleAmbientMusic}
          onSelectAmbientTrack={handleSelectAmbientTrack}
        />
      )}

      {/* Signature 60fps 2D Canvas Torii Boss Duel Modal */}
      {hud.phase === "boss_duel" && hud.bossDuel && (
        <BossDuelModal
          duel={hud.bossDuel}
          language={hud.sanctum.language}
          onTriggerBurst={handleTriggerDragonStrike}
          onTriggerParry={handleTriggerBossParry}
          onTriggerUltimate={handleTriggerBossUltimate}
          onTriggerBurn={handleTriggerBossBurn}
          onTriggerHeal={handleTriggerBossHeal}
          onCompleteDuel={handleCompleteDuel}
        />
      )}

      {/* Rewarded Ad Simulator Modal */}
      {pendingAdKind && (
        <RewardedAdModal
          kind={pendingAdKind}
          language={hud.sanctum.language}
          onComplete={handleCompleteAd}
          onCancel={handleCancelAd}
        />
      )}
    </div>
  );
};
