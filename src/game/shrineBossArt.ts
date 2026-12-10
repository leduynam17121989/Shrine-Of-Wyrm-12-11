import bloodmoonAwakeningBannerUrl from "../assets/images/bloodmoon_awakening_banner_1796825113771.jpg";
import bossArachnePortraitUrl from "../assets/images/boss_arachne_portrait_1796826210605.jpg";
import bossArenaToriiBackdropUrl from "../assets/images/boss_arena_torii_backdrop_1796820977269.jpg";
import bossEclipsePortraitUrl from "../assets/images/boss_eclipse_portrait_1796825112679.jpg";
import bossHydraPortraitUrl from "../assets/images/boss_hydra_portrait_1796826211185.jpg";
import bossKitsunePortraitUrl from "../assets/images/boss_kitsune_portrait_1796825111282.jpg";
import bossOniPortraitUrl from "../assets/images/boss_oni_portrait_1796825110626.jpg";
import bossShinigamiPortraitUrl from "../assets/images/boss_shinigami_portrait_1796826212833.jpg";
import bossShogunPortraitUrl from "../assets/images/boss_shogun_portrait_1796825111045.jpg";
import bossTenguPortraitUrl from "../assets/images/boss_tengu_portrait_1796825112744.jpg";
import charPyroAkaneUrl from "../assets/images/character_pyro_akane_1796906359543.jpg";
import charScholarSoraUrl from "../assets/images/character_scholar_sora_1796906358689.jpg";
import charShinobiRenUrl from "../assets/images/character_shinobi_ren_1796906358871.jpg";
import comicCrimsonEscapeUrl from "../assets/images/comic_panel_crimson_escape_1796860539692.jpg";
import comicDragonBondUrl from "../assets/images/comic_panel_dragon_bond_1796860540560.jpg";
import comicSealRitualUrl from "../assets/images/comic_panel_seal_ritual_1796860539996.jpg";
import dragonCutinBannerUrl from "../assets/images/dragon_cutin_banner_1796778227217.jpg";
import dragonRelicsAltarArtUrl from "../assets/images/dragon_relics_altar_art_1796906361063.jpg";
import oniCutinBannerUrl from "../assets/images/oni_cutin_banner_1796778228346.jpg";
import playerWardenPortraitUrl from "../assets/images/player_warden_portrait_1796826213544.jpg";
import sanctuaryAltarMuralUrl from "../assets/images/sanctuary_altar_mural_1796820979641.jpg";
import shadowCutinBannerUrl from "../assets/images/shadow_cutin_banner_1796820977994.jpg";
import shrineDawnVictoryUrl from "../assets/images/shrine_dawn_victory_1796820979356.jpg";
import stalkerOniCardUrl from "../assets/images/stalker_oni_card_1796826211993.jpg";
import stalkerWitchCardUrl from "../assets/images/stalker_witch_card_1796826212544.jpg";
import type { BossArchetype } from "./shrineTypes";

export const BLOODMOON_AWAKENING_ART = bloodmoonAwakeningBannerUrl;
export const WARDEN_PORTRAIT_ART = playerWardenPortraitUrl;
export const ONI_BESTIARY_ART = stalkerOniCardUrl;
export const WITCH_BESTIARY_ART = stalkerWitchCardUrl;

const BOSS_PORTRAIT_MAP: Record<BossArchetype, string> = {
  oni: bossOniPortraitUrl,
  kitsune: bossKitsunePortraitUrl,
  tengu: bossTenguPortraitUrl,
  shogun: bossShogunPortraitUrl,
  eclipse: bossEclipsePortraitUrl,
  arachne: bossArachnePortraitUrl,
  shinigami: bossShinigamiPortraitUrl,
  hydra: bossHydraPortraitUrl,
};

export function getBossPortraitUrl(archetype: BossArchetype): string {
  return BOSS_PORTRAIT_MAP[archetype] ?? bossOniPortraitUrl;
}

export type SkillArtKind =
  | "dash"
  | "clan"
  | "frost"
  | "flare"
  | "ultimate"
  | "parry"
  | "burst"
  | "burn"
  | "heal"
  | "breach"
  | "warp"
  | "bell";

const SKILL_PAINTED_ICON_MAP: Record<SkillArtKind, string> = {
  dash: charShinobiRenUrl,
  clan: comicDragonBondUrl,
  frost: comicSealRitualUrl,
  flare: shrineDawnVictoryUrl,
  ultimate: dragonCutinBannerUrl,
  parry: sanctuaryAltarMuralUrl,
  burst: oniCutinBannerUrl,
  burn: charPyroAkaneUrl,
  heal: dragonRelicsAltarArtUrl,
  breach: bossArenaToriiBackdropUrl,
  warp: shadowCutinBannerUrl,
  bell: charScholarSoraUrl,
};

export function getSkillIconUrl(kind: SkillArtKind): string {
  return SKILL_PAINTED_ICON_MAP[kind] ?? comicCrimsonEscapeUrl;
}
