import bloodmoonAwakeningBanner from "../assets/images/bloodmoon_awakening_banner_1796825113771.jpg";
import bossArachnePortrait from "../assets/images/boss_arachne_portrait_1796826210605.jpg";
import bossArenaToriiBackdrop from "../assets/images/boss_arena_torii_backdrop_1796820977269.jpg";
import bossEclipsePortrait from "../assets/images/boss_eclipse_portrait_1796825112679.jpg";
import bossHydraPortrait from "../assets/images/boss_hydra_portrait_1796826211185.jpg";
import bossKitsunePortrait from "../assets/images/boss_kitsune_portrait_1796825111282.jpg";
import bossOniPortrait from "../assets/images/boss_oni_portrait_1796825110626.jpg";
import bossShinigamiPortrait from "../assets/images/boss_shinigami_portrait_1796826212833.jpg";
import bossShogunPortrait from "../assets/images/boss_shogun_portrait_1796825111045.jpg";
import bossTenguPortrait from "../assets/images/boss_tengu_portrait_1796825112744.jpg";
import charHanaPortrait from "../assets/images/character_hana_miko_1796860540889.jpg";
import charMonkDaichiPortrait from "../assets/images/character_monk_daichi_1796906359771.jpg";
import charPyroAkanePortrait from "../assets/images/character_pyro_akane_1796906359543.jpg";
import charScholarSoraPortrait from "../assets/images/character_scholar_sora_1796906358689.jpg";
import charShinobiRenPortrait from "../assets/images/character_shinobi_ren_1796906358871.jpg";
import comicCrimsonEscape from "../assets/images/comic_panel_crimson_escape_1796860539692.jpg";
import comicDragonBond from "../assets/images/comic_panel_dragon_bond_1796860540560.jpg";
import comicSealRitual from "../assets/images/comic_panel_seal_ritual_1796860539996.jpg";
import comicShrineEntry from "../assets/images/comic_panel_shrine_entry_1796860538324.jpg";
import dragonCloudsEmblemArt from "../assets/images/dragon_clouds_emblem_1796909620573.jpg";
import dragonCutinBanner from "../assets/images/dragon_cutin_banner_1796778227217.jpg";
import dragonRelicsAltarArt from "../assets/images/dragon_relics_altar_art_1796906361063.jpg";
import loreChronicleScroll from "../assets/images/lore_chronicle_scroll_1796820978291.jpg";
import mazeTacticalScrollArt from "../assets/images/maze_tactical_scroll_art_1796906361423.jpg";
import comicOniBanner from "../assets/images/oni_cutin_banner_1796778228346.jpg";
import charKaitoPortrait from "../assets/images/player_warden_portrait_1796826213544.jpg";
import samuraiDragonTitleKeyart from "../assets/images/samurai_dragon_title_keyart_1796909620691.jpg";
import samuraiInventoryScrollArt from "../assets/images/samurai_inventory_scroll_1796909622123.jpg";
import sanctuaryAltarMural from "../assets/images/sanctuary_altar_mural_1796820979641.jpg";
import shadowCutinBanner from "../assets/images/shadow_cutin_banner_1796820977994.jpg";
import comicDawnVictory from "../assets/images/shrine_dawn_victory_1796820979356.jpg";
import shrineTitleKeyart from "../assets/images/shrine_title_keyart_1796778226148.jpg";
import skillBellBreachArt from "../assets/images/skill_bell_breach_art_1796909621794.jpg";
import skillShadowDashArt from "../assets/images/skill_shadow_dash_art_1796909622907.jpg";
import stalkerOniCard from "../assets/images/stalker_oni_card_1796826211993.jpg";
import stalkerWitchCard from "../assets/images/stalker_witch_card_1796826212544.jpg";
import comicWitchBanner from "../assets/images/witch_cutin_banner_1796820977566.jpg";

import type {
  CharacterId,
  ComicArtKey,
  CombatSkillEffectKind,
  InventoryItemSpec,
  LoadoutSkillSpec,
  MazeBlueprintId,
  MazeCardSpec,
} from "./shrineTypes";

export const SAMURAI_TITLE_KEYART = samuraiDragonTitleKeyart;
export const DRAGON_CLOUDS_EMBLEM_ART = dragonCloudsEmblemArt;
export const SAMURAI_INVENTORY_SCROLL_ART = samuraiInventoryScrollArt;
export const SKILL_SHADOW_DASH_ART = skillShadowDashArt;
export const SKILL_BELL_BREACH_ART = skillBellBreachArt;

export const COMIC_PANEL_ART_MAP: Record<ComicArtKey, string> = {
  shrine_entry: comicShrineEntry,
  seal_ritual: comicSealRitual,
  dragon_bond: comicDragonBond,
  crimson_escape: comicCrimsonEscape,
  oni_shadow: comicOniBanner,
  witch_hex: comicWitchBanner,
  dawn_victory: comicDawnVictory,
};

export function getComicPanelArtworkUrl(artKey: ComicArtKey): string {
  return COMIC_PANEL_ART_MAP[artKey] ?? comicShrineEntry;
}

const CHARACTER_PORTRAIT_MAP: Record<CharacterId, string> = {
  warden_kaito: charKaitoPortrait,
  miko_hana: charHanaPortrait,
  shinobi_ren: charShinobiRenPortrait,
  pyro_akane: charPyroAkanePortrait,
  scholar_sora: charScholarSoraPortrait,
  monk_daichi: charMonkDaichiPortrait,
};

/**
 * East Asian Dark Fantasy painted portraits for all 6 playable characters.
 */
export function getCharacterPortraitUrl(charId: CharacterId): string {
  return CHARACTER_PORTRAIT_MAP[charId] ?? charKaitoPortrait;
}

const SKILL_EFFECT_PAINTED_ART: Record<CombatSkillEffectKind, readonly [string, string, string]> = {
  shockwave: [comicOniBanner, bossOniPortrait, bossShogunPortrait],
  frost_ring: [comicSealRitual, bossShinigamiPortrait, comicWitchBanner],
  solar_flare: [dragonCutinBanner, comicDawnVictory, comicDragonBond],
  shadow_veil: [shadowCutinBanner, stalkerWitchCard, bossKitsunePortrait],
  phase_dash: [comicCrimsonEscape, charShinobiRenPortrait, bossTenguPortrait],
  ward_shield: [sanctuaryAltarMural, charMonkDaichiPortrait, charKaitoPortrait],
  oil_surge: [charPyroAkanePortrait, bossHydraPortrait, comicDragonBond],
  seal_chant: [charScholarSoraPortrait, loreChronicleScroll, comicSealRitual],
  spirit_radar: [mazeTacticalScrollArt, charHanaPortrait, comicShrineEntry],
  astral_nova: [bloodmoonAwakeningBanner, bossEclipsePortrait, bossArenaToriiBackdrop],
};

/**
 * Rich painted East Asian Dark Fantasy artwork for all 100 combat skills,
 * mapped cleanly by skill effect school and skill index variant.
 */
export function getCombatSkill2DGraphicUrl(
  skill: LoadoutSkillSpec,
  _level: number = 1
): string {
  const pool = SKILL_EFFECT_PAINTED_ART[skill.effectKind] ?? SKILL_EFFECT_PAINTED_ART.astral_nova;
  return pool[skill.index % pool.length] ?? shrineTitleKeyart;
}

const INVENTORY_ITEM_PAINTED_ART: Record<string, string> = {
  item_jade_lantern_oil: mazeTacticalScrollArt,
  item_thunder_talisman: comicOniBanner,
  item_sakura_incense: charHanaPortrait,
  item_hourglass_sand: charScholarSoraPortrait,
  item_dragon_scroll: dragonCutinBanner,
  item_spirit_mirror: shadowCutinBanner,
  relic_fox_mask: bossKitsunePortrait,
  relic_golden_abacus: loreChronicleScroll,
  relic_celestial_compass: sanctuaryAltarMural,
  relic_dragon_scale_armor: comicDragonBond,
  relic_sunstone_charm: comicDawnVictory,
  relic_bloodmoon_fang: bloodmoonAwakeningBanner,
};

/**
 * Painted East Asian Dark Fantasy artwork for Consumables (6) & Sacred Relics (6).
 */
export function getInventoryItem2DIconUrl(item: InventoryItemSpec): string {
  return (
    INVENTORY_ITEM_PAINTED_ART[item.id] ??
    (item.kind === "relic" ? dragonRelicsAltarArt : loreChronicleScroll)
  );
}

const BLUEPRINT_PAINTED_ART: Record<MazeBlueprintId, string> = {
  auto_variety: mazeTacticalScrollArt,
  pillared_halls: bossArenaToriiBackdrop,
  braided_avenues: comicShrineEntry,
  concentric_sanctum: sanctuaryAltarMural,
  quadrant_chambers: bloodmoonAwakeningBanner,
  serpentine_labyrinth: loreChronicleScroll,
};

/**
 * Painted East Asian Dark Fantasy architectural illustrations for all 6 Maze Blueprints.
 */
export function getMazeBlueprint2DComicUrl(blueprintId: MazeBlueprintId): string {
  return BLUEPRINT_PAINTED_ART[blueprintId] ?? mazeTacticalScrollArt;
}

const MAZE_CARD_PAINTED_ART: Record<string, string> = {
  card_wall_breaker: stalkerOniCard,
  card_spirit_blink: shadowCutinBanner,
  card_ember_trail: charPyroAkanePortrait,
  card_quick_seal: comicSealRitual,
  card_fortune_relic: dragonRelicsAltarArt,
  card_chrono_dash: comicCrimsonEscape,
};

/**
 * Painted East Asian Dark Fantasy artwork for the 6 Tactical Maze Cards.
 */
export function getMazeCard2DComicUrl(
  card: MazeCardSpec,
  _level: number = 1
): string {
  return MAZE_CARD_PAINTED_ART[card.id] ?? dragonRelicsAltarArt;
}

const CHAPTER_PAINTED_ART: Record<number, string> = {
  1: comicShrineEntry,
  2: comicCrimsonEscape,
  3: comicWitchBanner,
  4: comicDragonBond,
  5: comicSealRitual,
  6: shadowCutinBanner,
  7: sanctuaryAltarMural,
  8: bloodmoonAwakeningBanner,
};

/**
 * Painted East Asian Dark Fantasy splash covers for Story Chapters 1..8.
 */
export function getChapter2DComicUrl(chapterId: number): string {
  return CHAPTER_PAINTED_ART[chapterId] ?? shrineTitleKeyart ?? bossArachnePortrait;
}

export type ButtonBackdropKey =
  | "oath_dim_lantern"
  | "oath_silent_bell"
  | "oath_swift_shadows"
  | "skills100"
  | "heroes_items"
  | "inventory"
  | "upgrades"
  | "wyrm_skills"
  | "fusion"
  | "story"
  | "start_run"
  | "continue_run"
  | "blessing"
  | "mystery_egg"
  | "cards"
  | "reroll"
  | "loadout"
  | "skill_bell"
  | "skill_breach"
  | "skill_dash"
  | "skill_frost"
  | "skill_flare"
  | "skill_ult";

const BUTTON_BACKDROP_MAP: Record<ButtonBackdropKey, string> = {
  oath_dim_lantern: comicCrimsonEscape,
  oath_silent_bell: comicOniBanner,
  oath_swift_shadows: shadowCutinBanner,
  skills100: bossShogunPortrait,
  heroes_items: charKaitoPortrait,
  inventory: samuraiInventoryScrollArt,
  upgrades: sanctuaryAltarMural,
  wyrm_skills: dragonCutinBanner,
  fusion: dragonRelicsAltarArt,
  story: loreChronicleScroll,
  start_run: samuraiDragonTitleKeyart,
  continue_run: comicDawnVictory,
  blessing: comicSealRitual,
  mystery_egg: dragonRelicsAltarArt,
  cards: mazeTacticalScrollArt,
  reroll: comicShrineEntry,
  loadout: comicDragonBond,
  skill_bell: skillBellBreachArt,
  skill_breach: skillBellBreachArt,
  skill_dash: skillShadowDashArt,
  skill_frost: comicSealRitual,
  skill_flare: dragonCutinBanner,
  skill_ult: bloodmoonAwakeningBanner,
};

/**
 * Painted 2D East Asian Dark Fantasy artwork backdrops for action buttons & Oaths.
 */
export function getButtonBackdropArtUrl(key: ButtonBackdropKey): string {
  return BUTTON_BACKDROP_MAP[key] ?? samuraiDragonTitleKeyart;
}

