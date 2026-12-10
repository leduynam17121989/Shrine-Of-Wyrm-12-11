import comicDragonBondUrl from "../assets/images/comic_panel_dragon_bond_1796860540560.jpg";
import dragonCutinBannerUrl from "../assets/images/dragon_cutin_banner_1796778227217.jpg";
import dragonRelicsAltarArtUrl from "../assets/images/dragon_relics_altar_art_1796906361063.jpg";
import wyrmAncientEggUrl from "../assets/images/wyrm_ancient_egg_1796906720223.jpg";
import wyrmAzureFrostUrl from "../assets/images/wyrm_azure_frost_1796906720023.jpg";
import wyrmCelestialGoldUrl from "../assets/images/wyrm_celestial_gold_1796906719486.jpg";
import wyrmFlameCrimsonUrl from "../assets/images/wyrm_flame_crimson_1796906719113.jpg";
import wyrmForestJadeUrl from "../assets/images/wyrm_forest_jade_1796906721221.jpg";
import wyrmVoidBloodmoonUrl from "../assets/images/wyrm_void_bloodmoon_1796906718773.jpg";
import { getDragonSpeciesById } from "./shrineProgression";
import type { DragonClan } from "./shrineTypes";

const CLAN_WYRM_PAINTINGS: Record<DragonClan, readonly [string, string]> = {
  Flame: [wyrmFlameCrimsonUrl, dragonCutinBannerUrl],
  Desert: [wyrmCelestialGoldUrl, wyrmFlameCrimsonUrl],
  Frost: [wyrmAzureFrostUrl, wyrmForestJadeUrl],
  Storm: [wyrmAzureFrostUrl, wyrmCelestialGoldUrl],
  Mist: [wyrmForestJadeUrl, wyrmAzureFrostUrl],
  River: [wyrmAzureFrostUrl, wyrmForestJadeUrl],
  Bloodmoon: [wyrmVoidBloodmoonUrl, wyrmFlameCrimsonUrl],
  Void: [wyrmVoidBloodmoonUrl, wyrmAzureFrostUrl],
  Forest: [wyrmForestJadeUrl, comicDragonBondUrl],
  Celestial: [wyrmCelestialGoldUrl, comicDragonBondUrl],
};

/**
 * Painted East Asian Dark Fantasy dragon artwork per clan, species, and evolution star.
 */
export function getPaintedDragonArtUrl(speciesId: string, star: number = 1): string {
  const sp = getDragonSpeciesById(speciesId);
  const pair = CLAN_WYRM_PAINTINGS[sp.clan] ?? [wyrmFlameCrimsonUrl, wyrmCelestialGoldUrl];
  if (star >= 9 && sp.clan !== "Bloodmoon" && sp.clan !== "Void") {
    return sp.index % 2 === 0 ? wyrmCelestialGoldUrl : pair[1];
  }
  return pair[sp.index % pair.length] ?? wyrmFlameCrimsonUrl;
}

/**
 * Painted East Asian Dark Fantasy dragon egg artwork per species.
 */
export function getPaintedEggArtUrl(speciesId: string): string {
  const sp = getDragonSpeciesById(speciesId);
  return sp.index % 3 === 0 ? dragonRelicsAltarArtUrl : wyrmAncientEggUrl;
}
