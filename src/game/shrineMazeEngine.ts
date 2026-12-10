// Pure headless simulation engine for Shrine Of Wyrm (3D Web Playtest)
// Zero Three.js or DOM dependencies so every mechanic can be verified via node:test.

import { SHRINE_UI_TEXT } from "./shrineI18n";
import {
  ALTAR_SPECS,
  FLOOR_MUTATORS,
  checkBiomeClanSynergy,
  computeDualDragonCombo,
  getBiomePhysicsRule,
  getBossTraitForArchetype,
  getChapterBossInfo,
  getChapterForFloor,
  getCompanionStarLevel,
  getDragonEvolutionTier,
  getDragonSpeciesById,
  getMazeBiomeForFloor,
  getMazeCardLevel,
  getSkillMasteryLevel,
  resolveMazeBlueprint,
  rollFloorBounty,
} from "./shrineProgression";
import {
  DEFAULT_CONSUMABLE_IDS,
  DEFAULT_STARTER_SKILL_IDS,
  getCharacterEffectiveBonuses,
  getCombatSkillLevel,
  getCombatSkillSpec,
  getInventoryItemSpec,
  getRelicEffectiveBonuses,
  getSkillEffectiveStats,
} from "./shrineSkillsCatalog";
import {
  FLOOR_MODE_SPECS,
  getCharacterCombatArchetype,
  getFloorModeForFloor,
  getRogueliteBoonById,
  rollRogueliteBoonChoices,
} from "./shrineRoguelite";
import type {
  AltarSpec,
  AppLanguage,
  BiomePhysicsRule,
  BloodmoonOathId,
  BoonDraftOption,
  BossArchetype,
  BossDuelState,
  CharacterCombatArchetype,
  CombatProjectile,
  ComicTriggerEvent,
  ConcreteMazeBlueprintId,
  DamageEvent,
  DragonEvoPath,
  DualDragonComboSpec,
  FloorBountyState,
  FloorMode,
  FloorMutatorSpec,
  GameTestConfig,
  GroundTelegraph,
  LootOrb,
  MazeBiomeSpec,
  MazeCardId,
  MazeSizeMode,
  MinimapSnapshot,
  PlacedTrap,
  RealtimeBossState,
  RogueliteElement,
  SanctumSaveData,
  TreasureChest,
} from "./shrineTypes";

export type { AppLanguage, BossArchetype, BossDuelState } from "./shrineTypes";
export type StalkerRole = "blind_oni" | "shrine_witch" | "weeping_shadow";
export type StalkerAlertState =
  | "patrol"
  | "investigate"
  | "hunt"
  | "frozen"
  | "stunned";

export interface GridCoord {
  x: number;
  z: number;
}

export interface MazeSeal {
  id: string;
  cell: GridCoord;
  wx: number;
  wz: number;
  progress: number; // 0..1 timed channeling
  collected: boolean;
}

export interface MazePickup {
  id: string;
  kind:
    | "oil"
    | "talisman"
    | "dragon_egg"
    | "bloodmoon_egg"
    | "altar"
    | "decoy"
    | "lore";
  cell: GridCoord;
  wx: number;
  wz: number;
  collected: boolean;
}

export interface ShrineAlcove {
  id: string;
  cell: GridCoord;
  wx: number;
  wz: number;
}

export interface DecoyWave {
  wx: number;
  wz: number;
  ttl: number;
  maxTtl: number;
}

export interface BoneTrap {
  id: string;
  cell: GridCoord;
  wx: number;
  wz: number;
  triggered: boolean;
  cooldown: number;
}

export interface ToriiGate {
  id: string;
  isTrueGate: boolean;
  cell: GridCoord;
  wx: number;
  wz: number;
  shattered: boolean;
}

export interface WarpPortal {
  id: string;
  pairId: number;
  targetId: string;
  cell: GridCoord;
  wx: number;
  wz: number;
}

export interface StalkerActor {
  id: string;
  role: StalkerRole;
  wx: number;
  wz: number;
  yaw: number;
  speed: number;
  state: StalkerAlertState;
  targetWx: number;
  targetWz: number;
  patrolCell: GridCoord;
  loseTargetTimer: number;
  antiStuckTimer: number;
  lastProgressX: number;
  lastProgressZ: number;
  stunTimer: number;
  curseExposeTimer: number;
  attackTelegraphTimer: number;
  alertPulse: number;
  hp: number;
  maxHp: number;
  burnTimer: number;
  burnTickTimer: number;
  chillTimer: number;
  hitFlash: number;
}

export interface GameEventLog {
  id: number;
  key: keyof typeof SHRINE_UI_TEXT.vi;
  tone: "info" | "warn" | "danger" | "good";
  ttl: number;
}

export interface MazePlayerState {
  wx: number;
  wz: number;
  yaw: number;
  stamina: number; // 0..100
  oil: number; // 0..100
  breath: number; // 0..100
  isRunning: boolean;
  isHiding: boolean;
  inAlcove: boolean;
  flashlightOn: boolean;
  talismans: number;
  decoyBells: number;
  invulnTimer: number;
  witchCurseTimer: number;
  stealthVeilTimer: number;
  noiseRadius: number;
  lightDetectRadius: number;
  stepsDistance: number;
}

export interface MazeFloorWorld {
  floor: number;
  chapterIndex: number; // 1..8
  biome: MazeBiomeSpec;
  biomeRule: BiomePhysicsRule;
  biomeSynergyActive: boolean;
  dualCombo: DualDragonComboSpec | null;
  activeOaths: BloodmoonOathId[];
  gridSize: number;
  tileSize: number;
  grid: number[][]; // 1 = wall, 0 = floor
  centerCell: GridCoord;
  seals: MazeSeal[];
  pickups: MazePickup[];
  alcoves: ShrineAlcove[];
  activeDecoyWave: DecoyWave | null;
  loreFoundFloor: boolean;
  boneTraps: BoneTrap[];
  gates: ToriiGate[];
  stalkers: StalkerActor[];
  player: MazePlayerState;
  isCrimsonPhase: boolean;
  floorEggCollected: boolean;
  floorEggSpeciesId: string | null;
  floorElapsedSec: number;
  totalTime: number;
  timeRemaining: number;
  sealsRemaining: number;
  activeSealProgress: number;
  score: number;
  adsWatchedThisRun: number;
  revivesUsedThisRun: number;
  hasPreRunBlessing: boolean;
  activeMutators: FloorMutatorSpec[];
  bounty: FloorBountyState;
  activeAltar: AltarSpec | null;
  activeSkillCooldown: number;
  activeSkillMaxCooldown: number;
  dashCooldown: number;
  dashMaxCooldown: number;
  dashTrailTimer: number;
  frostCooldown: number;
  frostMaxCooldown: number;
  flareCooldown: number;
  flareMaxCooldown: number;
  flareBuffTimer: number;
  resonanceGauge: number; // 0..100
  twinBuffTimer: number;
  shockwaveSeq: number;
  lastShockwaveKind:
    | "dash"
    | "clan"
    | "frost"
    | "flare"
    | "ultimate"
    | "seal"
    | "talisman"
    | "breach"
    | "warp"
    | null;
  blueprintUsed: ConcreteMazeBlueprintId;
  warpPortals: WarpPortal[];
  warpCooldown: number;
  warpBoostTimer: number;
  warpSeq: number;
  wallBreachesLeft: number;
  maxWallBreaches: number;
  breachCooldown: number;
  breachSeq: number;
  lastBreachedCell: GridCoord | null;
  equippedCards: MazeCardId[];
  cardBonuses: {
    scoreMult: number;
    sealSpeedMult: number;
    sealScoreBonus: number;
    oilDrainMult: number;
    bossAtkBonus: number;
    warpBoostDuration: number;
    breachCooldown: number;
  };
  skillMastery: {
    dashNovaLv: number;
    flareBreachLv: number;
    clanUltLv: number;
    bossArtsLv: number;
  };
  eggRadarRevealedTimer: number;
  blackoutTimer: number;
  silentHourCycleTimer: number;
  monsterSpeedBonus: number;
  altarBlessingStacks: number;
  caughtBy: string | null;
  eventSeq: number;
  bannerMessage: GameEventLog | null;
  lastHitFlash: number;
  loadoutCooldowns: number[];
  loadoutMaxCooldowns: number[];
  consumableCooldowns: number[];
  sealChantBuffTimer: number;
  itemHasteTimer: number;
  characterBonuses: {
    speedBonus: number;
    noiseMult: number;
    cooldownMult: number;
    scoreMult: number;
    oilDrainMult: number;
  };
  relicBonuses: {
    speedBonus: number;
    noiseMult: number;
    scoreMult: number;
    cooldownMult: number;
    bonusInvulnSec: number;
    oilDrainMult: number;
    sealSpeedMult: number;
    bossAtkBonus: number;
  };
  comicTriggerSeq: number;
  comicTriggerEvent: ComicTriggerEvent | null;
  floorMode: FloorMode;
  characterArchetype: CharacterCombatArchetype;
  attackCooldown: number;
  attackMaxCooldown: number;
  attackComboStep: number;
  dragonTurretCooldown: number;
  frostAuraTimer: number;
  orbitAngle: number;
  activeBoons: Record<string, number>;
  pendingBoonDraft: BoonDraftOption[] | null;
  projectiles: CombatProjectile[];
  traps: PlacedTrap[];
  telegraphs: GroundTelegraph[];
  lootOrbs: LootOrb[];
  chests: TreasureChest[];
  damageEvents: DamageEvent[];
  nextEntitySeq: number;
  runGold: number;
  runKills: number;
  orbPickupCount: number;
  survivalTimer: number;
  survivalTotal: number;
  survivalWaveIdx: number;
  collapseTimer: number;
  collapseTotal: number;
  collapseProgress: number;
  greedStacks: number;
  greedChestsOpened: number;
  boss: RealtimeBossState | null;
}

export const DEFAULT_TILE_SIZE = 4.2;

export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function cellToWorld(
  cellX: number,
  cellZ: number,
  gridSize: number,
  tileSize: number
): { wx: number; wz: number } {
  const half = (gridSize - 1) * 0.5;
  return {
    wx: (cellX - half) * tileSize,
    wz: (cellZ - half) * tileSize,
  };
}

export function worldToCell(
  wx: number,
  wz: number,
  gridSize: number,
  tileSize: number
): GridCoord {
  const half = (gridSize - 1) * 0.5;
  const cx = Math.max(0, Math.min(gridSize - 1, Math.round(wx / tileSize + half)));
  const cz = Math.max(0, Math.min(gridSize - 1, Math.round(wz / tileSize + half)));
  return { x: cx, z: cz };
}

export function isWallCell(grid: number[][], x: number, z: number): boolean {
  if (z < 0 || z >= grid.length || x < 0 || x >= grid[0].length) return true;
  return grid[z][x] === 1;
}

export function hasLineOfSight(
  grid: number[][],
  tileSize: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number
): boolean {
  const dist = Math.hypot(x2 - x1, z2 - z1);
  if (dist < 0.25) return true;
  const steps = Math.ceil(dist / (tileSize * 0.3));
  const size = grid.length;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const sx = x1 + (x2 - x1) * t;
    const sz = z1 + (z2 - z1) * t;
    const cell = worldToCell(sx, sz, size, tileSize);
    if (isWallCell(grid, cell.x, cell.z)) {
      return false;
    }
  }
  return true;
}

/**
 * Odd-parity DFS maze carver across Auto (13..21), Medium (up to 51), and Mega (up to 101)
 * with 5 distinct architectural Blueprints guaranteeing 100% BFS reachability.
 */
export function generateOddParityMazeGrid(
  floor: number,
  mazeSizeMode: MazeSizeMode = "auto",
  seed: number = floor * 7919 + 17,
  blueprint: ConcreteMazeBlueprintId = "serpentine_labyrinth"
): { grid: number[][]; gridSize: number; center: GridCoord } {
  const rng = createSeededRng(seed);
  let rawSize: number;
  if (mazeSizeMode === "medium_51") {
    rawSize = Math.min(51, 31 + Math.floor((floor - 1) / 2) * 2);
  } else if (mazeSizeMode === "mega_100") {
    rawSize = Math.min(101, 55 + Math.floor((floor - 1) / 2) * 4);
  } else {
    rawSize = 13 + Math.min(8, Math.floor((floor - 1) / 2) * 2);
  }
  const gridSize = rawSize % 2 === 0 ? rawSize + 1 : rawSize;

  const grid: number[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => 1)
  );

  const rawMid = Math.floor(gridSize / 2);
  const midOdd = rawMid % 2 === 0 ? Math.max(1, rawMid - 1) : rawMid;
  const start: GridCoord = { x: midOdd, z: midOdd };

  const stack: GridCoord[] = [start];
  grid[start.z][start.x] = 0;

  const dirs: GridCoord[] = [
    { x: 0, z: -2 },
    { x: 2, z: 0 },
    { x: 0, z: 2 },
    { x: -2, z: 0 },
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }

    let carved = false;
    for (let i = 0; i < 4; i++) {
      const d = dirs[order[i]];
      const nx = cur.x + d.x;
      const nz = cur.z + d.z;
      if (
        nx >= 1 &&
        nx < gridSize - 1 &&
        nz >= 1 &&
        nz < gridSize - 1 &&
        grid[nz][nx] === 1
      ) {
        grid[cur.z + d.z / 2][cur.x + d.x / 2] = 0;
        grid[nz][nx] = 0;
        stack.push({ x: nx, z: nz });
        carved = true;
        break;
      }
    }
    if (!carved) {
      stack.pop();
    }
  }

  const carveInterior = (x: number, z: number) => {
    if (x >= 1 && x < gridSize - 1 && z >= 1 && z < gridSize - 1) {
      grid[z][x] = 0;
    }
  };

  // Open 3x3 starting shrine chamber
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      carveInterior(start.x + dx, start.z + dz);
    }
  }

  if (blueprint === "pillared_halls") {
    // Carve 4 spacious open courtyard chambers in the 4 quadrants (with stone pillar cores on wider rooms)
    const qOff = Math.max(3, Math.floor(gridSize * 0.25));
    const centers = [
      { cx: Math.max(2, start.x - qOff), cz: Math.max(2, start.z - qOff) },
      { cx: Math.min(gridSize - 3, start.x + qOff), cz: Math.max(2, start.z - qOff) },
      { cx: Math.max(2, start.x - qOff), cz: Math.min(gridSize - 3, start.z + qOff) },
      { cx: Math.min(gridSize - 3, start.x + qOff), cz: Math.min(gridSize - 3, start.z + qOff) },
    ];
    for (const c of centers) {
      const rad = gridSize >= 17 ? 2 : 1;
      for (let dz = -rad; dz <= rad; dz++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (rad >= 2 && dx === 0 && dz === 0) continue; // Keep stone pillar in center of 5x5 courtyard
          carveInterior(c.cx + dx, c.cz + dz);
        }
      }
    }
  } else if (blueprint === "braided_avenues") {
    // Remove 78% of dead ends by braiding them into adjacent corridors
    const cardinals = [
      { dx: 0, dz: -1 },
      { dx: 1, dz: 0 },
      { dx: 0, dz: 1 },
      { dx: -1, dz: 0 },
    ];
    for (let z = 1; z < gridSize - 1; z += 2) {
      for (let x = 1; x < gridSize - 1; x += 2) {
        if (grid[z][x] !== 0) continue;
        const wallNeighbors = cardinals.filter(
          (d) =>
            x + d.dx * 2 >= 1 &&
            x + d.dx * 2 < gridSize - 1 &&
            z + d.dz * 2 >= 1 &&
            z + d.dz * 2 < gridSize - 1 &&
            grid[z + d.dz][x + d.dx] === 1
        );
        if (wallNeighbors.length >= 3 && rng() < 0.78) {
          const pick = wallNeighbors[Math.floor(rng() * wallNeighbors.length)];
          carveInterior(x + pick.dx, z + pick.dz);
        }
      }
    }
  } else if (blueprint === "concentric_sanctum") {
    // Outer ring boulevard + mid ring avenue + 4 diagonal gate links
    const midInset = Math.max(3, Math.floor(gridSize * 0.25));
    const rings = [1, midInset];
    for (const r of rings) {
      const lo = r;
      const hi = gridSize - 1 - r;
      if (hi - lo < 4) continue;
      for (let i = lo; i <= hi; i++) {
        carveInterior(i, lo);
        carveInterior(i, hi);
        carveInterior(lo, i);
        carveInterior(hi, i);
      }
    }
    // Diagonal connecting spokes from center toward outer ring
    for (let k = 2; k <= Math.max(3, Math.floor(gridSize * 0.3)); k++) {
      carveInterior(start.x - k, start.z - k);
      carveInterior(start.x + k, start.z + k);
    }
  } else if (blueprint === "quadrant_chambers") {
    // Carve grand central North-South & East-West cross-boulevards dividing 4 shrine wings
    for (let i = 1; i < gridSize - 1; i++) {
      carveInterior(start.x, i);
      carveInterior(i, start.z);
    }
    // Plus 2 diagonal plaza junctions
    for (const [qx, qz] of [
      [2, 2],
      [gridSize - 3, 2],
      [2, gridSize - 3],
      [gridSize - 3, gridSize - 3],
    ]) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          carveInterior(qx + dx, qz + dz);
        }
      }
    }
  }

  // Blueprint-tuned secondary loop rate
  const loopChance =
    blueprint === "braided_avenues"
      ? 0.36
      : blueprint === "pillared_halls"
        ? 0.22
        : blueprint === "serpentine_labyrinth"
          ? 0.12
          : 0.18;
  for (let z = 2; z < gridSize - 2; z++) {
    for (let x = 2; x < gridSize - 2; x++) {
      if (grid[z][x] !== 1) continue;
      const horizOpen = grid[z][x - 1] === 0 && grid[z][x + 1] === 0;
      const vertOpen = grid[z - 1][x] === 0 && grid[z + 1][x] === 0;
      if ((horizOpen || vertOpen) && rng() < loopChance) {
        grid[z][x] = 0;
      }
    }
  }

  return { grid, gridSize, center: start };
}

export function findShortestPath(
  grid: number[][],
  from: GridCoord,
  to: GridCoord
): GridCoord[] | null {
  const size = grid.length;
  if (isWallCell(grid, from.x, from.z) || isWallCell(grid, to.x, to.z)) {
    return null;
  }
  if (from.x === to.x && from.z === to.z) {
    return [from];
  }

  const visited = new Uint8Array(size * size);
  const parent = new Int32Array(size * size).fill(-1);
  const queueX = new Int16Array(size * size);
  const queueZ = new Int16Array(size * size);
  let head = 0;
  let tail = 0;

  visited[from.z * size + from.x] = 1;
  queueX[tail] = from.x;
  queueZ[tail] = from.z;
  tail++;

  const stepX = [0, 1, 0, -1];
  const stepZ = [-1, 0, 1, 0];

  while (head < tail) {
    const cx = queueX[head];
    const cz = queueZ[head];
    head++;

    if (cx === to.x && cz === to.z) {
      const path: GridCoord[] = [];
      let cur = cz * size + cx;
      while (cur !== -1) {
        const px = cur % size;
        const pz = Math.floor(cur / size);
        path.push({ x: px, z: pz });
        cur = parent[cur];
      }
      path.reverse();
      return path;
    }

    for (let i = 0; i < 4; i++) {
      const nx = cx + stepX[i];
      const nz = cz + stepZ[i];
      if (nx < 0 || nx >= size || nz < 0 || nz >= size) continue;
      if (grid[nz][nx] === 1) continue;
      const nIdx = nz * size + nx;
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;
      parent[nIdx] = cz * size + cx;
      queueX[tail] = nx;
      queueZ[tail] = nz;
      tail++;
    }
  }

  return null;
}

export function getReachableFloorCells(
  grid: number[][],
  origin: GridCoord
): { cell: GridCoord; dist: number }[] {
  const size = grid.length;
  const distGrid = new Int16Array(size * size).fill(-1);
  const qx = new Int16Array(size * size);
  const qz = new Int16Array(size * size);
  let head = 0;
  let tail = 0;

  distGrid[origin.z * size + origin.x] = 0;
  qx[tail] = origin.x;
  qz[tail] = origin.z;
  tail++;

  const out: { cell: GridCoord; dist: number }[] = [];
  const stepX = [0, 1, 0, -1];
  const stepZ = [-1, 0, 1, 0];

  while (head < tail) {
    const cx = qx[head];
    const cz = qz[head];
    head++;
    const cd = distGrid[cz * size + cx];
    out.push({ cell: { x: cx, z: cz }, dist: cd });

    for (let i = 0; i < 4; i++) {
      const nx = cx + stepX[i];
      const nz = cz + stepZ[i];
      if (nx < 0 || nx >= size || nz < 0 || nz >= size) continue;
      if (grid[nz][nx] === 1) continue;
      const idx = nz * size + nx;
      if (distGrid[idx] !== -1) continue;
      distGrid[idx] = cd + 1;
      qx[tail] = nx;
      qz[tail] = nz;
      tail++;
    }
  }

  return out;
}

function selectMutatorsForFloor(floor: number): FloorMutatorSpec[] {
  const eligible = FLOOR_MUTATORS.filter((m) => floor >= m.minFloor);
  if (eligible.length === 0) return [];
  if (floor === 1) return [FLOOR_MUTATORS[0]];
  const nonCalm = eligible.filter((m) => m.id !== "calm_night");
  if (nonCalm.length === 0) return [FLOOR_MUTATORS[0]];
  const first = nonCalm[(floor - 1) % nonCalm.length];
  if (floor >= 5 && nonCalm.length >= 2) {
    const second = nonCalm[floor % nonCalm.length];
    return first.id === second.id ? [first] : [first, second];
  }
  return [first];
}

export interface CreateWorldOptions {
  preRunBlessing?: boolean;
  useStarterPack?: boolean;
  adsWatchedThisRun?: number;
  revivesUsedThisRun?: number;
  carryBoons?: Record<string, number>;
  carryKills?: number;
  carryGold?: number;
}

export function createMazeFloorWorld(
  floor: number,
  sanctum: SanctumSaveData,
  testConfig: Pick<GameTestConfig, "mazeSizeMode" | "difficultyScale"> &
    Partial<Pick<GameTestConfig, "mazeBlueprint" | "mazeSeedOffset" | "preferredFloorMode">> = {
    mazeSizeMode: "auto",
    difficultyScale: 1.0,
  },
  carryScore = 0,
  seed: number = floor * 7919 + 42,
  options: CreateWorldOptions = {}
): MazeFloorWorld {
  const rng = createSeededRng(seed);
  const tileSize = DEFAULT_TILE_SIZE;
  const floorMode = getFloorModeForFloor(
    floor,
    testConfig.preferredFloorMode ?? "auto"
  );
  const chosenBlueprint = resolveMazeBlueprint(
    testConfig.mazeBlueprint ?? sanctum.selectedBlueprint,
    floor,
    testConfig.mazeSeedOffset ?? 0
  );
  const { grid, gridSize, center } = generateOddParityMazeGrid(
    floor,
    testConfig.mazeSizeMode,
    seed,
    chosenBlueprint
  );

  const carveModeInterior = (x: number, z: number) => {
    if (x >= 1 && x < gridSize - 1 && z >= 1 && z < gridSize - 1) {
      grid[z][x] = 0;
    }
  };
  if (floorMode === "survival_arena") {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        carveModeInterior(center.x + dx, center.z + dz);
      }
    }
  } else if (floorMode === "boss_arena") {
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        carveModeInterior(center.x + dx, center.z + dz);
      }
    }
  } else if (floorMode === "greed_vault") {
    const off = Math.max(3, Math.floor(gridSize * 0.28));
    for (const [vx, vz] of [
      [center.x - off, center.z - off],
      [center.x + off, center.z - off],
      [center.x - off, center.z + off],
      [center.x + off, center.z + off],
    ]) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          carveModeInterior(vx + dx, vz + dz);
        }
      }
    }
  }

  const reachable = getReachableFloorCells(grid, center);
  const candidates = reachable
    .filter((entry) => entry.dist >= 3)
    .sort((a, b) => b.dist - a.dist);

  const usedKey = new Set<string>([`${center.x},${center.z}`]);
  const reserveCell = (list: { cell: GridCoord; dist: number }[]): GridCoord => {
    for (const item of list) {
      const key = `${item.cell.x},${item.cell.z}`;
      if (!usedKey.has(key)) {
        usedKey.add(key);
        return item.cell;
      }
    }
    return { x: center.x + 1, z: center.z };
  };

  const farSlice = candidates.slice(
    0,
    Math.max(10, Math.floor(candidates.length * 0.35))
  );
  const trueGateCell = reserveCell(farSlice);
  const farFromTrue = [...farSlice].sort((a, b) => {
    const da =
      Math.abs(a.cell.x - trueGateCell.x) + Math.abs(a.cell.z - trueGateCell.z);
    const db =
      Math.abs(b.cell.x - trueGateCell.x) + Math.abs(b.cell.z - trueGateCell.z);
    return db - da;
  });
  const fakeGateCell = reserveCell(farFromTrue);

  const truePos = cellToWorld(trueGateCell.x, trueGateCell.z, gridSize, tileSize);
  const fakePos = cellToWorld(fakeGateCell.x, fakeGateCell.z, gridSize, tileSize);

  const gates: ToriiGate[] = [
    {
      id: "gate-true",
      isTrueGate: true,
      cell: trueGateCell,
      wx: truePos.wx,
      wz: truePos.wz,
      shattered: false,
    },
    {
      id: "gate-fake",
      isTrueGate: false,
      cell: fakeGateCell,
      wx: fakePos.wx,
      wz: fakePos.wz,
      shattered: false,
    },
  ];

  const midShuffled = [...candidates].sort(() => rng() - 0.5);
  const sealCount = Math.min(7, 3 + Math.floor((floor - 1) / 2));
  const seals: MazeSeal[] = [];
  for (let i = 0; i < sealCount; i++) {
    const c = reserveCell(midShuffled);
    const p = cellToWorld(c.x, c.z, gridSize, tileSize);
    seals.push({
      id: `seal-${i + 1}`,
      cell: c,
      wx: p.wx,
      wz: p.wz,
      progress: 0,
      collected: false,
    });
  }

  const pickups: MazePickup[] = [];

  // Spawn 2 regular Dragon Eggs + 1 Bloodmoon Egg (unlocks in Crimson Phase)
  for (let i = 0; i < 2; i++) {
    const c = reserveCell(midShuffled);
    const p = cellToWorld(c.x, c.z, gridSize, tileSize);
    pickups.push({
      id: `egg-regular-${i + 1}`,
      kind: "dragon_egg",
      cell: c,
      wx: p.wx,
      wz: p.wz,
      collected: false,
    });
  }
  const bmCell = reserveCell(midShuffled);
  const bmPos = cellToWorld(bmCell.x, bmCell.z, gridSize, tileSize);
  pickups.push({
    id: "egg-bloodmoon",
    kind: "bloodmoon_egg",
    cell: bmCell,
    wx: bmPos.wx,
    wz: bmPos.wz,
    collected: false,
  });

  const oilCount = 2 + (floor >= 3 ? 1 : 0);
  for (let i = 0; i < oilCount; i++) {
    const c = reserveCell(midShuffled);
    const p = cellToWorld(c.x, c.z, gridSize, tileSize);
    pickups.push({
      id: `oil-${i + 1}`,
      kind: "oil",
      cell: c,
      wx: p.wx,
      wz: p.wz,
      collected: false,
    });
  }

  const talCell = reserveCell(midShuffled);
  const talPos = cellToWorld(talCell.x, talCell.z, gridSize, tileSize);
  pickups.push({
    id: "talisman-1",
    kind: "talisman",
    cell: talCell,
    wx: talPos.wx,
    wz: talPos.wz,
    collected: false,
  });

  const altarCell = reserveCell(midShuffled);
  const altarPos = cellToWorld(altarCell.x, altarCell.z, gridSize, tileSize);
  pickups.push({
    id: "altar-1",
    kind: "altar",
    cell: altarCell,
    wx: altarPos.wx,
    wz: altarPos.wz,
    collected: false,
  });

  // Decoy Bell pickup + Ancient Lore Stele pickup
  const decoyCell = reserveCell(midShuffled);
  const decoyPos = cellToWorld(decoyCell.x, decoyCell.z, gridSize, tileSize);
  pickups.push({
    id: "decoy-1",
    kind: "decoy",
    cell: decoyCell,
    wx: decoyPos.wx,
    wz: decoyPos.wz,
    collected: false,
  });

  const loreCell = reserveCell(midShuffled);
  const lorePos = cellToWorld(loreCell.x, loreCell.z, gridSize, tileSize);
  pickups.push({
    id: "lore-1",
    kind: "lore",
    cell: loreCell,
    wx: lorePos.wx,
    wz: lorePos.wz,
    collected: false,
  });

  // 2–3 Shrine Hiding Alcoves spaced along corridors
  const alcoveCount = floor >= 4 ? 3 : 2;
  const alcoves: ShrineAlcove[] = [];
  for (let i = 0; i < alcoveCount; i++) {
    const c = reserveCell(midShuffled);
    const p = cellToWorld(c.x, c.z, gridSize, tileSize);
    alcoves.push({
      id: `alcove-${i + 1}`,
      cell: c,
      wx: p.wx,
      wz: p.wz,
    });
  }

  const trapCount = 2 + Math.min(5, floor);
  const boneTraps: BoneTrap[] = [];
  for (let i = 0; i < trapCount; i++) {
    const c = reserveCell(midShuffled);
    const p = cellToWorld(c.x, c.z, gridSize, tileSize);
    boneTraps.push({
      id: `trap-${i + 1}`,
      cell: c,
      wx: p.wx,
      wz: p.wz,
      triggered: false,
      cooldown: 0,
    });
  }

  const roles: StalkerRole[] =
    floor === 1
      ? ["blind_oni", "shrine_witch"]
      : floor <= 3
        ? ["blind_oni", "shrine_witch", "weeping_shadow"]
        : ["blind_oni", "blind_oni", "shrine_witch", "weeping_shadow"];

  const stalkerSpawns = reachable
    .filter((r) => r.dist >= 6)
    .sort(() => rng() - 0.5);
  const speedScale = Math.max(0.75, Math.min(1.4, testConfig.difficultyScale));

  const enemyMaxHpBase = Math.round((85 + floor * 24) * speedScale);
  const stalkers: StalkerActor[] = roles.map((role, idx) => {
    const spawn =
      stalkerSpawns[idx % Math.max(1, stalkerSpawns.length)]?.cell ?? trueGateCell;
    const patrol =
      stalkerSpawns[(idx + 3) % Math.max(1, stalkerSpawns.length)]?.cell ??
      fakeGateCell;
    const pos = cellToWorld(spawn.x, spawn.z, gridSize, tileSize);
    const pPos = cellToWorld(patrol.x, patrol.z, gridSize, tileSize);
    const baseSpeed =
      role === "blind_oni" ? 3.55 : role === "shrine_witch" ? 3.05 : 4.35;
    const roleHpMult =
      role === "blind_oni" ? 1.25 : role === "shrine_witch" ? 0.95 : 0.9;
    const maxHp = Math.round(enemyMaxHpBase * roleHpMult);
    return {
      id: `stalker-${role}-${idx}`,
      role,
      wx: pos.wx,
      wz: pos.wz,
      yaw: 0,
      speed: baseSpeed * speedScale,
      state: "patrol",
      targetWx: pPos.wx,
      targetWz: pPos.wz,
      patrolCell: patrol,
      loseTargetTimer: 0,
      antiStuckTimer: 0,
      lastProgressX: pos.wx,
      lastProgressZ: pos.wz,
      stunTimer: 0,
      curseExposeTimer: 0,
      attackTelegraphTimer: 0,
      alertPulse: 0,
      hp: maxHp,
      maxHp,
      burnTimer: 0,
      burnTickTimer: 0,
      chillTimer: 0,
      hitFlash: 0,
    };
  });

  const chests: TreasureChest[] = [];
  const chestCount = floorMode === "greed_vault" ? 6 : 2;
  for (let i = 0; i < chestCount; i++) {
    const c = reserveCell(midShuffled);
    const pos = cellToWorld(c.x, c.z, gridSize, tileSize);
    chests.push({
      id: `chest-${i + 1}`,
      wx: pos.wx,
      wz: pos.wz,
      opened: false,
      greedTier: i + 1,
    });
  }

  const spawnWorld = cellToWorld(center.x, center.z, gridSize, tileSize);
  let initialYaw = 0;
  if (!isWallCell(grid, center.x, center.z - 1)) initialYaw = 0;
  else if (!isWallCell(grid, center.x + 1, center.z)) initialYaw = -Math.PI * 0.5;
  else if (!isWallCell(grid, center.x, center.z + 1)) initialYaw = Math.PI;
  else if (!isWallCell(grid, center.x - 1, center.z)) initialYaw = Math.PI * 0.5;

  const activeOaths: BloodmoonOathId[] = [...(sanctum.activeOaths ?? [])];
  const hasFragileOath = activeOaths.includes("fragile_ward");
  const hasSwiftOath = activeOaths.includes("swift_oni");

  const activeMutators = selectMutatorsForFloor(floor);
  const wardBonusSec = (sanctum.upgrades.ward ?? 0) * 12;
  const sizeTimeBonus = Math.min(260, Math.max(0, (gridSize - 13) * 4));
  const totalTime = Math.round(135 + sizeTimeBonus + wardBonusSec);

  const startingTalismans = Math.max(
    0,
    2 +
      (sanctum.upgrades.talisman ?? 0) +
      (options.preRunBlessing ? 1 : 0) +
      (options.useStarterPack ? 1 : 0) -
      (hasFragileOath ? 1 : 0)
  );
  const chapter = getChapterForFloor(floor);
  const biome = getMazeBiomeForFloor(floor);
  const biomeRule = getBiomePhysicsRule(biome);
  const equippedSpecies = getDragonSpeciesById(sanctum.equippedSpeciesId);
  const biomeSynergyActive = checkBiomeClanSynergy(equippedSpecies.clan, biome);
  const dualCombo = computeDualDragonCombo(
    sanctum.equippedSpeciesId,
    sanctum.subSpeciesId ?? null
  );

  const equippedCards: MazeCardId[] = (sanctum.equippedCards ?? []).slice(0, 3);
  const getEquippedCardLv = (id: MazeCardId) =>
    equippedCards.includes(id) ? getMazeCardLevel(id, sanctum.cardLevels) : 0;

  const wallBreakerLv = getEquippedCardLv("card_wall_breaker");
  const quickSealLv = getEquippedCardLv("card_quick_seal");
  const chronoDashLv = getEquippedCardLv("card_chrono_dash");
  const spiritBlinkLv = getEquippedCardLv("card_spirit_blink");
  const emberTrailLv = getEquippedCardLv("card_ember_trail");
  const fortuneRelicLv = getEquippedCardLv("card_fortune_relic");

  const dashNovaLv = getSkillMasteryLevel("skill_dash_nova", sanctum.skillMasteryLevels);
  const flareBreachLv = getSkillMasteryLevel("skill_flare_breach", sanctum.skillMasteryLevels);
  const clanUltLv = getSkillMasteryLevel("skill_clan_ult", sanctum.skillMasteryLevels);
  const bossArtsLv = getSkillMasteryLevel("skill_boss_arts", sanctum.skillMasteryLevels);

  const cardBonuses = {
    scoreMult: 1 + fortuneRelicLv * 0.15,
    sealSpeedMult: 1 + quickSealLv * 0.2,
    sealScoreBonus: quickSealLv * 60,
    oilDrainMult: Math.max(0.45, 1 - emberTrailLv * 0.1),
    bossAtkBonus: 1 + emberTrailLv * 0.08,
    warpBoostDuration: 2.5 + spiritBlinkLv * 0.8,
    breachCooldown: Math.max(1.2, (4.5 - wallBreakerLv * 0.55) * (1 - (flareBreachLv - 1) * 0.06)),
  };

  const maxWallBreaches = 1 + wallBreakerLv;
  const cdCardMult = Math.max(0.55, 1 - chronoDashLv * 0.08);
  const cdDashNovaMult = Math.max(0.7, 1 - (dashNovaLv - 1) * 0.06);
  const cdFlareMult = Math.max(0.7, 1 - (flareBreachLv - 1) * 0.06);
  const cdClanMult = Math.max(0.68, 1 - (clanUltLv - 1) * 0.07);

  const charBonuses = getCharacterEffectiveBonuses(sanctum);
  const relicBonuses = getRelicEffectiveBonuses(sanctum);

  const totalTimeWithHeroes =
    totalTime + charBonuses.bonusTimeSec + relicBonuses.bonusTimeSec;
  const startingTalismansWithHeroes =
    startingTalismans + charBonuses.bonusTalismans + relicBonuses.bonusTalismans;
  const totalWallBreaches =
    maxWallBreaches + charBonuses.bonusBreaches + relicBonuses.bonusBreaches;

  const equippedSkillIds = (
    sanctum.equippedSkillIds && sanctum.equippedSkillIds.length > 0
      ? sanctum.equippedSkillIds
      : DEFAULT_STARTER_SKILL_IDS
  ).slice(0, 4);
  const loadoutMaxCooldowns = equippedSkillIds.map((sid) => {
    const spec = getCombatSkillSpec(sid);
    const lv = getCombatSkillLevel(sid, sanctum);
    const eff = getSkillEffectiveStats(spec, lv);
    return Number(
      Math.max(
        3.0,
        eff.cooldownSec *
          biomeRule.cooldownMult *
          cdCardMult *
          charBonuses.cooldownMult *
          relicBonuses.cooldownMult
      ).toFixed(1)
    );
  });
  while (loadoutMaxCooldowns.length < 4) loadoutMaxCooldowns.push(10);

  // Spawn 1 pair (2 portals) by default, +1 extra pair when Spirit Blink card is equipped
  const portalPairCount = spiritBlinkLv > 0 ? 2 : 1;
  const warpPortals: WarpPortal[] = [];
  for (let pairIdx = 0; pairIdx < portalPairCount; pairIdx++) {
    const aCell = reserveCell(midShuffled);
    const farB = [...midShuffled].sort((a, b) => {
      const da = Math.abs(a.cell.x - aCell.x) + Math.abs(a.cell.z - aCell.z);
      const db = Math.abs(b.cell.x - aCell.x) + Math.abs(b.cell.z - aCell.z);
      return db - da;
    });
    const bCell = reserveCell(farB);
    const aPos = cellToWorld(aCell.x, aCell.z, gridSize, tileSize);
    const bPos = cellToWorld(bCell.x, bCell.z, gridSize, tileSize);
    const idA = `warp-${pairIdx}-a`;
    const idB = `warp-${pairIdx}-b`;
    warpPortals.push(
      { id: idA, pairId: pairIdx, targetId: idB, cell: aCell, wx: aPos.wx, wz: aPos.wz },
      { id: idB, pairId: pairIdx, targetId: idA, cell: bCell, wx: bPos.wx, wz: bPos.wz }
    );
  }

  return {
    floor,
    chapterIndex: chapter.id,
    biome,
    biomeRule,
    biomeSynergyActive,
    dualCombo,
    activeOaths,
    gridSize,
    tileSize,
    grid,
    centerCell: center,
    seals,
    pickups,
    alcoves,
    activeDecoyWave: null,
    loreFoundFloor: false,
    boneTraps,
    gates,
    stalkers,
    player: {
      wx: spawnWorld.wx,
      wz: spawnWorld.wz,
      yaw: initialYaw,
      stamina: 100,
      oil: 100,
      breath: 100,
      isRunning: false,
      isHiding: false,
      inAlcove: false,
      flashlightOn: true,
      talismans: startingTalismansWithHeroes,
      decoyBells: 1 + (options.useStarterPack ? 1 : 0),
      invulnTimer: 1.6,
      witchCurseTimer: 0,
      stealthVeilTimer: 0,
      noiseRadius: 0,
      lightDetectRadius: 0,
      stepsDistance: 0,
    },
    isCrimsonPhase: false,
    floorEggCollected: false,
    floorEggSpeciesId: null,
    floorElapsedSec: 0,
    totalTime: totalTimeWithHeroes,
    timeRemaining: totalTimeWithHeroes,
    sealsRemaining: seals.length,
    activeSealProgress: 0,
    score: carryScore,
    adsWatchedThisRun: options.adsWatchedThisRun ?? 0,
    revivesUsedThisRun: options.revivesUsedThisRun ?? 0,
    hasPreRunBlessing: Boolean(options.preRunBlessing),
    activeMutators,
    bounty: rollFloorBounty(floor),
    activeAltar: null,
    activeSkillCooldown: 0,
    activeSkillMaxCooldown:
      (biomeSynergyActive ? 10.5 : 14) *
      biomeRule.cooldownMult *
      cdCardMult *
      cdClanMult *
      charBonuses.cooldownMult *
      relicBonuses.cooldownMult,
    dashCooldown: 0,
    dashMaxCooldown: 5.0 * biomeRule.cooldownMult * cdCardMult * cdDashNovaMult,
    dashTrailTimer: 0,
    frostCooldown: 0,
    frostMaxCooldown: 14.0 * biomeRule.cooldownMult * cdCardMult * cdDashNovaMult,
    flareCooldown: 0,
    flareMaxCooldown: 11.0 * biomeRule.cooldownMult * cdCardMult * cdFlareMult,
    flareBuffTimer: 0,
    resonanceGauge: options.useStarterPack ? 100 : 35,
    twinBuffTimer: 0,
    shockwaveSeq: 0,
    lastShockwaveKind: null,
    blueprintUsed: chosenBlueprint,
    warpPortals,
    warpCooldown: 0,
    warpBoostTimer: 0,
    warpSeq: 0,
    wallBreachesLeft: totalWallBreaches,
    maxWallBreaches: totalWallBreaches,
    breachCooldown: 0,
    breachSeq: 0,
    lastBreachedCell: null,
    equippedCards,
    cardBonuses,
    skillMastery: {
      dashNovaLv,
      flareBreachLv,
      clanUltLv,
      bossArtsLv,
    },
    eggRadarRevealedTimer: Math.max(options.preRunBlessing ? 999 : 0, fortuneRelicLv * 12),
    blackoutTimer: 0,
    silentHourCycleTimer: 0,
    monsterSpeedBonus: hasSwiftOath ? 1.18 : 1.0,
    altarBlessingStacks: 0,
    caughtBy: null,
    eventSeq: 0,
    bannerMessage: null,
    lastHitFlash: 0,
    loadoutCooldowns: [0, 0, 0, 0],
    loadoutMaxCooldowns,
    consumableCooldowns: [0, 0],
    sealChantBuffTimer: 0,
    itemHasteTimer: 0,
    characterBonuses: {
      speedBonus: charBonuses.speedBonus,
      noiseMult: charBonuses.noiseMult,
      cooldownMult: charBonuses.cooldownMult,
      scoreMult: charBonuses.scoreMult,
      oilDrainMult: charBonuses.oilDrainMult,
    },
    relicBonuses: {
      speedBonus: relicBonuses.speedBonus,
      noiseMult: relicBonuses.noiseMult,
      scoreMult: relicBonuses.scoreMult,
      cooldownMult: relicBonuses.cooldownMult,
      bonusInvulnSec: relicBonuses.bonusInvulnSec,
      oilDrainMult: relicBonuses.oilDrainMult,
      sealSpeedMult: relicBonuses.sealSpeedMult,
      bossAtkBonus: relicBonuses.bossAtkBonus,
    },
    comicTriggerSeq: 1,
    comicTriggerEvent: "floor_enter",
    floorMode,
    characterArchetype: getCharacterCombatArchetype(
      sanctum.equippedCharacterId ?? "warden_kaito"
    ),
    attackCooldown: 0,
    attackMaxCooldown: 0.42,
    attackComboStep: 0,
    dragonTurretCooldown: 0.7,
    frostAuraTimer: 2.0,
    orbitAngle: 0,
    activeBoons: { ...(options.carryBoons ?? {}) },
    pendingBoonDraft: null,
    projectiles: [],
    traps: [],
    telegraphs: [],
    lootOrbs: [],
    chests,
    damageEvents: [],
    nextEntitySeq: 1,
    runGold: options.carryGold ?? 0,
    runKills: options.carryKills ?? 0,
    orbPickupCount: 0,
    survivalTimer: floorMode === "survival_arena" ? 40 : 0,
    survivalTotal: 40,
    survivalWaveIdx: 0,
    collapseTimer: floorMode === "collapse_chase" ? 35 : 0,
    collapseTotal: 35,
    collapseProgress: 0,
    greedStacks: 0,
    greedChestsOpened: 0,
    boss: null,
  };
}

function pushBanner(
  world: MazeFloorWorld,
  key: keyof typeof SHRINE_UI_TEXT.vi,
  tone: GameEventLog["tone"],
  ttl = 3.2
): void {
  world.eventSeq += 1;
  world.bannerMessage = {
    id: world.eventSeq,
    key,
    tone,
    ttl,
  };
}

function addResonance(world: MazeFloorWorld, amount: number): void {
  const clanUltLv = world.skillMastery?.clanUltLv ?? 1;
  const boost = (world.dualCombo ? 1.25 : 1.0) * (1 + (clanUltLv - 1) * 0.08);
  world.resonanceGauge = Math.min(100, Math.max(0, world.resonanceGauge + amount * boost));
}

export function resolveGridCircleCollision(
  grid: number[][],
  tileSize: number,
  wx: number,
  wz: number,
  radius: number
): { wx: number; wz: number } {
  const gridSize = grid.length;
  const halfGrid = (gridSize - 1) * 0.5;
  const halfTile = tileSize * 0.5;
  let rx = wx;
  let rz = wz;

  const centerCell = worldToCell(rx, rz, gridSize, tileSize);
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const cx = centerCell.x + dx;
      const cz = centerCell.z + dz;
      if (!isWallCell(grid, cx, cz)) continue;
      const wallX = (cx - halfGrid) * tileSize;
      const wallZ = (cz - halfGrid) * tileSize;
      const minX = wallX - halfTile;
      const maxX = wallX + halfTile;
      const minZ = wallZ - halfTile;
      const maxZ = wallZ + halfTile;

      const closestX = Math.max(minX, Math.min(maxX, rx));
      const closestZ = Math.max(minZ, Math.min(maxZ, rz));
      const distX = rx - closestX;
      const distZ = rz - closestZ;
      const distSq = distX * distX + distZ * distZ;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          rx += (distX / dist) * push;
          rz += (distZ / dist) * push;
        } else {
          rx += (centerCell.x - cx) * 0.1;
          rz += (centerCell.z - cz) * 0.1;
        }
      }
    }
  }

  return { wx: rx, wz: rz };
}

export interface PlayerInputStep {
  moveX: number;
  moveZ: number;
  wantRun: boolean;
  wantHide: boolean;
  toggleLight?: boolean;
}

export interface MazeTickEvents {
  pickedSeal: boolean;
  crimsonTriggered: boolean;
  pickedFirstEgg: boolean;
  pickedExtraEgg: boolean;
  pickedOil: boolean;
  pickedTalisman: boolean;
  pickedDecoy: boolean;
  pickedLore: boolean;
  triggeredTrap: boolean;
  witchCursed: boolean;
  fakeGateTriggered: boolean;
  enteredTrueGate: boolean;
  needMoreSeals: boolean;
  altarOpened: boolean;
  talismanBlocked: boolean;
  playerCaught: boolean;
  timeExpired: boolean;
  footstepPulse: boolean;
  boonDraftTriggered: boolean;
  chestOpened: boolean;
  enemyKilled: number;
  orbCollected: number;
  bossDefeated: boolean;
  bossArmorBroken: boolean;
}

function pickDistantPatrolCell(
  world: MazeFloorWorld,
  fromCell: GridCoord,
  avoidWx: number,
  avoidWz: number,
  rng: () => number
): GridCoord {
  const candidates: GridCoord[] = [];
  const size = world.gridSize;
  const stride = size > 35 ? 2 : 1;
  for (let z = 1; z < size - 1; z += stride) {
    for (let x = 1; x < size - 1; x += stride) {
      if (world.grid[z][x] !== 0) continue;
      const p = cellToWorld(x, z, size, world.tileSize);
      const dAvoidSq = (p.wx - avoidWx) ** 2 + (p.wz - avoidWz) ** 2;
      const dSelfSq = (x - fromCell.x) ** 2 + (z - fromCell.z) ** 2;
      if (dAvoidSq > 64 && dSelfSq >= 4) {
        candidates.push({ x, z });
      }
    }
  }
  if (candidates.length === 0) return world.centerCell;
  return candidates[Math.floor(rng() * candidates.length)];
}

function isInFlashlightCone(
  world: MazeFloorWorld,
  targetWx: number,
  targetWz: number,
  range = 15.0,
  cosHalfAngle = 0.72
): boolean {
  const player = world.player;
  if (
    !player.flashlightOn ||
    player.isHiding ||
    player.oil <= 0 ||
    player.witchCurseTimer > 0 ||
    world.blackoutTimer > 0
  ) {
    return false;
  }
  const dx = targetWx - player.wx;
  const dz = targetWz - player.wz;
  const distSq = dx * dx + dz * dz;
  if (distSq > range * range || distSq < 0.01) return false;
  const inv = 1 / Math.sqrt(distSq);
  const fx = -Math.sin(player.yaw);
  const fz = -Math.cos(player.yaw);
  const dot = dx * inv * fx + dz * inv * fz;
  if (dot < cosHalfAngle) return false;
  return hasLineOfSight(
    world.grid,
    world.tileSize,
    player.wx,
    player.wz,
    targetWx,
    targetWz
  );
}

function shatterSealAndShockwave(
  world: MazeFloorWorld,
  seal: MazeSeal,
  scoreMul: number
): boolean {
  seal.progress = 1;
  seal.collected = true;
  world.sealsRemaining = Math.max(0, world.sealsRemaining - 1);
  world.score += Math.round((120 + world.cardBonuses.sealScoreBonus) * scoreMul);
  addResonance(world, 25);
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "seal";

  // Trigger 3-card Roguelite Boon Draft upon shattering a Shrine Seal
  if (!world.pendingBoonDraft) {
    world.pendingBoonDraft = rollRogueliteBoonChoices(world.activeBoons);
  }

  // Drop collectible Spirit & Gold orbs around the shattered seal
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    world.nextEntitySeq += 1;
    world.lootOrbs.push({
      id: world.nextEntitySeq,
      kind: i === 0 ? "boon_shard" : "gold",
      wx: seal.wx + Math.cos(a) * 1.1,
      wz: seal.wz + Math.sin(a) * 1.1,
      value: i === 0 ? 45 : 30,
      ttl: 25,
      magnetized: false,
    });
  }

  // Stun shockwave around shattered seal (9.5m -> 2.0s stun) + alert Oni within 18m
  for (const st of world.stalkers) {
    if (st.hp <= 0) continue;
    const d = Math.hypot(st.wx - seal.wx, st.wz - seal.wz);
    if (d <= 9.5) {
      st.stunTimer = Math.max(st.stunTimer, 2.0);
      st.state = "stunned";
    } else if (st.role === "blind_oni" && d <= 18.0 && st.stunTimer <= 0) {
      st.state = "investigate";
      st.targetWx = seal.wx;
      st.targetWz = seal.wz;
      st.loseTargetTimer = 3.5;
    }
  }

  if (world.sealsRemaining === 0 && !world.isCrimsonPhase) {
    world.isCrimsonPhase = true;
    pushBanner(world, "msgCrimsonOpen", "warn", 4.5);
    return true;
  }
  pushBanner(world, "msgSealPicked", "good", 2.8);
  return false;
}

export function triggerDecoyBell(world: MazeFloorWorld): boolean {
  const p = world.player;
  if (p.decoyBells <= 0) return false;
  p.decoyBells -= 1;

  const fx = -Math.sin(p.yaw);
  const fz = -Math.cos(p.yaw);
  const resolved = resolveGridCircleCollision(
    world.grid,
    world.tileSize,
    p.wx + fx * 5.2,
    p.wz + fz * 5.2,
    0.45
  );

  world.activeDecoyWave = {
    wx: resolved.wx,
    wz: resolved.wz,
    ttl: 5.5,
    maxTtl: 5.5,
  };

  for (const st of world.stalkers) {
    if (st.stunTimer > 0 || st.role === "weeping_shadow") continue;
    const dist = Math.hypot(st.wx - resolved.wx, st.wz - resolved.wz);
    if (dist <= 22.0) {
      st.state = "investigate";
      st.targetWx = resolved.wx;
      st.targetWz = resolved.wz;
      st.loseTargetTimer = 5.5;
      st.alertPulse = 1.0;
    }
  }

  addResonance(world, 8);
  pushBanner(world, "msgDecoyThrown", "good", 2.8);
  return true;
}

export function triggerDashSkill(
  world: MazeFloorWorld,
  moveX = 0,
  moveZ = 0
): boolean {
  if (world.dashCooldown > 0 || world.activeAltar) return false;
  const p = world.player;
  const startWx = p.wx;
  const startWz = p.wz;
  const mag = Math.hypot(moveX, moveZ);
  const dx = mag > 0.15 ? moveX / mag : -Math.sin(p.yaw);
  const dz = mag > 0.15 ? moveZ / mag : -Math.cos(p.yaw);
  const dashLv = world.skillMastery?.dashNovaLv ?? 1;

  // Step-sweep dash (3.2m..5.0m total) so player never tunnels through maze walls
  const totalDist = 3.2 + (dashLv - 1) * 0.45;
  const subSteps = 4;
  for (let i = 0; i < subSteps; i++) {
    const resolved = resolveGridCircleCollision(
      world.grid,
      world.tileSize,
      p.wx + dx * (totalDist / subSteps),
      p.wz + dz * (totalDist / subSteps),
      0.62
    );
    p.wx = resolved.wx;
    p.wz = resolved.wz;
  }

  const rapidStacks = world.activeBoons["rapid_chi"] ?? 0;
  const cdMult = Math.max(0.35, 1 - rapidStacks * 0.18);
  p.yaw = Math.atan2(-dx, -dz);
  p.invulnTimer = Math.max(p.invulnTimer, 0.48 + (dashLv - 1) * 0.08);
  p.stealthVeilTimer = Math.max(
    p.stealthVeilTimer,
    world.characterArchetype === "shadow_assassin" ? 1.4 : 0.35
  );
  p.stamina = Math.max(0, p.stamina - 8);
  world.dashCooldown = world.dashMaxCooldown * cdMult;
  world.dashTrailTimer = 0.45;
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "dash";
  addResonance(world, 12);

  // Dash Bomb Boon or Trap Master kit plants a detonating charge at origin
  const dashBombStacks = world.activeBoons["dash_bomb"] ?? 0;
  if (dashBombStacks > 0 || world.characterArchetype === "trap_master") {
    world.nextEntitySeq += 1;
    world.traps.push({
      id: world.nextEntitySeq,
      kind: "dash_bomb",
      wx: startWx,
      wz: startWz,
      radius: 4.2 + dashBombStacks * 0.65,
      damage: 48 + dashBombStacks * 26,
      ttl: 0.75,
      maxTtl: 0.75,
      armTimer: 0.75,
      detonated: false,
      accentHex: "#f97316",
    });
  }
  const cloneStacks = world.activeBoons["shadow_clone"] ?? 0;
  if (cloneStacks > 0) {
    world.nextEntitySeq += 1;
    world.traps.push({
      id: world.nextEntitySeq,
      kind: "shadow_clone",
      wx: startWx,
      wz: startWz,
      radius: 4.6 + cloneStacks * 0.6,
      damage: 55 + cloneStacks * 30,
      ttl: 1.9,
      maxTtl: 1.9,
      armTimer: 1.9,
      detonated: false,
      accentHex: "#c084fc",
    });
  }

  pushBanner(world, "msgDashUsed", "info", 1.8);
  return true;
}

export function triggerTwinWyrmUltimate(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData
): boolean {
  if (world.resonanceGauge < 100 || world.activeAltar) return false;
  world.resonanceGauge = 0;
  const p = world.player;
  const clanLv = world.skillMastery?.clanUltLv ?? 1;
  const hasSub = Boolean(sanctum.subSpeciesId || world.dualCombo);
  const stunRadius = (hasSub ? 21.0 : 18.0) + (clanLv - 1) * 1.2;
  const stunSec = (hasSub ? 6.5 : 5.5) + (clanLv - 1) * 0.8;

  for (const st of world.stalkers) {
    if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= stunRadius) {
      st.stunTimer = Math.max(st.stunTimer, stunSec);
      st.state = "stunned";
      st.loseTargetTimer = 0;
    }
  }

  p.witchCurseTimer = 0;
  world.blackoutTimer = 0;
  p.flashlightOn = true;
  p.oil = Math.min(100, p.oil + 25);
  p.stamina = Math.min(100, p.stamina + 35);
  p.invulnTimer = Math.max(p.invulnTimer, 2.2);
  world.twinBuffTimer = 8.0 + (clanLv - 1) * 0.8;
  world.score += 220;
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "ultimate";
  pushBanner(world, "msgUltUsed", "good", 3.2);
  return true;
}

export function triggerFrostNovaSkill(world: MazeFloorWorld): boolean {
  if (world.frostCooldown > 0 || world.activeAltar || world.player.oil < 15) {
    return false;
  }
  const p = world.player;
  const dashLv = world.skillMastery?.dashNovaLv ?? 1;
  p.oil = Math.max(0, p.oil - 15);
  world.frostCooldown = world.frostMaxCooldown;
  p.stealthVeilTimer = Math.max(p.stealthVeilTimer, 1.8);

  const frostRadius = 11.5 + (dashLv - 1) * 0.9;
  const freezeSec = 3.6 + (dashLv - 1) * 0.6;
  for (const st of world.stalkers) {
    if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= frostRadius) {
      st.state = "frozen";
      st.stunTimer = Math.max(st.stunTimer, freezeSec);
      st.loseTargetTimer = 0;
    }
  }

  addResonance(world, 14);
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "frost";
  pushBanner(world, "msgFrostUsed", "info", 2.8);
  return true;
}

export function triggerSpiritFlareSkill(world: MazeFloorWorld): boolean {
  if (world.flareCooldown > 0 || world.activeAltar || world.player.stamina < 25) {
    return false;
  }
  const p = world.player;
  const flareLv = world.skillMastery?.flareBreachLv ?? 1;
  p.stamina = Math.max(0, p.stamina - 25);
  p.breath = Math.min(100, p.breath + 20);
  p.witchCurseTimer = 0;
  world.blackoutTimer = 0;
  p.flashlightOn = true;
  world.flareCooldown = world.flareMaxCooldown;
  world.flareBuffTimer = 5.0 + (flareLv - 1) * 1.1;
  world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, 5.0 + (flareLv - 1) * 1.1);

  addResonance(world, 15);
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "flare";
  pushBanner(world, "msgFlareUsed", "good", 2.8);
  return true;
}

export function triggerWallBreach(world: MazeFloorWorld): boolean {
  if (world.wallBreachesLeft <= 0 || world.breachCooldown > 0 || world.activeAltar) {
    return false;
  }
  const p = world.player;
  const pCell = worldToCell(p.wx, p.wz, world.gridSize, world.tileSize);
  const fx = -Math.sin(p.yaw);
  const fz = -Math.cos(p.yaw);

  let targetCell: GridCoord | null = null;
  const sampleMuls = [0.65, 0.95, 1.25];
  for (const mul of sampleMuls) {
    const sx = p.wx + fx * world.tileSize * mul;
    const sz = p.wz + fz * world.tileSize * mul;
    const c = worldToCell(sx, sz, world.gridSize, world.tileSize);
    if (c.x === pCell.x && c.z === pCell.z) continue;
    if (
      c.x >= 1 &&
      c.x < world.gridSize - 1 &&
      c.z >= 1 &&
      c.z < world.gridSize - 1 &&
      world.grid[c.z][c.x] === 1
    ) {
      targetCell = c;
      break;
    }
  }

  // Fallback: check 4 adjacent cells in player's forward cone
  if (!targetCell) {
    let bestDot = 0.45;
    for (const [dx, dz] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      const nx = pCell.x + dx;
      const nz = pCell.z + dz;
      if (nx < 1 || nx >= world.gridSize - 1 || nz < 1 || nz >= world.gridSize - 1) continue;
      if (world.grid[nz][nx] !== 1) continue;
      const dot = dx * fx + dz * fz;
      if (dot > bestDot) {
        bestDot = dot;
        targetCell = { x: nx, z: nz };
      }
    }
  }

  if (!targetCell) {
    pushBanner(world, "msgNoBreachWall", "warn", 2.2);
    return false;
  }

  const flareLv = world.skillMastery?.flareBreachLv ?? 1;
  world.grid[targetCell.z][targetCell.x] = 0;
  world.lastBreachedCell = { x: targetCell.x, z: targetCell.z };
  world.breachSeq += 1;
  world.wallBreachesLeft = Math.max(0, world.wallBreachesLeft - 1);
  world.breachCooldown = world.cardBonuses.breachCooldown;
  world.score += Math.round(45 * world.cardBonuses.scoreMult);
  addResonance(world, 10);
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "breach";

  // Blast debris stuns any nearby stalker next to breached wall
  const wPos = cellToWorld(targetCell.x, targetCell.z, world.gridSize, world.tileSize);
  const stunR = 5.2 + (flareLv - 1) * 0.9;
  for (const st of world.stalkers) {
    if (Math.hypot(st.wx - wPos.wx, st.wz - wPos.wz) <= stunR) {
      st.stunTimer = Math.max(st.stunTimer, 2.0 + (flareLv - 1) * 0.4);
      st.state = "stunned";
    }
  }

  pushBanner(world, "msgWallBreached", "good", 2.8);
  return true;
}

export function triggerActiveDragonSkill(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData
): boolean {
  if (world.activeSkillCooldown > 0) return false;
  const species = getDragonSpeciesById(sanctum.equippedSpeciesId);
  const clanLv = world.skillMastery?.clanUltLv ?? 1;
  const bonusR = (world.dualCombo?.bonusSkillRadius ?? 0) + (clanLv - 1) * 1.2;
  const bonusStun = (world.dualCombo?.bonusStunSec ?? 0) + (clanLv - 1) * 0.5;
  world.activeSkillCooldown = world.activeSkillMaxCooldown;
  const p = world.player;

  if (species.skillType === "flare") {
    p.oil = Math.min(100, p.oil + 25);
    world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, 5.0);
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= 9.5 + bonusR) {
        st.stunTimer = Math.max(st.stunTimer, 3.0 + bonusStun);
        st.state = "stunned";
      }
    }
  } else if (species.skillType === "veil") {
    p.breath = Math.min(100, p.breath + 40);
    p.stamina = Math.min(100, p.stamina + 40);
    p.stealthVeilTimer = Math.max(p.stealthVeilTimer, 4.5 + bonusStun);
    for (const st of world.stalkers) {
      if (st.state === "hunt") {
        st.loseTargetTimer = 0;
        st.state = "patrol";
      }
    }
  } else if (species.skillType === "thunder") {
    p.stamina = 100;
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= 14.0 + bonusR) {
        st.stunTimer = Math.max(st.stunTimer, 4.5 + bonusStun);
        st.state = "stunned";
      }
    }
  } else if (species.skillType === "radar") {
    world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, 9.0);
    world.score += 180;
  } else {
    // astral
    p.witchCurseTimer = 0;
    world.blackoutTimer = 0;
    p.flashlightOn = true;
    world.timeRemaining += 8;
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= 11.0 + bonusR) {
        st.stunTimer = Math.max(st.stunTimer, 3.5 + bonusStun);
        st.state = "stunned";
      }
    }
  }

  addResonance(world, 18);
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "clan";
  pushBanner(world, "msgSkillUsed", "good", 2.8);
  return true;
}

export function triggerLoadoutSkillSlot(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  slotIndex: number,
  moveX = 0,
  moveZ = 0
): boolean {
  if (world.activeAltar || slotIndex < 0 || slotIndex > 3) return false;
  if ((world.loadoutCooldowns[slotIndex] ?? 0) > 0) return false;

  const equippedIds = (
    sanctum.equippedSkillIds && sanctum.equippedSkillIds.length > 0
      ? sanctum.equippedSkillIds
      : DEFAULT_STARTER_SKILL_IDS
  ).slice(0, 4);
  const skillId = equippedIds[slotIndex];
  if (!skillId) return false;

  const spec = getCombatSkillSpec(skillId);
  const lv = getCombatSkillLevel(skillId, sanctum);
  const eff = getSkillEffectiveStats(spec, lv);
  const p = world.player;

  world.loadoutCooldowns[slotIndex] =
    world.loadoutMaxCooldowns[slotIndex] ?? eff.cooldownSec;

  if (spec.effectKind === "shockwave") {
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= eff.radius) {
        st.stunTimer = Math.max(st.stunTimer, eff.power);
        st.state = "stunned";
        st.loseTargetTimer = 0;
      }
    }
    addResonance(world, 14);
    world.lastShockwaveKind = "clan";
  } else if (spec.effectKind === "frost_ring") {
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= eff.radius) {
        st.stunTimer = Math.max(st.stunTimer, eff.power);
        st.state = "frozen";
        st.loseTargetTimer = 0;
      }
    }
    p.stealthVeilTimer = Math.max(p.stealthVeilTimer, 1.5);
    addResonance(world, 14);
    world.lastShockwaveKind = "frost";
  } else if (spec.effectKind === "solar_flare") {
    p.witchCurseTimer = 0;
    world.blackoutTimer = 0;
    p.flashlightOn = true;
    world.flareBuffTimer = Math.max(world.flareBuffTimer, eff.duration);
    p.oil = Math.min(100, p.oil + 15);
    addResonance(world, 12);
    world.lastShockwaveKind = "flare";
  } else if (spec.effectKind === "shadow_veil") {
    p.stealthVeilTimer = Math.max(p.stealthVeilTimer, eff.duration);
    p.breath = Math.min(100, p.breath + 35);
    for (const st of world.stalkers) {
      if (st.state === "hunt") {
        st.state = "patrol";
        st.loseTargetTimer = 0;
      }
    }
    addResonance(world, 12);
    world.lastShockwaveKind = "dash";
  } else if (spec.effectKind === "phase_dash") {
    const mag = Math.hypot(moveX, moveZ);
    const dx = mag > 0.15 ? moveX / mag : -Math.sin(p.yaw);
    const dz = mag > 0.15 ? moveZ / mag : -Math.cos(p.yaw);
    const totalDist = eff.power;
    const subSteps = 4;
    for (let i = 0; i < subSteps; i++) {
      const resolved = resolveGridCircleCollision(
        world.grid,
        world.tileSize,
        p.wx + dx * (totalDist / subSteps),
        p.wz + dz * (totalDist / subSteps),
        0.62
      );
      p.wx = resolved.wx;
      p.wz = resolved.wz;
    }
    p.yaw = Math.atan2(-dx, -dz);
    p.invulnTimer = Math.max(p.invulnTimer, eff.duration);
    world.dashTrailTimer = 0.45;
    addResonance(world, 14);
    world.lastShockwaveKind = "dash";
  } else if (spec.effectKind === "ward_shield") {
    p.talismans = Math.min(12, p.talismans + 1);
    p.invulnTimer = Math.max(p.invulnTimer, eff.duration * 0.55);
    addResonance(world, 12);
    world.lastShockwaveKind = "talisman";
  } else if (spec.effectKind === "oil_surge") {
    p.oil = Math.min(100, p.oil + eff.power);
    p.stamina = Math.min(100, p.stamina + 35);
    p.breath = Math.min(100, p.breath + 25);
    world.blackoutTimer = 0;
    addResonance(world, 10);
    world.lastShockwaveKind = "flare";
  } else if (spec.effectKind === "seal_chant") {
    world.sealChantBuffTimer = Math.max(world.sealChantBuffTimer, eff.duration);
    addResonance(world, 18);
    world.lastShockwaveKind = "seal";
  } else if (spec.effectKind === "spirit_radar") {
    world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, eff.duration);
    addResonance(world, 12);
    world.lastShockwaveKind = "flare";
  } else {
    // astral_nova
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= eff.radius) {
        st.stunTimer = Math.max(st.stunTimer, eff.power);
        st.state = "stunned";
      }
    }
    world.timeRemaining += Math.round(eff.duration);
    addResonance(world, 25);
    world.lastShockwaveKind = "ultimate";
  }

  world.shockwaveSeq += 1;
  world.score += Math.round(25 * world.cardBonuses.scoreMult * world.characterBonuses.scoreMult);
  pushBanner(world, "msgSkillUsed", "good", 2.4);
  return true;
}

export function useConsumableSlot(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  slotIndex: number
): SanctumSaveData | null {
  if (world.activeAltar || slotIndex < 0 || slotIndex > 1) return null;
  if ((world.consumableCooldowns[slotIndex] ?? 0) > 0) return null;

  const belt = sanctum.equippedConsumableIds ?? DEFAULT_CONSUMABLE_IDS;
  const itemId = belt[slotIndex];
  if (!itemId) return null;
  const itemSpec = getInventoryItemSpec(itemId);
  if (!itemSpec || itemSpec.kind !== "consumable") return null;

  const currentCount = sanctum.ownedConsumables?.[itemId] ?? 0;
  if (currentCount <= 0) return null;

  const p = world.player;
  world.consumableCooldowns[slotIndex] = 2.5;

  if (itemId === "item_jade_lantern_oil") {
    p.oil = Math.min(100, p.oil + 60);
    p.stamina = Math.min(100, p.stamina + 45);
    world.blackoutTimer = 0;
    p.flashlightOn = true;
    world.lastShockwaveKind = "flare";
  } else if (itemId === "item_thunder_talisman") {
    p.talismans = Math.min(12, p.talismans + 1);
    for (const st of world.stalkers) {
      if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= 14.0) {
        st.stunTimer = Math.max(st.stunTimer, 4.5);
        st.state = "stunned";
      }
    }
    world.lastShockwaveKind = "talisman";
  } else if (itemId === "item_sakura_incense") {
    p.stealthVeilTimer = Math.max(p.stealthVeilTimer, 6.5);
    p.breath = 100;
    for (const st of world.stalkers) {
      if (st.state === "hunt") {
        st.state = "patrol";
        st.loseTargetTimer = 0;
      }
    }
    world.lastShockwaveKind = "dash";
  } else if (itemId === "item_hourglass_sand") {
    world.timeRemaining += 25;
    world.itemHasteTimer = Math.max(world.itemHasteTimer, 10.0);
    world.lastShockwaveKind = "seal";
  } else if (itemId === "item_dragon_scroll") {
    addResonance(world, 65);
    world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, 12.0);
    world.lastShockwaveKind = "ultimate";
  } else if (itemId === "item_spirit_mirror") {
    p.witchCurseTimer = 0;
    world.blackoutTimer = 0;
    p.flashlightOn = true;
    p.invulnTimer = Math.max(p.invulnTimer, 3.0);
    world.wallBreachesLeft += 1;
    world.maxWallBreaches = Math.max(world.maxWallBreaches, world.wallBreachesLeft);
    world.lastShockwaveKind = "breach";
  }

  world.shockwaveSeq += 1;
  pushBanner(world, "msgSkillUsed", "good", 2.5);

  return {
    ...sanctum,
    ownedConsumables: {
      ...(sanctum.ownedConsumables ?? {}),
      [itemId]: Math.max(0, currentCount - 1),
    },
  };
}

export function resolveAltarChoice(
  world: MazeFloorWorld,
  choice: boolean | "accept" | "decline" | "dismantle",
  sanctum: SanctumSaveData
): { grantedBankedEgg: boolean } {
  const altar = world.activeAltar;
  if (!altar) return { grantedBankedEgg: false };
  world.activeAltar = null;

  if (choice === "dismantle") {
    world.wallBreachesLeft += 1;
    world.maxWallBreaches = Math.max(world.maxWallBreaches, world.wallBreachesLeft);
    world.score += Math.round(180 * world.cardBonuses.scoreMult);
    addResonance(world, 20);
    pushBanner(world, "msgWallBreached", "good", 2.6);
    return { grantedBankedEgg: false };
  }

  if (choice === false || choice === "decline") {
    pushBanner(world, "msgAltarDeclined", "info", 2.4);
    return { grantedBankedEgg: false };
  }

  let grantedBankedEgg = false;
  const greedMul = 1 + (sanctum.upgrades.greed ?? 0) * 0.18;

  if (altar.id === "blood_hourglass") {
    const nextSeal = world.seals.find((s) => !s.collected);
    if (nextSeal) {
      shatterSealAndShockwave(world, nextSeal, greedMul);
    } else {
      world.player.talismans += 1;
      world.score += 400;
    }
    world.timeRemaining = Math.max(10, world.timeRemaining - 12);
    for (const st of world.stalkers) {
      if (st.role === "blind_oni" && st.stunTimer <= 0) {
        st.state = "hunt";
        st.targetWx = world.player.wx;
        st.targetWz = world.player.wz;
        st.loseTargetTimer = 5.0;
      }
    }
  } else if (altar.id === "silent_pact") {
    world.player.oil = 100;
    world.player.breath = 100;
    world.player.stamina = 100;
    world.timeRemaining += 15;
    for (const st of world.stalkers) {
      if (st.role === "shrine_witch" && st.stunTimer <= 0) {
        st.state = "investigate";
        st.targetWx = world.player.wx;
        st.targetWz = world.player.wz;
        st.loseTargetTimer = 5.5;
      }
    }
  } else if (altar.id === "dragon_greed") {
    if (!world.floorEggCollected) {
      world.floorEggCollected = true;
      world.floorEggSpeciesId = sanctum.equippedSpeciesId;
      grantedBankedEgg = true;
      world.score += 320;
      if (world.bounty.id === "hatch_egg") world.bounty.completed = true;
    } else {
      world.player.talismans += 1;
      world.score += 450;
    }
    world.monsterSpeedBonus += 0.15;
  } else if (altar.id === "spirit_mirror") {
    for (const gate of world.gates) {
      if (!gate.isTrueGate) gate.shattered = true;
    }
    world.player.talismans += 1;
    world.player.witchCurseTimer = 2.8;
  } else if (altar.id === "shadow_frost") {
    for (const st of world.stalkers) {
      st.stunTimer = Math.max(st.stunTimer, 10.0);
      st.state = "frozen";
      st.loseTargetTimer = 0;
    }
    world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, 12.0);
    world.player.oil = Math.max(5, world.player.oil - 45);
  }

  world.altarBlessingStacks += 1;
  if (world.bounty.id === "accept_altar") {
    world.bounty.completed = true;
  }
  pushBanner(world, "msgAltarBless", "good", 3.0);
  return { grantedBankedEgg };
}

export function reviveMazePlayer(world: MazeFloorWorld): void {
  const p = world.player;
  p.invulnTimer = 4.5;
  p.stealthVeilTimer = 4.5;
  p.witchCurseTimer = 0;
  p.oil = 100;
  p.breath = 100;
  p.stamina = 100;
  p.flashlightOn = true;
  world.blackoutTimer = 0;
  world.caughtBy = null;
  world.lastHitFlash = 0;
  world.timeRemaining = Math.max(world.timeRemaining, 35);
  world.revivesUsedThisRun += 1;
  world.adsWatchedThisRun += 1;

  for (const st of world.stalkers) {
    const d = Math.hypot(st.wx - p.wx, st.wz - p.wz);
    if (d < 14.0) {
      const patrolPos = cellToWorld(
        st.patrolCell.x,
        st.patrolCell.z,
        world.gridSize,
        world.tileSize
      );
      st.wx = patrolPos.wx;
      st.wz = patrolPos.wz;
      st.targetWx = patrolPos.wx;
      st.targetWz = patrolPos.wz;
    }
    st.state = "stunned";
    st.stunTimer = 3.0;
    st.loseTargetTimer = 0;
  }
}

export function applyAdRewardInWorld(
  world: MazeFloorWorld,
  kind: "battery" | "radar" | "double_clear"
): void {
  world.adsWatchedThisRun += 1;
  if (kind === "battery") {
    world.player.oil = 100;
    world.player.witchCurseTimer = 0;
    world.blackoutTimer = 0;
    world.player.flashlightOn = true;
  } else if (kind === "radar") {
    world.eggRadarRevealedTimer = Math.max(world.eggRadarRevealedTimer, 18.0);
  }
}

export function stepMazeFloorWorld(
  world: MazeFloorWorld,
  input: PlayerInputStep,
  sanctum: SanctumSaveData,
  dtRaw: number,
  rng: () => number = Math.random
): MazeTickEvents {
  const dt = Math.min(Math.max(dtRaw, 0), 0.05);
  const events: MazeTickEvents = {
    pickedSeal: false,
    crimsonTriggered: false,
    pickedFirstEgg: false,
    pickedExtraEgg: false,
    pickedOil: false,
    pickedTalisman: false,
    pickedDecoy: false,
    pickedLore: false,
    triggeredTrap: false,
    witchCursed: false,
    fakeGateTriggered: false,
    enteredTrueGate: false,
    needMoreSeals: false,
    altarOpened: false,
    talismanBlocked: false,
    playerCaught: false,
    timeExpired: false,
    footstepPulse: false,
    boonDraftTriggered: false,
    chestOpened: false,
    enemyKilled: 0,
    orbCollected: 0,
    bossDefeated: false,
    bossArmorBroken: false,
  };

  if (world.activeAltar) {
    return events;
  }

  world.floorElapsedSec += dt;
  world.timeRemaining = Math.max(0, world.timeRemaining - dt);
  if (world.timeRemaining <= 0) {
    events.timeExpired = true;
    return events;
  }

  if (world.lastHitFlash > 0) world.lastHitFlash = Math.max(0, world.lastHitFlash - dt);
  if (world.activeSkillCooldown > 0) {
    world.activeSkillCooldown = Math.max(0, world.activeSkillCooldown - dt);
  }
  if (world.dashCooldown > 0) {
    world.dashCooldown = Math.max(0, world.dashCooldown - dt);
  }
  if (world.dashTrailTimer > 0) {
    world.dashTrailTimer = Math.max(0, world.dashTrailTimer - dt);
  }
  if (world.frostCooldown > 0) {
    world.frostCooldown = Math.max(0, world.frostCooldown - dt);
  }
  if (world.flareCooldown > 0) {
    world.flareCooldown = Math.max(0, world.flareCooldown - dt);
  }
  if (world.flareBuffTimer > 0) {
    world.flareBuffTimer = Math.max(0, world.flareBuffTimer - dt);
  }
  if (world.breachCooldown > 0) {
    world.breachCooldown = Math.max(0, world.breachCooldown - dt);
  }
  if (world.warpCooldown > 0) {
    world.warpCooldown = Math.max(0, world.warpCooldown - dt);
  }
  if (world.warpBoostTimer > 0) {
    world.warpBoostTimer = Math.max(0, world.warpBoostTimer - dt);
  }
  if (world.twinBuffTimer > 0) {
    world.twinBuffTimer = Math.max(0, world.twinBuffTimer - dt);
  }
  if (world.sealChantBuffTimer > 0) {
    world.sealChantBuffTimer = Math.max(0, world.sealChantBuffTimer - dt);
  }
  if (world.itemHasteTimer > 0) {
    world.itemHasteTimer = Math.max(0, world.itemHasteTimer - dt);
  }
  for (let i = 0; i < world.loadoutCooldowns.length; i++) {
    if (world.loadoutCooldowns[i] > 0) {
      world.loadoutCooldowns[i] = Math.max(0, world.loadoutCooldowns[i] - dt);
    }
  }
  for (let i = 0; i < world.consumableCooldowns.length; i++) {
    if (world.consumableCooldowns[i] > 0) {
      world.consumableCooldowns[i] = Math.max(0, world.consumableCooldowns[i] - dt);
    }
  }
  if (world.eggRadarRevealedTimer > 0) {
    world.eggRadarRevealedTimer = Math.max(0, world.eggRadarRevealedTimer - dt);
  }
  if (world.blackoutTimer > 0) {
    world.blackoutTimer = Math.max(0, world.blackoutTimer - dt);
  }
  if (world.activeDecoyWave) {
    world.activeDecoyWave.ttl -= dt;
    if (world.activeDecoyWave.ttl <= 0) {
      world.activeDecoyWave = null;
    }
  }

  const hasSilentHour = world.activeMutators.some((m) => m.id === "silent_hour");
  if (hasSilentHour) {
    world.silentHourCycleTimer += dt;
    if (world.silentHourCycleTimer >= 18.0) {
      world.silentHourCycleTimer = 0;
      world.blackoutTimer = 2.6;
    }
  }

  if (world.bannerMessage) {
    world.bannerMessage.ttl -= dt;
    if (world.bannerMessage.ttl <= 0) world.bannerMessage = null;
  }

  const p = world.player;
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.witchCurseTimer > 0) p.witchCurseTimer = Math.max(0, p.witchCurseTimer - dt);
  if (p.stealthVeilTimer > 0) p.stealthVeilTimer = Math.max(0, p.stealthVeilTimer - dt);

  if (input.toggleLight && p.witchCurseTimer <= 0 && world.blackoutTimer <= 0) {
    p.flashlightOn = !p.flashlightOn;
  }

  let mx = input.moveX;
  let mz = input.moveZ;
  const mag = Math.hypot(mx, mz);
  if (mag > 1) {
    mx /= mag;
    mz /= mag;
  }
  const isMoving = mag > 0.08;

  const hasBloodMist = world.activeMutators.some((m) => m.id === "blood_mist");
  const hasEchoHalls = world.activeMutators.some((m) => m.id === "echoing_halls");
  const hasDimOath = world.activeOaths.includes("dim_lantern");
  const hasSwiftOath = world.activeOaths.includes("swift_oni");

  const inAlcove = world.alcoves.some(
    (a) => Math.hypot(a.wx - p.wx, a.wz - p.wz) < 1.35
  );
  const justEnteredAlcove = inAlcove && !p.inAlcove;
  p.inAlcove = inAlcove;
  if (justEnteredAlcove) {
    pushBanner(world, "msgAlcoveHide", "info", 2.2);
  }

  const breathLevel = sanctum.upgrades.breath ?? 0;
  const breathDrainRate = 16 / (1 + breathLevel * 0.22);
  const breathRecRate =
    24 *
    (1 + breathLevel * 0.22) *
    (hasEchoHalls ? 1.35 : 1.0) *
    world.biomeRule.regenMult *
    (inAlcove ? 1.45 : 1.0);

  const wasHiding = p.isHiding;
  if (inAlcove) {
    p.isHiding = true;
    p.breath = Math.min(100, p.breath + dt * breathRecRate);
  } else {
    const canHide = input.wantHide && p.breath > 2;
    if (input.wantHide && p.breath > 0) {
      p.isHiding = canHide;
      p.breath = Math.max(0, p.breath - dt * breathDrainRate);
    } else {
      if (wasHiding && breathLevel > 0) {
        p.stealthVeilTimer = Math.max(p.stealthVeilTimer, 0.5 + breathLevel * 0.25);
      }
      p.isHiding = false;
      p.breath = Math.min(100, p.breath + dt * breathRecRate);
    }
  }

  const wantSprint = input.wantRun && isMoving && !p.isHiding && p.stamina > 2;
  p.isRunning = wantSprint;
  const staminaLevel = sanctum.upgrades.stamina ?? 0;
  const staminaDrainRate = 24 / (1 + staminaLevel * 0.18);
  const staminaRegenRate =
    18 *
    (1 + staminaLevel * 0.18) *
    world.biomeRule.regenMult *
    (inAlcove ? 1.45 : 1.0);
  if (p.isRunning) {
    p.stamina = Math.max(0, p.stamina - dt * staminaDrainRate);
  } else {
    p.stamina = Math.min(100, p.stamina + dt * staminaRegenRate);
  }

  const lanternLevel = sanctum.upgrades.lantern ?? 0;
  const oilEfficiency = (1 + lanternLevel * 0.2) * (hasBloodMist ? 1.25 : 1.0);
  const comboOilMult =
    (world.dualCombo?.bonusOilMult ?? 1.0) *
    world.cardBonuses.oilDrainMult *
    world.characterBonuses.oilDrainMult *
    world.relicBonuses.oilDrainMult;
  const lightActuallyActive =
    p.flashlightOn &&
    !p.isHiding &&
    p.witchCurseTimer <= 0 &&
    world.blackoutTimer <= 0 &&
    p.oil > 0;
  if (lightActuallyActive) {
    p.oil = Math.max(
      0,
      p.oil - ((dt * 1.35 * world.biomeRule.oilDrainMult * comboOilMult) / oilEfficiency)
    );
  }

  if (p.isHiding || p.stealthVeilTimer > 0) {
    p.noiseRadius = 0;
    p.lightDetectRadius = p.isHiding
      ? 0
      : lightActuallyActive
        ? 6.0 * world.biomeRule.lightDetectMult
        : 0;
  } else {
    const noiseMult =
      (hasEchoHalls ? 1.25 : 1.0) *
      world.biomeRule.noiseMult *
      world.characterBonuses.noiseMult *
      world.relicBonuses.noiseMult;
    p.noiseRadius = isMoving
      ? (p.isRunning ? 13.0 : 5.0) * noiseMult
      : 0;
    p.lightDetectRadius = lightActuallyActive
      ? (hasBloodMist ? 7.2 : 8.5) * world.biomeRule.lightDetectMult
      : 0;
  }

  const rapidStacks = world.activeBoons["rapid_chi"] ?? 0;
  const speedBonus =
    1 +
    staminaLevel * 0.06 +
    world.characterBonuses.speedBonus +
    world.relicBonuses.speedBonus +
    rapidStacks * 0.1;
  const twinSpeedMul = world.twinBuffTimer > 0 ? 1.22 : 1.0;
  const warpSpeedMul = world.warpBoostTimer > 0 ? 1.28 : 1.0;
  const hasteItemMul = world.itemHasteTimer > 0 ? 1.12 : 1.0;
  const speed =
    (p.isHiding ? 2.25 : p.isRunning ? 6.65 : 4.3) *
    speedBonus *
    world.biomeRule.speedMult *
    twinSpeedMul *
    warpSpeedMul *
    hasteItemMul;
  if (isMoving) {
    addResonance(world, dt * 2.4);
    const nextX = p.wx + mx * speed * dt;
    const nextZ = p.wz + mz * speed * dt;
    const resolved = resolveGridCircleCollision(
      world.grid,
      world.tileSize,
      nextX,
      nextZ,
      0.62
    );
    const movedDist = Math.hypot(resolved.wx - p.wx, resolved.wz - p.wz);
    p.wx = resolved.wx;
    p.wz = resolved.wz;

    const prevBucket = Math.floor(p.stepsDistance / 1.8);
    p.stepsDistance += movedDist;
    if (Math.floor(p.stepsDistance / 1.8) > prevBucket && !p.isHiding) {
      events.footstepPulse = true;
    }

    const targetYaw = Math.atan2(-mx, -mz);
    let diff = targetYaw - p.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    p.yaw += diff * Math.min(1, dt * 14);
  }

  // Shrine Warp Portals (cross-maze instant teleport + post-warp speed burst)
  if (world.warpCooldown <= 0 && world.warpPortals.length >= 2) {
    for (const portal of world.warpPortals) {
      if (Math.hypot(portal.wx - p.wx, portal.wz - p.wz) < 1.22) {
        const dest = world.warpPortals.find((wp) => wp.id === portal.targetId);
        if (dest) {
          p.wx = dest.wx;
          p.wz = dest.wz;
          p.invulnTimer = Math.max(p.invulnTimer, 0.9);
          world.warpCooldown = 4.0;
          world.warpBoostTimer = world.cardBonuses.warpBoostDuration;
          world.warpSeq += 1;
          world.shockwaveSeq += 1;
          world.lastShockwaveKind = "warp";
          addResonance(world, 10);
          pushBanner(world, "msgWarpUsed", "good", 2.8);
          break;
        }
      }
    }
  }

  const greedMul =
    (1 + (sanctum.upgrades.greed ?? 0) * 0.18) *
    (hasSilentHour ? 1.25 : 1.0) *
    (hasSwiftOath ? 1.45 : 1.0) *
    world.cardBonuses.scoreMult *
    world.characterBonuses.scoreMult *
    world.relicBonuses.scoreMult;
  const wardSealSpeed =
    (1 + (sanctum.upgrades.ward ?? 0) * 0.12) *
    world.biomeRule.channelSpeedMult *
    (world.dualCombo?.bonusChannelMult ?? 1.0) *
    (world.twinBuffTimer > 0 ? 1.3 : 1.0) *
    (world.sealChantBuffTimer > 0 ? 1.55 : 1.0) *
    world.cardBonuses.sealSpeedMult *
    world.relicBonuses.sealSpeedMult;

  // Timed Blue Seal Channeling (0 -> 1 faster with Ward upgrade + Biome + Dual Combo)
  let maxSealProg = 0;
  for (const seal of world.seals) {
    if (seal.collected) continue;
    const d = Math.hypot(seal.wx - p.wx, seal.wz - p.wz);
    if (d < 1.65) {
      seal.progress = Math.min(1, seal.progress + (dt * wardSealSpeed) / 0.65);
      maxSealProg = Math.max(maxSealProg, seal.progress);
      if (seal.progress >= 1) {
        const wasFirstSeal = world.sealsRemaining === world.seals.length;
        const triggeredCrimson = shatterSealAndShockwave(world, seal, greedMul);
        events.pickedSeal = true;
        events.boonDraftTriggered = true;
        if (triggeredCrimson) {
          events.crimsonTriggered = true;
          world.comicTriggerSeq += 1;
          world.comicTriggerEvent = "bloodmoon";
        } else if (wasFirstSeal) {
          world.comicTriggerSeq += 1;
          world.comicTriggerEvent = "seal_first";
        }
      }
    } else if (seal.progress > 0) {
      seal.progress = Math.max(0, seal.progress - dt * 0.45);
      maxSealProg = Math.max(maxSealProg, seal.progress);
    }
  }
  world.activeSealProgress = maxSealProg;

  // Pickups (Eggs + Oil + Talismans + Decoy Bell + Lore Stele + Altar)
  for (const item of world.pickups) {
    if (item.collected) continue;
    if (item.kind === "bloodmoon_egg" && !world.isCrimsonPhase) continue;
    if (Math.hypot(item.wx - p.wx, item.wz - p.wz) < 1.55) {
      item.collected = true;
      addResonance(world, 12);
      if (item.kind === "dragon_egg" || item.kind === "bloodmoon_egg") {
        if (!world.floorEggCollected) {
          world.floorEggCollected = true;
          world.floorEggSpeciesId = sanctum.equippedSpeciesId;
          world.score += Math.round(280 * greedMul);
          if (world.bounty.id === "hatch_egg") world.bounty.completed = true;
          events.pickedFirstEgg = true;
          world.comicTriggerSeq += 1;
          world.comicTriggerEvent = "egg_found";
          pushBanner(world, "msgEggPicked", "good", 3.6);
        } else {
          p.talismans += 1;
          world.score += Math.round(250 * greedMul);
          events.pickedExtraEgg = true;
          pushBanner(world, "msgEggExtra", "good", 3.2);
        }
      } else if (item.kind === "oil") {
        p.oil = Math.min(100, p.oil + 45);
        world.score += Math.round(45 * greedMul);
        events.pickedOil = true;
        pushBanner(world, "msgOilPicked", "info", 2.6);
      } else if (item.kind === "talisman") {
        p.talismans += 1;
        world.score += Math.round(70 * greedMul);
        events.pickedTalisman = true;
        pushBanner(world, "msgTalismanPicked", "good", 3.0);
      } else if (item.kind === "decoy") {
        p.decoyBells = Math.min(2, p.decoyBells + 1);
        world.score += Math.round(60 * greedMul);
        events.pickedDecoy = true;
        pushBanner(world, "msgDecoyPicked", "good", 2.8);
      } else if (item.kind === "lore") {
        world.loreFoundFloor = true;
        world.score += Math.round(120 * greedMul);
        events.pickedLore = true;
        pushBanner(world, "msgLorePicked", "good", 3.2);
      } else if (item.kind === "altar") {
        world.activeAltar = ALTAR_SPECS[(world.floor - 1) % ALTAR_SPECS.length];
        events.altarOpened = true;
      }
    }
  }

  // Bone Traps (99m Oni roar + breaks clean_step bounty)
  for (const trap of world.boneTraps) {
    if (trap.cooldown > 0) {
      trap.cooldown = Math.max(0, trap.cooldown - dt);
      if (trap.cooldown === 0) trap.triggered = false;
    }
    if (
      !trap.triggered &&
      !p.isHiding &&
      Math.hypot(trap.wx - p.wx, trap.wz - p.wz) < 1.05
    ) {
      trap.triggered = true;
      trap.cooldown = 10;
      events.triggeredTrap = true;
      if (world.bounty.id === "clean_step") {
        world.bounty.completed = false;
        world.bounty.failed = true;
      }
      pushBanner(world, "msgBoneTrap", "danger", 3.0);
      for (const st of world.stalkers) {
        if (st.hp <= 0) continue;
        if (st.role === "blind_oni" && st.stunTimer <= 0) {
          st.state = "hunt";
          st.targetWx = trap.wx;
          st.targetWz = trap.wz;
          st.loseTargetTimer = 6.0;
          st.alertPulse = 1.0;
        }
      }
    }
  }

  // Torii Gates
  for (const gate of world.gates) {
    if (gate.shattered) continue;
    if (Math.hypot(gate.wx - p.wx, gate.wz - p.wz) < 2.2) {
      if (gate.isTrueGate) {
        if (world.isCrimsonPhase) {
          world.comicTriggerSeq += 1;
          world.comicTriggerEvent = "torii_escape";
          events.enteredTrueGate = true;
          return events;
        } else if (!world.bannerMessage || world.bannerMessage.key !== "msgNeedSeals") {
          events.needMoreSeals = true;
          pushBanner(world, "msgNeedSeals", "warn", 2.8);
        }
      } else {
        gate.shattered = true;
        events.fakeGateTriggered = true;
        pushBanner(world, "msgFakeGate", "danger", 3.5);
        for (const st of world.stalkers) {
          if (st.hp <= 0) continue;
          if (st.role === "blind_oni") {
            st.state = "hunt";
            st.targetWx = gate.wx;
            st.targetWz = gate.wz;
            st.loseTargetTimer = 6.0;
            st.alertPulse = 1.0;
          } else {
            st.state = "investigate";
            st.targetWx = gate.wx;
            st.targetWz = gate.wz;
            st.loseTargetTimer = 4.5;
          }
        }
      }
    }
  }

  // Step Roguelite Action Combat (Projectiles, Traps, Telegraphs, Orbs, Chests, 3D Boss, Floor Modes)
  stepActionCombat(world, sanctum, dt, events, rng);
  if (events.playerCaught || events.timeExpired) {
    return events;
  }

  const crimsonBoost = world.isCrimsonPhase ? 1.15 : 1.0;
  const flareRangeMul = world.flareBuffTimer > 0 ? 1.6 : 1.0;
  const baseBeamRange = (15.0 + lanternLevel * 2.2) * (hasDimOath ? 0.75 : 1.0) * flareRangeMul;
  const beamRange = hasBloodMist ? baseBeamRange * 0.85 : baseBeamRange;
  const beamCosHalfAngle = Math.max(0.54, 0.72 - lanternLevel * 0.015);
  const vaporCurseMult = world.dualCombo?.id === "vapor_veil" ? 0.5 : 1.0;

  for (const st of world.stalkers) {
    if (st.hp <= 0) continue;
    if (st.alertPulse > 0) st.alertPulse = Math.max(0, st.alertPulse - dt);
    if (st.stunTimer > 0) {
      st.stunTimer = Math.max(0, st.stunTimer - dt);
      st.state = "stunned";
      continue;
    }

    const distToPlayer = Math.hypot(p.wx - st.wx, p.wz - st.wz);
    const inPlayerBeam = isInFlashlightCone(
      world,
      st.wx,
      st.wz,
      beamRange,
      beamCosHalfAngle
    );

    if (st.role === "weeping_shadow") {
      if (inPlayerBeam) {
        st.state = "frozen";
        continue;
      }
      const detectRange = p.isHiding ? 0 : 13.5;
      if (distToPlayer <= detectRange) {
        st.state = "hunt";
        st.targetWx = p.wx;
        st.targetWz = p.wz;
        st.loseTargetTimer = 2.2;
      }
    } else if (st.role === "shrine_witch") {
      if (inPlayerBeam && distToPlayer < 15.0) {
        st.curseExposeTimer += dt;
        if (st.curseExposeTimer >= 0.28) {
          st.curseExposeTimer = 0;
          p.witchCurseTimer = (2.6 + Math.min(0.9, world.floor * 0.05)) * vaporCurseMult;
          events.witchCursed = true;
          pushBanner(world, "msgWitchCurse", "danger", 3.2);
          st.stunTimer = 2.4;
          const stCell = worldToCell(st.wx, st.wz, world.gridSize, world.tileSize);
          const fleeCell = pickDistantPatrolCell(world, stCell, p.wx, p.wz, rng);
          const fleePos = cellToWorld(
            fleeCell.x,
            fleeCell.z,
            world.gridSize,
            world.tileSize
          );
          st.patrolCell = fleeCell;
          st.targetWx = fleePos.wx;
          st.targetWz = fleePos.wz;
          st.wx = fleePos.wx;
          st.wz = fleePos.wz;
          continue;
        }
      } else {
        st.curseExposeTimer = Math.max(0, st.curseExposeTimer - dt * 1.5);
      }
      const decoyActive =
        world.activeDecoyWave &&
        Math.hypot(st.wx - world.activeDecoyWave.wx, st.wz - world.activeDecoyWave.wz) <= 22.0;
      const detectRadius = Math.max(p.lightDetectRadius, p.noiseRadius * 0.7);
      if (!decoyActive && detectRadius > 0 && distToPlayer <= detectRadius) {
        st.state = "hunt";
        st.targetWx = p.wx;
        st.targetWz = p.wz;
        st.loseTargetTimer = 2.4;
      } else if (decoyActive && world.activeDecoyWave) {
        st.state = "investigate";
        st.targetWx = world.activeDecoyWave.wx;
        st.targetWz = world.activeDecoyWave.wz;
        st.loseTargetTimer = Math.max(st.loseTargetTimer, 2.0);
      }
    } else {
      // Blind Oni hunts footsteps, decoy chimes, crimson aura (<16m if not hiding), or close proximity
      const decoyDist = world.activeDecoyWave
        ? Math.hypot(st.wx - world.activeDecoyWave.wx, st.wz - world.activeDecoyWave.wz)
        : Infinity;
      const crimsonSense = world.isCrimsonPhase && !p.isHiding ? 16.0 : 0;
      const hearRadius = p.isHiding
        ? 0
        : Math.max(p.noiseRadius, crimsonSense, 2.2);
      if (world.activeDecoyWave && decoyDist <= 22.0 && distToPlayer > 3.5) {
        st.state = "investigate";
        st.targetWx = world.activeDecoyWave.wx;
        st.targetWz = world.activeDecoyWave.wz;
        st.loseTargetTimer = Math.max(st.loseTargetTimer, 2.5);
      } else if (hearRadius > 0 && distToPlayer <= hearRadius) {
        if (st.state !== "hunt") st.alertPulse = 1.0;
        st.state = "hunt";
        st.targetWx = p.wx;
        st.targetWz = p.wz;
        st.loseTargetTimer = 2.6;
      }
    }

    if (st.state === "hunt" || st.state === "investigate") {
      const decoyHold =
        st.state === "investigate" &&
        Boolean(world.activeDecoyWave) &&
        Math.hypot(
          st.wx - (world.activeDecoyWave?.wx ?? 0),
          st.wz - (world.activeDecoyWave?.wz ?? 0)
        ) <= 22.0;
      const crimsonSense = world.isCrimsonPhase && !p.isHiding ? 16.0 : 0;
      const stillDetected =
        decoyHold ||
        (!p.isHiding &&
          p.stealthVeilTimer <= 0 &&
          (st.role === "blind_oni"
            ? distToPlayer <= Math.max(p.noiseRadius, crimsonSense, 2.2)
            : st.role === "weeping_shadow"
              ? !inPlayerBeam && distToPlayer <= 13.5
              : distToPlayer <= Math.max(p.lightDetectRadius, p.noiseRadius * 0.7)));

      if (!stillDetected) {
        st.loseTargetTimer -= p.isHiding ? dt * 3.0 : dt;
        if (st.loseTargetTimer <= 0) {
          st.state = "patrol";
          const stCell = worldToCell(st.wx, st.wz, world.gridSize, world.tileSize);
          const nextPatrol = pickDistantPatrolCell(world, stCell, p.wx, p.wz, rng);
          const pos = cellToWorld(
            nextPatrol.x,
            nextPatrol.z,
            world.gridSize,
            world.tileSize
          );
          st.patrolCell = nextPatrol;
          st.targetWx = pos.wx;
          st.targetWz = pos.wz;
        }
      }
    } else {
      st.state = "patrol";
    }

    const curCell = worldToCell(st.wx, st.wz, world.gridSize, world.tileSize);
    const goalCell = worldToCell(st.targetWx, st.targetWz, world.gridSize, world.tileSize);

    let steerWx = st.targetWx;
    let steerWz = st.targetWz;
    if (curCell.x !== goalCell.x || curCell.z !== goalCell.z) {
      const path = findShortestPath(world.grid, curCell, goalCell);
      if (path && path.length >= 2) {
        const nextWaypoint = cellToWorld(
          path[1].x,
          path[1].z,
          world.gridSize,
          world.tileSize
        );
        steerWx = nextWaypoint.wx;
        steerWz = nextWaypoint.wz;
      }
    } else if (st.state === "patrol") {
      const nextPatrol = pickDistantPatrolCell(world, curCell, p.wx, p.wz, rng);
      const pos = cellToWorld(nextPatrol.x, nextPatrol.z, world.gridSize, world.tileSize);
      st.patrolCell = nextPatrol;
      st.targetWx = pos.wx;
      st.targetWz = pos.wz;
      steerWx = pos.wx;
      steerWz = pos.wz;
    }

    const dx = steerWx - st.wx;
    const dz = steerWz - st.wz;
    const dist = Math.hypot(dx, dz);
    const chillSpeedMult = st.chillTimer > 0 ? 0.5 : 1.0;
    const greedSpeedMult = 1 + world.greedStacks * 0.09;
    const moveSpeed =
      (st.state === "hunt" ? st.speed * 1.15 : st.speed * 0.78) *
      crimsonBoost *
      world.monsterSpeedBonus *
      chillSpeedMult *
      greedSpeedMult;
    if (dist > 0.05) {
      const nx = st.wx + (dx / dist) * moveSpeed * dt;
      const nz = st.wz + (dz / dist) * moveSpeed * dt;
      const resolved = resolveGridCircleCollision(
        world.grid,
        world.tileSize,
        nx,
        nz,
        0.56
      );
      st.wx = resolved.wx;
      st.wz = resolved.wz;
      st.yaw = Math.atan2(-(dx / dist), -(dz / dist));
    }

    st.antiStuckTimer += dt;
    if (st.antiStuckTimer >= 1.4) {
      const progress = Math.hypot(
        st.wx - st.lastProgressX,
        st.wz - st.lastProgressZ
      );
      st.lastProgressX = st.wx;
      st.lastProgressZ = st.wz;
      st.antiStuckTimer = 0;
      if (progress < 0.25) {
        const nextPatrol = pickDistantPatrolCell(world, curCell, p.wx, p.wz, rng);
        const pos = cellToWorld(
          nextPatrol.x,
          nextPatrol.z,
          world.gridSize,
          world.tileSize
        );
        st.state = "patrol";
        st.patrolCell = nextPatrol;
        st.targetWx = pos.wx;
        st.targetWz = pos.wz;
      }
    }

    // 1-Hit Talisman Shield vs Instant Catch
    const hitDist = p.isHiding ? 0.58 : 1.25;
    if (distToPlayer < hitDist && p.invulnTimer <= 0 && p.stealthVeilTimer <= 0) {
      if (st.attackTelegraphTimer <= 0) {
        st.attackTelegraphTimer = 0.28;
      } else {
        st.attackTelegraphTimer -= dt;
        if (st.attackTelegraphTimer <= 0) {
          if (p.talismans > 0) {
            p.talismans -= 1;
            p.invulnTimer = 2.8 + (world.relicBonuses?.bonusInvulnSec ?? 0);
            st.stunTimer = 3.0;
            st.state = "stunned";
            world.lastHitFlash = 0.45;
            world.shockwaveSeq += 1;
            world.lastShockwaveKind = "talisman";
            events.talismanBlocked = true;
            pushBanner(world, "msgTalismanSaved", "warn", 3.0);
          } else {
            world.lastHitFlash = 0.6;
            world.caughtBy = st.role;
            events.playerCaught = true;
            return events;
          }
        }
      }
    } else {
      st.attackTelegraphTimer = Math.max(0, st.attackTelegraphTimer - dt * 2);
    }
  }

  return events;
}

const duelMetaMap = new WeakMap<
  BossDuelState,
  { turnHeal: number; critChance: number }
>();

export function createBossDuelState(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  lang: AppLanguage
): BossDuelState {
  const bossInfo = getChapterBossInfo(world.floor, lang);
  const starBefore = getCompanionStarLevel(
    sanctum.equippedSpeciesId,
    sanctum.speciesStars
  );
  const tier = getDragonEvolutionTier(starBefore);

  // 1. Clear Time Modifier
  const clearDurationSec = Math.max(1, Math.round(world.floorElapsedSec));
  const clearTotalSec = Math.max(1, Math.round(world.totalTime));
  const ratio = world.floorElapsedSec / Math.max(1, world.totalTime);
  let timeVerdict: BossDuelState["timeVerdict"] = "normal";
  let timeMultiplier = 1.0;
  if (ratio <= 0.45) {
    timeVerdict = "fast";
    timeMultiplier = Number((0.62 + (ratio / 0.45) * 0.18).toFixed(2));
  } else if (ratio <= 0.72) {
    timeVerdict = "normal";
    timeMultiplier = Number((0.94 + ((ratio - 0.45) / 0.27) * 0.24).toFixed(2));
  } else {
    timeVerdict = "slow";
    timeMultiplier = Number(
      Math.min(1.77, 1.28 + ((ratio - 0.72) / 0.28) * 0.49).toFixed(2)
    );
  }

  // 2. Ads Watched This Run Modifier (0 QC = Enraged 1.44x, 1-2 QC = 0.62-0.82x, 3+ QC = 0.52x)
  const adsThisRun = world.adsWatchedThisRun;
  let adVerdict: BossDuelState["adVerdict"] = "none";
  let adMultiplier = 1.44;
  if (adsThisRun === 0) {
    adVerdict = "none";
    adMultiplier = 1.44;
  } else if (adsThisRun === 1) {
    adVerdict = "some";
    adMultiplier = 0.82;
  } else if (adsThisRun === 2) {
    adVerdict = "some";
    adMultiplier = 0.62;
  } else {
    adVerdict = "many";
    adMultiplier = 0.52;
  }

  // 3. Floor Egg + Biome Clan Synergy + Dual Dragon Combo + Evo Path + Lore Perks + Oaths + Trait Weakness
  const equippedSp = getDragonSpeciesById(sanctum.equippedSpeciesId);
  const synergyBonus = checkBiomeClanSynergy(equippedSp.clan, world.biome) ? 1.2 : 1.0;
  const eggMul = world.floorEggCollected ? 1.25 : 1.0;
  const greedBonus = 1 + (sanctum.upgrades.greed ?? 0) * 0.18;
  const altarBonus = 1 + world.altarBlessingStacks * 0.08;
  const loreAtkBonus = 1 + (sanctum.unlockedLoreChapters?.length ?? 0) * 0.03;
  const oathAtkBonus = world.activeOaths.includes("fragile_ward") ? 1.15 : 1.0;

  const evoPath: DragonEvoPath =
    sanctum.evolutionPaths?.[sanctum.equippedSpeciesId] ?? "guardian";
  const evoHpMul = evoPath === "guardian" ? 1.18 : 1.0;
  const evoAtkMul = evoPath === "destroyer" ? 1.24 : 1.08;

  const dualCombo =
    world.dualCombo ??
    computeDualDragonCombo(sanctum.equippedSpeciesId, sanctum.subSpeciesId ?? null);
  const comboAtkMul = dualCombo?.bonusBossAtkMult ?? 1.0;

  const bossTraitInfo = getBossTraitForArchetype(
    bossInfo.archetype,
    equippedSp.clan,
    lang
  );
  const traitWeakMul = bossTraitInfo.isWeakHit ? 1.25 : 1.0;

  const bossArtsLv =
    world.skillMastery?.bossArtsLv ??
    getSkillMasteryLevel("skill_boss_arts", sanctum.skillMasteryLevels);
  const bossArtsAtkMul = 1 + (bossArtsLv - 1) * 0.09;

  const dragonMaxHp = Math.round(
    (135 + starBefore * 26 + (sanctum.upgrades.talisman ?? 0) * 18) *
      eggMul *
      synergyBonus *
      evoHpMul
  );
  const dragonAtk = Math.round(
    (22 + starBefore * 6.5) *
      eggMul *
      greedBonus *
      altarBonus *
      synergyBonus *
      loreAtkBonus *
      oathAtkBonus *
      evoAtkMul *
      comboAtkMul *
      traitWeakMul *
      (world.cardBonuses?.bossAtkBonus ?? 1.0) *
      (1 + (world.relicBonuses?.bossAtkBonus ?? 0)) *
      bossArtsAtkMul
  );

  const bossScale = timeMultiplier * adMultiplier;
  const bossMaxHp = Math.round((130 + world.floor * 28) * bossScale);
  const bossAtk = Math.round((14 + world.floor * 3.2) * bossScale);

  const duel: BossDuelState = {
    bossFloor: world.floor,
    archetype: bossInfo.archetype,
    bossName: `${bossInfo.name} · ${world.floor}F`,
    bossTitle: bossInfo.title,
    speciesId: sanctum.equippedSpeciesId,
    subSpeciesId: sanctum.subSpeciesId ?? null,
    dualComboName: dualCombo ? dualCombo.name[lang] : null,
    evoPath,
    bossTrait: bossTraitInfo.trait,
    bossTraitLabel: bossTraitInfo.label,
    bossTraitWeaknessHit: bossTraitInfo.isWeakHit,
    bossChargeTimer: 0,
    bossChargeMax: 1.35,
    bossTurnCounter: 0,
    parriesLanded: 0,
    dragonTier: tier,
    dragonStarBefore: starBefore,
    dragonStarAfter: starBefore,
    dragonMaxHp,
    dragonHp: dragonMaxHp,
    dragonAtk,
    bossMaxHp,
    bossHp: bossMaxHp,
    bossAtk,
    strikeCooldown: 0.35,
    parryCooldown: 0,
    parryMaxCooldown: 1.8,
    burnCooldown: 0,
    healCooldown: 0,
    bossBurnTurns: 0,
    dragonGuardActive: false,
    comboCount: 0,
    wyrmUltGauge: 25,
    floorEggCollected: world.floorEggCollected,
    clearDurationSec,
    clearTotalSec,
    timeVerdict,
    timeMultiplier,
    adsWatchedThisRun: adsThisRun,
    totalAdsWatched: sanctum.adStats.totalAdsWatched,
    adVerdict,
    adMultiplier,
    turnSide: "dragon",
    status: "fighting",
    starAwarded: false,
    combatLog: `${bossInfo.name} (${bossInfo.title})`,
    lastHitTarget: null,
    lastHitKind: null,
    lastHitAmount: 0,
    hitSeq: 0,
  };
  duelMetaMap.set(duel, {
    turnHeal: dualCombo?.turnHeal ?? 0,
    critChance: dualCombo?.bonusBossCrit ?? 0,
  });
  return duel;
}

function finalizeBossVictory(duel: BossDuelState): void {
  duel.status = "won";
  if (duel.dragonStarBefore < 10) {
    duel.starAwarded = true;
    duel.dragonStarAfter = duel.dragonStarBefore + 1;
  } else {
    duel.starAwarded = false;
    duel.dragonStarAfter = 10;
  }
}

export function triggerBossParry(duel: BossDuelState): boolean {
  if (duel.status !== "fighting") return false;
  if (duel.bossChargeTimer > 0) {
    const reflectMul = duel.evoPath === "destroyer" ? 1.95 : 1.7;
    const parryDmg = Math.round(duel.dragonAtk * reflectMul);
    duel.bossChargeTimer = 0;
    duel.parryCooldown = 0;
    duel.turnSide = "dragon";
    duel.parriesLanded += 1;
    duel.comboCount += 1;
    duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 38);
    if (duel.evoPath === "guardian") {
      duel.dragonHp = Math.min(
        duel.dragonMaxHp,
        duel.dragonHp + Math.round(duel.dragonMaxHp * 0.06)
      );
    }
    duel.bossHp = Math.max(0, duel.bossHp - parryDmg);
    duel.strikeCooldown = Math.max(0, duel.strikeCooldown - 1.0);
    duel.lastHitTarget = "boss";
    duel.lastHitKind = "parry";
    duel.lastHitAmount = parryDmg;
    duel.hitSeq += 1;
    if (duel.bossHp <= 0) {
      finalizeBossVictory(duel);
    }
    return true;
  }
  if (duel.parryCooldown > 0) return false;
  const bashDmg = Math.max(1, Math.round(duel.dragonAtk * 0.85));
  duel.parryCooldown = duel.parryMaxCooldown;
  duel.comboCount += 1;
  duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 12);
  duel.bossHp = Math.max(0, duel.bossHp - bashDmg);
  duel.lastHitTarget = "boss";
  duel.lastHitKind = "parry_miss";
  duel.lastHitAmount = bashDmg;
  duel.hitSeq += 1;
  if (duel.bossHp <= 0) {
    finalizeBossVictory(duel);
  }
  return true;
}

export function triggerBossBurn(duel: BossDuelState): boolean {
  if (duel.status !== "fighting" || duel.burnCooldown > 0) return false;
  const comboBoost = 1 + Math.min(0.35, duel.comboCount * 0.04);
  const dmg = Math.round(duel.dragonAtk * 1.35 * comboBoost);
  duel.burnCooldown = 3.8;
  duel.bossBurnTurns = 3;
  duel.comboCount += 1;
  duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 18);
  duel.bossHp = Math.max(0, duel.bossHp - dmg);
  duel.lastHitTarget = "boss";
  duel.lastHitKind = "burn";
  duel.lastHitAmount = dmg;
  duel.hitSeq += 1;
  if (duel.bossHp <= 0) {
    finalizeBossVictory(duel);
  }
  return true;
}

export function triggerBossHeal(duel: BossDuelState): boolean {
  if (duel.status !== "fighting" || duel.healCooldown > 0) return false;
  const healAmt = Math.max(12, Math.round(duel.dragonMaxHp * 0.22));
  duel.healCooldown = 5.5;
  duel.dragonGuardActive = true;
  duel.dragonHp = Math.min(duel.dragonMaxHp, duel.dragonHp + healAmt);
  duel.comboCount += 1;
  duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 12);
  duel.lastHitTarget = "dragon";
  duel.lastHitKind = "heal";
  duel.lastHitAmount = healAmt;
  duel.hitSeq += 1;
  return true;
}

export function triggerBossUltimate(duel: BossDuelState): boolean {
  if (duel.status !== "fighting" || duel.wyrmUltGauge < 100) return false;
  duel.wyrmUltGauge = 0;
  duel.bossChargeTimer = 0;
  duel.comboCount += 1;
  const mult = duel.subSpeciesId ? 3.25 : 2.85;
  const ultDmg = Math.round(duel.dragonAtk * mult);
  duel.bossHp = Math.max(0, duel.bossHp - ultDmg);
  duel.dragonHp = Math.min(
    duel.dragonMaxHp,
    duel.dragonHp + Math.round(duel.dragonMaxHp * 0.14)
  );
  duel.turnSide = "dragon";
  duel.lastHitTarget = "boss";
  duel.lastHitKind = "ultimate";
  duel.lastHitAmount = ultDmg;
  duel.hitSeq += 1;
  if (duel.bossHp <= 0) {
    finalizeBossVictory(duel);
  }
  return true;
}

export function triggerBossStrike(duel: BossDuelState): boolean {
  if (duel.status !== "fighting") return false;

  // Smart tap: if Boss is telegraphing Crimson Ring, tapping Arena triggers Parry Counter!
  if (duel.bossChargeTimer > 0) {
    return triggerBossParry(duel);
  }

  if (duel.strikeCooldown > 0) return false;
  const comboBoost = 1 + Math.min(0.4, duel.comboCount * 0.04);
  const dmg = Math.round(duel.dragonAtk * 1.85 * comboBoost);
  duel.bossHp = Math.max(0, duel.bossHp - dmg);
  duel.strikeCooldown = 2.2;
  duel.comboCount += 1;
  duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 22);
  duel.lastHitTarget = "boss";
  duel.lastHitKind = "burst";
  duel.lastHitAmount = dmg;
  duel.hitSeq += 1;
  if (duel.bossHp <= 0) {
    finalizeBossVictory(duel);
  }
  return true;
}

const duelTurnAccum = new WeakMap<BossDuelState, number>();

export function stepBossDuel(
  duel: BossDuelState,
  dtRaw: number
): { dragonStruck: boolean; bossStruck: boolean; resolved: boolean } {
  const dt = Math.min(Math.max(dtRaw, 0), 0.05);
  const res = { dragonStruck: false, bossStruck: false, resolved: false };
  if (duel.status !== "fighting") return res;

  if (duel.strikeCooldown > 0) {
    duel.strikeCooldown = Math.max(0, duel.strikeCooldown - dt);
  }
  if (duel.parryCooldown > 0) {
    duel.parryCooldown = Math.max(0, duel.parryCooldown - dt);
  }
  if (duel.burnCooldown > 0) {
    duel.burnCooldown = Math.max(0, duel.burnCooldown - dt);
  }
  if (duel.healCooldown > 0) {
    duel.healCooldown = Math.max(0, duel.healCooldown - dt);
  }

  // Handle Boss Charge Telegraph countdown -> Heavy Unparried Strike
  if (duel.bossChargeTimer > 0) {
    duel.bossChargeTimer = Math.max(0, duel.bossChargeTimer - dt);
    if (duel.bossChargeTimer <= 0) {
      const burnMul = duel.bossBurnTurns > 0 ? 0.78 : 1.0;
      const guardMul = duel.dragonGuardActive ? 0.5 : 1.0;
      const heavyDmg = Math.max(1, Math.round(duel.bossAtk * 1.45 * burnMul * guardMul));
      duel.dragonHp = Math.max(0, duel.dragonHp - heavyDmg);
      if (!duel.dragonGuardActive) {
        duel.comboCount = 0;
      }
      duel.dragonGuardActive = false;
      if (duel.bossTrait === "blood_siphon") {
        duel.bossHp = Math.min(
          duel.bossMaxHp,
          duel.bossHp + Math.round(duel.bossMaxHp * 0.04)
        );
      }
      duel.lastHitTarget = "dragon";
      duel.lastHitKind = "heavy_boss";
      duel.lastHitAmount = heavyDmg;
      duel.hitSeq += 1;
      duel.turnSide = "dragon";
      res.bossStruck = true;
      if (duel.dragonHp <= 0) {
        duel.status = "lost";
        duel.starAwarded = false;
        duel.dragonStarAfter = duel.dragonStarBefore;
        res.resolved = true;
      }
    }
    return res;
  }

  let acc = (duelTurnAccum.get(duel) ?? 0) + dt;
  if (acc >= 0.48) {
    acc -= 0.48;
    const meta = duelMetaMap.get(duel);
    if (duel.turnSide === "dragon") {
      if (meta && meta.turnHeal > 0) {
        duel.dragonHp = Math.min(duel.dragonMaxHp, duel.dragonHp + meta.turnHeal);
      }
      const crit = meta && meta.critChance > 0 && duel.hitSeq % 3 === 0 ? 1.3 : 1.0;
      const armor =
        duel.bossTrait === "iron_carapace" && !duel.bossTraitWeaknessHit ? 0.9 : 1.0;
      const comboBoost = 1 + Math.min(0.25, duel.comboCount * 0.03);
      const atkDmg = Math.max(1, Math.round(duel.dragonAtk * crit * armor * comboBoost));
      duel.bossHp = Math.max(0, duel.bossHp - atkDmg);
      duel.comboCount += 1;
      duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 15);
      duel.lastHitTarget = "boss";
      duel.lastHitKind = "normal";
      duel.lastHitAmount = atkDmg;
      duel.hitSeq += 1;
      duel.turnSide = "boss";
      res.dragonStruck = true;
      if (duel.bossHp <= 0) {
        finalizeBossVictory(duel);
        res.resolved = true;
      }
    } else {
      duel.bossTurnCounter += 1;
      if (duel.bossBurnTurns > 0) {
        const burnDot = Math.max(1, Math.round(duel.dragonAtk * 0.45));
        duel.bossHp = Math.max(0, duel.bossHp - burnDot);
        duel.bossBurnTurns = Math.max(0, duel.bossBurnTurns - 1);
        if (duel.bossHp <= 0) {
          finalizeBossVictory(duel);
          res.resolved = true;
          duelTurnAccum.set(duel, acc);
          return res;
        }
      }
      // Every 2nd Boss Turn opens a 1.35s Crimson Telegraph Parry Window!
      if (duel.bossTurnCounter % 2 === 1) {
        duel.bossChargeTimer = duel.bossChargeMax;
        duelTurnAccum.set(duel, acc);
        return res;
      }
      const frenzyMul = duel.bossTrait === "thunder_frenzy" ? 1.08 : 1.0;
      const burnMul = duel.bossBurnTurns > 0 ? 0.78 : 1.0;
      const guardMul = duel.dragonGuardActive ? 0.5 : 1.0;
      const bossHit = Math.max(1, Math.round(duel.bossAtk * frenzyMul * burnMul * guardMul));
      duel.dragonHp = Math.max(0, duel.dragonHp - bossHit);
      if (!duel.dragonGuardActive) {
        duel.comboCount = 0;
      }
      duel.dragonGuardActive = false;
      duel.wyrmUltGauge = Math.min(100, duel.wyrmUltGauge + 6);
      duel.lastHitTarget = "dragon";
      duel.lastHitKind = "boss";
      duel.lastHitAmount = bossHit;
      duel.hitSeq += 1;
      duel.turnSide = "dragon";
      res.bossStruck = true;
      if (duel.dragonHp <= 0) {
        duel.status = "lost";
        duel.starAwarded = false;
        duel.dragonStarAfter = duel.dragonStarBefore;
        res.resolved = true;
      }
    }
  }
  duelTurnAccum.set(duel, acc);
  return res;
}

export function buildMinimapSnapshot(world: MazeFloorWorld): MinimapSnapshot {
  const half = (world.gridSize - 1) * 0.5;
  const toGridX = (wx: number) => wx / world.tileSize + half;
  const toGridZ = (wz: number) => wz / world.tileSize + half;

  const p = world.player;
  const radarActive = world.eggRadarRevealedTimer > 0;
  const trueGate = world.gates.find((g) => g.isTrueGate) ?? world.gates[0];
  const fakeGate = world.gates.find((g) => !g.isTrueGate) ?? world.gates[0];
  const egg =
    world.pickups.find((pk) => pk.kind === "dragon_egg" && !pk.collected) ??
    world.pickups.find(
      (pk) => pk.kind === "bloodmoon_egg" && !pk.collected && world.isCrimsonPhase
    ) ??
    null;

  return {
    gridSize: world.gridSize,
    grid: world.grid,
    playerX: toGridX(p.wx),
    playerZ: toGridZ(p.wz),
    playerYaw: p.yaw,
    seals: world.seals.map((s) => ({
      x: s.cell.x,
      z: s.cell.z,
      collected: s.collected,
    })),
    talismans: world.pickups
      .filter((pk) => pk.kind === "talisman")
      .map((pk) => ({ x: pk.cell.x, z: pk.cell.z, collected: pk.collected })),
    egg: egg
      ? { x: egg.cell.x, z: egg.cell.z, collected: egg.collected }
      : null,
    trueGate: {
      x: trueGate.cell.x,
      z: trueGate.cell.z,
      shattered: trueGate.shattered,
    },
    fakeGate: {
      x: fakeGate.cell.x,
      z: fakeGate.cell.z,
      shattered: fakeGate.shattered,
    },
    warpPortals: world.warpPortals.map((wp) => ({
      x: wp.cell.x,
      z: wp.cell.z,
    })),
    exitUnlocked: world.isCrimsonPhase,
    radarActive,
    monsters: world.stalkers
      .filter((st) => st.hp > 0)
      .map((st) => ({
        x: toGridX(st.wx),
        z: toGridZ(st.wz),
        type:
          st.role === "blind_oni"
            ? ("oni" as const)
            : st.role === "shrine_witch"
              ? ("witch" as const)
              : ("shadow" as const),
        dist: Math.hypot(st.wx - p.wx, st.wz - p.wz),
      }))
      .filter((m) => radarActive || m.dist <= 16),
  };
}

// ================= ROGUELITE ACTION COMBAT, BOONS, 5 FLOOR MODES & REAL-TIME 3D BOSS =================

function spawnDamagePopup(
  world: MazeFloorWorld,
  wx: number,
  wz: number,
  amount: number,
  kind: DamageEvent["kind"]
): void {
  world.nextEntitySeq += 1;
  world.damageEvents.push({
    id: world.nextEntitySeq,
    wx,
    wz,
    amount: Math.max(1, Math.round(amount)),
    kind,
    ttl: 0.72,
    maxTtl: 0.72,
  });
  if (world.damageEvents.length > 36) {
    world.damageEvents.splice(0, world.damageEvents.length - 36);
  }
}

export function initializeFloorModeState(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  lang: AppLanguage
): void {
  if (world.floorMode === "collapse_chase") {
    world.collapseTotal = 35;
    world.collapseTimer = 35;
    world.collapseProgress = 0;
    world.totalTime = Math.min(world.totalTime, 35);
    world.timeRemaining = 35;
  } else if (world.floorMode === "survival_arena") {
    world.survivalTotal = 40;
    world.survivalTimer = 40;
    world.survivalWaveIdx = 0;
  } else if (world.floorMode === "greed_vault") {
    world.isCrimsonPhase = true;
    world.greedStacks = 0;
    world.greedChestsOpened = 0;
  } else if (world.floorMode === "boss_arena") {
    spawnRealtimeBossInWorld(world, sanctum, lang);
  }
}

export function spawnRealtimeBossInWorld(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  lang: AppLanguage
): RealtimeBossState {
  const bossInfo = getChapterBossInfo(world.floor, lang);
  const star = getCompanionStarLevel(sanctum.equippedSpeciesId, sanctum.speciesStars);
  const hpScale = 1 + (world.floor - 1) * 0.35;
  const maxHp = Math.round(520 * hpScale * Math.max(0.8, 1 - star * 0.02));
  const maxArmor = Math.round(180 + world.floor * 32);

  // Spawn slightly North of center or near player in walkable tile
  const candidateCell = {
    x: world.centerCell.x,
    z: Math.max(2, world.centerCell.z - 2),
  };
  const spawnCell = !isWallCell(world.grid, candidateCell.x, candidateCell.z)
    ? candidateCell
    : world.centerCell;
  const pos = cellToWorld(spawnCell.x, spawnCell.z, world.gridSize, world.tileSize);

  const boss: RealtimeBossState = {
    active: true,
    archetype: bossInfo.archetype,
    name: bossInfo.name,
    title: bossInfo.title,
    wx: pos.wx,
    wz: pos.wz,
    yaw: 0,
    hp: maxHp,
    maxHp,
    armor: maxArmor,
    maxArmor,
    staggerTimer: 0,
    enraged: world.adsWatchedThisRun === 0,
    patternCooldown: 1.6,
    patternIndex: 0,
    chargeTargetWx: world.player.wx,
    chargeTargetWz: world.player.wz,
    chargeActiveTimer: 0,
    hitFlash: 0,
    defeated: false,
  };
  world.boss = boss;
  return boss;
}

export function pickRogueliteBoon(
  world: MazeFloorWorld,
  boonId: string
): boolean {
  const spec = getRogueliteBoonById(boonId);
  if (!spec) return false;
  const prev = world.activeBoons[boonId] ?? 0;
  world.activeBoons[boonId] = Math.min(spec.maxStacks, prev + 1);
  world.pendingBoonDraft = null;
  world.shockwaveSeq += 1;
  world.lastShockwaveKind = "seal";
  addResonance(world, 15);
  return true;
}

function applyDamageToStalker(
  world: MazeFloorWorld,
  st: StalkerActor,
  rawDamage: number,
  element: RogueliteElement,
  isCrit: boolean,
  events?: MazeTickEvents,
  rng: () => number = Math.random
): void {
  if (st.hp <= 0) return;
  const frostShadow =
    (world.activeBoons["frost_fang"] ?? 0) > 0 &&
    (world.activeBoons["shadow_clone"] ?? 0) > 0;
  const emberStacks = world.activeBoons["ember_blade"] ?? 0;
  const frostStacks = world.activeBoons["frost_fang"] ?? 0;

  let finalDmg = rawDamage;
  if (isCrit && frostShadow && st.chillTimer > 0) {
    finalDmg *= 1.8;
    world.player.stealthVeilTimer = Math.max(world.player.stealthVeilTimer, 1.0);
  }

  // Steamstorm synergy check: hitting burning + chilled (or Fire hitting Frost / Frost hitting Fire)
  const hasFireAndFrost = emberStacks > 0 && frostStacks > 0;
  if (
    hasFireAndFrost &&
    ((element === "fire" && st.chillTimer > 0) ||
      (element === "frost" && st.burnTimer > 0) ||
      (st.burnTimer > 0 && st.chillTimer > 0))
  ) {
    world.nextEntitySeq += 1;
    world.traps.push({
      id: world.nextEntitySeq,
      kind: "steam_vortex",
      wx: st.wx,
      wz: st.wz,
      radius: 4.4,
      damage: Math.round(rawDamage * 0.72),
      ttl: 1.6,
      maxTtl: 1.6,
      armTimer: 0.35,
      detonated: false,
      accentHex: "#f59e0b",
    });
    spawnDamagePopup(world, st.wx, st.wz, rawDamage * 0.85, "steam");
    finalDmg *= 1.28;
  }

  if (element === "fire" || emberStacks > 0) {
    st.burnTimer = Math.max(st.burnTimer, 3.5);
  }
  if (element === "frost" || frostStacks > 0) {
    st.chillTimer = Math.max(st.chillTimer, 3.2);
  }

  st.hp = Math.max(0, st.hp - finalDmg);
  st.hitFlash = 0.16;
  spawnDamagePopup(
    world,
    st.wx,
    st.wz,
    finalDmg,
    isCrit
      ? "crit"
      : element === "fire"
        ? "fire"
        : element === "frost"
          ? "frost"
          : element === "thunder"
            ? "thunder"
            : "normal"
  );

  // Chain Lightning Boon
  const chainStacks = world.activeBoons["chain_thunder"] ?? 0;
  if (chainStacks > 0 && element !== "thunder") {
    let jumps = 0;
    for (const other of world.stalkers) {
      if (other.id === st.id || other.hp <= 0) continue;
      if (Math.hypot(other.wx - st.wx, other.wz - st.wz) <= 7.5 && jumps < 3) {
        jumps++;
        const arcDmg = Math.round(rawDamage * (0.35 + chainStacks * 0.12));
        other.hp = Math.max(0, other.hp - arcDmg);
        other.hitFlash = 0.14;
        spawnDamagePopup(world, other.wx, other.wz, arcDmg, "thunder");
        if (other.hp <= 0) {
          handleStalkerDeath(world, other, events, rng);
        }
      }
    }
    world.attackCooldown = Math.max(0, world.attackCooldown - 0.05);
  }

  if (st.hp <= 0) {
    handleStalkerDeath(world, st, events, rng);
  }
}

function handleStalkerDeath(
  world: MazeFloorWorld,
  st: StalkerActor,
  events?: MazeTickEvents,
  rng: () => number = Math.random
): void {
  world.runKills += 1;
  if (events) events.enemyKilled += 1;
  world.score += Math.round(95 * world.cardBonuses.scoreMult * world.characterBonuses.scoreMult);
  addResonance(world, 10);

  if (world.characterArchetype === "shadow_assassin") {
    world.player.stealthVeilTimer = Math.max(world.player.stealthVeilTimer, 1.35);
  }

  // Bloodfire Rupture Boon explodes corpses
  const titanStacks = world.activeBoons["titan_blast"] ?? 0;
  if (titanStacks > 0 || world.characterArchetype === "inferno_striker") {
    const blastDmg = 34 + titanStacks * 22;
    for (const near of world.stalkers) {
      if (near.id === st.id || near.hp <= 0) continue;
      if (Math.hypot(near.wx - st.wx, near.wz - st.wz) <= 4.2) {
        near.hp = Math.max(0, near.hp - blastDmg);
        near.hitFlash = 0.16;
        spawnDamagePopup(world, near.wx, near.wz, blastDmg, "fire");
      }
    }
  }

  // Drop Magnetic Orbs (Gold + Spirit + chance of Boon Shard / Healing Oil)
  const dropCount = 2 + (titanStacks > 0 ? 1 : 0);
  for (let i = 0; i < dropCount; i++) {
    const a = rng() * Math.PI * 2;
    const r = 0.5 + rng() * 0.9;
    world.nextEntitySeq += 1;
    world.lootOrbs.push({
      id: world.nextEntitySeq,
      kind: i === 0 ? "gold" : rng() < 0.28 ? "healing" : "spirit",
      wx: st.wx + Math.cos(a) * r,
      wz: st.wz + Math.sin(a) * r,
      value: i === 0 ? 22 : 16,
      ttl: 24,
      magnetized: false,
    });
  }
}

function applyDamageToBoss(
  world: MazeFloorWorld,
  rawDamage: number,
  armorDamage: number,
  element: RogueliteElement,
  isCrit: boolean,
  events?: MazeTickEvents
): void {
  const boss = world.boss;
  if (!boss || !boss.active || boss.defeated) return;

  const emberStacks = world.activeBoons["ember_blade"] ?? 0;
  const frostStacks = world.activeBoons["frost_fang"] ?? 0;
  const steamMult = emberStacks > 0 && frostStacks > 0 ? 1.8 : 1.0;

  let actualDamage = rawDamage;
  if (boss.staggerTimer > 0) {
    actualDamage *= 2.0; // Staggered Boss takes 2x damage!
  } else if (boss.armor > 0) {
    const shred = armorDamage * steamMult;
    boss.armor = Math.max(0, boss.armor - shred);
    spawnDamagePopup(world, boss.wx + 0.5, boss.wz, shred, "armor");
    actualDamage *= 0.72; // Armored reduction
    if (boss.armor <= 0) {
      boss.staggerTimer = 3.6;
      boss.chargeActiveTimer = 0;
      if (events) events.bossArmorBroken = true;
      pushBanner(world, "msgSkillUsed", "good", 2.6);
    }
  }

  boss.hp = Math.max(0, boss.hp - actualDamage);
  boss.hitFlash = 0.14;
  spawnDamagePopup(
    world,
    boss.wx,
    boss.wz,
    actualDamage,
    isCrit
      ? "crit"
      : element === "fire"
        ? "fire"
        : element === "frost"
          ? "frost"
          : "normal"
  );

  if (boss.hp <= 0 && !boss.defeated) {
    boss.defeated = true;
    boss.active = false;
    world.isCrimsonPhase = true;
    world.score += Math.round(850 * world.cardBonuses.scoreMult * world.characterBonuses.scoreMult);
    world.runKills += 1;
    if (events) events.bossDefeated = true;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      world.nextEntitySeq += 1;
      world.lootOrbs.push({
        id: world.nextEntitySeq,
        kind: i % 2 === 0 ? "gold" : "spirit",
        wx: boss.wx + Math.cos(a) * 1.8,
        wz: boss.wz + Math.sin(a) * 1.8,
        value: 45,
        ttl: 30,
        magnetized: true,
      });
    }
  }
}

export function triggerPrimaryAttack(
  world: MazeFloorWorld,
  aimDirX?: number,
  aimDirZ?: number
): boolean {
  if (world.attackCooldown > 0 || world.activeAltar || world.pendingBoonDraft) {
    return false;
  }

  const p = world.player;
  let dirX = aimDirX ?? -Math.sin(p.yaw);
  let dirZ = aimDirZ ?? -Math.cos(p.yaw);
  const mag = Math.hypot(dirX, dirZ);
  if (mag > 0.01) {
    dirX /= mag;
    dirZ /= mag;
  } else {
    dirX = -Math.sin(p.yaw);
    dirZ = -Math.cos(p.yaw);
  }
  p.yaw = Math.atan2(-dirX, -dirZ);

  const rapidStacks = world.activeBoons["rapid_chi"] ?? 0;
  const emberStacks = world.activeBoons["ember_blade"] ?? 0;
  const frostStacks = world.activeBoons["frost_fang"] ?? 0;
  const armorStacks = world.activeBoons["armor_breaker"] ?? 0;
  const critStacks = world.activeBoons["crit_blossom"] ?? 0;
  const ricochetStacks = world.activeBoons["tri_ricochet"] ?? 0;
  const pierceStacks = world.activeBoons["piercing_crescent"] ?? 0;

  const baseCd =
    world.characterArchetype === "shadow_assassin"
      ? 0.28
      : world.characterArchetype === "dragon_summoner"
        ? 0.36
        : world.characterArchetype === "vajra_breaker"
          ? 0.48
          : 0.38;
  world.attackMaxCooldown = Math.max(0.14, baseCd * Math.pow(0.84, rapidStacks));
  world.attackCooldown = world.attackMaxCooldown;
  world.attackComboStep += 1;

  const isStealthStrike = p.stealthVeilTimer > 0 || p.isHiding;
  const critRoll =
    (isStealthStrike && world.characterArchetype === "shadow_assassin") ||
    (world.attackComboStep % 3 === 0 && critStacks > 0);
  const critMult =
    isStealthStrike && world.characterArchetype === "shadow_assassin"
      ? 2.8
      : critRoll
        ? 2.2
        : 1.0;

  const baseDamage =
    (world.characterArchetype === "vajra_breaker" ? 44 : 32) *
    (1 + emberStacks * 0.32) *
    critMult;
  const baseArmorDmg =
    (world.characterArchetype === "vajra_breaker" ? 36 : 18) *
    (1 + armorStacks * 0.65);

  const elem: RogueliteElement =
    world.characterArchetype === "inferno_striker" || emberStacks > 0
      ? "fire"
      : world.characterArchetype === "frost_weaver" || frostStacks > 0
        ? "frost"
        : world.characterArchetype === "vajra_breaker"
          ? "wyrm"
          : world.characterArchetype === "shadow_assassin"
            ? "shadow"
            : "thunder";

  // 1. Immediate Melee / Cone Shockwave Check (fast responsive hit!)
  const meleeReach =
    (world.characterArchetype === "inferno_striker"
      ? 4.4
      : world.characterArchetype === "vajra_breaker"
        ? 4.1
        : 3.4) * (1 + pierceStacks * 0.25);
  for (const st of world.stalkers) {
    if (st.hp <= 0) continue;
    const dx = st.wx - p.wx;
    const dz = st.wz - p.wz;
    const d = Math.hypot(dx, dz);
    if (d <= meleeReach) {
      const dot = d < 0.3 ? 1 : (dx / d) * dirX + (dz / d) * dirZ;
      if (dot > -0.15) {
        applyDamageToStalker(world, st, baseDamage, elem, critMult > 1);
        if (world.characterArchetype === "vajra_breaker" || armorStacks > 0) {
          const push = resolveGridCircleCollision(
            world.grid,
            world.tileSize,
            st.wx + dirX * 1.1,
            st.wz + dirZ * 1.1,
            0.56
          );
          st.wx = push.wx;
          st.wz = push.wz;
          st.stunTimer = Math.max(st.stunTimer, 0.35);
        }
      }
    }
  }
  if (world.boss && world.boss.active && !world.boss.defeated) {
    const bd = Math.hypot(world.boss.wx - p.wx, world.boss.wz - p.wz);
    if (bd <= meleeReach + 1.1) {
      applyDamageToBoss(world, baseDamage, baseArmorDmg, elem, critMult > 1);
    }
  }

  // 2. Character-distinct Projectile Volley (+ Tri-Ricochet & Piercing Crescent boons)
  const projKind: CombatProjectile["kind"] =
    world.characterArchetype === "trap_master"
      ? "kunai_bomb"
      : world.characterArchetype === "frost_weaver"
        ? "frost_star"
        : world.characterArchetype === "inferno_striker"
          ? "flame_wave"
          : world.characterArchetype === "vajra_breaker"
            ? "vajra_shock"
            : world.characterArchetype === "dragon_summoner"
              ? "jade_bolt"
              : "slash_arc";

  const accentHex =
    elem === "fire"
      ? "#f97316"
      : elem === "frost"
        ? "#67e8f9"
        : elem === "wyrm"
          ? "#facc15"
          : elem === "shadow"
            ? "#c084fc"
            : "#38bdf8";

  const fanCount =
    (world.characterArchetype === "dragon_summoner" ? 3 : 1) + ricochetStacks * 2;
  const spreadStep = 0.22;
  const baseAngle = Math.atan2(dirZ, dirX);

  for (let i = 0; i < fanCount; i++) {
    const offsetIdx = i - (fanCount - 1) * 0.5;
    const angle = baseAngle + offsetIdx * spreadStep;
    const pSpeed = projKind === "frost_star" ? 18 : projKind === "flame_wave" ? 14 : 16;
    world.nextEntitySeq += 1;
    world.projectiles.push({
      id: world.nextEntitySeq,
      owner: "player",
      kind: projKind,
      wx: p.wx + Math.cos(angle) * 0.6,
      wz: p.wz + Math.sin(angle) * 0.6,
      vx: Math.cos(angle) * pSpeed,
      vz: Math.sin(angle) * pSpeed,
      radius: projKind === "flame_wave" ? 1.1 : 0.75,
      damage: Math.round(baseDamage * (i === Math.floor(fanCount / 2) ? 0.85 : 0.65)),
      armorDamage: Math.round(baseArmorDmg * 0.7),
      ttl: 0.95 + pierceStacks * 0.35,
      maxTtl: 0.95 + pierceStacks * 0.35,
      pierceLeft:
        (world.characterArchetype === "frost_weaver" ? 2 : 0) + pierceStacks * 4,
      bouncesLeft: ricochetStacks > 0 ? 2 : 0,
      element: elem,
      accentHex,
      hitIds: [],
    });
  }

  // Trap Master plants an automatic Proximity Spirit Mine every 2nd attack!
  if (world.characterArchetype === "trap_master" && world.attackComboStep % 2 === 0) {
    world.nextEntitySeq += 1;
    world.traps.push({
      id: world.nextEntitySeq,
      kind: "proximity_mine",
      wx: p.wx - dirX * 0.5,
      wz: p.wz - dirZ * 0.5,
      radius: 3.4,
      damage: Math.round(baseDamage * 1.4),
      ttl: 12,
      maxTtl: 12,
      armTimer: 0.35,
      detonated: false,
      accentHex: "#facc15",
    });
  }

  addResonance(world, 6);
  return true;
}

function stepActionCombat(
  world: MazeFloorWorld,
  sanctum: SanctumSaveData,
  dt: number,
  events: MazeTickEvents,
  rng: () => number
): void {
  const p = world.player;
  if (world.attackCooldown > 0) {
    world.attackCooldown = Math.max(0, world.attackCooldown - dt);
  }

  // 1. Update floating Damage popups & hit flashes
  for (const st of world.stalkers) {
    if (st.hitFlash > 0) st.hitFlash = Math.max(0, st.hitFlash - dt);
    if (st.chillTimer > 0) st.chillTimer = Math.max(0, st.chillTimer - dt);
    if (st.burnTimer > 0 && st.hp > 0) {
      st.burnTimer = Math.max(0, st.burnTimer - dt);
      st.burnTickTimer += dt;
      if (st.burnTickTimer >= 0.65) {
        st.burnTickTimer = 0;
        const burnDmg = 10 + (world.activeBoons["ember_blade"] ?? 0) * 6;
        st.hp = Math.max(0, st.hp - burnDmg);
        spawnDamagePopup(world, st.wx, st.wz, burnDmg, "fire");
        if (st.hp <= 0) handleStalkerDeath(world, st, events, rng);
      }
    }
  }
  for (let i = world.damageEvents.length - 1; i >= 0; i--) {
    world.damageEvents[i].ttl -= dt;
    if (world.damageEvents[i].ttl <= 0) world.damageEvents.splice(i, 1);
  }

  // 2. Orbiting Wyrm Blades Boon
  const orbitStacks = world.activeBoons["spirit_orbit"] ?? 0;
  if (orbitStacks > 0) {
    const wyrmThunder =
      (world.activeBoons["chain_thunder"] ?? 0) > 0 ||
      (world.activeBoons["tri_ricochet"] ?? 0) > 0;
    world.orbitAngle += dt * (wyrmThunder ? 6.0 : 3.6);
    const bladeCount = 1 + orbitStacks;
    for (let b = 0; b < bladeCount; b++) {
      const a = world.orbitAngle + (b / bladeCount) * Math.PI * 2;
      const bx = p.wx + Math.cos(a) * 2.25;
      const bz = p.wz + Math.sin(a) * 2.25;
      for (const st of world.stalkers) {
        if (st.hp <= 0) continue;
        if (Math.hypot(st.wx - bx, st.wz - bz) < 1.15 && st.hitFlash <= 0) {
          applyDamageToStalker(world, st, 22 + orbitStacks * 8, "wyrm", false, events, rng);
        }
      }
      if (world.boss && world.boss.active && !world.boss.defeated) {
        if (
          Math.hypot(world.boss.wx - bx, world.boss.wz - bz) < 1.65 &&
          world.boss.hitFlash <= 0
        ) {
          applyDamageToBoss(world, 22 + orbitStacks * 8, 16, "wyrm", false, events);
        }
      }
    }
  }

  // 3. Auto-Dragon Turret (Miko Hana innate OR dragon_overdrive boon)
  const turretStacks = world.activeBoons["dragon_overdrive"] ?? 0;
  if (world.characterArchetype === "dragon_summoner" || turretStacks > 0) {
    world.dragonTurretCooldown -= dt;
    if (world.dragonTurretCooldown <= 0) {
      const wyrmThunder = (world.activeBoons["chain_thunder"] ?? 0) > 0;
      world.dragonTurretCooldown =
        Math.max(0.32, 0.95 - turretStacks * 0.16) * (wyrmThunder ? 0.55 : 1.0);
      // Find nearest alive stalker or active boss within 18m
      let targetX: number | null = null;
      let targetZ: number | null = null;
      let bestDist = 18.0;
      if (world.boss && world.boss.active && !world.boss.defeated) {
        const bd = Math.hypot(world.boss.wx - p.wx, world.boss.wz - p.wz);
        if (bd < bestDist) {
          bestDist = bd;
          targetX = world.boss.wx;
          targetZ = world.boss.wz;
        }
      }
      for (const st of world.stalkers) {
        if (st.hp <= 0) continue;
        const d = Math.hypot(st.wx - p.wx, st.wz - p.wz);
        if (d < bestDist) {
          bestDist = d;
          targetX = st.wx;
          targetZ = st.wz;
        }
      }
      if (targetX !== null && targetZ !== null) {
        const dx = targetX - p.wx;
        const dz = targetZ - p.wz;
        const dist = Math.max(0.1, Math.hypot(dx, dz));
        world.nextEntitySeq += 1;
        world.projectiles.push({
          id: world.nextEntitySeq,
          owner: "dragon",
          kind: "jade_bolt",
          wx: p.wx,
          wz: p.wz,
          vx: (dx / dist) * 15,
          vz: (dz / dist) * 15,
          radius: 0.7,
          damage: 24 + turretStacks * 14,
          armorDamage: 14,
          ttl: 1.2,
          maxTtl: 1.2,
          pierceLeft: 0,
          bouncesLeft: 0,
          element: "wyrm",
          accentHex: "#10b981",
          hitIds: [],
        });
      }
    }
  }

  // 4. Permafrost Pulse Aura Boon
  const frostAuraStacks = world.activeBoons["frost_nova_aura"] ?? 0;
  if (frostAuraStacks > 0) {
    world.frostAuraTimer -= dt;
    if (world.frostAuraTimer <= 0) {
      world.frostAuraTimer = Math.max(1.8, 3.5 - frostAuraStacks * 0.4);
      const r = 6.2 + frostAuraStacks * 1.1;
      for (const st of world.stalkers) {
        if (st.hp <= 0) continue;
        if (Math.hypot(st.wx - p.wx, st.wz - p.wz) <= r) {
          st.state = "frozen";
          st.stunTimer = Math.max(st.stunTimer, 1.4);
          applyDamageToStalker(world, st, 18 + frostAuraStacks * 8, "frost", false, events, rng);
        }
      }
    }
  }

  // 5. Step Projectiles
  for (let i = world.projectiles.length - 1; i >= 0; i--) {
    const proj = world.projectiles[i];
    proj.ttl -= dt;
    if (proj.ttl <= 0) {
      world.projectiles.splice(i, 1);
      continue;
    }
    const nx = proj.wx + proj.vx * dt;
    const nz = proj.wz + proj.vz * dt;
    const cell = worldToCell(nx, nz, world.gridSize, world.tileSize);
    if (isWallCell(world.grid, cell.x, cell.z)) {
      if (proj.bouncesLeft > 0) {
        proj.bouncesLeft -= 1;
        const prevCell = worldToCell(proj.wx, proj.wz, world.gridSize, world.tileSize);
        if (prevCell.x !== cell.x) proj.vx *= -1;
        if (prevCell.z !== cell.z) proj.vz *= -1;
      } else {
        world.projectiles.splice(i, 1);
        continue;
      }
    } else {
      proj.wx = nx;
      proj.wz = nz;
    }

    if (proj.owner === "enemy") {
      if (
        p.invulnTimer <= 0 &&
        p.stealthVeilTimer <= 0 &&
        Math.hypot(proj.wx - p.wx, proj.wz - p.wz) < proj.radius + 0.55
      ) {
        world.projectiles.splice(i, 1);
        if (p.talismans > 0) {
          p.talismans -= 1;
          p.invulnTimer = 2.4;
          world.lastHitFlash = 0.4;
          events.talismanBlocked = true;
          pushBanner(world, "msgTalismanSaved", "warn", 2.6);
        } else {
          world.caughtBy = "boss";
          events.playerCaught = true;
          return;
        }
      }
      continue;
    }

    let consumed = false;
    for (const st of world.stalkers) {
      if (st.hp <= 0 || proj.hitIds.includes(st.id)) continue;
      if (Math.hypot(st.wx - proj.wx, st.wz - proj.wz) <= proj.radius + 0.72) {
        proj.hitIds.push(st.id);
        applyDamageToStalker(world, st, proj.damage, proj.element, false, events, rng);
        if (proj.kind === "kunai_bomb") {
          for (const extra of world.stalkers) {
            if (extra.id !== st.id && extra.hp > 0 && Math.hypot(extra.wx - proj.wx, extra.wz - proj.wz) <= 3.0) {
              applyDamageToStalker(world, extra, proj.damage * 0.65, "fire", false, events, rng);
            }
          }
        }
        if (proj.pierceLeft > 0) {
          proj.pierceLeft -= 1;
        } else {
          consumed = true;
          break;
        }
      }
    }
    if (
      !consumed &&
      world.boss &&
      world.boss.active &&
      !world.boss.defeated &&
      !proj.hitIds.includes("boss") &&
      Math.hypot(world.boss.wx - proj.wx, world.boss.wz - proj.wz) <= proj.radius + 1.35
    ) {
      proj.hitIds.push("boss");
      applyDamageToBoss(world, proj.damage, proj.armorDamage, proj.element, false, events);
      if (proj.pierceLeft > 0) proj.pierceLeft -= 1;
      else consumed = true;
    }
    if (consumed) {
      world.projectiles.splice(i, 1);
    }
  }

  // 6. Step Traps (Dash Bombs, Proximity Mines, Shadow Clones, Steam Vortex)
  for (let i = world.traps.length - 1; i >= 0; i--) {
    const trap = world.traps[i];
    trap.ttl -= dt;
    if (trap.kind === "steam_vortex") {
      trap.armTimer -= dt;
      if (trap.armTimer <= 0) {
        trap.armTimer = 0.45;
        for (const st of world.stalkers) {
          if (st.hp > 0 && Math.hypot(st.wx - trap.wx, st.wz - trap.wz) <= trap.radius) {
            applyDamageToStalker(world, st, trap.damage * 0.45, "wyrm", false, events, rng);
          }
        }
        if (
          world.boss &&
          world.boss.active &&
          !world.boss.defeated &&
          Math.hypot(world.boss.wx - trap.wx, world.boss.wz - trap.wz) <= trap.radius + 1.0
        ) {
          applyDamageToBoss(world, trap.damage * 0.45, 18, "wyrm", false, events);
        }
      }
    } else if (trap.kind === "shadow_clone") {
      // Taunt nearby stalkers toward clone
      for (const st of world.stalkers) {
        if (st.hp > 0 && Math.hypot(st.wx - trap.wx, st.wz - trap.wz) <= 10) {
          st.targetWx = trap.wx;
          st.targetWz = trap.wz;
          st.state = "investigate";
        }
      }
      if (trap.ttl <= 0 && !trap.detonated) {
        trap.detonated = true;
        for (const st of world.stalkers) {
          if (st.hp > 0 && Math.hypot(st.wx - trap.wx, st.wz - trap.wz) <= trap.radius) {
            applyDamageToStalker(world, st, trap.damage, "shadow", true, events, rng);
          }
        }
        if (world.boss && world.boss.active && !world.boss.defeated && Math.hypot(world.boss.wx - trap.wx, world.boss.wz - trap.wz) <= trap.radius + 1.2) {
          applyDamageToBoss(world, trap.damage, 28, "shadow", true, events);
        }
      }
    } else if (trap.kind === "proximity_mine" || trap.kind === "dash_bomb") {
      trap.armTimer = Math.max(0, trap.armTimer - dt);
      const triggered =
        trap.kind === "dash_bomb"
          ? trap.ttl <= 0
          : trap.armTimer <= 0 &&
            (world.stalkers.some((s) => s.hp > 0 && Math.hypot(s.wx - trap.wx, s.wz - trap.wz) < 1.9) ||
              (world.boss?.active && Math.hypot(world.boss.wx - trap.wx, world.boss.wz - trap.wz) < 2.2));
      if (triggered && !trap.detonated) {
        trap.detonated = true;
        trap.ttl = 0;
        for (const st of world.stalkers) {
          if (st.hp > 0 && Math.hypot(st.wx - trap.wx, st.wz - trap.wz) <= trap.radius) {
            applyDamageToStalker(world, st, trap.damage, "fire", false, events, rng);
            st.stunTimer = Math.max(st.stunTimer, 0.8);
          }
        }
        if (world.boss && world.boss.active && !world.boss.defeated && Math.hypot(world.boss.wx - trap.wx, world.boss.wz - trap.wz) <= trap.radius + 1.2) {
          applyDamageToBoss(world, trap.damage, 34, "fire", false, events);
        }
      }
    }

    if (trap.ttl <= 0 || trap.detonated) {
      world.traps.splice(i, 1);
    }
  }

  // 7. Step Red Ground Telegraphs (Dodgeable Danger Circles!)
  for (let i = world.telegraphs.length - 1; i >= 0; i--) {
    const tel = world.telegraphs[i];
    tel.timer += dt;
    if (tel.timer >= tel.duration && !tel.triggered) {
      tel.triggered = true;
      const distP = Math.hypot(p.wx - tel.wx, p.wz - tel.wz);
      if (distP <= tel.radius && p.invulnTimer <= 0 && p.stealthVeilTimer <= 0) {
        if (p.talismans > 0) {
          p.talismans -= 1;
          p.invulnTimer = 2.6;
          world.lastHitFlash = 0.5;
          events.talismanBlocked = true;
          pushBanner(world, "msgTalismanSaved", "warn", 2.8);
        } else {
          world.lastHitFlash = 0.6;
          world.caughtBy = tel.sourceName;
          events.playerCaught = true;
          return;
        }
      }
      world.telegraphs.splice(i, 1);
    }
  }

  // 8. Magnetic Loot Orbs
  const magnetStacks = world.activeBoons["vampiric_magnet"] ?? 0;
  const magnetRadius = 5.5 * (1 + magnetStacks);
  for (let i = world.lootOrbs.length - 1; i >= 0; i--) {
    const orb = world.lootOrbs[i];
    orb.ttl -= dt;
    if (orb.ttl <= 0) {
      world.lootOrbs.splice(i, 1);
      continue;
    }
    const dx = p.wx - orb.wx;
    const dz = p.wz - orb.wz;
    const dist = Math.hypot(dx, dz);
    if (dist <= magnetRadius || orb.magnetized) {
      orb.magnetized = true;
      const pullSpeed = 12.5 + magnetStacks * 3;
      if (dist > 0.1) {
        orb.wx += (dx / dist) * Math.min(dist, pullSpeed * dt);
        orb.wz += (dz / dist) * Math.min(dist, pullSpeed * dt);
      }
    }
    if (Math.hypot(p.wx - orb.wx, p.wz - orb.wz) < 1.15) {
      events.orbCollected += 1;
      world.orbPickupCount += 1;
      if (orb.kind === "gold") {
        world.runGold += orb.value;
        world.score += orb.value;
      } else if (orb.kind === "healing") {
        p.oil = Math.min(100, p.oil + 14);
        p.stamina = Math.min(100, p.stamina + 16);
      } else {
        addResonance(world, 8);
        world.score += orb.value;
      }
      if (magnetStacks > 0 && world.orbPickupCount % 4 === 0) {
        p.oil = Math.min(100, p.oil + 12);
        world.warpBoostTimer = Math.max(world.warpBoostTimer, 1.5);
      }
      world.lootOrbs.splice(i, 1);
    }
  }

  // 9. Treasure Chests (especially Greed Vault!)
  for (const chest of world.chests) {
    if (chest.opened) continue;
    if (Math.hypot(chest.wx - p.wx, chest.wz - p.wz) < 1.55) {
      chest.opened = true;
      events.chestOpened = true;
      world.greedChestsOpened += 1;
      world.runGold += 85 + world.greedChestsOpened * 35;
      world.score += 180 + world.greedChestsOpened * 75;
      p.oil = Math.min(100, p.oil + 25);

      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        world.nextEntitySeq += 1;
        world.lootOrbs.push({
          id: world.nextEntitySeq,
          kind: i % 2 === 0 ? "gold" : "spirit",
          wx: chest.wx + Math.cos(a) * 1.1,
          wz: chest.wz + Math.sin(a) * 1.1,
          value: 35,
          ttl: 28,
          magnetized: true,
        });
      }

      if (!world.pendingBoonDraft) {
        world.pendingBoonDraft = rollRogueliteBoonChoices(world.activeBoons, rng);
        events.boonDraftTriggered = true;
      }

      if (world.floorMode === "greed_vault") {
        world.greedStacks += 1;
        for (const st of world.stalkers) {
          if (st.hp <= 0) continue;
          st.state = "hunt";
          st.targetWx = p.wx;
          st.targetWz = p.wz;
          st.loseTargetTimer = 6.0;
        }
      }
    }
  }

  // 10. Distinct Floor Mode Logic (Survival 40s, Collapse Chase 35s, Real-Time 3D Boss)
  if (world.floorMode === "survival_arena" && !world.isCrimsonPhase) {
    world.survivalTimer = Math.max(0, world.survivalTimer - dt);
    const waveSlot = Math.floor((world.survivalTotal - world.survivalTimer) / 9.5);
    if (waveSlot > world.survivalWaveIdx && world.stalkers.filter((s) => s.hp > 0).length < 6) {
      world.survivalWaveIdx = waveSlot;
      const angle = rng() * Math.PI * 2;
      const sx = p.wx + Math.cos(angle) * 8.5;
      const sz = p.wz + Math.sin(angle) * 8.5;
      const cell = worldToCell(sx, sz, world.gridSize, world.tileSize);
      const safePos = isWallCell(world.grid, cell.x, cell.z)
        ? cellToWorld(world.centerCell.x, world.centerCell.z, world.gridSize, world.tileSize)
        : { wx: sx, wz: sz };
      const maxHp = Math.round(75 + world.floor * 20);
      world.stalkers.push({
        id: `wave-${waveSlot}-${Math.floor(rng() * 999)}`,
        role: waveSlot % 2 === 0 ? "blind_oni" : "shrine_witch",
        wx: safePos.wx,
        wz: safePos.wz,
        yaw: 0,
        speed: 3.65,
        state: "hunt",
        targetWx: p.wx,
        targetWz: p.wz,
        patrolCell: world.centerCell,
        loseTargetTimer: 8,
        antiStuckTimer: 0,
        lastProgressX: safePos.wx,
        lastProgressZ: safePos.wz,
        stunTimer: 0,
        curseExposeTimer: 0,
        attackTelegraphTimer: 0,
        alertPulse: 1,
        hp: maxHp,
        maxHp,
        burnTimer: 0,
        burnTickTimer: 0,
        chillTimer: 0,
        hitFlash: 0,
      });
    }
    if (world.survivalTimer <= 0) {
      world.isCrimsonPhase = true;
      pushBanner(world, "msgCrimsonOpen", "good", 4.5);
    }
  } else if (world.floorMode === "collapse_chase") {
    world.collapseTimer = Math.max(0, world.collapseTimer - dt);
    world.collapseProgress = 1 - world.collapseTimer / Math.max(1, world.collapseTotal);
    const halfWorld = ((world.gridSize - 1) * 0.5) * world.tileSize;
    const collapseLineZ = halfWorld - world.collapseProgress * (halfWorld * 1.9);
    if (p.wz > collapseLineZ && world.collapseProgress > 0.12 && p.invulnTimer <= 0) {
      // Collapse encroaching behind player deals warning strike
      if (p.talismans > 0) {
        p.talismans -= 1;
        p.invulnTimer = 2.6;
        p.wz -= 3.2;
        events.talismanBlocked = true;
        pushBanner(world, "msgTalismanSaved", "warn", 2.5);
      } else {
        world.caughtBy = "collapse_void";
        events.playerCaught = true;
        return;
      }
    }
  }

  // 11. Step Real-Time 3D Boss AI & Red Ground Telegraphs
  const boss = world.boss;
  if (boss && boss.active && !boss.defeated) {
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    if (boss.staggerTimer > 0) {
      boss.staggerTimer = Math.max(0, boss.staggerTimer - dt);
      if (boss.staggerTimer <= 0 && boss.armor <= 0) {
        boss.armor = boss.maxArmor; // Recover armor after Stagger window
      }
      return;
    }

    const dx = p.wx - boss.wx;
    const dz = p.wz - boss.wz;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.2) {
      boss.yaw = Math.atan2(-dx, -dz);
    }

    if (boss.chargeActiveTimer > 0) {
      boss.chargeActiveTimer = Math.max(0, boss.chargeActiveTimer - dt);
      const cdx = boss.chargeTargetWx - boss.wx;
      const cdz = boss.chargeTargetWz - boss.wz;
      const cd = Math.hypot(cdx, cdz);
      if (cd > 0.35) {
        const step = resolveGridCircleCollision(
          world.grid,
          world.tileSize,
          boss.wx + (cdx / cd) * 11.5 * dt,
          boss.wz + (cdz / cd) * 11.5 * dt,
          1.0
        );
        boss.wx = step.wx;
        boss.wz = step.wz;
      }
    } else if (dist > 2.6) {
      const bossMove = boss.enraged ? 3.4 : 2.75;
      const step = resolveGridCircleCollision(
        world.grid,
        world.tileSize,
        boss.wx + (dx / dist) * bossMove * dt,
        boss.wz + (dz / dist) * bossMove * dt,
        1.0
      );
      boss.wx = step.wx;
      boss.wz = step.wz;
    }

    boss.patternCooldown -= dt;
    if (boss.patternCooldown <= 0) {
      boss.patternCooldown = boss.enraged ? 2.1 : 2.7;
      boss.patternIndex = (boss.patternIndex + 1) % 3;

      if (boss.patternIndex === 0) {
        // Pattern 1: Crimson Ground Slam Ring
        world.nextEntitySeq += 1;
        world.telegraphs.push({
          id: world.nextEntitySeq,
          kind: "slam",
          wx: p.wx,
          wz: p.wz,
          radius: 3.8,
          timer: 0,
          duration: 1.15,
          damage: 1,
          sourceName: boss.name,
          triggered: false,
        });
      } else if (boss.patternIndex === 1) {
        // Pattern 2: Meteor Barrage (3 crimson circles around arena)
        for (let m = 0; m < 3; m++) {
          const ang = (m / 3) * Math.PI * 2 + rng() * 0.8;
          const off = m === 0 ? 0.4 : 3.2;
          world.nextEntitySeq += 1;
          world.telegraphs.push({
            id: world.nextEntitySeq,
            kind: "meteor",
            wx: p.wx + Math.cos(ang) * off,
            wz: p.wz + Math.sin(ang) * off,
            radius: 2.7,
            timer: 0,
            duration: 1.25,
            damage: 1,
            sourceName: boss.name,
            triggered: false,
          });
        }
      } else {
        // Pattern 3: Bull Charge Telegraph + Ring of Fire Orbs
        boss.chargeTargetWx = p.wx;
        boss.chargeTargetWz = p.wz;
        boss.chargeActiveTimer = 0.75;
        world.nextEntitySeq += 1;
        world.telegraphs.push({
          id: world.nextEntitySeq,
          kind: "charge_line",
          wx: p.wx,
          wz: p.wz,
          radius: 3.1,
          timer: 0,
          duration: 0.95,
          damage: 1,
          sourceName: boss.name,
          triggered: false,
        });
      }
    }
  }
}

export function getFloorModeLabel(
  mode: FloorMode,
  lang: AppLanguage
): string {
  return FLOOR_MODE_SPECS[mode].name[lang];
}
