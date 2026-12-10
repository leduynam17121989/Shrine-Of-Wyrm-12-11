import test from "node:test";
import assert from "node:assert/strict";
import { AMBIENT_TRACKS } from "./shrineAudio";
import { getDragonSpriteUrl, getEggSpriteUrl } from "./shrineDragonSprites";
import {
  ALTAR_SPECS,
  BLOODMOON_OATHS,
  CHAPTER_LORE_CHRONICLES,
  DRAGON_EGG_SPECIES,
  SCORE_TO_BATTLE_PACK_COST,
  SCORE_TO_EGG_COST,
  ascendEquippedWithPoints,
  buyBattlePackWithPoints,
  checkBiomeClanSynergy,
  computeDualDragonCombo,
  computeFusionPreview,
  exchangePointsForEgg,
  getBiomePhysicsRule,
  getBossTraitForArchetype,
  getDragonEvolutionTier,
  getMazeBiomeForFloor,
  getMazeCardUpgradeCost,
  getScoreAscensionCost,
  loadSanctumSave,
  performEggFusion,
  resolveMazeBlueprint,
  toggleEquipMazeCard,
  upgradeMazeCard,
} from "./shrineProgression";
import {
  COMBAT_SKILLS_100,
  PLAYABLE_CHARACTERS,
  SHRINE_ITEMS_CATALOG,
  buyConsumableWithPoints,
  equipCharacter,
  getCombatSkillLevel,
  getFloorComicEpisode,
  toggleEquipCombatSkill,
  toggleEquipRelic,
  unlockCharacterWithPoints,
  unlockCombatSkillWithPoints,
  unlockOrUpgradeRelic,
  upgradeCharacterWithEggs,
  upgradeCombatSkillWithEggs,
} from "./shrineSkillsCatalog";
import {
  FLOOR_MODE_ORDER,
  computeActiveSynergies,
  getCharacterCombatArchetype,
  getFloorModeForFloor,
  rollRogueliteBoonChoices,
} from "./shrineRoguelite";
import {
  applyAdRewardInWorld,
  cellToWorld,
  createBossDuelState,
  createMazeFloorWorld,
  findShortestPath,
  initializeFloorModeState,
  pickRogueliteBoon,
  resolveAltarChoice,
  reviveMazePlayer,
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
} from "./shrineMazeEngine";

function makeCleanSanctum() {
  return loadSanctumSave();
}

test("Odd-parity maze carver builds BFS-reachable paths across auto, medium_51, and mega_100 modes", () => {
  const modes = ["auto", "medium_51", "mega_100"] as const;
  for (const mode of modes) {
    const world = createMazeFloorWorld(
      2,
      makeCleanSanctum(),
      { mazeSizeMode: mode, difficultyScale: 1 },
      0,
      2 * 997
    );
    assert.equal(world.gridSize % 2, 1, `Maze ${mode} must be odd parity`);
    if (mode === "medium_51") assert.ok(world.gridSize >= 31 && world.gridSize <= 51);
    if (mode === "mega_100") assert.ok(world.gridSize >= 55 && world.gridSize <= 101);
    assert.equal(world.grid[world.centerCell.z][world.centerCell.x], 0);

    for (const seal of world.seals) {
      const path = findShortestPath(world.grid, world.centerCell, seal.cell);
      assert.ok(path && path.length >= 2, `Seal ${seal.id} reachable in ${mode}`);
    }
    for (const gate of world.gates) {
      const path = findShortestPath(world.grid, world.centerCell, gate.cell);
      assert.ok(path && path.length >= 2, `Gate ${gate.id} reachable in ${mode}`);
    }
  }
});

test("Timed Blue Seal channeling breaks seals cleanly, unlocks Bloodmoon Phase, and allows True Gate exit", () => {
  const sanctum = makeCleanSanctum();
  const world = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 555);
  const trueGate = world.gates.find((g) => g.isTrueGate)!;

  world.player.wx = trueGate.wx;
  world.player.wz = trueGate.wz;
  const early = stepMazeFloorWorld(
    world,
    { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
    sanctum,
    0.03
  );
  assert.equal(early.enteredTrueGate, false);
  assert.equal(early.needMoreSeals, true);

  for (const seal of world.seals) {
    world.player.wx = seal.wx;
    world.player.wz = seal.wz;
    for (let t = 0; t < 20 && !seal.collected; t++) {
      stepMazeFloorWorld(
        world,
        { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
        sanctum,
        0.04
      );
    }
    assert.equal(seal.collected, true, `Seal ${seal.id} should shatter after channeling`);
  }
  assert.equal(world.isCrimsonPhase, true);

  world.player.wx = trueGate.wx;
  world.player.wz = trueGate.wz;
  const exit = stepMazeFloorWorld(
    world,
    { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
    sanctum,
    0.03
  );
  assert.equal(exit.enteredTrueGate, true);
});

test("Floor Egg 1/1 quota converts extra eggs to Talisman & Score, and Talisman Shield + Unlimited Revive protect player", () => {
  const sanctum = makeCleanSanctum();
  const world = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 1234);

  const eggs = world.pickups.filter((p) => p.kind === "dragon_egg");
  assert.equal(eggs.length, 2, "Floor spawns 2 regular Dragon Eggs plus 1 Bloodmoon Egg");

  const startTalismans = world.player.talismans;
  world.player.wx = eggs[0].wx;
  world.player.wz = eggs[0].wz;
  const e1 = stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.03);
  assert.equal(e1.pickedFirstEgg, true);
  assert.equal(world.floorEggCollected, true);
  assert.equal(world.bounty.completed, true, "Floor 1 hatch_egg bounty must complete on 1/1 egg");

  world.player.wx = eggs[1].wx;
  world.player.wz = eggs[1].wz;
  const e2 = stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.03);
  assert.equal(e2.pickedExtraEgg, true);
  assert.equal(world.player.talismans, startTalismans + 1);

  const oni = world.stalkers.find((s) => s.role === "blind_oni")!;
  world.player.talismans = 1;
  world.player.invulnTimer = 0;
  oni.wx = world.player.wx + 0.4;
  oni.wz = world.player.wz;
  let blocked = false;
  for (let i = 0; i < 16 && !blocked; i++) {
    const res = stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.04);
    if (res.talismanBlocked) blocked = true;
  }
  assert.equal(blocked, true, "Talisman shield should shatter before player is caught");
  assert.equal(world.player.talismans, 0);
  assert.ok(world.player.invulnTimer > 2.0);

  world.player.invulnTimer = 0;
  oni.stunTimer = 0;
  oni.wx = world.player.wx + 0.4;
  oni.wz = world.player.wz;
  let caught = false;
  for (let i = 0; i < 16 && !caught; i++) {
    const res = stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.04);
    if (res.playerCaught) caught = true;
  }
  assert.equal(caught, true);

  reviveMazePlayer(world);
  assert.equal(world.caughtBy, null);
  assert.equal(world.revivesUsedThisRun, 1);
  assert.equal(world.adsWatchedThisRun, 1);
  assert.ok(world.player.invulnTimer >= 4.0);
});

test("HIDE stealth forces Blind Oni aggro drop, and Boss Duel reflects Time, Ads Watched, and Floor Egg modifiers", () => {
  const sanctum = makeCleanSanctum();
  const world = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 12345);
  const oni = world.stalkers.find((s) => s.role === "blind_oni")!;
  oni.wx = world.player.wx + 2.5;
  oni.wz = world.player.wz;
  stepMazeFloorWorld(world, { moveX: 1, moveZ: 0, wantRun: true, wantHide: false }, sanctum, 0.04);
  assert.equal(oni.state, "hunt");

  for (let i = 0; i < 45; i++) {
    stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: true }, sanctum, 0.04);
  }
  assert.equal(oni.state, "patrol");

  assert.equal(getDragonEvolutionTier(1), 1);
  assert.equal(getDragonEvolutionTier(9), 9);
  assert.equal(getDragonEvolutionTier(10), 10);

  world.floorElapsedSec = 30;
  const duelEnraged = createBossDuelState(world, sanctum, "vi");
  assert.equal(duelEnraged.timeVerdict, "fast");
  assert.equal(duelEnraged.adVerdict, "none");
  assert.equal(duelEnraged.adMultiplier, 1.44);

  applyAdRewardInWorld(world, "battery");
  applyAdRewardInWorld(world, "radar");
  applyAdRewardInWorld(world, "double_clear");
  world.floorEggCollected = true;
  const duelWeakened = createBossDuelState(world, sanctum, "vi");
  assert.equal(duelWeakened.adVerdict, "many");
  assert.equal(duelWeakened.adMultiplier, 0.52);
  assert.ok(duelWeakened.bossMaxHp < duelEnraged.bossMaxHp);
  assert.ok(duelWeakened.dragonAtk > duelEnraged.dragonAtk);

  for (let i = 0; i < 80 && duelWeakened.status === "fighting"; i++) {
    stepBossDuel(duelWeakened, 0.05);
    if (duelWeakened.strikeCooldown <= 0) triggerBossStrike(duelWeakened);
  }
  assert.equal(duelWeakened.status, "won");
  assert.equal(duelWeakened.starAwarded, true);
  assert.equal(duelWeakened.dragonStarAfter, duelWeakened.dragonStarBefore + 1);
});

test("Active Dragon Skill and Floor 2 accept_altar bounty work cleanly", () => {
  const sanctum = makeCleanSanctum();
  sanctum.equippedSpeciesId = "bloodmoon_wyvern";
  const world = createMazeFloorWorld(2, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 777);

  assert.equal(triggerActiveDragonSkill(world, sanctum), true);
  assert.ok(world.eggRadarRevealedTimer > 0);
  assert.equal(triggerActiveDragonSkill(world, sanctum), false);

  const altarPickup = world.pickups.find((p) => p.kind === "altar")!;
  world.player.wx = altarPickup.wx;
  world.player.wz = altarPickup.wz;
  const step = stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.03);
  assert.equal(step.altarOpened, true);
  assert.ok(world.activeAltar !== null);
  resolveAltarChoice(world, true, sanctum);
  assert.equal(world.activeAltar, null);
  assert.equal(world.bounty.completed, true, "Floor 2 accept_altar bounty completes on accept");
});

test("100 Dragon Egg Species, 10 distinct Star visuals, Egg Fusion (Cross-Breed & Ascension), and 100 Maze Biomes", () => {
  assert.equal(DRAGON_EGG_SPECIES.length, 100);
  const spriteSet = new Set<string>();
  for (let s = 1; s <= 10; s++) {
    spriteSet.add(getDragonSpriteUrl("ember_wyrm", s));
  }
  assert.equal(spriteSet.size, 10, "Every star 1★..10★ must render a distinct Dragon evolution visual");

  const eggSpriteA = getEggSpriteUrl("ember_wyrm");
  const eggSpriteB = getEggSpriteUrl("wyrm_050");
  assert.notEqual(eggSpriteA, eggSpriteB, "Different Dragon Eggs must have distinct artwork");

  const biomeNames = new Set<string>();
  for (let f = 1; f <= 100; f++) {
    biomeNames.add(getMazeBiomeForFloor(f).name.vi);
  }
  assert.equal(biomeNames.size, 100, "Floors 1..100 must yield 100 unique maze biome combinations");

  // Same-species Star Ascension Fusion
  const baseSanctum = makeCleanSanctum();
  const ascPreview = computeFusionPreview("ember_wyrm", "ember_wyrm", baseSanctum);
  assert.equal(ascPreview.valid, true);
  assert.equal(ascPreview.resultStar, 2);
  const afterAsc = performEggFusion("ember_wyrm", "ember_wyrm", baseSanctum)!;
  assert.equal(afterAsc.speciesStars.ember_wyrm, 2);
  assert.equal(afterAsc.bankedEggs, baseSanctum.bankedEggs - 1);

  // Cross-breed Synergistic Fusion unlocks new Dragon species
  const crossPreview = computeFusionPreview("ember_wyrm", "mist_serpent", afterAsc);
  assert.equal(crossPreview.valid, true);
  assert.equal(crossPreview.isNewUnlock, true);
  const afterCross = performEggFusion("ember_wyrm", "mist_serpent", afterAsc)!;
  assert.ok(afterCross.unlockedSpeciesIds.includes(crossPreview.resultSpecies.id));
  assert.equal(afterCross.equippedSpeciesId, crossPreview.resultSpecies.id);

  // Upgrades produce clear measurable gameplay improvements
  const upgraded = makeCleanSanctum();
  upgraded.upgrades.talisman = 3;
  upgraded.upgrades.ward = 4;
  upgraded.upgrades.greed = 5;
  upgraded.upgrades.stamina = 4;
  const worldZero = createMazeFloorWorld(1, baseSanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 900);
  const worldMax = createMazeFloorWorld(1, upgraded, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 900);
  assert.equal(worldMax.player.talismans, worldZero.player.talismans + 3);
  assert.equal(worldMax.totalTime, worldZero.totalTime + 48);
  const duelZero = createBossDuelState(worldZero, baseSanctum, "vi");
  const duelUp = createBossDuelState(worldMax, upgraded, "vi");
  assert.ok(duelUp.dragonAtk > duelZero.dragonAtk * 1.7);
});

test("Biome-Dragon Clan Synergy boosts skill cooldown & Boss stats, and Shadow Frost altar freezes all stalkers", () => {
  const floor1Biome = getMazeBiomeForFloor(1);
  assert.equal(floor1Biome.propStyle, "forest");
  assert.equal(checkBiomeClanSynergy("Forest", floor1Biome), true);
  assert.equal(checkBiomeClanSynergy("Mist", floor1Biome), true);
  assert.equal(checkBiomeClanSynergy("Flame", floor1Biome), false);

  const sanctumNoSyn = makeCleanSanctum();
  sanctumNoSyn.equippedSpeciesId = "bloodmoon_wyvern";
  const worldNoSyn = createMazeFloorWorld(1, sanctumNoSyn, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 888);
  assert.equal(worldNoSyn.biomeSynergyActive, false);
  assert.equal(worldNoSyn.activeSkillMaxCooldown, 14);

  const sanctumSyn = makeCleanSanctum();
  sanctumSyn.equippedSpeciesId = "mist_serpent";
  const worldSyn = createMazeFloorWorld(1, sanctumSyn, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 888);
  assert.equal(worldSyn.biomeSynergyActive, true);
  assert.equal(worldSyn.activeSkillMaxCooldown, 10.5);

  const duelNoSyn = createBossDuelState(worldNoSyn, sanctumNoSyn, "vi");
  const duelSyn = createBossDuelState(worldSyn, sanctumSyn, "vi");
  assert.ok(duelSyn.dragonMaxHp > duelNoSyn.dragonMaxHp);
  assert.ok(duelSyn.dragonAtk > duelNoSyn.dragonAtk);

  const sanctumWeak = makeCleanSanctum();
  sanctumWeak.equippedSpeciesId = "ember_wyrm";
  const duelWeak = createBossDuelState(worldNoSyn, sanctumWeak, "vi");
  assert.equal(duelWeak.bossTraitWeaknessHit, true);

  // Floor 5 rolls ALTAR_SPECS[4] ("shadow_frost")
  assert.equal(ALTAR_SPECS.length, 5);
  assert.equal(ALTAR_SPECS[4].id, "shadow_frost");
  const worldFrost = createMazeFloorWorld(5, sanctumSyn, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 999);
  const altarPickup = worldFrost.pickups.find((p) => p.kind === "altar")!;
  worldFrost.player.wx = altarPickup.wx;
  worldFrost.player.wz = altarPickup.wz;
  stepMazeFloorWorld(worldFrost, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctumSyn, 0.03);
  assert.equal(worldFrost.activeAltar?.id, "shadow_frost");
  resolveAltarChoice(worldFrost, true, sanctumSyn);
  assert.equal(worldFrost.activeAltar, null);
  assert.ok(worldFrost.eggRadarRevealedTimer >= 12.0);
  assert.ok(worldFrost.player.oil <= 55);
  for (const st of worldFrost.stalkers) {
    assert.equal(st.state, "frozen");
    assert.ok(st.stunTimer >= 10.0);
  }
});

test("Shrine Alcoves conceal player & recharge breath; Decoy Bell lures nearby Oni/Witch within 22m", () => {
  const sanctum = makeCleanSanctum();
  const world = createMazeFloorWorld(2, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 2026);
  assert.ok(world.alcoves.length >= 2, "Floor should generate at least 2 Shrine Alcoves");

  const alcove = world.alcoves[0];
  world.player.wx = alcove.wx;
  world.player.wz = alcove.wz;
  world.player.breath = 40;
  stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.05);
  assert.equal(world.player.inAlcove, true);
  assert.equal(world.player.isHiding, true);
  assert.ok(world.player.breath > 40, "Breath recovers faster inside an Alcove");

  const startBells = world.player.decoyBells;
  assert.equal(startBells, 1);
  const oni = world.stalkers.find((s) => s.role === "blind_oni")!;
  oni.stunTimer = 0;
  oni.wx = world.player.wx + 8;
  oni.wz = world.player.wz;
  world.player.yaw = -Math.PI / 2; // Facing +X toward decoy target

  assert.equal(triggerDecoyBell(world), true);
  assert.equal(world.player.decoyBells, 0);
  assert.ok(world.activeDecoyWave !== null);
  assert.equal(oni.state, "investigate");
  assert.equal(triggerDecoyBell(world), false, "Cannot ring when 0 decoy bells left");
});

test("Biome Physics Rules, Dual Dragon Resonance, Evo Paths, Lore Stele, and Bloodmoon Oaths apply measurably", () => {
  const riverBiome = getMazeBiomeForFloor(3);
  const riverRule = getBiomePhysicsRule(riverBiome);
  assert.equal(riverRule.id, "quiet_waters");
  assert.ok(riverRule.noiseMult < 1);

  const frostBiome = getMazeBiomeForFloor(5);
  const frostRule = getBiomePhysicsRule(frostBiome);
  assert.equal(frostRule.id, "glacial_stride");
  assert.ok(frostRule.speedMult > 1);

  const combo = computeDualDragonCombo("ember_wyrm", "mist_serpent");
  assert.ok(combo !== null);
  assert.equal(combo!.id, "vapor_veil");
  assert.ok(combo!.bonusBossAtkMult > 1);

  assert.equal(BLOODMOON_OATHS.length, 3);
  assert.equal(Object.keys(CHAPTER_LORE_CHRONICLES).length, 8);

  const sanctumGuardian = makeCleanSanctum();
  sanctumGuardian.unlockedSpeciesIds = ["ember_wyrm", "mist_serpent"];
  sanctumGuardian.subSpeciesId = "mist_serpent";
  sanctumGuardian.unlockedLoreChapters = [1, 2];
  sanctumGuardian.activeOaths = ["fragile_ward", "swift_oni"];
  sanctumGuardian.evolutionPaths = { ember_wyrm: "guardian" };

  const sanctumDestroyer: typeof sanctumGuardian = {
    ...sanctumGuardian,
    evolutionPaths: { ember_wyrm: "destroyer" },
  };

  const wGuard = createMazeFloorWorld(1, sanctumGuardian, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 314);
  assert.equal(wGuard.player.talismans, 1, "Fragile Ward oath reduces starting talismans by 1");
  assert.equal(wGuard.monsterSpeedBonus, 1.18, "Swift Oni oath boosts monster speed by 18%");
  assert.equal(wGuard.dualCombo?.id, "vapor_veil");

  // Lore Stele pickup grants loreFoundFloor
  const lorePickup = wGuard.pickups.find((pk) => pk.kind === "lore");
  assert.ok(lorePickup, "Floor spawns a Lore Stele");
  wGuard.player.wx = lorePickup!.wx;
  wGuard.player.wz = lorePickup!.wz;
  const loreStep = stepMazeFloorWorld(wGuard, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctumGuardian, 0.03);
  assert.equal(loreStep.pickedLore, true);
  assert.equal(wGuard.loreFoundFloor, true);

  const duelGuard = createBossDuelState(wGuard, sanctumGuardian, "vi");
  const duelDestr = createBossDuelState(wGuard, sanctumDestroyer, "vi");
  assert.ok(duelGuard.dragonMaxHp > duelDestr.dragonMaxHp, "Guardian Path provides higher Max HP");
  assert.ok(duelDestr.dragonAtk > duelGuard.dragonAtk, "Destroyer Path provides higher ATK");

  const traitInfo = getBossTraitForArchetype("oni", "Flame", "en");
  assert.equal(traitInfo.trait, "iron_carapace");
  assert.equal(traitInfo.isWeakHit, true);

  // Boss Heavy Charge Parry Window
  duelDestr.bossChargeTimer = 1.0;
  duelDestr.strikeCooldown = 2.0; // Should still allow Parry Counter even on burst cooldown!
  const parried = triggerBossStrike(duelDestr);
  assert.equal(parried, true);
  assert.equal(duelDestr.lastHitKind, "parry");
  assert.equal(duelDestr.parriesLanded, 1);
  assert.equal(duelDestr.bossChargeTimer, 0);
});

test("3-Skill Maze Kit (Shadow Dash [C] + Twin Wyrm Ultimate [R]) and 3-Skill Boss Duel (Parry Guard + Wyrm Ult)", () => {
  const sanctum = makeCleanSanctum();
  sanctum.unlockedSpeciesIds = ["ember_wyrm", "mist_serpent"];
  sanctum.subSpeciesId = "mist_serpent";
  const world = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 2027);

  // 1. Shadow Dash near outer wall never tunnels out of maze bounds, grants invuln, resonance, and shockwave
  const prevResonance = world.resonanceGauge;
  const prevShockSeq = world.shockwaveSeq;
  const halfExtent = ((world.gridSize - 1) * 0.5) * world.tileSize;
  const dashOk = triggerDashSkill(world, 1, 0);
  assert.equal(dashOk, true);
  assert.ok(world.player.invulnTimer >= 0.48);
  assert.ok(world.dashCooldown > 0);
  assert.ok(world.resonanceGauge > prevResonance);
  assert.equal(world.shockwaveSeq, prevShockSeq + 1);
  assert.equal(world.lastShockwaveKind, "dash");
  assert.ok(Math.abs(world.player.wx) <= halfExtent && Math.abs(world.player.wz) <= halfExtent);
  assert.equal(triggerDashSkill(world, 1, 0), false, "Dash respects cooldown");

  // Push straight against an adjacent wall cell to confirm zero wall-tunneling
  world.dashCooldown = 0;
  world.player.wx = -halfExtent + world.tileSize;
  world.player.wz = 0;
  triggerDashSkill(world, -1, 0);
  assert.ok(world.player.wx > -halfExtent - 0.1, "Dash step-sweep must stay inside maze boundary");

  // 2. Twin Wyrm Ultimate [R] requires 100% resonance, stuns nearby stalkers, clears curses, refills oil/stamina, boosts seal channeling
  assert.equal(triggerTwinWyrmUltimate(world, sanctum), false, "Ultimate blocked below 100% resonance");
  world.resonanceGauge = 100;
  world.player.witchCurseTimer = 2.0;
  world.blackoutTimer = 2.0;
  world.player.oil = 30;
  world.player.stamina = 20;
  const oni = world.stalkers.find((s) => s.role === "blind_oni")!;
  oni.wx = world.player.wx + 12;
  oni.wz = world.player.wz;
  oni.stunTimer = 0;

  assert.equal(triggerTwinWyrmUltimate(world, sanctum), true);
  assert.equal(world.resonanceGauge, 0);
  assert.equal(world.player.witchCurseTimer, 0);
  assert.equal(world.blackoutTimer, 0);
  assert.equal(world.player.oil, 55);
  assert.equal(world.player.stamina, 55);
  assert.ok(world.twinBuffTimer >= 8.0);
  assert.equal(oni.state, "stunned");
  assert.ok(oni.stunTimer >= 5.5);
  assert.equal(world.lastShockwaveKind, "ultimate");

  // Twin buff accelerates seal channeling speed (+30%)
  const sealA = world.seals[0];
  world.player.wx = sealA.wx;
  world.player.wz = sealA.wz;
  stepMazeFloorWorld(world, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.05);
  const buffedProg = sealA.progress;
  const worldPlain = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 2027);
  const sealB = worldPlain.seals[0];
  worldPlain.player.wx = sealB.wx;
  worldPlain.player.wz = sealB.wz;
  stepMazeFloorWorld(worldPlain, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.05);
  assert.ok(buffedProg > sealB.progress, "Twin Wyrm buff accelerates seal channeling");

  // 3. Boss Duel 3-skill system (Parry off-charge bash + cooldown, on-charge reflect, Wyrm Ultimate)
  const duel = createBossDuelState(world, sanctum, "vi");
  duel.bossMaxHp = 5000;
  duel.bossHp = 5000;
  duel.bossChargeTimer = 0;
  duel.parryCooldown = 0;
  assert.equal(triggerBossParry(duel), true, "Off-charge Parry performs shield bash");
  assert.equal(duel.lastHitKind, "parry_miss");
  assert.ok(duel.parryCooldown > 0);
  assert.equal(triggerBossParry(duel), false, "Off-charge Parry respects cooldown");

  // On-charge Parry reflects immediately even if shield bash cooldown was active, and charges Ult gauge
  duel.bossChargeTimer = 1.0;
  const ultBefore = duel.wyrmUltGauge;
  assert.equal(triggerBossParry(duel), true);
  assert.equal(duel.lastHitKind, "parry");
  assert.equal(duel.bossChargeTimer, 0);
  assert.equal(duel.wyrmUltGauge, Math.min(100, ultBefore + 38));

  // Wyrm Ultimate at 100% deals massive damage and heals Dragon HP
  assert.equal(triggerBossUltimate(duel), false, "Boss Ult blocked below 100%");
  duel.wyrmUltGauge = 100;
  duel.dragonHp = Math.floor(duel.dragonMaxHp * 0.5);
  const hpBeforeUlt = duel.dragonHp;
  const bossHpBeforeUlt = duel.bossHp;
  assert.equal(triggerBossUltimate(duel), true);
  assert.equal(duel.wyrmUltGauge, 0);
  assert.equal(duel.lastHitKind, "ultimate");
  assert.ok(bossHpBeforeUlt - duel.bossHp >= duel.dragonAtk * 3);
  assert.ok(duel.dragonHp > hpBeforeUlt, "Boss Ultimate heals Dragon HP");
});

test("5-Skill Maze Kit (Frost Nova [X], Spirit Flare [Z]), 5-Skill Boss Duel (Burn [Q], Guard/Heal [F]), and Spirit Points Shop", () => {
  const sanctum = makeCleanSanctum();
  sanctum.spiritPoints = 2000;
  sanctum.unlockedSpeciesIds = ["ember_wyrm", "mist_serpent"];
  sanctum.subSpeciesId = "mist_serpent";

  // 1. Starter pack spawns +1 talisman, +1 bell, 100% resonance
  const worldPack = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 4040, {
    useStarterPack: true,
  });
  const worldBase = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 4040);
  assert.equal(worldPack.resonanceGauge, 100);
  assert.equal(worldPack.player.talismans, worldBase.player.talismans + 1);
  assert.equal(worldPack.player.decoyBells, worldBase.player.decoyBells + 1);

  // 2. Frost Nova [X] consumes 15 oil, freezes nearby stalkers, sets cooldown & resonance
  worldBase.player.oil = 50;
  const oni = worldBase.stalkers.find((s) => s.role === "blind_oni")!;
  oni.wx = worldBase.player.wx + 5;
  oni.wz = worldBase.player.wz;
  oni.stunTimer = 0;
  const resBeforeFrost = worldBase.resonanceGauge;
  assert.equal(triggerFrostNovaSkill(worldBase), true);
  assert.equal(worldBase.player.oil, 35);
  assert.ok(worldBase.frostCooldown > 0);
  assert.equal(worldBase.lastShockwaveKind, "frost");
  assert.equal(oni.state, "frozen");
  assert.ok(oni.stunTimer >= 3.6);
  assert.ok(worldBase.resonanceGauge > resBeforeFrost);
  assert.equal(triggerFrostNovaSkill(worldBase), false, "Frost Nova respects cooldown");

  // 3. Spirit Flare [Z] consumes 25 stamina, clears witch curse & blackout, sets flareBuffTimer & reveals radar
  worldBase.player.stamina = 60;
  worldBase.player.witchCurseTimer = 4.0;
  worldBase.blackoutTimer = 3.5;
  worldBase.eggRadarRevealedTimer = 0;
  assert.equal(triggerSpiritFlareSkill(worldBase), true);
  assert.equal(worldBase.player.stamina, 35);
  assert.equal(worldBase.player.witchCurseTimer, 0);
  assert.equal(worldBase.blackoutTimer, 0);
  assert.ok(worldBase.flareBuffTimer >= 5.0);
  assert.ok(worldBase.eggRadarRevealedTimer >= 5.0);
  assert.equal(worldBase.lastShockwaveKind, "flare");
  assert.equal(triggerSpiritFlareSkill(worldBase), false, "Spirit Flare respects cooldown");

  // 4. Boss Duel Inferno Burn [Q] & Wyrm Guard/Heal [F]
  const duel = createBossDuelState(worldBase, sanctum, "vi");
  duel.bossMaxHp = 5000;
  duel.bossHp = 5000;
  assert.equal(triggerBossBurn(duel), true);
  assert.equal(duel.lastHitKind, "burn");
  assert.equal(duel.bossBurnTurns, 3);
  assert.ok(duel.burnCooldown > 0);
  assert.ok(duel.bossHp < 5000);
  assert.equal(triggerBossBurn(duel), false, "Boss Burn respects cooldown");

  duel.dragonHp = Math.floor(duel.dragonMaxHp * 0.5);
  const hpBeforeHeal = duel.dragonHp;
  assert.equal(triggerBossHeal(duel), true);
  assert.equal(duel.lastHitKind, "heal");
  assert.equal(duel.dragonGuardActive, true);
  assert.ok(duel.dragonHp > hpBeforeHeal);
  assert.ok(duel.healCooldown > 0);

  // Trigger a boss strike tick so guard + burn DoT apply cleanly
  duel.turnSide = "boss";
  duel.bossTurnCounter = 1;
  duel.bossChargeTimer = 0;
  const bossHpBeforeTick = duel.bossHp;
  let bossStruck = false;
  for (let i = 0; i < 12 && !bossStruck; i++) {
    const tickRes = stepBossDuel(duel, 0.05);
    if (tickRes.bossStruck) bossStruck = true;
  }
  assert.equal(bossStruck, true);
  assert.equal(duel.dragonGuardActive, false, "Guard consumes on incoming boss strike");
  assert.equal(duel.bossBurnTurns, 2, "Burn decrements after ticking");
  assert.ok(duel.bossHp < bossHpBeforeTick, "Burn DoT ticks boss HP down");

  // 5. Spirit Points Exchange (Score Utility)
  const eggsBefore = sanctum.bankedEggs;
  const sAfterEgg = exchangePointsForEgg(sanctum)!;
  assert.equal(sAfterEgg.bankedEggs, eggsBefore + 1);
  assert.equal(sAfterEgg.spiritPoints, 2000 - SCORE_TO_EGG_COST);

  const sAfterPack = buyBattlePackWithPoints(sAfterEgg)!;
  assert.equal(sAfterPack.starterPacks, sanctum.starterPacks + 1);
  assert.equal(sAfterPack.spiritPoints, sAfterEgg.spiritPoints - SCORE_TO_BATTLE_PACK_COST);

  const ascCost = getScoreAscensionCost(1);
  const sAfterAsc = ascendEquippedWithPoints(sAfterPack)!;
  assert.equal(sAfterAsc.speciesStars[sAfterAsc.equippedSpeciesId], 2);
  assert.equal(sAfterAsc.spiritPoints, sAfterPack.spiritPoints - ascCost);

  const broke = { ...sAfterAsc, spiritPoints: 50 };
  assert.equal(exchangePointsForEgg(broke), null);
  assert.equal(buyBattlePackWithPoints(broke), null);
  assert.equal(ascendEquippedWithPoints(broke), null);
});

test("5 Distinct Maze Blueprints, Upgradeable Maze Cards (3-card deck), Wall Breach [B], Warp Portals, and 3rd Altar Option", () => {
  // 1. Auto-variety rotates cleanly across all 5 blueprints
  const seenRotated = new Set<string>();
  for (let offset = 0; offset < 5; offset++) {
    seenRotated.add(resolveMazeBlueprint("auto_variety", 1, offset));
  }
  assert.equal(seenRotated.size, 5, "Auto-variety should cycle through all 5 distinct blueprints");

  // 2. All 5 blueprints produce distinct walkable layouts & guarantee BFS reachability
  const blueprints = [
    "serpentine_labyrinth",
    "pillared_halls",
    "braided_avenues",
    "concentric_sanctum",
    "quadrant_chambers",
  ] as const;
  const baseSanctum = makeCleanSanctum();
  const layoutFingerprints = new Set<string>();
  for (const bp of blueprints) {
    const w = createMazeFloorWorld(
      1,
      baseSanctum,
      { mazeSizeMode: "auto", difficultyScale: 1, mazeBlueprint: bp, mazeSeedOffset: 0 },
      0,
      7001
    );
    assert.equal(w.blueprintUsed, bp);
    let openTiles = 0;
    for (let z = 0; z < w.gridSize; z++) {
      for (let x = 0; x < w.gridSize; x++) {
        if (w.grid[z][x] === 0) openTiles++;
      }
    }
    layoutFingerprints.add(`${bp}:${openTiles}:${w.grid.map((r) => r.join("")).join("")}`);
    for (const seal of w.seals) {
      assert.ok(findShortestPath(w.grid, w.centerCell, seal.cell), `Seal reachable in ${bp}`);
    }
    for (const wp of w.warpPortals) {
      assert.ok(findShortestPath(w.grid, w.centerCell, wp.cell), `Warp portal reachable in ${bp}`);
    }
  }
  assert.equal(layoutFingerprints.size, 5, "All 5 blueprints must carve distinct maze geometries");

  // 3. Upgradeable Maze Cards & 3-slot Equip cap
  let sanctum = makeCleanSanctum();
  sanctum.spiritPoints = 2000;
  const cost1 = getMazeCardUpgradeCost("card_wall_breaker", 1);
  const up1 = upgradeMazeCard("card_wall_breaker", sanctum)!;
  assert.ok(up1 !== null);
  assert.equal(up1.cardLevels.card_wall_breaker, 2);
  assert.equal(up1.spiritPoints, 2000 - cost1);

  sanctum = toggleEquipMazeCard("card_spirit_blink", up1); // now 3 equipped
  assert.equal(sanctum.equippedCards.length, 3);
  sanctum = toggleEquipMazeCard("card_ember_trail", sanctum); // equipping 4th drops oldest -> stays capped at 3
  assert.equal(sanctum.equippedCards.length, 3);
  assert.ok(sanctum.equippedCards.includes("card_ember_trail"));
  assert.ok(sanctum.equippedCards.includes("card_spirit_blink"));

  // Equip card_wall_breaker + card_spirit_blink + card_ember_trail
  sanctum = toggleEquipMazeCard("card_wall_breaker", sanctum);
  const worldCards = createMazeFloorWorld(
    1,
    sanctum,
    { mazeSizeMode: "auto", difficultyScale: 1, mazeBlueprint: "serpentine_labyrinth" },
    0,
    9090
  );
  assert.equal(worldCards.maxWallBreaches, 3, "Default 1 + Lv.2 card_wall_breaker = 3 breaches");
  assert.equal(worldCards.warpPortals.length, 4, "card_spirit_blink spawns 2 pairs (4 portals)");

  // 4. Wall Breach [B] refuses outer perimeter wall & breaks interior wall
  const pPosEdge = cellToWorld(1, 1, worldCards.gridSize, worldCards.tileSize);
  worldCards.player.wx = pPosEdge.wx;
  worldCards.player.wz = pPosEdge.wz;
  worldCards.player.yaw = 0; // Facing North (z - 1 = 0, outer border!)
  assert.equal(triggerWallBreach(worldCards), false, "Outer boundary wall cannot be breached");
  assert.equal(worldCards.wallBreachesLeft, 3, "Failed breach must not waste charge");

  // Find any interior wall cell adjacent to an open floor cell
  let foundInteriorWall: { wx: number; wz: number; fx: number; fz: number; wallX: number; wallZ: number } | null = null;
  for (let z = 2; z < worldCards.gridSize - 2 && !foundInteriorWall; z++) {
    for (let x = 2; x < worldCards.gridSize - 2 && !foundInteriorWall; x++) {
      if (worldCards.grid[z][x] !== 0) continue;
      if (worldCards.grid[z - 1][x] === 1 && z - 1 >= 1) {
        const pos = cellToWorld(x, z, worldCards.gridSize, worldCards.tileSize);
        foundInteriorWall = { wx: pos.wx, wz: pos.wz, fx: x, fz: z, wallX: x, wallZ: z - 1 };
      }
    }
  }
  assert.ok(foundInteriorWall !== null);
  worldCards.player.wx = foundInteriorWall!.wx;
  worldCards.player.wz = foundInteriorWall!.wz;
  worldCards.player.yaw = 0; // Facing North toward (wallX, wallZ)
  const breachOk = triggerWallBreach(worldCards);
  assert.equal(breachOk, true, "Interior wall directly ahead breaches cleanly");
  assert.equal(worldCards.grid[foundInteriorWall!.wallZ][foundInteriorWall!.wallX], 0);
  assert.equal(worldCards.wallBreachesLeft, 2);
  assert.equal(worldCards.breachSeq, 1);

  // 5. Warp Portal teleportation + post-warp speed boost
  const portalA = worldCards.warpPortals[0];
  const portalB = worldCards.warpPortals.find((p) => p.id === portalA.targetId)!;
  worldCards.player.wx = portalA.wx;
  worldCards.player.wz = portalA.wz;
  worldCards.warpCooldown = 0;
  stepMazeFloorWorld(
    worldCards,
    { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
    sanctum,
    0.04
  );
  assert.ok(Math.hypot(worldCards.player.wx - portalB.wx, worldCards.player.wz - portalB.wz) < 0.2);
  assert.ok(worldCards.warpBoostTimer > 0);
  assert.equal(worldCards.warpSeq, 1);

  // 6. 3rd Altar Choice ("dismantle") gives +1 Wall Breach & score with 0 curse
  const altarPickup = worldCards.pickups.find((p) => p.kind === "altar")!;
  worldCards.player.wx = altarPickup.wx;
  worldCards.player.wz = altarPickup.wz;
  worldCards.warpCooldown = 4; // Avoid immediate portal re-trigger
  stepMazeFloorWorld(
    worldCards,
    { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
    sanctum,
    0.03
  );
  const breachesBeforeAltar = worldCards.wallBreachesLeft;
  const scoreBeforeAltar = worldCards.score;
  resolveAltarChoice(worldCards, "dismantle", sanctum);
  assert.equal(worldCards.wallBreachesLeft, breachesBeforeAltar + 1);
  assert.ok(worldCards.score >= scoreBeforeAltar + 180);
  assert.equal(worldCards.player.witchCurseTimer, 0);
});

test("100 Combat Skills (unlock with Points, upgrade with Eggs, 4-slot loadout), 6 Characters, 12 Items, and 2D Floor Comic Arc", () => {
  assert.equal(COMBAT_SKILLS_100.length, 100);
  const uniqueIds = new Set(COMBAT_SKILLS_100.map((s) => s.id));
  assert.equal(uniqueIds.size, 100, "All 100 skills must have unique IDs");
  assert.equal(PLAYABLE_CHARACTERS.length, 6);
  assert.equal(SHRINE_ITEMS_CATALOG.length, 12);

  let sanctum = makeCleanSanctum();
  sanctum.spiritPoints = 6000;
  sanctum.bankedEggs = 10;

  // Unlock skill #010 (astral_nova) with Points, upgrade to Lv.2 with Eggs, and equip into 4-slot loadout
  const targetSkill = COMBAT_SKILLS_100[9];
  const unlocked = unlockCombatSkillWithPoints(targetSkill.id, sanctum)!;
  assert.ok(unlocked !== null);
  assert.ok(unlocked.unlockedSkillIds!.includes(targetSkill.id));
  assert.ok(unlocked.spiritPoints < sanctum.spiritPoints);

  const upgraded = upgradeCombatSkillWithEggs(targetSkill.id, unlocked)!;
  assert.ok(upgraded !== null);
  assert.equal(getCombatSkillLevel(targetSkill.id, upgraded), 2);
  assert.ok(upgraded.bankedEggs < unlocked.bankedEggs);

  // Equip keeps strictly max 4 slots
  sanctum = toggleEquipCombatSkill(targetSkill.id, upgraded);
  assert.equal(sanctum.equippedSkillIds!.length, 4);
  assert.ok(sanctum.equippedSkillIds!.includes(targetSkill.id));

  // Unlock & equip Pyro Akane (bonus Wall Breaches) + Relic Sacred Jade
  sanctum = unlockCharacterWithPoints("pyro_akane", sanctum)!;
  sanctum = equipCharacter("pyro_akane", sanctum);
  sanctum = upgradeCharacterWithEggs("pyro_akane", sanctum)!;
  sanctum = unlockOrUpgradeRelic("relic_sunstone_charm", sanctum)!;
  sanctum = toggleEquipRelic("relic_sunstone_charm", sanctum);
  sanctum = buyConsumableWithPoints("item_jade_lantern_oil", sanctum)!;

  const world = createMazeFloorWorld(1, sanctum, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 8181);
  assert.ok(world.maxWallBreaches >= 2, "Akane passive grants extra wall breach");
  assert.equal(world.comicTriggerEvent, "floor_enter");

  // Trigger equipped loadout skill #4 (targetSkill -> astral_nova at slot index 3)
  const slotIdx = sanctum.equippedSkillIds!.indexOf(targetSkill.id);
  const timeBefore = world.timeRemaining;
  assert.equal(triggerLoadoutSkillSlot(world, sanctum, slotIdx), true);
  assert.ok(world.timeRemaining > timeBefore, "astral_nova loadout skill adds bonus seconds");
  assert.equal(triggerLoadoutSkillSlot(world, sanctum, slotIdx), false, "Respects loadout cooldown");

  // Use Belt Consumable Slot 0 (item_jade_lantern_oil)
  world.player.oil = 25;
  const chargesBefore = sanctum.ownedConsumables!["item_jade_lantern_oil"];
  const afterConsumable = useConsumableSlot(world, sanctum, 0);
  assert.ok(afterConsumable !== null);
  assert.equal(afterConsumable!.ownedConsumables!["item_jade_lantern_oil"], chargesBefore - 1);
  assert.ok(world.player.oil >= 80);

  // 2D Manga episode per floor has 8 sequential panels & distinct story arcs across floors
  const biome1 = getMazeBiomeForFloor(1);
  const biome2 = getMazeBiomeForFloor(2);
  const ep1 = getFloorComicEpisode(1, biome1, PLAYABLE_CHARACTERS[3], "Hỏa Long", "vi");
  const ep2 = getFloorComicEpisode(2, biome2, PLAYABLE_CHARACTERS[3], "Hỏa Long", "vi");
  assert.equal(ep1.panels.length, 8);
  assert.equal(ep2.panels.length, 8);
  assert.equal(ep1.panels[0].trigger, "floor_enter");
  assert.equal(ep1.panels[7].trigger, "torii_escape");
  assert.notEqual(ep1.episodeTitle.vi, ep2.episodeTitle.vi);
  assert.notEqual(ep1.panels[0].caption.vi, ep2.panels[0].caption.vi);
});

test("Selectable East Asian ambient music tracks & unified dark-fantasy 2D artwork SVG generators", () => {
  assert.equal(AMBIENT_TRACKS.length, 4);
  const trackIds = new Set(AMBIENT_TRACKS.map((t) => t.id));
  assert.deepEqual([...trackIds], [
    "rainy_temple",
    "bamboo_mist",
    "bloodmoon_pagoda",
    "dragon_abyss",
  ]);
  for (const track of AMBIENT_TRACKS) {
    assert.ok(track.name.vi.length > 0 && track.name.en.length > 0);
    assert.ok(track.bars.length >= 4 && track.stepMs > 0);
  }

  const cleanSanctum = loadSanctumSave();
  assert.equal(cleanSanctum.ambientTrackId, "rainy_temple");

  const dragonUri = getDragonSpriteUrl(DRAGON_EGG_SPECIES[0].id, 5);
  const eggUri = getEggSpriteUrl(DRAGON_EGG_SPECIES[0].id);
  assert.ok(dragonUri.startsWith("data:image/svg+xml;utf8,"));
  assert.ok(eggUri.startsWith("data:image/svg+xml;utf8,"));
  const decodedDragon = decodeURIComponent(dragonUri);
  assert.ok(decodedDragon.includes("#070911"), "Dragon sprite SVG uses East Asian Dark Fantasy obsidian ground");
});

test("5 Distinct Floor Modes: Survival 40s, Collapse Chase 35s, Greed Vault 6 Chests, Gaze Hunt, and Real-Time 3D Boss Arena", () => {
  assert.deepEqual(FLOOR_MODE_ORDER, [
    "gaze_hunt",
    "survival_arena",
    "collapse_chase",
    "greed_vault",
    "boss_arena",
  ]);
  assert.equal(getFloorModeForFloor(1, "auto"), "gaze_hunt");
  assert.equal(getFloorModeForFloor(2, "auto"), "survival_arena");
  assert.equal(getFloorModeForFloor(3, "auto"), "collapse_chase");
  assert.equal(getFloorModeForFloor(4, "auto"), "greed_vault");
  assert.equal(getFloorModeForFloor(5, "auto"), "boss_arena");

  const sanctum = makeCleanSanctum();

  // 1. Survival Arena 40s unlocks Crimson Exit on countdown completion
  const wSurv = createMazeFloorWorld(
    2,
    sanctum,
    { mazeSizeMode: "auto", difficultyScale: 1, preferredFloorMode: "survival_arena" },
    0,
    101
  );
  initializeFloorModeState(wSurv, sanctum, "vi");
  assert.equal(wSurv.floorMode, "survival_arena");
  assert.equal(wSurv.survivalTotal, 40);
  wSurv.survivalTimer = 0.05;
  wSurv.player.invulnTimer = 5;
  stepMazeFloorWorld(wSurv, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 0.1);
  assert.equal(wSurv.survivalTimer, 0);
  assert.equal(wSurv.isCrimsonPhase, true, "Surviving 40s unlocks Torii Exit");

  // 2. Collapse Chase 35s sweeps South -> North and punishes lagging behind
  const wChase = createMazeFloorWorld(
    3,
    sanctum,
    { mazeSizeMode: "auto", difficultyScale: 1, preferredFloorMode: "collapse_chase" },
    0,
    202
  );
  initializeFloorModeState(wChase, sanctum, "vi");
  assert.equal(wChase.floorMode, "collapse_chase");
  assert.equal(wChase.collapseTimer, 35);
  stepMazeFloorWorld(wChase, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sanctum, 2.0);
  assert.ok(wChase.collapseTimer < 35);
  assert.ok(wChase.collapseProgress > 0);

  // 3. Greed Vault spawns 6 Chests, starts Torii open, boosts gold & frenzy, triggers Boon Draft
  const wGreed = createMazeFloorWorld(
    4,
    sanctum,
    { mazeSizeMode: "auto", difficultyScale: 1, preferredFloorMode: "greed_vault" },
    0,
    303
  );
  initializeFloorModeState(wGreed, sanctum, "vi");
  assert.equal(wGreed.floorMode, "greed_vault");
  assert.equal(wGreed.isCrimsonPhase, true);
  assert.equal(wGreed.chests.length, 6);
  const chest = wGreed.chests[0];
  wGreed.player.wx = chest.wx;
  wGreed.player.wz = chest.wz;
  const greedStep = stepMazeFloorWorld(
    wGreed,
    { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
    sanctum,
    0.04
  );
  assert.equal(greedStep.chestOpened, true);
  assert.equal(greedStep.boonDraftTriggered, true);
  assert.equal(wGreed.greedStacks, 1);
  assert.equal(wGreed.greedChestsOpened, 1);
  assert.ok(wGreed.runGold > 0);
  assert.ok(wGreed.pendingBoonDraft && wGreed.pendingBoonDraft.length === 3);

  // 4. Boss Arena spawns towering Real-Time 3D Boss directly on map
  const wBoss = createMazeFloorWorld(
    5,
    sanctum,
    { mazeSizeMode: "auto", difficultyScale: 1, preferredFloorMode: "boss_arena" },
    0,
    404
  );
  initializeFloorModeState(wBoss, sanctum, "vi");
  assert.equal(wBoss.floorMode, "boss_arena");
  assert.ok(wBoss.boss && wBoss.boss.active && wBoss.boss.hp > 0 && wBoss.boss.armor > 0);
});

test("Roguelite Boons, Elemental Synergies (Fire+Frost=Steamstorm), Action Combat, Distinct Hero Kits & Boss Armor Break", () => {
  // 1. Synergy detection & 3-card draft rolling
  const choices = rollRogueliteBoonChoices({ ember_blade: 1 }, () => 0.42, 3);
  assert.equal(choices.length, 3);
  const syns = computeActiveSynergies({ ember_blade: 1, frost_fang: 1 });
  assert.ok(syns.some((s) => s.id === "steamstorm"), "Fire + Frost unlocks Steamstorm synergy");

  // 2. Different characters produce distinct combat archetypes, projectiles & traps
  const sMiko = makeCleanSanctum();
  sMiko.unlockedCharacterIds = ["warden_kaito", "miko_hana", "shinobi_ren", "monk_daichi"];
  sMiko.equippedCharacterId = "miko_hana";
  assert.equal(getCharacterCombatArchetype("miko_hana"), "dragon_summoner");
  const wMiko = createMazeFloorWorld(1, sMiko, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 505);
  assert.equal(triggerPrimaryAttack(wMiko, 1, 0), true);
  assert.equal(wMiko.projectiles.length, 3, "Miko Hana Dragon Summoner fires 3-way fan");

  // Auto-Dragon Turret fires homing jade bolt when stalker is nearby
  const oniMiko = wMiko.stalkers[0];
  oniMiko.wx = wMiko.player.wx + 5;
  oniMiko.wz = wMiko.player.wz;
  wMiko.dragonTurretCooldown = 0;
  stepMazeFloorWorld(wMiko, { moveX: 0, moveZ: 0, wantRun: false, wantHide: false }, sMiko, 0.05);
  assert.ok(
    wMiko.projectiles.some((pr) => pr.owner === "dragon"),
    "Miko Hana auto-dragon companion fires homing jade bolts"
  );

  // Shinobi Ren Trap Master plants proximity mine every 2nd attack & Dash Bomb boon drops explosive traps
  const sRen = { ...sMiko, equippedCharacterId: "shinobi_ren" as const };
  assert.equal(getCharacterCombatArchetype("shinobi_ren"), "trap_master");
  const wRen = createMazeFloorWorld(1, sRen, { mazeSizeMode: "auto", difficultyScale: 1 }, 0, 606);
  pickRogueliteBoon(wRen, "dash_bomb");
  pickRogueliteBoon(wRen, "ember_blade");
  pickRogueliteBoon(wRen, "frost_fang");
  assert.equal(wRen.activeBoons["dash_bomb"], 1);
  assert.equal(triggerDashSkill(wRen, 1, 0), true);
  assert.ok(
    wRen.traps.some((tr) => tr.kind === "dash_bomb"),
    "Inferno Dash Bomb boon leaves bomb on Dash"
  );

  triggerPrimaryAttack(wRen, 1, 0);
  wRen.attackCooldown = 0;
  triggerPrimaryAttack(wRen, 1, 0);
  assert.ok(
    wRen.traps.some((tr) => tr.kind === "proximity_mine"),
    "Shinobi Ren Trap Master lays proximity mine on 2nd attack"
  );

  // Steamstorm synergy spawns steam vortex when Fire+Frost strikes chilled/burning target
  const targetStalker = wRen.stalkers[0];
  targetStalker.wx = wRen.player.wx + 1.5;
  targetStalker.wz = wRen.player.wz;
  targetStalker.chillTimer = 2.0;
  wRen.attackCooldown = 0;
  triggerPrimaryAttack(wRen, 1, 0);
  assert.ok(
    wRen.traps.some((tr) => tr.kind === "steam_vortex"),
    "Fire + Frost Steamstorm synergy erupts Steam Vortex"
  );
  assert.ok(wRen.damageEvents.length > 0, "Action combat emits damage popup events");

  // 3. Monk Daichi shreds Real-Time 3D Boss White Armor Bar -> Stagger + Magnetic Orbs
  const sMonk = { ...sMiko, equippedCharacterId: "monk_daichi" as const };
  const wBoss = createMazeFloorWorld(
    5,
    sMonk,
    { mazeSizeMode: "auto", difficultyScale: 1, preferredFloorMode: "boss_arena" },
    0,
    707
  );
  initializeFloorModeState(wBoss, sMonk, "vi");
  pickRogueliteBoon(wBoss, "armor_breaker");
  const boss = wBoss.boss!;
  boss.wx = wBoss.player.wx + 2.0;
  boss.wz = wBoss.player.wz;
  boss.armor = 25;
  wBoss.attackCooldown = 0;
  assert.equal(triggerPrimaryAttack(wBoss, 1, 0), true);
  assert.equal(boss.armor, 0, "Vajra Breaker + Armor Shatter breaks Boss Armor");
  assert.ok(boss.staggerTimer > 0, "Breaking Boss Armor triggers Stagger state");

  // Magnetic Loot Orb pulls into player and grants Gold
  wBoss.lootOrbs.push({
    id: 99999,
    kind: "gold",
    wx: wBoss.player.wx + 1.2,
    wz: wBoss.player.wz,
    value: 50,
    ttl: 10,
    magnetized: false,
  });
  const goldBefore = wBoss.runGold;
  const orbStep = stepMazeFloorWorld(
    wBoss,
    { moveX: 0, moveZ: 0, wantRun: false, wantHide: false },
    sMonk,
    0.1
  );
  assert.equal(orbStep.orbCollected, 1);
  assert.equal(wBoss.runGold, goldBefore + 50);
});







