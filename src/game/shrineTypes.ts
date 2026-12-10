// Shared architecture types aligned with Shrine-Of-Wyrm (100 Eggs, 1-10★ Evolution, Fusion, 100 Floor Biomes)

export type AppLanguage = "vi" | "en" | "ja";

export type GamePhase =
  | "menu"
  | "playing_seals"
  | "playing_escape"
  | "boss_duel"
  | "floor_clear"
  | "paused"
  | "caught"
  | "timeout";

export type FloorMode =
  | "gaze_hunt"
  | "survival_arena"
  | "collapse_chase"
  | "greed_vault"
  | "boss_arena";

export type RogueliteElement =
  | "fire"
  | "frost"
  | "thunder"
  | "shadow"
  | "wyrm";

export type CharacterCombatArchetype =
  | "shadow_assassin"
  | "dragon_summoner"
  | "trap_master"
  | "inferno_striker"
  | "frost_weaver"
  | "vajra_breaker";

export interface FloorModeSpec {
  id: FloorMode;
  accentHex: string;
  durationSec: number;
  name: Record<AppLanguage, string>;
  subtitle: Record<AppLanguage, string>;
  mechanicNote: Record<AppLanguage, string>;
}

export interface RogueliteBoonSpec {
  id: string;
  element: RogueliteElement;
  accentHex: string;
  maxStacks: number;
  name: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
  tagLabel: Record<AppLanguage, string>;
}

export interface RogueliteSynergySpec {
  id: "steamstorm" | "thunderfire" | "frostshadow" | "wyrmblade";
  requiredElements: [RogueliteElement, RogueliteElement];
  accentHex: string;
  name: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
}

export interface BoonDraftOption {
  boon: RogueliteBoonSpec;
  currentStacks: number;
  nextStacks: number;
  unlocksSynergy: RogueliteSynergySpec | null;
}

export type CameraViewMode = "top_down" | "standard" | "wide" | "tactical";
export type MazeSizeMode = "auto" | "medium_51" | "mega_100";
export type MazeBlueprintId =
  | "auto_variety"
  | "serpentine_labyrinth"
  | "pillared_halls"
  | "braided_avenues"
  | "concentric_sanctum"
  | "quadrant_chambers";
export type ConcreteMazeBlueprintId = Exclude<MazeBlueprintId, "auto_variety">;
export type MazeCardId =
  | "card_quick_seal"
  | "card_chrono_dash"
  | "card_wall_breaker"
  | "card_ember_trail"
  | "card_spirit_blink"
  | "card_fortune_relic";

export interface MazeBlueprintSpec {
  id: MazeBlueprintId;
  name: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
  accentHex: string;
}

export interface MazeCardSpec {
  id: MazeCardId;
  maxLevel: number;
  basePointCost: number;
  accentHex: string;
  name: Record<AppLanguage, string>;
  desc: Record<AppLanguage, string>;
  effectPerLevel: Record<AppLanguage, string>;
}

export type SkillMasteryId =
  | "skill_dash_nova"
  | "skill_flare_breach"
  | "skill_clan_ult"
  | "skill_boss_arts";

export interface SkillMasterySpec {
  id: SkillMasteryId;
  hotkeyLabel: string;
  maxLevel: number;
  basePointCost: number;
  accentHex: string;
  name: Record<AppLanguage, string>;
  desc: Record<AppLanguage, string>;
  effectPerLevel: Record<AppLanguage, string>;
}

export type DragonClan =
  | "Flame"
  | "Mist"
  | "Storm"
  | "Bloodmoon"
  | "Celestial"
  | "Forest"
  | "Desert"
  | "River"
  | "Frost"
  | "Void";

export type DragonSkillKind = "flare" | "veil" | "thunder" | "radar" | "astral";

export type BiomePropStyle =
  | "forest"
  | "desert"
  | "river"
  | "swamp"
  | "frost"
  | "magma"
  | "sakura"
  | "storm"
  | "amber"
  | "void";

export type BossArchetype =
  | "oni"
  | "kitsune"
  | "tengu"
  | "shogun"
  | "arachne"
  | "shinigami"
  | "hydra"
  | "eclipse";

export type DragonEvoPath = "guardian" | "destroyer";
export type BloodmoonOathId = "dim_lantern" | "swift_oni" | "fragile_ward";
export type BossCombatTrait =
  | "iron_carapace"
  | "blood_siphon"
  | "shadow_veil"
  | "thunder_frenzy";

export interface DualDragonComboSpec {
  id: string;
  name: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
  bonusSkillRadius: number;
  bonusStunSec: number;
  bonusOilMult: number;
  bonusChannelMult: number;
  bonusBossAtkMult: number;
  bonusBossCrit: number;
  turnHeal: number;
}

export interface BiomePhysicsRule {
  id: string;
  label: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
  speedMult: number;
  noiseMult: number;
  oilDrainMult: number;
  lightDetectMult: number;
  regenMult: number;
  channelSpeedMult: number;
  cooldownMult: number;
}

export type UpgradeId =
  | "lantern"
  | "breath"
  | "stamina"
  | "talisman"
  | "greed"
  | "ward";

export type AdRewardKind =
  | "revive"
  | "double_clear"
  | "rescue_eggs"
  | "pre_run_blessing"
  | "mystery_egg"
  | "battery"
  | "radar";

export interface ChapterSpec {
  id: number;
  minFloor: number;
  name: Record<AppLanguage, string>;
  storyText: Record<AppLanguage, string>;
  accentHex: string;
}

export interface DragonEggSpecies {
  index: number; // 1..100
  id: string;
  clan: DragonClan;
  skillType: DragonSkillKind;
  name: Record<AppLanguage, string>;
  companionName: Record<AppLanguage, string>;
  skillName: Record<AppLanguage, string>;
  skillDesc: Record<AppLanguage, string>;
  rarity: "Common" | "Rare" | "Epic" | "Mythic";
  minFloor: number;
  hex: string;
  secondaryHex: string;
}

export interface MazeBiomeSpec {
  floor: number;
  biomeIndex: number; // 1..100
  propStyle: BiomePropStyle;
  hybridStyle: BiomePropStyle;
  name: Record<AppLanguage, string>;
  subtitle: Record<AppLanguage, string>;
  floorHexA: string;
  floorHexB: string;
  wallHex: string;
  trimHex: string;
  fogHex: string;
  accentHex: string;
  mossAmount: number;
}

export interface FloorMutatorSpec {
  id: string;
  minFloor: number;
  name: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
  accentHex: string;
}

export interface FloorBountyState {
  id: "hatch_egg" | "accept_altar" | "clean_step";
  title: Record<AppLanguage, string>;
  completed: boolean;
  failed: boolean;
  rewardEggs: number;
}

export interface UpgradeSpec {
  id: UpgradeId;
  title: Record<AppLanguage, string>;
  desc: Record<AppLanguage, string>;
  maxLevel: number;
  baseCost: number;
}

export interface AltarSpec {
  id: string;
  title: Record<AppLanguage, string>;
  boonText: Record<AppLanguage, string>;
  curseText: Record<AppLanguage, string>;
}

export interface AdStats {
  totalAdsWatched: number;
  reviveAdsWatched: number;
  bonusAdsWatched: number;
}

export type CombatSkillEffectKind =
  | "shockwave"
  | "frost_ring"
  | "solar_flare"
  | "shadow_veil"
  | "phase_dash"
  | "ward_shield"
  | "oil_surge"
  | "seal_chant"
  | "spirit_radar"
  | "astral_nova";

export interface LoadoutSkillSpec {
  index: number; // 1..100
  id: string;
  clan: DragonClan;
  effectKind: CombatSkillEffectKind;
  cooldownSec: number;
  basePower: number;
  baseRadius: number;
  baseDuration: number;
  unlockPointCost: number;
  upgradeEggCostBase: number;
  accentHex: string;
  secondaryHex: string;
  name: Record<AppLanguage, string>;
  summary: Record<AppLanguage, string>;
  mechanicNote: Record<AppLanguage, string>;
  diagramCaption: Record<AppLanguage, string>;
}

export type CharacterId =
  | "warden_kaito"
  | "miko_hana"
  | "shinobi_ren"
  | "pyro_akane"
  | "scholar_sora"
  | "monk_daichi";

export interface CharacterSpec {
  id: CharacterId;
  name: Record<AppLanguage, string>;
  title: Record<AppLanguage, string>;
  lore: Record<AppLanguage, string>;
  passiveSummary: Record<AppLanguage, string>;
  unlockPointCost: number;
  upgradeEggCost: number;
  cloakHex: string;
  lanternHex: string;
  hatHex: string;
  accentHex: string;
  speedBonus: number;
  noiseMult: number;
  cooldownMult: number;
  bonusTalismans: number;
  bonusBreaches: number;
  bonusTimeSec: number;
  scoreMult: number;
  oilDrainMult: number;
}

export type InventoryItemKind = "consumable" | "relic";

export interface InventoryItemSpec {
  id: string;
  kind: InventoryItemKind;
  accentHex: string;
  pointCost: number;
  upgradeEggCost: number;
  name: Record<AppLanguage, string>;
  desc: Record<AppLanguage, string>;
  effectNote: Record<AppLanguage, string>;
}

export type ComicTriggerEvent =
  | "floor_enter"
  | "seal_first"
  | "egg_found"
  | "bloodmoon"
  | "torii_escape";

export type ComicArtKey =
  | "shrine_entry"
  | "seal_ritual"
  | "dragon_bond"
  | "crimson_escape"
  | "oni_shadow"
  | "witch_hex"
  | "dawn_victory";

export interface ComicPanelSpec {
  panelNumber: number;
  trigger: ComicTriggerEvent;
  artKey: ComicArtKey;
  sfxBadge: Record<AppLanguage, string>;
  speaker: Record<AppLanguage, string>;
  caption: Record<AppLanguage, string>;
  accentHex: string;
}

export interface ComicEpisodeSpec {
  floor: number;
  episodeTitle: Record<AppLanguage, string>;
  panels: ComicPanelSpec[];
}

export interface SanctumSaveData {
  language: AppLanguage;
  bankedEggs: number;
  totalHatched: number;
  equippedSpeciesId: string;
  subSpeciesId: string | null;
  evolutionPaths: Record<string, DragonEvoPath>;
  unlockedLoreChapters: number[];
  activeOaths: BloodmoonOathId[];
  unlockedSpeciesIds: string[];
  speciesStars: Record<string, number>; // 1..10 per Dragon Kin
  highestUnlockedFloor: number; // Sequential progression lock
  bestFloor: number;
  bestScore: number;
  spiritPoints: number;
  starterPacks: number;
  selectedBlueprint: MazeBlueprintId;
  equippedCards: MazeCardId[];
  cardLevels: Record<string, number>;
  skillMasteryLevels?: Record<string, number>;
  unlockedSkillIds?: string[];
  skillLevels?: Record<string, number>;
  equippedSkillIds?: string[];
  unlockedCharacterIds?: CharacterId[];
  equippedCharacterId?: CharacterId;
  characterLevels?: Record<string, number>;
  ownedConsumables?: Record<string, number>;
  equippedConsumableIds?: string[];
  unlockedRelicIds?: string[];
  equippedRelicIds?: string[];
  relicLevels?: Record<string, number>;
  comicAutoPlay?: boolean;
  comicVoiceEnabled?: boolean;
  ambientMusicEnabled?: boolean;
  ambientMusicVolume?: number;
  ambientTrackId?: AmbientTrackId;
  upgrades: Record<UpgradeId, number>;
  adStats: AdStats;
  masterVolume: number;
  muted: boolean;
}

export type AmbientTrackId =
  | "rainy_temple"
  | "bamboo_mist"
  | "bloodmoon_pagoda"
  | "dragon_abyss";

export interface GameTestConfig {
  startFloor: number;
  difficultyScale: number;
  mazeSizeMode: MazeSizeMode;
  cameraViewMode: CameraViewMode;
  mazeBlueprint: MazeBlueprintId;
  mazeSeedOffset: number;
  preferredFloorMode: "auto" | FloorMode;
}

export interface CombatProjectile {
  id: number;
  owner: "player" | "dragon" | "enemy";
  kind:
    | "slash_arc"
    | "kunai_bomb"
    | "jade_bolt"
    | "frost_star"
    | "flame_wave"
    | "vajra_shock"
    | "thunder_arc"
    | "boss_orb";
  wx: number;
  wz: number;
  vx: number;
  vz: number;
  radius: number;
  damage: number;
  armorDamage: number;
  ttl: number;
  maxTtl: number;
  pierceLeft: number;
  bouncesLeft: number;
  element: RogueliteElement;
  accentHex: string;
  hitIds: string[];
}

export interface PlacedTrap {
  id: number;
  kind: "dash_bomb" | "proximity_mine" | "steam_vortex" | "shadow_clone";
  wx: number;
  wz: number;
  radius: number;
  damage: number;
  ttl: number;
  maxTtl: number;
  armTimer: number;
  detonated: boolean;
  accentHex: string;
}

export interface GroundTelegraph {
  id: number;
  kind: "slam" | "charge_line" | "meteor" | "nova";
  wx: number;
  wz: number;
  radius: number;
  timer: number;
  duration: number;
  damage: number;
  sourceName: string;
  triggered: boolean;
}

export interface LootOrb {
  id: number;
  kind: "gold" | "spirit" | "healing" | "boon_shard";
  wx: number;
  wz: number;
  value: number;
  ttl: number;
  magnetized: boolean;
}

export interface TreasureChest {
  id: string;
  wx: number;
  wz: number;
  opened: boolean;
  greedTier: number;
}

export interface DamageEvent {
  id: number;
  wx: number;
  wz: number;
  amount: number;
  kind: "normal" | "crit" | "fire" | "frost" | "thunder" | "steam" | "armor" | "heal";
  ttl: number;
  maxTtl: number;
}

export interface RealtimeBossState {
  active: boolean;
  archetype: BossArchetype;
  name: string;
  title: string;
  wx: number;
  wz: number;
  yaw: number;
  hp: number;
  maxHp: number;
  armor: number;
  maxArmor: number;
  staggerTimer: number;
  enraged: boolean;
  patternCooldown: number;
  patternIndex: number;
  chargeTargetWx: number;
  chargeTargetWz: number;
  chargeActiveTimer: number;
  hitFlash: number;
  defeated: boolean;
}

export interface BossDuelState {
  bossFloor: number;
  archetype: BossArchetype;
  bossName: string;
  bossTitle: string;
  speciesId: string;
  subSpeciesId: string | null;
  dualComboName: string | null;
  evoPath: DragonEvoPath;
  bossTrait: BossCombatTrait;
  bossTraitLabel: string;
  bossTraitWeaknessHit: boolean;
  bossChargeTimer: number;
  bossChargeMax: number;
  bossTurnCounter: number;
  parriesLanded: number;
  dragonTier: number;
  dragonStarBefore: number;
  dragonStarAfter: number;
  dragonMaxHp: number;
  dragonHp: number;
  dragonAtk: number;
  bossMaxHp: number;
  bossHp: number;
  bossAtk: number;
  strikeCooldown: number;
  parryCooldown: number;
  parryMaxCooldown: number;
  burnCooldown: number;
  healCooldown: number;
  bossBurnTurns: number;
  dragonGuardActive: boolean;
  comboCount: number;
  wyrmUltGauge: number; // 0..100
  floorEggCollected: boolean;
  clearDurationSec: number;
  clearTotalSec: number;
  timeVerdict: "fast" | "normal" | "slow";
  timeMultiplier: number;
  adsWatchedThisRun: number;
  totalAdsWatched: number;
  adVerdict: "none" | "some" | "many";
  adMultiplier: number;
  turnSide: "dragon" | "boss";
  status: "fighting" | "won" | "lost";
  starAwarded: boolean;
  combatLog: string;
  lastHitTarget: "boss" | "dragon" | null;
  lastHitKind:
    | "normal"
    | "burst"
    | "parry"
    | "burn"
    | "heal"
    | "ultimate"
    | "parry_miss"
    | "boss"
    | "heavy_boss"
    | null;
  lastHitAmount: number;
  hitSeq: number;
}

export interface MinimapMarker {
  x: number;
  z: number;
  collected?: boolean;
  shattered?: boolean;
}

export interface MinimapMonster {
  x: number;
  z: number;
  type: "oni" | "witch" | "shadow";
  dist: number;
}

export interface MinimapSnapshot {
  gridSize: number;
  grid: number[][];
  playerX: number;
  playerZ: number;
  playerYaw: number;
  seals: MinimapMarker[];
  talismans: MinimapMarker[];
  egg: MinimapMarker | null;
  trueGate: MinimapMarker;
  fakeGate: MinimapMarker;
  warpPortals?: MinimapMarker[];
  exitUnlocked: boolean;
  radarActive: boolean;
  monsters: MinimapMonster[];
}

export interface HudSnapshot {
  phase: GamePhase;
  floor: number;
  pendingNextFloor: number | null;
  sanctumOpenAfterClear: boolean;
  chapter: ChapterSpec;
  biome: MazeBiomeSpec;
  biomeRule: BiomePhysicsRule;
  dualCombo: DualDragonComboSpec | null;
  activeOaths: BloodmoonOathId[];
  mazeDimensions: string;
  testConfig: GameTestConfig;
  score: number;
  bestFloor: number;
  bestScore: number;
  timeRemaining: number;
  totalTime: number;
  sealsBroken: number;
  sealsTotal: number;
  sealBreakProgress: number; // 0..1 while channeling near a Blue Seal
  talismans: number;
  decoyBells: number;
  inAlcove: boolean;
  loreFoundFloor: boolean;
  floorEggCollected: boolean;
  floorEggSpeciesId: string | null;
  adsWatchedThisRun: number;
  revivesUsedThisRun: number;
  hasPreRunBlessing: boolean;
  sanctum: SanctumSaveData;
  activeMutators: FloorMutatorSpec[];
  activeAltar: AltarSpec | null;
  bounty: FloorBountyState;
  eggRadarRevealed: boolean;
  fuel01: number;
  breath01: number;
  stamina01: number;
  danger01: number;
  isSprinting: boolean;
  isHoldBreath: boolean;
  isWitchCursed: boolean;
  curseRemaining: number;
  blackoutRemaining: number;
  invulnRemaining: number;
  isCrimsonPhase: boolean;
  dashCooldown: number;
  dashMaxCooldown: number;
  activeSkillCooldown: number;
  activeSkillMaxCooldown: number;
  frostCooldown: number;
  frostMaxCooldown: number;
  flareCooldown: number;
  flareMaxCooldown: number;
  flareBuffRemaining: number;
  resonanceGauge: number; // 0..100
  twinBuffRemaining: number;
  bannerText: string | null;
  bannerTone: "info" | "warn" | "danger" | "good";
  caughtBy: string | null;
  bossDuel: BossDuelState | null;
  lastBossWon: boolean;
  hadBossOnFloor: boolean;
  minimap: MinimapSnapshot | null;
  compassAngleDeg: number;
  compassDistM: number;
  eggCompassDeg: number | null;
  blueprintUsed: ConcreteMazeBlueprintId;
  wallBreachesLeft: number;
  maxWallBreaches: number;
  warpPortalCount: number;
  equippedCards: MazeCardId[];
  biomeSynergyActive: boolean;
  chapterWhisper: string | null;
  cutinEvent: {
    seq: number;
    kind: "dragon" | "oni" | "witch" | "shadow" | "bloodmoon" | "ultimate";
    title: string;
    subtitle: string;
  } | null;
  loadoutSkills: Array<{
    id: string;
    index: number;
    name: string;
    effectKind: CombatSkillEffectKind;
    level: number;
    cooldown: number;
    maxCooldown: number;
    clan: DragonClan;
    accentHex: string;
    secondaryHex: string;
    summary: string;
  }>;
  equippedCharacter: {
    id: CharacterId;
    level: number;
    name: string;
    title: string;
    passiveSummary: string;
    accentHex: string;
  };
  consumableSlots: Array<{
    id: string;
    name: string;
    charges: number;
    accentHex: string;
    cooldown: number;
  }>;
  comicTriggerSeq: number;
  comicTriggerEvent: ComicTriggerEvent | null;
  floorMode: FloorMode;
  floorModeLabel: string;
  floorModeHint: string;
  survivalTimer: number;
  survivalTotal: number;
  collapseTimer: number;
  collapseTotal: number;
  collapseProgress01: number;
  greedStacks: number;
  greedChestsOpened: number;
  greedChestsTotal: number;
  runGold: number;
  runKills: number;
  attackCooldown: number;
  attackMaxCooldown: number;
  activeBoons: Array<{
    id: string;
    name: string;
    element: RogueliteElement;
    stacks: number;
    accentHex: string;
    tagLabel: string;
  }>;
  activeSynergies: Array<{
    id: string;
    name: string;
    summary: string;
    accentHex: string;
  }>;
  pendingBoonDraft: BoonDraftOption[] | null;
  realtimeBoss: {
    active: boolean;
    archetype: BossArchetype;
    name: string;
    title: string;
    hp: number;
    maxHp: number;
    armor: number;
    maxArmor: number;
    staggered: boolean;
    enraged: boolean;
    defeated: boolean;
  } | null;
  projectedPopups: Array<{
    id: number;
    xPct: number;
    yPct: number;
    amount: number;
    kind: DamageEvent["kind"];
    alpha: number;
  }>;
  projectedEnemies: Array<{
    id: string;
    xPct: number;
    yPct: number;
    hp: number;
    maxHp: number;
    role: "oni" | "witch" | "shadow" | "boss";
    frozen: boolean;
    burning: boolean;
  }>;
  characterArchetypeLabel: string;
}
