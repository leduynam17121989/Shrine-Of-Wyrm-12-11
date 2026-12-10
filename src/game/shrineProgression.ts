import type {
  AltarSpec,
  AppLanguage,
  BiomePhysicsRule,
  BiomePropStyle,
  BloodmoonOathId,
  BossArchetype,
  BossCombatTrait,
  ChapterSpec,
  ConcreteMazeBlueprintId,
  DragonClan,
  DragonEggSpecies,
  DragonEvoPath,
  DragonSkillKind,
  DualDragonComboSpec,
  FloorBountyState,
  FloorMutatorSpec,
  GameTestConfig,
  MazeBiomeSpec,
  MazeBlueprintId,
  MazeBlueprintSpec,
  MazeCardId,
  MazeCardSpec,
  SanctumSaveData,
  SkillMasteryId,
  SkillMasterySpec,
  UpgradeId,
  UpgradeSpec,
} from "./shrineTypes";
import {
  DEFAULT_CONSUMABLE_IDS,
  DEFAULT_STARTER_SKILL_IDS,
} from "./shrineSkillsCatalog";

export const SANCTUM_SAVE_KEY = "shrine_of_wyrm_sanctum_v5";

export const DEFAULT_TEST_CONFIG: GameTestConfig = {
  startFloor: 1,
  difficultyScale: 1.0,
  mazeSizeMode: "auto",
  cameraViewMode: "top_down",
  mazeBlueprint: "auto_variety",
  mazeSeedOffset: 0,
  preferredFloorMode: "auto",
};

// ================= 1. 100 UNIQUE DRAGON EGG SPECIES (1★ - 10★) =================

const CLAN_META: Record<
  DragonClan,
  {
    skillType: DragonSkillKind;
    hexes: string[];
    secHexes: string[];
    viNoun: string;
    enNoun: string;
    jaNoun: string;
    skillVi: string;
    skillEn: string;
    skillJa: string;
    descVi: string;
    descEn: string;
    descJa: string;
  }
> = {
  Flame: {
    skillType: "flare",
    hexes: ["#f97316", "#ea580c", "#fb923c", "#ef4444", "#f59e0b"],
    secHexes: ["#fde68a", "#fed7aa", "#fef08a"],
    viNoun: "Hỏa Long",
    enNoun: "Flame Wyrm",
    jaNoun: "炎龍",
    skillVi: "Long Hồn Chiếu Sáng",
    skillEn: "Solar Flare",
    skillJa: "龍魂閃光",
    descVi: "+25% Dầu đèn, choáng quái 3s & quét Trứng",
    descEn: "+25% Oil, stuns nearby foes 3s & pings Eggs",
    descJa: "灯油+25%・3秒怯み・卵探知",
  },
  Mist: {
    skillType: "veil",
    hexes: ["#10b981", "#059669", "#34d399", "#14b8a6", "#2dd4bf"],
    secHexes: ["#a7f3d0", "#99f6e4", "#d1fae5"],
    viNoun: "Sương Long",
    enNoun: "Mist Serpent",
    jaNoun: "霧龍",
    skillVi: "Ẩn Thân Sương Mù",
    skillEn: "Shadow Veil",
    skillJa: "霧隠れ",
    descVi: "Tắt tiếng chân 4.5s & hồi +40% Hơi thở/Thể lực",
    descEn: "Silences footsteps 4.5s & refills +40% Breath/Stamina",
    descJa: "4.5秒無音化・息＆スタミナ+40%",
  },
  Storm: {
    skillType: "thunder",
    hexes: ["#38bdf8", "#0284c7", "#0ea5e9", "#60a5fa", "#22d3ee"],
    secHexes: ["#bae6fd", "#e0f2fe", "#a5f3fc"],
    viNoun: "Lôi Long",
    enNoun: "Storm Drake",
    jaNoun: "雷龍",
    skillVi: "Thiên Lôi Trấn Áp",
    skillEn: "Thunder Roar",
    skillJa: "天雷波動",
    descVi: "Làm choáng toàn bộ quái trong 14m suốt 4.5s",
    descEn: "Lightning stuns all monsters within 14m for 4.5s",
    descJa: "14m内の全敵を4.5秒スタン",
  },
  Bloodmoon: {
    skillType: "radar",
    hexes: ["#f43f5e", "#e11d48", "#fb7185", "#be123c", "#dc2626"],
    secHexes: ["#fda4af", "#fecdd3", "#fecaca"],
    viNoun: "Huyết Long",
    enNoun: "Blood Wyvern",
    jaNoun: "紅月龍",
    skillVi: "Huyết Ấn Soi Đường",
    skillEn: "Crimson Sight",
    skillJa: "紅印透視",
    descVi: "Hiện toàn bộ Quái & Trứng trên Minimap 9s + 180đ",
    descEn: "Reveals Monsters & Eggs on Minimap 9s + 180 pts",
    descJa: "9秒間マップ透視＆+180点",
  },
  Celestial: {
    skillType: "astral",
    hexes: ["#a855f7", "#9333ea", "#c084fc", "#facc15", "#e879f9"],
    secHexes: ["#fef08a", "#f3e8ff", "#fde047"],
    viNoun: "Tinh Tú Long",
    enNoun: "Astral Wyrm",
    jaNoun: "星辰龍",
    skillVi: "Tinh Tú Xung Chấn",
    skillEn: "Astral Pulse",
    skillJa: "星辰波動",
    descVi: "Giải lời nguyền Phù Thủy, +8s đồng hồ & choáng 3.5s",
    descEn: "Clears Witch Curse, +8s clock & stuns 3.5s",
    descJa: "呪い解除・時間+8秒・3.5秒怯み",
  },
  Forest: {
    skillType: "veil",
    hexes: ["#22c55e", "#16a34a", "#4ade80", "#84cc16", "#15803d"],
    secHexes: ["#bbf7d0", "#d9f99d", "#dcfce7"],
    viNoun: "Mộc Long",
    enNoun: "Verdant Wyrm",
    jaNoun: "翠森龍",
    skillVi: "Lâm Tĩnh Hồi Sinh",
    skillEn: "Canopy Veil",
    skillJa: "森羅の帳",
    descVi: "Ẩn thân 4.5s & hồi +40% Thể lực/Hơi thở",
    descEn: "Stealth veil 4.5s & +40% Breath/Stamina",
    descJa: "4.5秒潜伏・息＆スタミナ+40%",
  },
  Desert: {
    skillType: "flare",
    hexes: ["#eab308", "#d97706", "#facc15", "#ca8a04", "#fbbf24"],
    secHexes: ["#fef9c3", "#fde68a", "#fef3c7"],
    viNoun: "Sa Long",
    enNoun: "Dune Wyvern",
    jaNoun: "砂漠龍",
    skillVi: "Cát Vàng Rực Sáng",
    skillEn: "Mirage Sunflare",
    skillJa: "陽炎閃光",
    descVi: "+25% Dầu đèn, choáng quái gần & soi Trứng",
    descEn: "+25% Oil, stuns nearby foes & Egg ping",
    descJa: "灯油+25%・怯み＆卵探知",
  },
  River: {
    skillType: "thunder",
    hexes: ["#06b6d4", "#0891b2", "#22d3ee", "#0d9488", "#3b82f6"],
    secHexes: ["#cffafe", "#a5f3fc", "#bfdbfe"],
    viNoun: "Thủy Long",
    enNoun: "Tidal Leviathan",
    jaNoun: "蒼海龍",
    skillVi: "Thủy Triều Xung Kích",
    skillEn: "Tidal Surge",
    skillJa: "海流波動",
    descVi: "Sóng nước đẩy lùi & choáng quái trong 14m suốt 4.5s",
    descEn: "Tidal wave stuns monsters within 14m for 4.5s",
    descJa: "14m内の全敵を4.5秒スタン",
  },
  Frost: {
    skillType: "radar",
    hexes: ["#7dd3fc", "#60a5fa", "#93c5fd", "#a5f3fc", "#818cf8"],
    secHexes: ["#ffffff", "#e0f2fe", "#e0e7ff"],
    viNoun: "Băng Long",
    enNoun: "Glacier Wyrm",
    jaNoun: "氷結龍",
    skillVi: "Hàn Băng Cảm Ứng",
    skillEn: "Frost Sight",
    skillJa: "氷鏡透視",
    descVi: "Hiện toàn bộ Quái & Trứng trên Minimap 9s + 180đ",
    descEn: "Reveals Monsters & Eggs on Minimap 9s + 180 pts",
    descJa: "9秒間マップ透視＆+180点",
  },
  Void: {
    skillType: "astral",
    hexes: ["#8b5cf6", "#6366f1", "#c026d3", "#a855f7", "#ec4899"],
    secHexes: ["#f5d0fe", "#ddd6fe", "#fbcfe8"],
    viNoun: "Hư Vô Long",
    enNoun: "Void Sovereign",
    jaNoun: "虚無龍",
    skillVi: "Hư Vô Phá Nguyền",
    skillEn: "Void Cleanse",
    skillJa: "虚無破呪",
    descVi: "Giải nguyền tắt đèn, +8s đồng hồ & choáng quái 3.5s",
    descEn: "Clears Blackout Curse, +8s timer & stuns 3.5s",
    descJa: "暗闇呪い解除・+8秒・3.5秒怯み",
  },
};

const EPITHETS_VI = [
  "Sơ Khai",
  "Xích Viêm",
  "Linh Mộc",
  "Bão Tố",
  "Nguyệt Ảnh",
  "Hoàng Kim",
  "Thanh Ngọc",
  "Thần Phong",
  "Huyền Thiết",
  "Cửu Thiên",
];
const EPITHETS_EN = [
  "Dawn",
  "Ember",
  "Verdant",
  "Tempest",
  "Moonlit",
  "Gilded",
  "Jade",
  "Zephyr",
  "Obsidian",
  "Celestial",
];
const EPITHETS_JA = [
  "初原",
  "紅蓮",
  "翠玉",
  "嵐迅",
  "月影",
  "黄金",
  "翡翠",
  "神風",
  "黒鉄",
  "九天",
];

const STARTER_FIVE: DragonEggSpecies[] = [
  {
    index: 1,
    id: "ember_wyrm",
    clan: "Flame",
    skillType: "flare",
    rarity: "Common",
    minFloor: 1,
    name: { vi: "Trứng Hỏa Long #001", en: "Ember Wyrm Egg #001", ja: "炎龍の卵 #001" },
    companionName: { vi: "Hỏa Long", en: "Ember Wyrm", ja: "炎龍" },
    skillName: { vi: "Long Hồn Chiếu Sáng", en: "Solar Flare", ja: "龍魂閃光" },
    skillDesc: {
      vi: "+25% Dầu đèn, choáng quái gần 3s & hiện cột sáng Trứng",
      en: "+25% Oil, stuns nearby foes 3s & pings Egg beacons",
      ja: "灯油+25%・3秒怯み・卵探知",
    },
    hex: "#f97316",
    secondaryHex: "#fde68a",
  },
  {
    index: 2,
    id: "mist_serpent",
    clan: "Mist",
    skillType: "veil",
    rarity: "Common",
    minFloor: 1,
    name: { vi: "Trứng Sương Long #002", en: "Mist Serpent Egg #002", ja: "霧龍の卵 #002" },
    companionName: { vi: "Sương Long", en: "Mist Serpent", ja: "霧龍" },
    skillName: { vi: "Ẩn Thân Sương Mù", en: "Shadow Dash", ja: "霧隠れ" },
    skillDesc: {
      vi: "Vô hiệu hóa tiếng bước chân 4.5s & hồi +40% Hơi thở/Thể lực",
      en: "Silences footsteps 4.5s & refills +40% Breath/Stamina",
      ja: "4.5秒無音化・息＆スタミナ+40%",
    },
    hex: "#10b981",
    secondaryHex: "#a7f3d0",
  },
  {
    index: 3,
    id: "storm_drake",
    clan: "Storm",
    skillType: "thunder",
    rarity: "Rare",
    minFloor: 2,
    name: { vi: "Trứng Lôi Long #003", en: "Storm Drake Egg #003", ja: "雷龍の卵 #003" },
    companionName: { vi: "Lôi Long", en: "Storm Drake", ja: "雷龍" },
    skillName: { vi: "Thiên Lôi Trấn Áp", en: "Thunder Roar", ja: "天雷波動" },
    skillDesc: {
      vi: "Sấm sét làm choáng toàn bộ quái trong 14m suốt 4.5s",
      en: "Lightning shockwave stuns monsters within 14m for 4.5s",
      ja: "14m内の全敵を4.5秒スタン",
    },
    hex: "#38bdf8",
    secondaryHex: "#bae6fd",
  },
  {
    index: 4,
    id: "bloodmoon_wyvern",
    clan: "Bloodmoon",
    skillType: "radar",
    rarity: "Epic",
    minFloor: 4,
    name: { vi: "Trứng Huyết Long #004", en: "Bloodmoon Egg #004", ja: "紅月龍の卵 #004" },
    companionName: { vi: "Huyết Long", en: "Blood Wyvern", ja: "紅月龍" },
    skillName: { vi: "Huyết Ấn Soi Đường", en: "Crimson Ward", ja: "紅印透視" },
    skillDesc: {
      vi: "Hiện toàn bộ quái & Trứng trên Minimap 9s + +180 điểm",
      en: "Reveals Monsters & Eggs on Minimap 9s + +180 Score",
      ja: "9秒間マップ透視＆+180点",
    },
    hex: "#f43f5e",
    secondaryHex: "#fda4af",
  },
  {
    index: 5,
    id: "void_leviathan",
    clan: "Celestial",
    skillType: "astral",
    rarity: "Mythic",
    minFloor: 6,
    name: { vi: "Trứng Tinh Tú Long #005", en: "Astral Leviathan Egg #005", ja: "星龍の卵 #005" },
    companionName: { vi: "Tinh Tú Long", en: "Astral Wyrm", ja: "星辰龍" },
    skillName: { vi: "Tinh Tú Xung Chấn", en: "Astral Pulse", ja: "星辰波動" },
    skillDesc: {
      vi: "Giải lời nguyền Phù Thủy, +8s đồng hồ & làm choáng quái 3.5s",
      en: "Clears Witch Curse, +8s floor clock & stuns foes 3.5s",
      ja: "呪い解除・時間+8秒・3.5秒怯み",
    },
    hex: "#a855f7",
    secondaryHex: "#fef08a",
  },
];

const CLAN_ORDER: DragonClan[] = [
  "Flame",
  "Mist",
  "Storm",
  "Bloodmoon",
  "Celestial",
  "Forest",
  "Desert",
  "River",
  "Frost",
  "Void",
];

function buildHundredDragonSpecies(): DragonEggSpecies[] {
  const list: DragonEggSpecies[] = [...STARTER_FIVE];
  for (let i = 6; i <= 100; i++) {
    const clan = CLAN_ORDER[(i - 1) % CLAN_ORDER.length];
    const meta = CLAN_META[clan];
    const epIdx = Math.floor((i - 1) / CLAN_ORDER.length) % EPITHETS_VI.length;
    const rarity: DragonEggSpecies["rarity"] =
      i >= 76 ? "Mythic" : i >= 46 ? "Epic" : i >= 21 ? "Rare" : "Common";
    const numTag = `#${String(i).padStart(3, "0")}`;
    list.push({
      index: i,
      id: `wyrm_${String(i).padStart(3, "0")}`,
      clan,
      skillType: meta.skillType,
      rarity,
      minFloor: Math.max(1, Math.min(80, Math.floor((i - 1) * 0.8) + 1)),
      name: {
        vi: `Trứng ${meta.viNoun} ${EPITHETS_VI[epIdx]} ${numTag}`,
        en: `${EPITHETS_EN[epIdx]} ${meta.enNoun} Egg ${numTag}`,
        ja: `${EPITHETS_JA[epIdx]}${meta.jaNoun}の卵 ${numTag}`,
      },
      companionName: {
        vi: `${meta.viNoun} ${EPITHETS_VI[epIdx]}`,
        en: `${EPITHETS_EN[epIdx]} ${meta.enNoun}`,
        ja: `${EPITHETS_JA[epIdx]}${meta.jaNoun}`,
      },
      skillName: {
        vi: meta.skillVi,
        en: meta.skillEn,
        ja: meta.skillJa,
      },
      skillDesc: {
        vi: meta.descVi,
        en: meta.descEn,
        descJa: undefined,
        ja: meta.descJa,
      } as Record<AppLanguage, string>,
      hex: meta.hexes[(i + epIdx) % meta.hexes.length],
      secondaryHex: meta.secHexes[(i + epIdx) % meta.secHexes.length],
    });
  }
  return list;
}

export const DRAGON_EGG_SPECIES: DragonEggSpecies[] = buildHundredDragonSpecies();

export function getDragonSpeciesById(speciesId: string): DragonEggSpecies {
  return (
    DRAGON_EGG_SPECIES.find((d) => d.id === speciesId) ?? DRAGON_EGG_SPECIES[0]
  );
}

// ================= 2. 100 UNIQUE MAZE BIOMES (Rừng Rậm, Sa Mạc, Sông Hồ, Đầm Lầy, Tuyết, Nham, Sakura, Sấm Sét, Hoàng Hôn, Hư Vô) =================

interface BaseBiomeDef {
  style: BiomePropStyle;
  name: Record<AppLanguage, string>;
  floorHexA: string;
  floorHexB: string;
  wallHex: string;
  trimHex: string;
  fogHex: string;
  accentHex: string;
  mossAmount: number;
}

const BASE_BIOMES: BaseBiomeDef[] = [
  {
    style: "forest",
    name: { vi: "Rừng Rậm Cổ Mộc", en: "Deep Bamboo Forest", ja: "古木竹林" },
    floorHexA: "#1e2e24",
    floorHexB: "#263b2d",
    wallHex: "#1c261f",
    trimHex: "#22c55e",
    fogHex: "#0a160f",
    accentHex: "#4ade80",
    mossAmount: 0.9,
  },
  {
    style: "desert",
    name: { vi: "Sa Mạc Bão Cát", en: "Sunken Sandstone Dunes", ja: "砂漠遺跡" },
    floorHexA: "#4a3822",
    floorHexB: "#5c4529",
    wallHex: "#3a2a19",
    trimHex: "#f59e0b",
    fogHex: "#19120a",
    accentHex: "#fbbf24",
    mossAmount: 0.05,
  },
  {
    style: "river",
    name: { vi: "Sông Hồ Sương Lạnh", en: "Jade Lotus River", ja: "翡翠河湖" },
    floorHexA: "#142c38",
    floorHexB: "#1a3b4b",
    wallHex: "#172530",
    trimHex: "#06b6d4",
    fogHex: "#07141c",
    accentHex: "#22d3ee",
    mossAmount: 0.35,
  },
  {
    style: "swamp",
    name: { vi: "Đầm Lầy Độc Tố", en: "Miasma Bog Shrine", ja: "瘴気沼地" },
    floorHexA: "#241e33",
    floorHexB: "#2e2640",
    wallHex: "#1b1726",
    trimHex: "#a855f7",
    fogHex: "#0d0914",
    accentHex: "#c084fc",
    mossAmount: 0.75,
  },
  {
    style: "frost",
    name: { vi: "Núi Tuyết Băng Giá", en: "Frostpeak Glacier", ja: "氷雪聖域" },
    floorHexA: "#26374a",
    floorHexB: "#334b63",
    wallHex: "#1c2836",
    trimHex: "#7dd3fc",
    fogHex: "#0a131f",
    accentHex: "#bae6fd",
    mossAmount: 0.1,
  },
  {
    style: "magma",
    name: { vi: "Dung Nham Hỏa Ngục", en: "Obsidian Caldera", ja: "溶岩煉獄" },
    floorHexA: "#2b1919",
    floorHexB: "#381f1e",
    wallHex: "#1f1414",
    trimHex: "#ef4444",
    fogHex: "#170909",
    accentHex: "#fb7185",
    mossAmount: 0.0,
  },
  {
    style: "sakura",
    name: { vi: "Vườn Hoa Anh Đào", en: "Sakura Twilight Yard", ja: "紅桜庭園" },
    floorHexA: "#30232e",
    floorHexB: "#3d2c3b",
    wallHex: "#291922",
    trimHex: "#f472b6",
    fogHex: "#140b12",
    accentHex: "#fbcfe8",
    mossAmount: 0.4,
  },
  {
    style: "storm",
    name: { vi: "Cổ Tự Sấm Sét", en: "Stormpeak Copper Hall", ja: "雷鳴古寺" },
    floorHexA: "#1c2638",
    floorHexB: "#25334a",
    wallHex: "#161d2b",
    trimHex: "#38bdf8",
    fogHex: "#090e18",
    accentHex: "#7dd3fc",
    mossAmount: 0.2,
  },
  {
    style: "amber",
    name: { vi: "Bí Cảnh Hoàng Hôn", en: "Gilded Dusk Ruins", ja: "黄昏神殿" },
    floorHexA: "#3b2820",
    floorHexB: "#4c3227",
    wallHex: "#2b1d17",
    trimHex: "#fb923c",
    fogHex: "#160d0a",
    accentHex: "#fed7aa",
    mossAmount: 0.15,
  },
  {
    style: "void",
    name: { vi: "Hư Vô Nhật Thực", en: "Celestial Eclipse Void", ja: "虚無日蝕" },
    floorHexA: "#16162b",
    floorHexB: "#201e3b",
    wallHex: "#10101f",
    trimHex: "#c084fc",
    fogHex: "#070612",
    accentHex: "#e9d5ff",
    mossAmount: 0.0,
  },
];

function blendHex(hexA: string, hexB: string, ratioB: number): string {
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const rA = (pa >> 16) & 255;
  const gA = (pa >> 8) & 255;
  const bA = pa & 255;
  const rB = (pb >> 16) & 255;
  const gB = (pb >> 8) & 255;
  const bB = pb & 255;
  const r = Math.round(rA * (1 - ratioB) + rB * ratioB);
  const g = Math.round(gA * (1 - ratioB) + gB * ratioB);
  const b = Math.round(bA * (1 - ratioB) + bB * ratioB);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Generates 100 unique Maze Biomes across Floors 1–100 (and loops with variations past 100):
 * Combines 10 Primary Biomes (Forest, Desert, River, Swamp, Frost, Magma, Sakura, Storm, Amber, Void)
 * with 10 Hybrid Accent Styles (e.g., Forest + River, Desert + Oasis, River + Sakura, etc.)
 */
export function getMazeBiomeForFloor(floor: number): MazeBiomeSpec {
  const f = Math.max(1, floor);
  const idx = (f - 1) % 100;
  const primaryIdx = idx % BASE_BIOMES.length;
  const shift = Math.floor(idx / BASE_BIOMES.length);
  const hybridIdx = (primaryIdx + shift) % BASE_BIOMES.length;

  const p = BASE_BIOMES[primaryIdx];
  const h = BASE_BIOMES[hybridIdx];
  const isPure = shift === 0;

  return {
    floor: f,
    biomeIndex: idx + 1,
    propStyle: p.style,
    hybridStyle: h.style,
    name: {
      vi: isPure ? p.name.vi : `${p.name.vi} × ${h.name.vi}`,
      en: isPure ? p.name.en : `${p.name.en} × ${h.name.en}`,
      ja: isPure ? p.name.ja : `${p.name.ja}×${h.name.ja}`,
    },
    subtitle: {
      vi: `Kiểu Mê Cung #${idx + 1}/100`,
      en: `Maze Style #${idx + 1}/100`,
      ja: `迷宮様式 #${idx + 1}/100`,
    },
    floorHexA: isPure ? p.floorHexA : blendHex(p.floorHexA, h.floorHexA, 0.35),
    floorHexB: isPure ? p.floorHexB : blendHex(p.floorHexB, h.floorHexB, 0.35),
    wallHex: isPure ? p.wallHex : blendHex(p.wallHex, h.wallHex, 0.32),
    trimHex: isPure ? p.trimHex : h.trimHex,
    fogHex: isPure ? p.fogHex : blendHex(p.fogHex, h.fogHex, 0.35),
    accentHex: isPure ? p.accentHex : h.accentHex,
    mossAmount: Number(((p.mossAmount + h.mossAmount) * 0.5).toFixed(2)),
  };
}

const CLAN_BIOME_AFFINITY: Record<DragonClan, BiomePropStyle[]> = {
  Flame: ["magma", "desert", "amber"],
  Mist: ["swamp", "forest", "river"],
  Storm: ["storm", "river", "frost"],
  Bloodmoon: ["magma", "amber", "void"],
  Celestial: ["sakura", "void", "amber"],
  Forest: ["forest", "sakura", "swamp"],
  Desert: ["desert", "amber", "magma"],
  River: ["river", "frost", "forest"],
  Frost: ["frost", "river", "storm"],
  Void: ["void", "swamp", "storm"],
};

export function checkBiomeClanSynergy(
  clan: DragonClan,
  biome: MazeBiomeSpec
): boolean {
  const affinity = CLAN_BIOME_AFFINITY[clan] ?? [];
  return (
    affinity.includes(biome.propStyle) || affinity.includes(biome.hybridStyle)
  );
}

export function getBiomePhysicsRule(biome: MazeBiomeSpec): BiomePhysicsRule {
  const s = biome.propStyle;
  if (s === "swamp" || s === "river") {
    return {
      id: "quiet_waters",
      label: { vi: "Thủy Vực Tĩnh Âm", en: "Silent Shallows", ja: "静寂の水辺" },
      summary: {
        vi: "Nước giảm 45% tiếng bước chân (khắc Blind Oni), tốc độ -10%",
        en: "Water muffles footsteps -45% vs Blind Oni, -10% speed",
        ja: "水音で足音-45%（鬼対策）・移動-10%",
      },
      speedMult: 0.9,
      noiseMult: 0.55,
      oilDrainMult: 1.0,
      lightDetectMult: 1.0,
      regenMult: 1.0,
      channelSpeedMult: 1.0,
      cooldownMult: 1.0,
    };
  }
  if (s === "frost") {
    return {
      id: "glacial_stride",
      label: { vi: "Băng Đạo Trượt Nhanh", en: "Glacial Stride", ja: "氷雪疾走" },
      summary: {
        vi: "Mặt băng giúp chạy nhanh hơn +14%, tiêu hao dầu +10%",
        en: "+14% movement speed on ice, +10% oil drain",
        ja: "氷上で移動速度+14%・灯油消費+10%",
      },
      speedMult: 1.14,
      noiseMult: 1.05,
      oilDrainMult: 1.1,
      lightDetectMult: 1.0,
      regenMult: 1.0,
      channelSpeedMult: 1.0,
      cooldownMult: 1.0,
    };
  }
  if (s === "magma" || s === "desert" || s === "amber") {
    return {
      id: "ember_glare",
      label: { vi: "Hào Quang Nhiệt Sa", en: "Ember Glare", ja: "灼熱残光" },
      summary: {
        vi: "Tiết kiệm -30% Dầu đèn, nhưng ánh sáng dễ bị Witch phát hiện (+18%)",
        en: "-30% Oil burn, but +18% Witch light detection",
        ja: "灯油消費-30%・光感知距離+18%",
      },
      speedMult: 1.0,
      noiseMult: 1.0,
      oilDrainMult: 0.7,
      lightDetectMult: 1.18,
      regenMult: 1.0,
      channelSpeedMult: 1.0,
      cooldownMult: 1.0,
    };
  }
  if (s === "storm" || s === "void") {
    return {
      id: "astral_surge",
      label: { vi: "Lôi Không Cộng Hưởng", en: "Void Surge", ja: "虚空共鳴" },
      summary: {
        vi: "Phá Phong Ấn nhanh +18% & hồi Kỹ năng Rồng nhanh hơn 15%",
        en: "+18% Seal channeling speed & -15% Dragon Skill CD",
        ja: "封印解除+18%・スキルCT-15%",
      },
      speedMult: 1.02,
      noiseMult: 1.0,
      oilDrainMult: 1.0,
      lightDetectMult: 1.0,
      regenMult: 1.0,
      channelSpeedMult: 1.18,
      cooldownMult: 0.85,
    };
  }
  return {
    id: "canopy_breath",
    label: { vi: "Linh Khí Cổ Mộc", en: "Sacred Canopy", ja: "古木霊気" },
    summary: {
      vi: "Hồi Thể Lực & Hơi Thở nhanh hơn +22% trong rừng thiêng",
      en: "+22% Stamina & Breath recovery among sacred woods",
      ja: "スタミナと息ゲージ回復+22%",
    },
    speedMult: 1.03,
    noiseMult: 0.92,
    oilDrainMult: 0.95,
    lightDetectMult: 1.0,
    regenMult: 1.22,
    channelSpeedMult: 1.0,
    cooldownMult: 1.0,
  };
}

export function computeDualDragonCombo(
  mainId: string,
  subId: string | null
): DualDragonComboSpec | null {
  if (!subId) return null;
  const main = getDragonSpeciesById(mainId);
  const sub = getDragonSpeciesById(subId);
  if (main.id === sub.id) return null;

  const pair = new Set<DragonClan>([main.clan, sub.clan]);
  if (main.clan === sub.clan) {
    return {
      id: "twin_lineage",
      name: { vi: "Song Long Đồng Tộc", en: "Twin Clan Resonance", ja: "同族双龍共鳴" },
      summary: {
        vi: "+25% Sát thương Đấu Boss & +15% tỷ lệ Chí mạng",
        en: "+25% Boss Duel ATK & +15% Crit chance",
        ja: "ボス攻撃力+25%・会心率+15%",
      },
      bonusSkillRadius: 1.5,
      bonusStunSec: 0.5,
      bonusOilMult: 1.0,
      bonusChannelMult: 1.0,
      bonusBossAtkMult: 1.25,
      bonusBossCrit: 0.15,
      turnHeal: 0,
    };
  }
  if (
    (pair.has("Flame") || pair.has("Desert") || pair.has("Bloodmoon")) &&
    (pair.has("Mist") || pair.has("River") || pair.has("Frost"))
  ) {
    return {
      id: "vapor_veil",
      name: { vi: "Sương Thần Hộ Thể", en: "Steam Sanctuary", ja: "霊霧加護" },
      summary: {
        vi: "Tiết kiệm -22% Dầu đèn, giảm nửa lời nguyền Witch & +14% Công Boss",
        en: "-22% Oil burn, halves Witch Curse & +14% Boss ATK",
        ja: "灯油消費-22%・呪い半減・ボス攻撃+14%",
      },
      bonusSkillRadius: 2.0,
      bonusStunSec: 0.6,
      bonusOilMult: 0.78,
      bonusChannelMult: 1.06,
      bonusBossAtkMult: 1.14,
      bonusBossCrit: 0.08,
      turnHeal: 4,
    };
  }
  if (
    (pair.has("Storm") || pair.has("Void")) &&
    (pair.has("River") || pair.has("Mist") || pair.has("Frost"))
  ) {
    return {
      id: "storm_surge",
      name: { vi: "Lôi Thủy Xung Chấn", en: "Tempest Surge", ja: "雷水衝波" },
      summary: {
        vi: "+4m tầm choáng Kỹ năng Rồng, +1.5s choáng & +16% Công Boss",
        en: "+4m Skill radius, +1.5s stun & +16% Boss ATK",
        ja: "スキル範囲+4m・怯み+1.5s・ボス攻撃+16%",
      },
      bonusSkillRadius: 4.0,
      bonusStunSec: 1.5,
      bonusOilMult: 0.92,
      bonusChannelMult: 1.08,
      bonusBossAtkMult: 1.16,
      bonusBossCrit: 0.12,
      turnHeal: 0,
    };
  }
  if (pair.has("Celestial") || pair.has("Void") || pair.has("Bloodmoon")) {
    return {
      id: "astral_piercer",
      name: { vi: "Tinh Không Phá Ấn", en: "Astral Seal Piercer", ja: "星辰破印" },
      summary: {
        vi: "Phá Phong Ấn nhanh +22% & +20% tỷ lệ Chí mạng Boss",
        en: "+22% faster Seal channeling & +20% Boss Crit rate",
        ja: "封印解除+22%・ボス会心+20%",
      },
      bonusSkillRadius: 2.0,
      bonusStunSec: 0.5,
      bonusOilMult: 0.95,
      bonusChannelMult: 1.22,
      bonusBossAtkMult: 1.15,
      bonusBossCrit: 0.2,
      turnHeal: 0,
    };
  }
  return {
    id: "verdant_pulse",
    name: { vi: "Song Long Hộ Mệnh", en: "Dual Wyrm Harmony", ja: "双龍調和" },
    summary: {
      vi: "Hồi +7 HP Rồng mỗi lượt Boss & +14% Công Boss",
      en: "Heals +7 Dragon HP per Boss turn & +14% Boss ATK",
      ja: "ボス戦毎ターンHP+7回復・ボス攻撃+14%",
    },
    bonusSkillRadius: 1.5,
    bonusStunSec: 0.5,
    bonusOilMult: 0.9,
    bonusChannelMult: 1.1,
    bonusBossAtkMult: 1.14,
    bonusBossCrit: 0.1,
    turnHeal: 7,
  };
}

export const BLOODMOON_OATHS: Array<{
  id: BloodmoonOathId;
  name: Record<AppLanguage, string>;
  desc: Record<AppLanguage, string>;
  bonusEggs: number;
}> = [
  {
    id: "dim_lantern",
    name: { vi: "Khế Ước Đèn Tàn", en: "Oath of Dim Flame", ja: "微光の誓約" },
    desc: {
      vi: "Giảm 25% tầm đèn pin → Qua tầng nhận +1 Trứng Kho",
      en: "-25% flashlight reach → +1 Bonus Banked Egg on clear",
      ja: "ライト射程-25% → クリア時龍卵+1",
    },
    bonusEggs: 1,
  },
  {
    id: "swift_oni",
    name: { vi: "Khế Ước Cuồng Huyết", en: "Oath of Swift Oni", ja: "狂鬼の誓約" },
    desc: {
      vi: "Quái chạy nhanh +18% → +1 Trứng Kho & +45% Điểm",
      en: "+18% Stalker speed → +1 Bonus Egg & +45% Score",
      ja: "敵速度+18% → 龍卵+1＆スコア+45%",
    },
    bonusEggs: 1,
  },
  {
    id: "fragile_ward",
    name: { vi: "Khế Ước Bạc Bùa", en: "Oath of Thin Wards", ja: "薄護符の誓約" },
    desc: {
      vi: "-1 Bùa khởi đầu → +1 Trứng Kho & +15% Công Rồng Boss",
      en: "-1 Starting Talisman → +1 Bonus Egg & +15% Boss ATK",
      ja: "初期護符-1 → 龍卵+1＆ボス攻撃+15%",
    },
    bonusEggs: 1,
  },
];

export const CHAPTER_LORE_CHRONICLES: Record<
  number,
  {
    title: Record<AppLanguage, string>;
    secretText: Record<AppLanguage, string>;
    perkText: Record<AppLanguage, string>;
  }
> = {
  1: {
    title: { vi: "Bia I · Đêm Thất Lạc Trứng Thần", en: "Stele I · Night of Scattered Eggs", ja: "第一碑・散りし龍卵の夜" },
    secretText: {
      vi: "Khi Huyết Nguyệt giáng xuống Đền Cổ, 100 Trứng Rồng vỡ phong ấn bay vào trăm tầng mê cung để tránh bàn tay Oni.",
      en: "When the Crimson Moon fell upon the Shrine, 100 Dragon Eggs fled into a hundred shifting labyrinths.",
      ja: "紅月が社を覆った夜、100の龍卵は鬼の手を逃れ百の迷宮へ飛び立った。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  2: {
    title: { vi: "Bia II · Tiếng Sáo Trong Sương Đỏ", en: "Stele II · Whisper in Bloodmist", ja: "第二碑・紅霧の笛" },
    secretText: {
      vi: "Blind Oni từng là người gác cổng trung thành; ánh sáng Huyết Nguyệt thiêu rụi đôi mắt hắn, để lại đôi tai sắc bén.",
      en: "The Blind Oni was once the Shrine's loyal gatekeeper until the Bloodmoon burned away his sight.",
      ja: "盲目のオニはかつて忠実な門番であったが、紅月に視力を焼かれ聴覚のみが残った。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  3: {
    title: { vi: "Bia III · Vu Nữ Giữ Đèn Tắt", en: "Stele III · The Cursed Miko", ja: "第三碑・呪われし巫女" },
    secretText: {
      vi: "Shrine Witch sợ ngọn lửa Rồng chân chính; mỗi bùa chú nàng ném ra đều nhằm dập tắt ánh sáng của kẻ đột nhập.",
      en: "The Shrine Witch fears pure Dragonfire; every violet ofuda she weaves seeks to snuff out intruders' lanterns.",
      ja: "呪術師の巫女は龍炎を恐れ、侵入者の灯火を封じるため紫の呪符を放つ。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  4: {
    title: { vi: "Bia IV · Bóng Khóc Sau Tấm Màn", en: "Stele IV · The Weeping Porcelain", ja: "第四碑・泣く白磁の影" },
    secretText: {
      vi: "Weeping Shadow chỉ đứng yên khi nhìn thấy ánh đèn, bởi ánh sáng gợi nhớ giọt nước mắt cuối cùng của nàng.",
      en: "The Weeping Shadow freezes inside lantern light, transfixed by echoes of her final mortal tears.",
      ja: "嘆きの影は灯火を浴びると、かつての涙の記憶に囚われ動きを止める。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  5: {
    title: { vi: "Bia V · Cổng Torii Hai Mặt", en: "Stele V · Twin Torii Mirage", ja: "第五碑・表裏の鳥居" },
    secretText: {
      vi: "Một cổng dẫn về Bình Minh Thánh Địa, cổng kia là cái bẫy ảo ảnh nuôi dưỡng cơn thịnh nộ của Tetsu-Oni.",
      en: "One gate opens toward Sanctuary Dawn; its scarlet twin is a mirage trap feeding the Oni's rage.",
      ja: "一方は聖域の夜明けへ、もう一方は鬼の怒りを呼び覚ます紅の幻影。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  6: {
    title: { vi: "Bia VI · Giao Ước Bàn Thờ Cổ", en: "Stele VI · Blood & Frost Pacts", ja: "第六碑・祭壇の契約" },
    secretText: {
      vi: "Không có phép màu miễn phí trong ngôi đền: mọi phước lành đều đòi lại bằng thời gian, ánh đèn hoặc sự cuồng nộ.",
      en: "No blessing in the Shrine comes free — every altar trades salvation for time, oil, or fury.",
      ja: "この社に無償の奇跡はない。全ての恩恵は時間か灯油か怒りと引き換えだ。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  7: {
    title: { vi: "Bia VII · Song Long Hợp Nhất", en: "Stele VII · Twin Wyrm Covenant", ja: "第七碑・双龍の契り" },
    secretText: {
      vi: "Khi hai dòng máu Rồng khác tộc cộng hưởng tại Thánh Địa, ngay cả Huyết Nguyệt Tôn Giả cũng phải chùn bước.",
      en: "When two Dragon Clans resonate side by side, even the Eclipse Sovereign trembles before their breath.",
      ja: "異なる龍族が共鳴する時、日蝕の魔王すらその咆哮に慄く。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
  8: {
    title: { vi: "Bia VIII · Bình Minh Phía Sau Nhật Thực", en: "Stele VIII · Dawn Beyond Eclipse", ja: "第八碑・日蝕の彼方の黎明" },
    secretText: {
      vi: "Thần Long 10★ sẽ xé tan bầu trời Nhật Thực, trả lại ánh nắng ban mai cho trăm tầng Đền Thờ cổ đại.",
      en: "At 10★ Apex Ascension, the Wyrm tears open the Eclipse sky and restores dawn to all hundred shrines.",
      ja: "十星に至る至高の神龍が日蝕を裂き、百の社に再び朝日が差し込む。",
    },
    perkText: { vi: "+3% Sức Công Rồng Vĩnh Viễn", en: "+3% Permanent Dragon ATK", ja: "永続守護龍攻撃力+3%" },
  },
};

export function getBossTraitForArchetype(
  archetype: BossArchetype,
  dragonClan: DragonClan,
  lang: AppLanguage
): {
  trait: BossCombatTrait;
  label: string;
  weakClans: DragonClan[];
  isWeakHit: boolean;
} {
  if (archetype === "oni" || archetype === "shogun") {
    const weakClans: DragonClan[] = ["Flame", "Storm", "Celestial"];
    return {
      trait: "iron_carapace",
      label:
        lang === "vi"
          ? "Giáp Sắt (Khắc: Hỏa/Lôi/Tinh Tú +25%)"
          : lang === "ja"
            ? "鉄甲（弱点：炎/雷/星辰 +25%）"
            : "Iron Carapace (Weak: Flame/Storm/Celestial +25%)",
      weakClans,
      isWeakHit: weakClans.includes(dragonClan),
    };
  }
  if (archetype === "kitsune" || archetype === "arachne") {
    const weakClans: DragonClan[] = ["Mist", "River", "Frost"];
    return {
      trait: "shadow_veil",
      label:
        lang === "vi"
          ? "Màn Ảo Ảnh (Khắc: Sương/Thủy/Băng +25%)"
          : lang === "ja"
            ? "幻影膜（弱点：霧/水/氷 +25%）"
            : "Mirage Veil (Weak: Mist/River/Frost +25%)",
      weakClans,
      isWeakHit: weakClans.includes(dragonClan),
    };
  }
  if (archetype === "hydra" || archetype === "eclipse") {
    const weakClans: DragonClan[] = ["Bloodmoon", "Void", "Celestial"];
    return {
      trait: "blood_siphon",
      label:
        lang === "vi"
          ? "Hấp Huyết (Khắc: Huyết/Hư Vô/Tinh Tú +25%)"
          : lang === "ja"
            ? "吸血（弱点：紅月/虚無/星辰 +25%）"
            : "Blood Siphon (Weak: Bloodmoon/Void/Celestial +25%)",
      weakClans,
      isWeakHit: weakClans.includes(dragonClan),
    };
  }
  const weakClans: DragonClan[] = ["Forest", "Desert", "Flame"];
  return {
    trait: "thunder_frenzy",
    label:
      lang === "vi"
        ? "Cuồng Phong (Khắc: Mộc/Sa/Hỏa +25%)"
        : lang === "ja"
          ? "暴風狂乱（弱点：森/砂/炎 +25%）"
          : "Gale Frenzy (Weak: Forest/Desert/Flame +25%)",
    weakClans,
    isWeakHit: weakClans.includes(dragonClan),
  };
}

// ================= 3. CHAPTERS, MUTATORS, UPGRADES, ALTARS =================

export const CHAPTER_SPECS: ChapterSpec[] = [
  {
    id: 1,
    minFloor: 1,
    name: {
      vi: "Chương I · Hành Lang Hoang Vu",
      en: "Chapter I · Outer Shrine",
      ja: "第一章・荒廃の社",
    },
    storyText: {
      vi: "Phá hết Phong Ấn Xanh để mở Huyết Nguyệt, giữ Bùa Hộ Thân & tìm Trứng Rồng trước khi Oni phát hiện.",
      en: "Shatter Spirit Seals to awaken Bloodmoon, claim a Dragon Egg, and escape the True Torii.",
      ja: "青い封印を全て解き放ち、紅月フェーズで真の鳥居へ向かえ。",
    },
    accentHex: "#38bdf8",
  },
  {
    id: 2,
    minFloor: 4,
    name: {
      vi: "Chương II · Vườn Sương Đỏ",
      en: "Chapter II · Bloodmist Woods",
      ja: "第二章・紅霧の森",
    },
    storyText: {
      vi: "Sương đỏ làm hẹp tầm đèn pin. Khéo léo trao đổi tại Bàn Thờ Nguyền.",
      en: "Thick crimson mist narrows your beam. Barter wisely at Cursed Altars.",
      ja: "紅霧が視界を狭める。祭壇の契約を見極めよ。",
    },
    accentHex: "#f59e0b",
  },
  {
    id: 3,
    minFloor: 8,
    name: {
      vi: "Chương III · Hầm Mộ Phù Thủy",
      en: "Chapter III · Witch's Catacombs",
      ja: "第三章・呪術師の地下墓",
    },
    storyText: {
      vi: "Shrine Witch nguyền tắt đèn khi rọi trúng — dùng Nín thở hoặc Kỹ năng Rồng để thoát thân.",
      en: "Shrine Witch seals lit beams — cut light or unleash Dragon Skill to counter.",
      ja: "呪術師の視線に注意。ライトを切るかスキルで対処せよ。",
    },
    accentHex: "#e879f9",
  },
  {
    id: 4,
    minFloor: 13,
    name: {
      vi: "Chương IV · Tháp Chuông Chìm",
      en: "Chapter IV · Sunken Bell Tower",
      ja: "第四章・沈んだ鐘楼",
    },
    storyText: {
      vi: "Bóng Đêm Than Khóc rình rập — rọi thẳng đèn pin để đóng băng chúng tại chỗ!",
      en: "Weeping Shadows stalk silent halls — freeze them with direct flashlight beams!",
      ja: "嘆きの影は光で石化する。振り返りを忘れるな。",
    },
    accentHex: "#22d3ee",
  },
  {
    id: 5,
    minFloor: 19,
    name: {
      vi: "Chương V · Lò Rèn Quỷ Oni",
      en: "Chapter V · Oni Forges",
      ja: "第五章・オニの鍛冶場",
    },
    storyText: {
      vi: "Bẫy xương dày đặc quanh Cổng Torii Giả. Đạp bẫy sẽ đánh thức Blind Oni!",
      en: "Bone traps guard Mirage Gates. Snapping bones summons Blind Oni immediately.",
      ja: "骨罠を踏めばBlind Oniが即座に襲来する。",
    },
    accentHex: "#ef4444",
  },
  {
    id: 6,
    minFloor: 26,
    name: {
      vi: "Chương VI · Đền Huyết Nguyệt",
      en: "Chapter VI · Bloodmoon Sanctum",
      ja: "第六章・紅月聖殿",
    },
    storyText: {
      vi: "Khi Phong Ấn cuối vỡ, Huyết Nguyệt giáng xuống — chạy thẳng về Cổng Torii Xanh!",
      en: "When the last seal shatters, race straight to the Jade Torii Gate!",
      ja: "最後の封印が砕けると紅月が降臨する。",
    },
    accentHex: "#fb7185",
  },
  {
    id: 7,
    minFloor: 35,
    name: {
      vi: "Chương VII · Ấn Ngự Long Thần",
      en: "Chapter VII · Wyrm Vault",
      ja: "第七章・龍神の封印庫",
    },
    storyText: {
      vi: "Hợp lực cùng Thần Long tiến hóa 10 bậc sao để đánh bại 24+ Boss tầng!",
      en: "Unite with your evolved Guardian Dragon across 10 star tiers!",
      ja: "進化した守護龍と共に強敵を討て。",
    },
    accentHex: "#fbbf24",
  },
  {
    id: 8,
    minFloor: 45,
    name: {
      vi: "Chương VIII · Vực Thẳm Nhật Thực",
      en: "Chapter VIII · Eclipse Abyss",
      ja: "第八章・蝕の深淵",
    },
    storyText: {
      vi: "Tầng vô tận (45–100+) thử thách bản lĩnh Người Giữ Đèn và Rồng 10★.",
      en: "Endless floors (45–100+) for 10★ Guardian Dragons and shrine masters.",
      ja: "伝説の灯守と10★守護龍が挑む無限深淵。",
    },
    accentHex: "#c084fc",
  },
];

export const FLOOR_MUTATORS: FloorMutatorSpec[] = [
  {
    id: "calm_night",
    minFloor: 1,
    name: { vi: "Đêm Tĩnh Lặng", en: "Calm Shrine Night", ja: "静寂の夜" },
    summary: {
      vi: "Cân bằng cơ bản · Thời gian & hồi hơi thở ổn định",
      en: "Standard Shrine conditions",
      ja: "標準的な探索環境",
    },
    accentHex: "#38bdf8",
  },
  {
    id: "blood_mist",
    minFloor: 2,
    name: { vi: "Sương Máu", en: "Blood Mist", ja: "紅霧" },
    summary: {
      vi: "Tia đèn ngắn hơn 15% nhưng dầu đèn hao chậm hơn 20%",
      en: "-15% beam range, 20% slower oil burn",
      ja: "照射範囲-15%・灯油消費20%軽減",
    },
    accentHex: "#f43f5e",
  },
  {
    id: "echoing_halls",
    minFloor: 2,
    name: { vi: "Hành Lang Vang Vọng", en: "Echoing Halls", ja: "反響する回廊" },
    summary: {
      vi: "Tiếng chạy vang xa hơn nhưng Hơi thở hồi nhanh +35%",
      en: "Sprinting echoes farther, +35% Breath regen",
      ja: "足音拡大・息回復+35%",
    },
    accentHex: "#f97316",
  },
  {
    id: "silent_hour",
    minFloor: 3,
    name: { vi: "Giờ Tắt Đèn", en: "Silent Hour", ja: "消灯の刻" },
    summary: {
      vi: "Định kỳ cúp điện ngắn trong sương, tăng thưởng Điểm +25%",
      en: "Periodic darkness surges, +25% Score multiplier",
      ja: "定期的暗転・スコア+25%",
    },
    accentHex: "#a855f7",
  },
];

export const UPGRADE_SPECS: UpgradeSpec[] = [
  {
    id: "lantern",
    title: { vi: "Đèn Thần Chiếu Xa", en: "Solar Lantern Rig", ja: "神域の灯火" },
    desc: {
      vi: "+2.2m tầm rọi & góc rộng đèn pin, tiết kiệm 20% dầu/cấp",
      en: "+2.2m flashlight range & wider beam, 20% less oil burn",
      ja: "照射+2.2m＆広角化・灯油消費20%軽減",
    },
    maxLevel: 10,
    baseCost: 1,
  },
  {
    id: "breath",
    title: { vi: "Hơi Thở Tàng Hình", en: "Phantom Breath", ja: "無音の息" },
    desc: {
      vi: "Tàng hình kéo dài thêm sau khi thả Nín thở & +22% hồi hơi",
      en: "Extends stealth cloak after HIDE & +22% Breath regen",
      ja: "潜伏後の無音延長＆回復+22%",
    },
    maxLevel: 10,
    baseCost: 1,
  },
  {
    id: "stamina",
    title: { vi: "Thần Hành Tốc Phong", en: "Gale Wind Stride", ja: "疾風迅雷歩" },
    desc: {
      vi: "+6% tốc độ chạy thật & +18% bền thể lực + hiệu ứng vệt gió",
      en: "+6% true move speed, +18% stamina & wind-trail FX",
      ja: "移動速度+6%・スタミナ効率+18%",
    },
    maxLevel: 10,
    baseCost: 1,
  },
  {
    id: "talisman",
    title: { vi: "Vòng Bùa Hộ Mệnh", en: "Orbiting Ward", ja: "守護護符環" },
    desc: {
      vi: "+1 Bùa xoay quanh nhân vật 3D mỗi ván",
      en: "+1 visible orbiting Talisman shield per run",
      ja: "開始時護符+1枚（3D環表示）",
    },
    maxLevel: 6,
    baseCost: 2,
  },
  {
    id: "greed",
    title: { vi: "Long Thần Bá Khí", en: "Wyrm Fury Greed", ja: "龍神覇気" },
    desc: {
      vi: "+18% Sức công Rồng Boss & +18% Điểm đền thờ mỗi cấp",
      en: "+18% Dragon Boss ATK & +18% Shrine Score per level",
      ja: "守護龍攻撃力＆スコア+18%",
    },
    maxLevel: 10,
    baseCost: 2,
  },
  {
    id: "ward",
    title: { vi: "Ấn Giải Tốc & Thời Gian", en: "Chrono Seal Ward", ja: "時空破印" },
    desc: {
      vi: "+12 giây mỗi tầng & phá Phong Ấn nhanh hơn +12%/cấp",
      en: "+12s floor timer & +12% faster Blue Seal channeling",
      ja: "制限時間+12秒・封印解除速度+12%",
    },
    maxLevel: 10,
    baseCost: 1,
  },
];

export function getUpgradeStatPreview(
  id: UpgradeId,
  level: number,
  lang: AppLanguage
): { current: string; next: string } {
  if (id === "lantern") {
    const r0 = 15 + level * 2.2;
    const r1 = 15 + (level + 1) * 2.2;
    return {
      current: lang === "vi" ? `Tầm rọi ${r0.toFixed(1)}m` : `${r0.toFixed(1)}m beam`,
      next: `${r1.toFixed(1)}m`,
    };
  }
  if (id === "breath") {
    const s0 = (0.5 + level * 0.25).toFixed(2);
    const s1 = (0.5 + (level + 1) * 0.25).toFixed(2);
    return {
      current: lang === "vi" ? `Dư âm ${s0}s` : `${s0}s Cloak`,
      next: `${s1}s`,
    };
  }
  if (id === "stamina") {
    const p0 = 100 + level * 6;
    const p1 = 100 + (level + 1) * 6;
    return {
      current: lang === "vi" ? `Tốc độ ${p0}%` : `Speed ${p0}%`,
      next: `${p1}%`,
    };
  }
  if (id === "talisman") {
    return {
      current: lang === "vi" ? `${2 + level} Bùa` : `${2 + level} Wards`,
      next: `${2 + level + 1}`,
    };
  }
  if (id === "greed") {
    const p0 = 100 + level * 18;
    const p1 = 100 + (level + 1) * 18;
    return {
      current: lang === "vi" ? `Công Rồng ${p0}%` : `Dragon ${p0}%`,
      next: `${p1}%`,
    };
  }
  const sec0 = level * 12;
  const sec1 = (level + 1) * 12;
  const spd0 = 100 + level * 12;
  const spd1 = 100 + (level + 1) * 12;
  return {
    current: `+${sec0}s · ${spd0}% Ấn`,
    next: `+${sec1}s · ${spd1}%`,
  };
}

// ================= 4. EGG FUSION & STAR ASCENSION SYSTEM =================

export interface FusionPreview {
  valid: boolean;
  reason?: Record<AppLanguage, string>;
  resultSpecies: DragonEggSpecies;
  resultStar: number;
  eggCost: number;
  isNewUnlock: boolean;
}

export function computeFusionPreview(
  speciesAId: string,
  speciesBId: string,
  sanctum: SanctumSaveData
): FusionPreview {
  const spA = getDragonSpeciesById(speciesAId);
  const spB = getDragonSpeciesById(speciesBId);
  const unlockedA = sanctum.unlockedSpeciesIds.includes(spA.id);
  const unlockedB = sanctum.unlockedSpeciesIds.includes(spB.id);
  const starA = getCompanionStarLevel(spA.id, sanctum.speciesStars);
  const starB = getCompanionStarLevel(spB.id, sanctum.speciesStars);
  const eggCost = 1;

  if (!unlockedA || !unlockedB) {
    return {
      valid: false,
      reason: {
        vi: "Cần mở khóa cả 2 Trứng Rồng trước khi Kết Hợp.",
        en: "Unlock both parent Dragons first before Fusing.",
        ja: "合成には2体の解放が必要です。",
      },
      resultSpecies: spA,
      resultStar: starA,
      eggCost,
      isNewUnlock: false,
    };
  }

  if (spA.id === spB.id) {
    // Same species fusion = direct +1★ Star Evolution!
    const nextStar = Math.min(10, starA + 1);
    return {
      valid: starA < 10 && sanctum.bankedEggs >= eggCost,
      reason:
        starA >= 10
          ? {
              vi: "Rồng đã đạt giới hạn Chí Tôn 10★!",
              en: "Dragon already reached 10★ Apex!",
              ja: "すでに10★最大進化です！",
            }
          : sanctum.bankedEggs < eggCost
            ? {
                vi: "Cần 1 Trứng Nâng Cấp trong kho để dung hợp thăng sao.",
                en: "Need 1 Banked Egg to complete Ascension Fusion.",
                ja: "強化用龍卵が1個必要です。",
              }
            : undefined,
      resultSpecies: spA,
      resultStar: nextStar,
      eggCost,
      isNewUnlock: false,
    };
  }

  // Deterministic cross-breed synergy index across the 100 Dragon Egg Species!
  const targetClanIdx =
    (CLAN_ORDER.indexOf(spA.clan) + CLAN_ORDER.indexOf(spB.clan) + 1) %
    CLAN_ORDER.length;
  const targetClan = CLAN_ORDER[targetClanIdx];
  const minTargetIndex = Math.min(
    95,
    Math.round((spA.index + spB.index) * 0.52) + 4
  );

  // Prefer an unowned higher-tier egg matching targetClan, else any unowned egg, else highest match
  const unownedInClan = DRAGON_EGG_SPECIES.find(
    (sp) =>
      sp.clan === targetClan &&
      sp.index >= minTargetIndex &&
      !sanctum.unlockedSpeciesIds.includes(sp.id)
  );
  const anyUnowned = DRAGON_EGG_SPECIES.find(
    (sp) =>
      sp.index >= Math.min(50, spA.index) &&
      !sanctum.unlockedSpeciesIds.includes(sp.id)
  );
  const fallbackMatch =
    DRAGON_EGG_SPECIES.find(
      (sp) => sp.clan === targetClan && sp.id !== spA.id && sp.id !== spB.id
    ) ?? DRAGON_EGG_SPECIES[(spA.index + spB.index) % DRAGON_EGG_SPECIES.length];

  const resultSpecies = unownedInClan ?? anyUnowned ?? fallbackMatch;
  const isNewUnlock = !sanctum.unlockedSpeciesIds.includes(resultSpecies.id);
  const inheritedStar = Math.min(10, Math.max(starA, starB) + 1);

  return {
    valid: sanctum.bankedEggs >= eggCost,
    reason:
      sanctum.bankedEggs < eggCost
        ? {
            vi: "Cần ít nhất 1 Trứng Nâng Cấp để vận hành Đài Kết Hợp.",
            en: "Need at least 1 Banked Egg to trigger Fusion.",
            ja: "合成には龍卵が1個必要です。",
          }
        : undefined,
    resultSpecies,
    resultStar: isNewUnlock
      ? Math.min(10, Math.max(2, Math.floor((starA + starB) * 0.5) + 1))
      : inheritedStar,
    eggCost,
    isNewUnlock,
  };
}

export function performEggFusion(
  speciesAId: string,
  speciesBId: string,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const preview = computeFusionPreview(speciesAId, speciesBId, sanctum);
  if (!preview.valid) return null;
  const unlockedSet = new Set(sanctum.unlockedSpeciesIds);
  unlockedSet.add(preview.resultSpecies.id);
  const existingStar = sanctum.speciesStars[preview.resultSpecies.id] ?? 1;
  const nextStar = Math.max(existingStar, preview.resultStar);

  return {
    ...sanctum,
    bankedEggs: sanctum.bankedEggs - preview.eggCost,
    totalHatched: sanctum.totalHatched + (preview.isNewUnlock ? 1 : 0),
    unlockedSpeciesIds: Array.from(unlockedSet),
    equippedSpeciesId: preview.resultSpecies.id,
    speciesStars: {
      ...sanctum.speciesStars,
      [preview.resultSpecies.id]: Math.min(10, nextStar),
    },
  };
}

export const SCORE_TO_EGG_COST = 400;
export const SCORE_TO_BATTLE_PACK_COST = 300;

export function getScoreAscensionCost(currentStar: number): number {
  return 500 + Math.max(1, currentStar) * 250;
}

export function exchangePointsForEgg(
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  if ((sanctum.spiritPoints ?? 0) < SCORE_TO_EGG_COST) return null;
  return {
    ...sanctum,
    spiritPoints: sanctum.spiritPoints - SCORE_TO_EGG_COST,
    bankedEggs: sanctum.bankedEggs + 1,
  };
}

export function buyBattlePackWithPoints(
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  if ((sanctum.spiritPoints ?? 0) < SCORE_TO_BATTLE_PACK_COST) return null;
  return {
    ...sanctum,
    spiritPoints: sanctum.spiritPoints - SCORE_TO_BATTLE_PACK_COST,
    starterPacks: (sanctum.starterPacks ?? 0) + 1,
  };
}

export function ascendEquippedWithPoints(
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spId = sanctum.equippedSpeciesId;
  const curStar = getCompanionStarLevel(spId, sanctum.speciesStars);
  if (curStar >= 10) return null;
  const cost = getScoreAscensionCost(curStar);
  if ((sanctum.spiritPoints ?? 0) < cost) return null;
  return {
    ...sanctum,
    spiritPoints: sanctum.spiritPoints - cost,
    speciesStars: {
      ...sanctum.speciesStars,
      [spId]: Math.min(10, curStar + 1),
    },
  };
}

export const ALTAR_SPECS: AltarSpec[] = [
  {
    id: "blood_hourglass",
    title: { vi: "Bàn Thờ Cát Máu", en: "Blood Hourglass Altar", ja: "血砂時計の祭壇" },
    boonText: {
      vi: "Chấp nhận: Phá ngay 1 Phong Ấn Xanh (hoặc +1 Bùa & +400 điểm)",
      en: "Accept: Instantly shatter 1 Blue Seal (or +1 Talisman & +400 pts)",
      ja: "契約：青封印1個即解除（または護符+1＆400点）",
    },
    curseText: {
      vi: "Rủi ro: Mất 12 giây đồng hồ & phát tiếng vang gọi Blind Oni",
      en: "Risk: -12s countdown time & summons Blind Oni",
      ja: "代償：制限時間-12秒＆Blind Oni接近",
    },
  },
  {
    id: "silent_pact",
    title: { vi: "Bàn Thờ Tĩnh Mịch", en: "Sanctuary Pact Altar", ja: "静寂の祭壇" },
    boonText: {
      vi: "Chấp nhận: Hồi 100% Dầu, Hơi thở, Thể lực & +15 giây đồng hồ",
      en: "Accept: Refill 100% Oil, Breath, Stamina & +15s Timer",
      ja: "契約：全資源100%回復＆時間+15秒",
    },
    curseText: {
      vi: "Rủi ro: Thu hút Shrine Witch tiến gần khu vực này",
      en: "Risk: Alerts Shrine Witch toward your position",
      ja: "代償：呪術師に居場所を知られる",
    },
  },
  {
    id: "dragon_greed",
    title: { vi: "Bàn Thờ Long Khế Ước", en: "Dragon Greed Altar", ja: "龍契の祭壇" },
    boonText: {
      vi: "Chấp nhận: Nhận Trứng tầng (nếu chưa đủ 1/1) hoặc +1 Bùa & +450 điểm",
      en: "Accept: Claim 1/1 Floor Egg (or +1 Talisman & +450 pts)",
      ja: "契約：龍卵(1/1)または護符+1＆450点獲得",
    },
    curseText: {
      vi: "Rủi ro: Quái vật tầng này hung hãn hơn +15%",
      en: "Risk: Floor monsters move +15% faster",
      ja: "代償：敵の移動速度+15%",
    },
  },
  {
    id: "spirit_mirror",
    title: { vi: "Gương Soi Yêu Ma", en: "Spirit Mirror Altar", ja: "破邪の鏡" },
    boonText: {
      vi: "Chấp nhận: Phá hủy Cổng Ảo Ảnh vĩnh viễn + nhận 1 Bùa Hộ Thân",
      en: "Accept: Banish Fake Mirage Gate & gain +1 Talisman",
      ja: "契約：偽の鳥居を消滅させ護符+1獲得",
    },
    curseText: {
      vi: "Rủi ro: Bị nguyền tắt đèn pin 2.8 giây",
      en: "Risk: Lantern cursed out for 2.8s",
      ja: "代償：2.8秒間ライト封印",
    },
  },
  {
    id: "shadow_frost",
    title: { vi: "Bàn Thờ Hàn Băng", en: "Glacial Freeze Altar", ja: "氷結契約の祭壇" },
    boonText: {
      vi: "Chấp nhận: Đóng băng toàn bộ quái 10 giây & mở Radar bản đồ 12 giây",
      en: "Accept: Freeze all monsters for 10s & reveal Minimap Radar 12s",
      ja: "契約：10秒間全敵を凍結＆12秒間マップ透視",
    },
    curseText: {
      vi: "Đánh đổi: Tiêu hao 45% Dầu đèn để duy trì phong ấn băng",
      en: "Trade-off: Consumes 45% Lantern Oil to power the frost seal",
      ja: "代償：灯油を45%消費する",
    },
  },
];

// 24 Named Bosses rotating & scaling infinitely across 8 archetypes
const BOSS_ROSTER: Array<{
  archetype: BossArchetype;
  name: Record<AppLanguage, string>;
  title: Record<AppLanguage, string>;
  hex: string;
}> = [
  { archetype: "oni", name: { vi: "Akuma Tetsu-Oni", en: "Akuma Tetsu-Oni", ja: "悪魔鉄オニ" }, title: { vi: "Thiết Quỷ Cổng Đền", en: "Iron Gate Breaker", ja: "門番鉄鬼" }, hex: "#ef4444" },
  { archetype: "kitsune", name: { vi: "Yako Tamamo", en: "Yako Tamamo", ja: "野狐玉藻" }, title: { vi: "Hồ Ly Lửa Tím", en: "Cinder Illusionist", ja: "九尾幻惑師" }, hex: "#f97316" },
  { archetype: "tengu", name: { vi: "Karura Sojobo", en: "Karura Sojobo", ja: "大天狗僧正坊" }, title: { vi: "Phong Dực Thiên Cẩu", en: "Tempest Wing Sovereign", ja: "嵐翼の覇者" }, hex: "#38bdf8" },
  { archetype: "shogun", name: { vi: "Kuroda Ashikaga", en: "Kuroda Ashikaga", ja: "呪将軍足利" }, title: { vi: "Bất Tử Kiếm Hồn", en: "Undying Blade Shogun", ja: "不滅の剣豪" }, hex: "#eab308" },
  { archetype: "arachne", name: { vi: "Jorogumo Kumo", en: "Jorogumo Kumo", ja: "絡新婦クモ" }, title: { vi: "Nữ Chúa Mạng Xương", en: "Boneweb Weaver", ja: "骨網の女王" }, hex: "#e879f9" },
  { archetype: "shinigami", name: { vi: "Enma Kage", en: "Enma Kage", ja: "冥界鎌エンマ" }, title: { vi: "Tử Thần Dẫn Hồn", en: "Soul Scythe Harvester", ja: "魂刈りの死神" }, hex: "#60a5fa" },
  { archetype: "hydra", name: { vi: "Yamata Mizuchi", en: "Yamata Mizuchi", ja: "八岐蛟竜" }, title: { vi: "Xà Vương Đầm Lầy", en: "Abyssal Serpent", ja: "深淵の魔蛇" }, hex: "#10b981" },
  { archetype: "eclipse", name: { vi: "Tsukuyomi Kuro", en: "Tsukuyomi Kuro", ja: "日蝕月読" }, title: { vi: "Nhật Thực Ma Tôn", en: "Eclipse Sovereign", ja: "日蝕の魔王" }, hex: "#fb7185" },
  { archetype: "oni", name: { vi: "Rasetsu Goro", en: "Rasetsu Goro", ja: "羅刹五郎" }, title: { vi: "Huyết Chùy Quỷ Vương", en: "Blood Kanabo Fiend", ja: "血槌鬼王" }, hex: "#dc2626" },
  { archetype: "kitsune", name: { vi: "Kyuubi Hoshiko", en: "Kyuubi Hoshiko", ja: "星狐九尾" }, title: { vi: "Cửu Vĩ Huyết Nguyệt", en: "Bloodmoon Fox Empress", ja: "紅月妖狐" }, hex: "#fb923c" },
  { archetype: "tengu", name: { vi: "Hayate Dai-Tengu", en: "Hayate Dai-Tengu", ja: "疾風大天狗" }, title: { vi: "Lôi Phong Cánh Đen", en: "Gale Feather Demon", ja: "黒羽疾風" }, hex: "#22d3ee" },
  { archetype: "shogun", name: { vi: "Nobunaga Onryo", en: "Nobunaga Onryo", ja: "怨霊織田" }, title: { vi: "Oán Linh Đại Tướng", en: "Spectral Warlord", ja: "怨霊大将軍" }, hex: "#facc15" },
  { archetype: "arachne", name: { vi: "Tsuchigumo Yomi", en: "Tsuchigumo Yomi", ja: "土蜘蛛ヨミ" }, title: { vi: "Nhện Độc Hoàng Tuyền", en: "Underworld Stalker", ja: "黄泉蜘蛛" }, hex: "#c084fc" },
  { archetype: "shinigami", name: { vi: "Shinigami Reiko", en: "Shinigami Reiko", ja: "零狐死神" }, title: { vi: "Lưỡi Hái Đêm Sâu", en: "Midnight Reaper", ja: "深夜の刈手" }, hex: "#818cf8" },
  { archetype: "hydra", name: { vi: "Orochi Seiryu", en: "Orochi Seiryu", ja: "邪蛇大蛇" }, title: { vi: "Tam Đầu Cổ Xà", en: "Three-Headed Wyrm", ja: "三頭魔竜" }, hex: "#34d399" },
  { archetype: "eclipse", name: { vi: "Amaterasu Yami", en: "Amaterasu Yami", ja: "闇天照" }, title: { vi: "Bóng Tối Nhật Thực", en: "Shadowed Sun Deity", ja: "黒陽の支配者" }, hex: "#f43f5e" },
  { archetype: "oni", name: { vi: "Shuten-Doji", en: "Shuten-Doji", ja: "酒呑童子" }, title: { vi: "Đại Quỷ Say Máu", en: "Great Oni Emperor", ja: "大江山の鬼王" }, hex: "#b91c1c" },
  { archetype: "kitsune", name: { vi: "Kuzunoha Kagerou", en: "Kuzunoha Kagerou", ja: "葛葉陽炎" }, title: { vi: "Ảo Ảnh Ngàn Năm", en: "Millennial Mirage Fox", ja: "千年狐" }, hex: "#ea580c" },
  { archetype: "tengu", name: { vi: "Kurama-yama King", en: "Kurama Tengu", ja: "鞍馬魔王" }, title: { vi: "Lôi Minh Thiên Cẩu", en: "Thunder Peak Tengu", ja: "雷鳴天狗" }, hex: "#0ea5e9" },
  { archetype: "shogun", name: { vi: "Masakado Armor", en: "Masakado Spectral", ja: "将門怨鎧" }, title: { vi: "Huyền Thiết Oán Giáp", en: "Cursed Iron Shogun", ja: "怨鎧将軍" }, hex: "#ca8a04" },
  { archetype: "arachne", name: { vi: "Kurohime Web", en: "Kurohime Weaver", ja: "黒姫絡新婦" }, title: { vi: "Hắc Cơ Đan Hồn", en: "Silk Soul Empress", ja: "黒糸姫" }, hex: "#a855f7" },
  { archetype: "shinigami", name: { vi: "Yama-O Revenant", en: "Yama Sovereign", ja: "閻魔大王" }, title: { vi: "Phán Quan Tử Thần", en: "Underworld Arbiter", ja: "冥府審判" }, hex: "#3b82f6" },
  { archetype: "hydra", name: { vi: "Kuzuryu Abyss", en: "Kuzuryu Abyss", ja: "九頭竜深淵" }, title: { vi: "Cửu Long Vực Thẳm", en: "Ninefold Abyss Hydra", ja: "深淵九頭竜" }, hex: "#059669" },
  { archetype: "eclipse", name: { vi: "Omega Bloodmoon", en: "Omega Eclipse", ja: "終焉紅月王" }, title: { vi: "Ma Tôn Vô Cực", en: "Infinite Void Overlord", ja: "終極魔王" }, hex: "#e11d48" },
];

export function getChapterForFloor(floor: number): ChapterSpec {
  let chosen = CHAPTER_SPECS[0];
  for (const ch of CHAPTER_SPECS) {
    if (floor >= ch.minFloor) chosen = ch;
  }
  return chosen;
}

export function getChapterBossInfo(
  floor: number,
  lang: AppLanguage
): {
  archetype: BossArchetype;
  name: string;
  title: string;
  hex: string;
} {
  const idx = (Math.max(1, floor) - 1) % BOSS_ROSTER.length;
  const cycle = Math.floor((Math.max(1, floor) - 1) / BOSS_ROSTER.length);
  const b = BOSS_ROSTER[idx];
  const suffix = cycle > 0 ? ` +${cycle}` : "";
  return {
    archetype: b.archetype,
    name: `${b.name[lang]}${suffix}`,
    title: b.title[lang],
    hex: b.hex,
  };
}

export function getDragonEvolutionName(
  stars: number,
  lang: AppLanguage
): string {
  const s = Math.max(1, Math.min(10, stars));
  const namesVi = [
    "Ấu Long Sơ Khai",
    "Linh Vĩ Hộ Mệnh",
    "Song Dực Thức Tỉnh",
    "Tứ Tinh Hào Quang",
    "Long Ngọc Ngự Hồn",
    "Hoàng Giáp Long Lân",
    "Vương Miện Thần Long",
    "Song Luân Quang Vũ",
    "Tiên Dải Ánh Kim",
    "Chí Tôn Nhật Thực 10★",
  ];
  const namesEn = [
    "Wyrmling Hatchling",
    "Luminescent Tail",
    "Twin-Wing Awakened",
    "Starlight Orbit",
    "Spirit Core",
    "Gilded Scale Armor",
    "Royal Wyrm Crown",
    "Twin Dharma Halos",
    "Celestial Ribbon Gold",
    "Apex Eclipse 10★",
  ];
  const namesJa = [
    "初原幼龍",
    "輝尾の守り",
    "双翼覚醒",
    "四星光輪",
    "龍魂宝玉",
    "黄金龍鱗鎧",
    "神龍王冠",
    "双光輪羽",
    "九天黄金帯",
    "至高日蝕神龍10★",
  ];
  if (lang === "vi") return namesVi[s - 1];
  if (lang === "ja") return namesJa[s - 1];
  return namesEn[s - 1];
}

export function getDragonEvolutionTier(stars: number): number {
  return Math.max(1, Math.min(10, Math.round(stars)));
}

export function getCompanionStarLevel(
  speciesId: string,
  speciesStars: Record<string, number>
): number {
  return Math.max(1, Math.min(10, speciesStars[speciesId] ?? 1));
}

export function rollFloorBounty(floor: number): FloorBountyState {
  const mode = floor % 3;
  if (mode === 1) {
    return {
      id: "hatch_egg",
      title: {
        vi: "Truy Nã: Thu thập Trứng Rồng (1/1)",
        en: "Bounty: Claim 1 Floor Dragon Egg",
        ja: "賞金首：この階の龍卵を回収",
      },
      completed: false,
      failed: false,
      rewardEggs: 1,
    };
  }
  if (mode === 2) {
    return {
      id: "accept_altar",
      title: {
        vi: "Truy Nã: Chấp nhận 1 Bàn Thờ Khế Ước",
        en: "Bounty: Accept 1 Cursed Altar Pact",
        ja: "賞金首：祭壇の契約を1回結ぶ",
      },
      completed: false,
      failed: false,
      rewardEggs: 1,
    };
  }
  return {
    id: "clean_step",
    title: {
      vi: "Truy Nã: Vượt tầng không đạp Bẫy Xương",
      en: "Bounty: Escape without snapping Bone Traps",
      ja: "賞金首：骨罠を踏まずに脱出",
    },
    completed: true,
    failed: false,
    rewardEggs: 1,
  };
}

export const MAZE_BLUEPRINTS: MazeBlueprintSpec[] = [
  {
    id: "auto_variety",
    accentHex: "#f59e0b",
    name: {
      vi: "Xoay Vòng Đa Dạng (Tự Động)",
      en: "Auto Rotating Blueprints",
      ja: "自動ローテーション迷宮",
    },
    summary: {
      vi: "Mỗi tầng hoặc mỗi lần đổi bản đồ tự chuyển giữa 5 kiến trúc khác nhau!",
      en: "Automatically rotates across all 5 distinct shrine architectures each floor.",
      ja: "階層ごとに5種の全く異なる迷宮構造へ自動で変化。",
    },
  },
  {
    id: "serpentine_labyrinth",
    accentHex: "#10b981",
    name: {
      vi: "Mê Cung Rừng Rậm Cổ Điển",
      en: "Serpentine Shrine Labyrinth",
      ja: "九十九折り迷宮",
    },
    summary: {
      vi: "Hành lang ngoằn ngoèo kịch tính nhiều ngã rẽ ẩn nấp.",
      en: "Twisting ambush corridors with classic tactical cornering.",
      ja: "曲がりくねった通路で隠密と奇襲が光る古典構造。",
    },
  },
  {
    id: "pillared_halls",
    accentHex: "#38bdf8",
    name: {
      vi: "Đại Sảnh & Cột Trụ Rộng",
      en: "Grand Pillared Courtyard",
      ja: "大広間と列柱回廊",
    },
    summary: {
      vi: "Mở nhiều Đại Sảnh 3x3 & 5x5 với hàng cột đá để né đòn dễ dàng.",
      en: "Carves spacious pillared halls & open arenas linked by corridors.",
      ja: "広い3x3・5x5の大広間と石柱が連続し、立ち回りが自在。",
    },
  },
  {
    id: "braided_avenues",
    accentHex: "#a855f7",
    name: {
      vi: "Đại Lộ Vòng & Lối Thoát Kép",
      en: "Braided Ring Boulevards",
      ja: "環状大通り迷宮",
    },
    summary: {
      vi: "Phá thông 50% ngõ cụt tạo vòng lặp thoát hiểm cực nhiều phương án.",
      en: "High-connectivity loops with almost zero dead ends & dual bypass lanes.",
      ja: "行き止まりをなくした多層ループ構造で逃げ道が豊富。",
    },
  },
  {
    id: "concentric_sanctum",
    accentHex: "#f43f5e",
    name: {
      vi: "Pháo Đài Đồng Tâm 3 Vòng",
      en: "Concentric Sanctum Rings",
      ja: "三重同心城砦",
    },
    summary: {
      vi: "Ba vành đai tường cổ đồng tâm mở cửa theo 4 hướng Đông Tây Nam Bắc.",
      en: "Fortified concentric rings linked by cardinal & diagonal shrine gates.",
      ja: "東西南北と斜めに門が開く三重の同心円要塞構造。",
    },
  },
  {
    id: "quadrant_chambers",
    accentHex: "#eab308",
    name: {
      vi: "Tứ Cung Tứ Trấn Đại Lộ",
      en: "Quad-Wing Shrine Citadel",
      ja: "四象神殿クロス路",
    },
    summary: {
      vi: "Trục đại lộ chữ thập chia Đền thành 4 khu vực cùng nhiều hầm nối tắt.",
      en: "Central cross-boulevards dividing 4 distinct wing chambers & tunnels.",
      ja: "中央十字大通りが4つの翼区画を結ぶ神殿配置。",
    },
  },
];

const CONCRETE_BLUEPRINTS: ConcreteMazeBlueprintId[] = [
  "serpentine_labyrinth",
  "pillared_halls",
  "braided_avenues",
  "concentric_sanctum",
  "quadrant_chambers",
];

export function resolveMazeBlueprint(
  selected: MazeBlueprintId | undefined,
  floor: number,
  seedOffset = 0
): ConcreteMazeBlueprintId {
  if (selected && selected !== "auto_variety") {
    return selected;
  }
  const idx = Math.abs(Math.floor(floor) - 1 + Math.floor(seedOffset)) % CONCRETE_BLUEPRINTS.length;
  return CONCRETE_BLUEPRINTS[idx];
}

export function getMazeBlueprintSpec(id: MazeBlueprintId): MazeBlueprintSpec {
  return MAZE_BLUEPRINTS.find((b) => b.id === id) ?? MAZE_BLUEPRINTS[0];
}

export const MAZE_CARD_SPECS: MazeCardSpec[] = [
  {
    id: "card_wall_breaker",
    maxLevel: 5,
    basePointCost: 220,
    accentHex: "#f97316",
    name: {
      vi: "Thẻ Phá Tường Xuyên Lối [B]",
      en: "Wall Breacher Card [B]",
      ja: "破壁の札 [B]",
    },
    desc: {
      vi: "Mở lối đi tắt xuyên tường trong mê cung (nhấn B khi đứng trước tường).",
      en: "Smash interior maze walls right in front of you with [B] to forge shortcuts.",
      ja: "[B]で目の前の迷宮壁を破壊し新たな抜け道を作る。",
    },
    effectPerLevel: {
      vi: "+1 lần Phá Tường & hồi chiêu nhanh hơn mỗi cấp (Tối đa 6 lần/tầng)",
      en: "+1 Wall Breach charge & faster cooldown per level (up to 6/floor)",
      ja: "レベル毎に破壁回数+1＆クール短縮（最大6回/階）",
    },
  },
  {
    id: "card_quick_seal",
    maxLevel: 5,
    basePointCost: 200,
    accentHex: "#38bdf8",
    name: {
      vi: "Thẻ Giải Ấn Siêu Tốc",
      en: "Seal Breaker Card",
      ja: "高速解印の札",
    },
    desc: {
      vi: "Tăng tốc độ phá Phong Ấn Xanh và thưởng thêm Điểm Thánh Địa.",
      en: "Accelerates Blue Seal channeling speed and boosts Seal clear points.",
      ja: "青封印の解除速度アップ＆封印ポイント増加。",
    },
    effectPerLevel: {
      vi: "+20% tốc độ phá Ấn + 60 Điểm thưởng mỗi cấp",
      en: "+20% Seal speed & +60 Bonus Score per level",
      ja: "解印速度+20%＆封印スコア+60/Lv",
    },
  },
  {
    id: "card_chrono_dash",
    maxLevel: 5,
    basePointCost: 200,
    accentHex: "#22d3ee",
    name: {
      vi: "Thẻ Thời Không Liên Kích",
      en: "Chrono Cooldown Card",
      ja: "時空連撃の札",
    },
    desc: {
      vi: "Giảm mạnh hồi chiêu Lướt [C], Hàn Băng [X], Lửa Rồng [Z] & Kỹ năng [E].",
      en: "Reduces cooldowns across Dash [C], Frost [X], Flare [Z] & Skill [E].",
      ja: "全スキルのクールタイムを大幅短縮。",
    },
    effectPerLevel: {
      vi: "-8% hồi chiêu toàn bộ kỹ năng mỗi cấp (Tối đa -40%)",
      en: "-8% all skill cooldowns per level (up to -40%)",
      ja: "全スキルCT -8%/Lv（最大-40%）",
    },
  },
  {
    id: "card_spirit_blink",
    maxLevel: 5,
    basePointCost: 240,
    accentHex: "#c084fc",
    name: {
      vi: "Thẻ Cổng Dịch Chuyển",
      en: "Warp Portal Card",
      ja: "転移門の札",
    },
    desc: {
      vi: "Mở thêm cặp Cổng Dịch Chuyển Tím xuyên góc mê cung & tăng tốc chạy khi qua cổng.",
      en: "Spawns an extra pair of cross-maze Warp Portals + speed boost on warp.",
      ja: "迷宮対角を結ぶ紫の転移門ペアを追加＆転移後加速。",
    },
    effectPerLevel: {
      vi: "Thêm cặp Cổng Dịch Chuyển + tăng thời gian bứt tốc sau dịch chuyển",
      en: "Extra Warp Portal pair + longer post-warp speed burst",
      ja: "追加転移門ペア＋転移後の加速延長",
    },
  },
  {
    id: "card_ember_trail",
    maxLevel: 5,
    basePointCost: 220,
    accentHex: "#ef4444",
    name: {
      vi: "Thẻ Hỏa Ngục Hộ Đèn",
      en: "Ember Lantern Card",
      ja: "熾火護灯の札",
    },
    desc: {
      vi: "Giảm tiêu hao Dầu & tăng sát thương Đấu Boss thêm khi vào Cổng Torii.",
      en: "Reduces lantern oil drain & empowers your Dragon's Boss Duel ATK.",
      ja: "灯油消費を軽減し、ボス戦の攻撃力を底上げ。",
    },
    effectPerLevel: {
      vi: "-10% hao Dầu & +8% Công Boss mỗi cấp",
      en: "-10% Oil drain & +8% Boss ATK per level",
      ja: "灯油消費-10%＆ボス攻撃+8%/Lv",
    },
  },
  {
    id: "card_fortune_relic",
    maxLevel: 5,
    basePointCost: 250,
    accentHex: "#eab308",
    name: {
      vi: "Thẻ Kho Báu Đền Cổ",
      en: "Sanctum Fortune Card",
      ja: "秘宝倍増の札",
    },
    desc: {
      vi: "Mở sẵn Radar La bàn Trứng & nhân Điểm kiếm được mỗi tầng.",
      en: "Reveals Egg Radar longer at floor start & multiplies earned Spirit Points.",
      ja: "開幕から卵レーダー展開＆獲得ポイント倍率アップ。",
    },
    effectPerLevel: {
      vi: "+15% Điểm tổng & +12s Radar đầu màn mỗi cấp",
      en: "+15% total Score multiplier & +12s starting Radar per level",
      ja: "獲得スコア+15%＆開幕レーダー+12秒/Lv",
    },
  },
];

export function getMazeCardSpec(id: MazeCardId): MazeCardSpec {
  return MAZE_CARD_SPECS.find((c) => c.id === id) ?? MAZE_CARD_SPECS[0];
}

export function getMazeCardLevel(
  id: MazeCardId,
  cardLevels: Record<string, number> | undefined
): number {
  return Math.max(1, Math.min(5, cardLevels?.[id] ?? 1));
}

export function getMazeCardUpgradeCost(id: MazeCardId, currentLevel: number): number {
  const spec = getMazeCardSpec(id);
  return spec.basePointCost * Math.max(1, currentLevel);
}

export function upgradeMazeCard(
  cardId: MazeCardId,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spec = getMazeCardSpec(cardId);
  const curLv = getMazeCardLevel(cardId, sanctum.cardLevels);
  if (curLv >= spec.maxLevel) return null;
  const cost = getMazeCardUpgradeCost(cardId, curLv);
  if ((sanctum.spiritPoints ?? 0) < cost) return null;
  return {
    ...sanctum,
    spiritPoints: (sanctum.spiritPoints ?? 0) - cost,
    cardLevels: {
      ...(sanctum.cardLevels ?? {}),
      [cardId]: curLv + 1,
    },
  };
}

export function toggleEquipMazeCard(
  cardId: MazeCardId,
  sanctum: SanctumSaveData
): SanctumSaveData {
  const cur = sanctum.equippedCards ?? [];
  if (cur.includes(cardId)) {
    return {
      ...sanctum,
      equippedCards: cur.filter((id) => id !== cardId),
    };
  }
  const next = cur.length >= 3 ? [...cur.slice(1), cardId] : [...cur, cardId];
  return {
    ...sanctum,
    equippedCards: next,
  };
}

export const SKILL_MASTERY_SPECS: SkillMasterySpec[] = [
  {
    id: "skill_dash_nova",
    hotkeyLabel: "[C] · [X]",
    maxLevel: 5,
    basePointCost: 180,
    accentHex: "#38bdf8",
    name: {
      vi: "Tinh Thông Lướt [C] & Hàn Băng [X]",
      en: "Shadow Dash [C] & Frost Nova [X]",
      ja: "影疾走 [C]・氷結ノヴァ [X]",
    },
    desc: {
      vi: "Lướt Bóng né đòn siêu tốc và sóng Hàn Băng đóng băng quái xung quanh.",
      en: "Extends Shadow Dash reach & Frost Nova freeze duration + radius.",
      ja: "影疾走の距離と氷結ノヴァの凍結時間・範囲を強化。",
    },
    effectPerLevel: {
      vi: "+0.45m Lướt · +0.6s Đóng Băng · -6% Hồi Chiêu/cấp",
      en: "+0.45m Dash · +0.6s Freeze · -6% Cooldown/Lv",
      ja: "疾走+0.45m・凍結+0.6s・CT-6%/Lv",
    },
  },
  {
    id: "skill_flare_breach",
    hotkeyLabel: "[Z] · [B]",
    maxLevel: 5,
    basePointCost: 190,
    accentHex: "#f97316",
    name: {
      vi: "Tinh Thông Lửa Rồng [Z] & Phá Tường [B]",
      en: "Spirit Flare [Z] & Wall Breach [B]",
      ja: "神光フレア [Z]・壁破壊 [B]",
    },
    desc: {
      vi: "Giải nguyền đèn, soi Radar 360° và đục tường làm choáng quái vùng nổ.",
      en: "Longer Spirit Flare buff & wider Wall Breach shockwave stun.",
      ja: "フレア持続延長＆壁破壊の範囲スタンを強化。",
    },
    effectPerLevel: {
      vi: "+1.1s Lửa Rồng · +0.9m Choáng Phá Tường · -6% CT/cấp",
      en: "+1.1s Flare Buff · +0.9m Breach Stun · -6% CD/Lv",
      ja: "フレア+1.1s・壁破壊+0.9m・CT-6%/Lv",
    },
  },
  {
    id: "skill_clan_ult",
    hotkeyLabel: "[E] · [R]",
    maxLevel: 5,
    basePointCost: 220,
    accentHex: "#c084fc",
    name: {
      vi: "Tinh Thông Kỹ Năng Rồng [E] & Hợp Kích [R]",
      en: "Dragon Art [E] & Twin Wyrm Ult [R]",
      ja: "守護龍技 [E]・双龍奥義 [R]",
    },
    desc: {
      vi: "Tăng tầm/choáng tuyệt kỹ tộc Rồng & nạp nộ Song Long Hợp Kích nhanh hơn.",
      en: "Boosts Clan Skill radius/stun, Ultimate stun & Resonance charge.",
      ja: "守護龍スキルの威力・双龍奥義の共鳴溜まりを強化。",
    },
    effectPerLevel: {
      vi: "+1.2m Tầm · +0.8s Choáng · -7% CT & +8% Nạp Nộ/cấp",
      en: "+1.2m Range · +0.8s Stun · -7% CD & +8% Gauge/Lv",
      ja: "範囲+1.2m・怯み+0.8s・CT-7%・共鳴+8%/Lv",
    },
  },
  {
    id: "skill_boss_arts",
    hotkeyLabel: "BOSS [Space/E/Q/F/R]",
    maxLevel: 5,
    basePointCost: 210,
    accentHex: "#f43f5e",
    name: {
      vi: "Ngũ Tuyệt Đấu Boss Cổng Torii",
      en: "Torii Boss Arena Arts Mastery",
      ja: "鳥居ボス戦・五絶奥義",
    },
    desc: {
      vi: "Cường hóa Long Kích [Space], Khiên Đỡ [E], Hỏa Ấn [Q], Hồi Máu [F] & Tuyệt Kỹ [R].",
      en: "Empowers Strike, Parry, Burn, Guard Heal & Ultimate in Boss Duels.",
      ja: "ボス決戦の全5スキルの攻撃・回復・反撃威力を強化。",
    },
    effectPerLevel: {
      vi: "+9% Công Toàn Chiêu Boss & +3% Hồi Máu/cấp",
      en: "+9% Boss Skill ATK & +3% Guard Heal/Lv",
      ja: "ボス全技威力+9%＆回復+3%/Lv",
    },
  },
];

export const MAZE_COMBAT_SKILLS_GUIDE: Array<{
  icon: "dash" | "frost" | "flare" | "breach" | "clan" | "ultimate" | "bell";
  key: string;
  cd: string;
  color: string;
  name: Record<AppLanguage, string>;
  detail: Record<AppLanguage, string>;
}> = [
  {
    icon: "dash",
    key: "C",
    cd: "5s",
    color: "#38bdf8",
    name: { vi: "Lướt Bóng Tàng Hình", en: "Shadow Dash", ja: "影疾走" },
    detail: {
      vi: "Lao vút 3.2m–5.0m xuyên vòng vây quái, bất tử thoáng giây + tặng +12% Hợp Kích.",
      en: "Burst 3.2m–5.0m with brief invulnerability & +12% Resonance.",
      ja: "無敵付き高速移動＆共鳴+12%。",
    },
  },
  {
    icon: "frost",
    key: "X",
    cd: "14s (-15% Dầu)",
    color: "#22d3ee",
    name: { vi: "Hàn Băng Đông Cứng", en: "Frost Nova", ja: "氷結ノヴァ" },
    detail: {
      vi: "Phóng sóng băng đóng băng toàn bộ quái trong bán kính 11.5m–15m trong 3.6–6s.",
      en: "Freezes all stalkers within 11.5m–15m for 3.6–6s & cloaks noise.",
      ja: "周囲11.5m以上の敵を凍結＋消音。",
    },
  },
  {
    icon: "flare",
    key: "Z",
    cd: "11s (-25% Lực)",
    color: "#fde047",
    name: { vi: "Lửa Rồng Quang Minh", en: "Spirit Flare", ja: "神光フレア" },
    detail: {
      vi: "Hóa giải lời nguyền tắt đèn, bật tia đèn x1.5 + mở Radar Trứng & hồi +20% Hơi thở.",
      en: "Clears Witch hex/blackout, boosts beam ×1.5 & reveals Egg Radar.",
      ja: "呪い解除・照射強化・卵レーダー展開。",
    },
  },
  {
    icon: "breach",
    key: "B",
    cd: "4.5s (Giới hạn lượt)",
    color: "#f97316",
    name: { vi: "Phá Tường Xuyên Lối", en: "Wall Breach", ja: "壁破壊" },
    detail: {
      vi: "Đứng sát tường bên trong mê cung bấm [B] để đục lối tắt mới & làm choáng quái cạnh tường.",
      en: "Face an interior maze wall and press [B] to shatter a new shortcut & stun.",
      ja: "内壁を破壊して新通路を開き敵をスタン。",
    },
  },
  {
    icon: "clan",
    key: "E",
    cd: "14s (Tộc Rồng)",
    color: "#fbbf24",
    name: { vi: "Kỹ Năng Tộc Rồng", en: "Dragon Clan Art", ja: "守護龍スキル" },
    detail: {
      vi: "Chiêu riêng của Rồng đang mang (Đẩy lùi/Choáng/Tàng hình/Radar/Cộng +8s giờ).",
      en: "Unique active skill of your equipped Dragon Species.",
      ja: "装備中の龍族固有アクティブ技。",
    },
  },
  {
    icon: "ultimate",
    key: "R",
    cd: "100% Hợp Kích",
    color: "#c084fc",
    name: { vi: "Song Long Hợp Kích", en: "Twin Wyrm Ult", ja: "双龍共鳴奥義" },
    detail: {
      vi: "Nổ chấn động 18–21m choáng toàn quái 6.5s, hồi Dầu/Lực, mở đèn & tăng tốc 8s!",
      en: "Massive 18–21m shockwave: stuns 6.5s, refills Oil/Stamina & speeds up 8s.",
      ja: "広範囲スタン6.5s＋資源回復＋8秒加速！",
    },
  },
  {
    icon: "bell",
    key: "Q",
    cd: "Số Chuông",
    color: "#facc15",
    name: { vi: "Chuông Dụ Quái", en: "Decoy Bell", ja: "囮の鈴" },
    detail: {
      vi: "Ném sóng âm về phía trước đánh lạc hướng Blind Oni & Witch trong 22m.",
      en: "Rings a sound decoy ahead, luring Blind Oni & Witch within 22m.",
      ja: "前方に音を鳴らし22m以内の敵を誘導。",
    },
  },
];

export const BOSS_COMBAT_SKILLS_GUIDE: Array<{
  icon: "burst" | "parry" | "burn" | "heal" | "ultimate";
  key: string;
  color: string;
  name: Record<AppLanguage, string>;
  detail: Record<AppLanguage, string>;
}> = [
  {
    icon: "burst",
    key: "Space",
    color: "#fb7185",
    name: { vi: "Long Kích Bộc Phá", en: "Dragon Strike", ja: "龍撃" },
    detail: {
      vi: "Đòn chủ lực 1.85× ATK tăng chuỗi Combo & nạp +22% Tuyệt Kỹ.",
      en: "1.85× ATK burst strike, builds Combo & +22% Ult Gauge.",
      ja: "1.85倍攻撃＆コンボ・奥義ゲージ+22%。",
    },
  },
  {
    icon: "parry",
    key: "E",
    color: "#38bdf8",
    name: { vi: "Khiên Phản Đòn", en: "Parry Counter", ja: "盾パリィ" },
    detail: {
      vi: "Bấm ngay khi Boss hiện Vòng Đỏ-Vàng để phản sát thương 1.95× & nạp +38% Ult!",
      en: "Time on Boss's Crimson Ring for 1.95× counter & +38% Ult!",
      ja: "ボスの予兆に合わせ1.95倍反撃＆奥義+38%。",
    },
  },
  {
    icon: "burn",
    key: "Q",
    color: "#f97316",
    name: { vi: "Hỏa Diễm Ấn", en: "Inferno Burn", ja: "龍炎印" },
    detail: {
      vi: "Gây 1.35× ATK + thiêu đốt Boss 3 lượt & giảm 22% Sức Công của Boss.",
      en: "1.35× ATK + 3-turn Burn DoT & weakens Boss ATK by -22%.",
      ja: "1.35倍＋3ターン燃焼＆ボス攻撃-22%。",
    },
  },
  {
    icon: "heal",
    key: "F",
    color: "#34d399",
    name: { vi: "Long Hồn Hộ Mệnh", en: "Wyrm Guard", ja: "龍魂守護" },
    detail: {
      vi: "Hồi ngay +22% HP Rồng & dựng Khiên giảm 50% sát thương đòn Boss kế tiếp.",
      en: "Restores +22% HP & raises a -50% incoming damage shield.",
      ja: "HP22%回復＆被ダメ50%軽減シールド。",
    },
  },
  {
    icon: "ultimate",
    key: "R",
    color: "#c084fc",
    name: { vi: "Song Long Tuyệt Kỹ", en: "Twin Wyrm Ult", ja: "双龍奥義" },
    detail: {
      vi: "Khi đủ 100% nộ: giáng đòn hủy diệt 3.25× ATK, cắt đòn tụ Boss & hồi 14% HP.",
      en: "At 100% gauge: 3.25× ATK finisher, interrupts Boss charge & heals 14%.",
      ja: "3.25倍必殺・ボス溜め中断＆HP14%回復。",
    },
  },
];

export function getSkillMasteryLevel(
  id: SkillMasteryId,
  skillMasteryLevels: Record<string, number> | undefined
): number {
  return Math.max(1, Math.min(5, skillMasteryLevels?.[id] ?? 1));
}

export function getSkillMasteryUpgradeCost(
  id: SkillMasteryId,
  currentLevel: number
): number {
  const spec = SKILL_MASTERY_SPECS.find((s) => s.id === id) ?? SKILL_MASTERY_SPECS[0];
  return spec.basePointCost * Math.max(1, currentLevel);
}

export function upgradeSkillMastery(
  skillId: SkillMasteryId,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spec = SKILL_MASTERY_SPECS.find((s) => s.id === skillId);
  if (!spec) return null;
  const curLv = getSkillMasteryLevel(skillId, sanctum.skillMasteryLevels);
  if (curLv >= spec.maxLevel) return null;
  const cost = getSkillMasteryUpgradeCost(skillId, curLv);
  if ((sanctum.spiritPoints ?? 0) < cost) return null;
  return {
    ...sanctum,
    spiritPoints: (sanctum.spiritPoints ?? 0) - cost,
    skillMasteryLevels: {
      ...(sanctum.skillMasteryLevels ?? {}),
      [skillId]: curLv + 1,
    },
  };
}

export function loadSanctumSave(): SanctumSaveData {
  const fallback: SanctumSaveData = {
    language: "vi",
    bankedEggs: 3,
    totalHatched: 2,
    equippedSpeciesId: "ember_wyrm",
    subSpeciesId: "mist_serpent",
    evolutionPaths: {},
    unlockedLoreChapters: [],
    activeOaths: [],
    unlockedSpeciesIds: ["ember_wyrm", "mist_serpent"],
    speciesStars: { ember_wyrm: 1, mist_serpent: 1 },
    highestUnlockedFloor: 1,
    bestFloor: 1,
    bestScore: 0,
    spiritPoints: 500,
    starterPacks: 0,
    selectedBlueprint: "auto_variety",
    equippedCards: ["card_wall_breaker", "card_quick_seal"],
    cardLevels: {
      card_wall_breaker: 1,
      card_quick_seal: 1,
      card_chrono_dash: 1,
      card_spirit_blink: 1,
      card_ember_trail: 1,
      card_fortune_relic: 1,
    },
    skillMasteryLevels: {
      skill_dash_nova: 1,
      skill_flare_breach: 1,
      skill_clan_ult: 1,
      skill_boss_arts: 1,
    },
    unlockedSkillIds: [...DEFAULT_STARTER_SKILL_IDS],
    skillLevels: {
      skill_001: 1,
      skill_012: 1,
      skill_025: 1,
      skill_046: 1,
    },
    equippedSkillIds: [...DEFAULT_STARTER_SKILL_IDS],
    unlockedCharacterIds: ["warden_kaito"],
    equippedCharacterId: "warden_kaito",
    characterLevels: {
      warden_kaito: 1,
    },
    ownedConsumables: {
      item_jade_lantern_oil: 2,
      item_thunder_talisman: 2,
    },
    equippedConsumableIds: [...DEFAULT_CONSUMABLE_IDS],
    unlockedRelicIds: [],
    equippedRelicIds: [],
    relicLevels: {},
    comicAutoPlay: true,
    comicVoiceEnabled: true,
    ambientMusicEnabled: true,
    ambientMusicVolume: 0.45,
    ambientTrackId: "rainy_temple",
    upgrades: {
      lantern: 0,
      breath: 0,
      stamina: 0,
      talisman: 0,
      greed: 0,
      ward: 0,
    },
    adStats: {
      totalAdsWatched: 0,
      reviveAdsWatched: 0,
      bonusAdsWatched: 0,
    },
    masterVolume: 0.75,
    muted: false,
  };
  try {
    if (typeof window === "undefined" || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(SANCTUM_SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SanctumSaveData>;
    const highestUnlockedFloor = Math.max(
      1,
      parsed.highestUnlockedFloor ?? parsed.bestFloor ?? 1
    );
    const spiritPoints =
      typeof parsed.spiritPoints === "number"
        ? Math.max(0, parsed.spiritPoints)
        : Math.max(500, parsed.bestScore ?? 0);
    const unlockedSkillIds =
      Array.isArray(parsed.unlockedSkillIds) && parsed.unlockedSkillIds.length > 0
        ? Array.from(new Set([...DEFAULT_STARTER_SKILL_IDS, ...parsed.unlockedSkillIds]))
        : fallback.unlockedSkillIds!;
    const equippedSkillIds =
      Array.isArray(parsed.equippedSkillIds) && parsed.equippedSkillIds.length > 0
        ? parsed.equippedSkillIds.filter((id) => unlockedSkillIds.includes(id)).slice(0, 4)
        : fallback.equippedSkillIds!;
    const unlockedCharacterIds =
      Array.isArray(parsed.unlockedCharacterIds) && parsed.unlockedCharacterIds.length > 0
        ? Array.from(new Set(["warden_kaito" as const, ...parsed.unlockedCharacterIds]))
        : fallback.unlockedCharacterIds!;
    return {
      ...fallback,
      ...parsed,
      spiritPoints,
      starterPacks: Math.max(0, parsed.starterPacks ?? 0),
      selectedBlueprint: parsed.selectedBlueprint ?? fallback.selectedBlueprint,
      equippedCards: Array.isArray(parsed.equippedCards)
        ? parsed.equippedCards.slice(0, 3)
        : fallback.equippedCards,
      cardLevels: {
        ...fallback.cardLevels,
        ...(parsed.cardLevels ?? {}),
      },
      skillMasteryLevels: {
        ...fallback.skillMasteryLevels,
        ...(parsed.skillMasteryLevels ?? {}),
      },
      unlockedSkillIds,
      skillLevels: {
        ...fallback.skillLevels,
        ...(parsed.skillLevels ?? {}),
      },
      equippedSkillIds:
        equippedSkillIds.length > 0 ? equippedSkillIds : fallback.equippedSkillIds!,
      unlockedCharacterIds,
      equippedCharacterId:
        parsed.equippedCharacterId &&
        unlockedCharacterIds.includes(parsed.equippedCharacterId)
          ? parsed.equippedCharacterId
          : "warden_kaito",
      characterLevels: {
        ...fallback.characterLevels,
        ...(parsed.characterLevels ?? {}),
      },
      ownedConsumables: {
        ...fallback.ownedConsumables,
        ...(parsed.ownedConsumables ?? {}),
      },
      equippedConsumableIds: Array.isArray(parsed.equippedConsumableIds)
        ? parsed.equippedConsumableIds.slice(0, 2)
        : fallback.equippedConsumableIds!,
      unlockedRelicIds: Array.isArray(parsed.unlockedRelicIds)
        ? parsed.unlockedRelicIds
        : [],
      equippedRelicIds: Array.isArray(parsed.equippedRelicIds)
        ? parsed.equippedRelicIds.slice(0, 2)
        : [],
      relicLevels: {
        ...fallback.relicLevels,
        ...(parsed.relicLevels ?? {}),
      },
      comicAutoPlay: parsed.comicAutoPlay ?? true,
      comicVoiceEnabled: parsed.comicVoiceEnabled ?? true,
      ambientMusicEnabled: parsed.ambientMusicEnabled ?? true,
      ambientMusicVolume:
        typeof parsed.ambientMusicVolume === "number" ? parsed.ambientMusicVolume : 0.45,
      ambientTrackId: parsed.ambientTrackId ?? "rainy_temple",
      subSpeciesId:
        parsed.subSpeciesId === undefined
          ? fallback.subSpeciesId
          : parsed.subSpeciesId,
      evolutionPaths: {
        ...fallback.evolutionPaths,
        ...(parsed.evolutionPaths ?? {}),
      },
      unlockedLoreChapters: Array.isArray(parsed.unlockedLoreChapters)
        ? parsed.unlockedLoreChapters
        : [],
      activeOaths: Array.isArray(parsed.activeOaths) ? parsed.activeOaths : [],
      highestUnlockedFloor,
      speciesStars: {
        ...fallback.speciesStars,
        ...(parsed.speciesStars ?? {}),
      },
      upgrades: {
        ...fallback.upgrades,
        ...(parsed.upgrades ?? {}),
      },
      adStats: {
        ...fallback.adStats,
        ...(parsed.adStats ?? {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveSanctumSave(save: SanctumSaveData): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(SANCTUM_SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage errors
  }
}
