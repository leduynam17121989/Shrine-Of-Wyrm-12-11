import type {
  AppLanguage,
  CharacterId,
  CharacterSpec,
  CombatSkillEffectKind,
  ComicEpisodeSpec,
  DragonClan,
  InventoryItemSpec,
  LoadoutSkillSpec,
  MazeBiomeSpec,
  SanctumSaveData,
} from "./shrineTypes";

export const DEFAULT_STARTER_SKILL_IDS = [
  "skill_001", // Flame Shockwave
  "skill_012", // Mist Frost Ring
  "skill_025", // Storm Phase Dash
  "skill_046", // Celestial Ward Shield
];

export const DEFAULT_CONSUMABLE_IDS = [
  "item_jade_lantern_oil",
  "item_thunder_talisman",
];

const CLANS: DragonClan[] = [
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

const CLAN_META: Record<
  DragonClan,
  {
    accentHex: string;
    secondaryHex: string;
    viPrefix: string[];
    enPrefix: string[];
    jaPrefix: string[];
  }
> = {
  Flame: {
    accentHex: "#f97316",
    secondaryHex: "#fde047",
    viPrefix: ["Hỏa Long", "Xích Diễm", "Phần Thiên", "Liệt Hỏa", "Chu Tước", "Dương Viêm", "Bạo Diễm", "Thần Hỏa", "Lưu Tinh", "Hồng Liên"],
    enPrefix: ["Ember", "Crimson", "Solaris", "Pyre", "Phoenix", "Inferno", "Blaze", "Cinder", "Sunfire", "Scarlet"],
    jaPrefix: ["火龍", "紅蓮", "陽炎", "烈火", "朱雀", "劫火", "爆炎", "神火", "流星", "熾天"],
  },
  Mist: {
    accentHex: "#14b8a6",
    secondaryHex: "#99f6e4",
    viPrefix: ["Vụ Ảo", "Thanh Lam", "Sương Mù", "U Minh", "Bích Vụ", "Tĩnh Mịch", "Mộng Điệp", "Hồ Điệp", "Bạch Vụ", "Linh Khí"],
    enPrefix: ["Misty", "Jade", "Phantasm", "Gossamer", "Veiled", "Serene", "Dream", "Vapor", "Cloud", "Spirit"],
    jaPrefix: ["霧幻", "蒼霧", "幽玄", "白霧", "翠嵐", "静寂", "夢霧", "雲隠", "霞", "霊霧"],
  },
  Storm: {
    accentHex: "#38bdf8",
    secondaryHex: "#facc15",
    viPrefix: ["Cuồng Lôi", "Thiên Lôi", "Bão Tố", "Tử Điện", "Cuồng Phong", "Lôi Thần", "Sấm Sét", "Huyền Phong", "Kình Thiên", "Chấn Lôi"],
    enPrefix: ["Thunder", "Tempest", "Volt", "Gale", "Lightning", "Stormcaller", "Zephyr", "Arc", "Cyclone", "Sky"],
    jaPrefix: ["狂雷", "天雷", "疾風", "紫電", "暴風", "雷神", "稲妻", "旋風", "轟雷", "蒼穹"],
  },
  Bloodmoon: {
    accentHex: "#e11d48",
    secondaryHex: "#fda4af",
    viPrefix: ["Huyết Nguyệt", "Ám Huyết", "Tu La", "Dạ Xoa", "Ma Nguyệt", "Huyết Ấn", "U Huyết", "Hồng Nguyệt", "Bất Diệt", "Huyết Long"],
    enPrefix: ["Bloodmoon", "Crimson", "Asura", "Nocturne", "Sanguine", "Eclipse", "Scarlet", "Dusk", "Valkyrie", "Oath"],
    jaPrefix: ["血月", "修羅", "夜叉", "紅月", "魔月", "血印", "蝕月", "暁闇", "羅刹", "龍血"],
  },
  Celestial: {
    accentHex: "#eab308",
    secondaryHex: "#fef9c3",
    viPrefix: ["Tinh Tú", "Thiên Đạo", "Hoàng Kim", "Thái Dương", "Ngân Hà", "Thánh Quang", "Cửu Thiên", "Vĩnh Hằng", "Nhật Nguyệt", "Tiên Giới"],
    enPrefix: ["Astral", "Celestial", "Aurelia", "Solstice", "Galaxy", "Radiant", "Empyrean", "Eternal", "Zenith", "Seraph"],
    jaPrefix: ["星辰", "天道", "黄金", "太陽", "銀河", "聖光", "九天", "悠久", "日月", "天界"],
  },
  Forest: {
    accentHex: "#22c55e",
    secondaryHex: "#bef264",
    viPrefix: ["Thanh Trúc", "Mộc Linh", "Sâm Lâm", "Cổ Thụ", "Lục Bảo", "Thảo Mộc", "Tùng Bách", "Hoa Vũ", "Thần Mộc", "Lá Ngọc"],
    enPrefix: ["Bamboo", "Sylvan", "Verdant", "Ancient", "Emerald", "Briar", "Canopy", "Petal", "Elderwood", "Moss"],
    jaPrefix: ["青竹", "木霊", "森林", "古樹", "翠玉", "草木", "松風", "花舞", "神木", "若葉"],
  },
  Desert: {
    accentHex: "#d97706",
    secondaryHex: "#fde68a",
    viPrefix: ["Sa Mạc", "Hoàng Sa", "Kim Tự", "Cát Bụi", "Nắng Cháy", "Phong Sa", "Hoàng Kim", "Ốc Đảo", "Hổ Phách", "Nhật Thực"],
    enPrefix: ["Dune", "Sirocco", "Goldensand", "Mirage", "Sunburst", "Sandstorm", "Amber", "Oasis", "Sphinx", "Solar"],
    jaPrefix: ["砂漠", "黄砂", "熱砂", "蜃気楼", "灼熱", "風砂", "琥珀", "オアシス", "日輪", "砂嵐"],
  },
  River: {
    accentHex: "#06b6d4",
    secondaryHex: "#a5f3fc",
    viPrefix: ["Thủy Triều", "Thanh Tuyền", "Long Vương", "Bích Ba", "Hải Triều", "Ngân Tuyền", "Linh Thủy", "Sóng Thần", "Lưu Thủy", "Liên Hoa"],
    enPrefix: ["Tidal", "Spring", "Tidewyrm", "Azure", "Cascade", "Brook", "Aquarius", "Tsunami", "Flowing", "Lotus"],
    jaPrefix: ["潮流", "清泉", "龍宮", "碧波", "海潮", "銀泉", "霊水", "激流", "流水", "蓮華"],
  },
  Frost: {
    accentHex: "#60a5fa",
    secondaryHex: "#e0f2fe",
    viPrefix: ["Hàn Băng", "Băng Tuyết", "Cực Hàn", "Tuyết Liên", "Băng Phách", "Sương Giá", "Bắc Cực", "Băng Long", "Tuyết Vũ", "Băng Tinh"],
    enPrefix: ["Glacial", "Frostbite", "Permafrost", "Snowlotus", "Cryo", "Rime", "Boreal", "Icewyrm", "Blizzard", "Crystal"],
    jaPrefix: ["寒氷", "雪華", "極寒", "雪蓮", "氷魄", "霜柱", "北極", "氷龍", "吹雪", "水晶"],
  },
  Void: {
    accentHex: "#a855f7",
    secondaryHex: "#e9d5ff",
    viPrefix: ["Hư Không", "Hỗn Độn", "U Ám", "Vô Cực", "Ảo Ảnh", "Thâm Uyên", "Không Gian", "Tinh Vân", "Bóng Đêm", "Ma Pháp"],
    enPrefix: ["Void", "Abyssal", "Shadow", "Infinite", "Phantom", "Chasm", "Rift", "Nebula", "Umbra", "Arcane"],
    jaPrefix: ["虚無", "混沌", "深淵", "無極", "幻影", "奈落", "時空", "星雲", "常闇", "秘術"],
  },
};

const EFFECT_ARCHETYPES: Array<{
  kind: CombatSkillEffectKind;
  cooldownSec: number;
  basePower: number;
  baseRadius: number;
  baseDuration: number;
  viNoun: string;
  enNoun: string;
  jaNoun: string;
  viSummary: (power: number, radius: number, dur: number) => string;
  enSummary: (power: number, radius: number, dur: number) => string;
  jaSummary: (power: number, radius: number, dur: number) => string;
  viDiagram: string;
  enDiagram: string;
  jaDiagram: string;
}> = [
  {
    kind: "shockwave",
    cooldownSec: 11,
    basePower: 3.4,
    baseRadius: 11.5,
    baseDuration: 3.4,
    viNoun: "Chấn Sóng Đẩy Lùi",
    enNoun: "Shockwave Burst",
    jaNoun: "衝撃波",
    viSummary: (p, r) => `Phát sóng xung kích ${r.toFixed(0)}m đánh văng & làm choáng toàn bộ quái ${p.toFixed(1)}s + +14% Nộ.`,
    enSummary: (p, r) => `Unleashes a ${r.toFixed(0)}m shockwave stunning nearby stalkers for ${p.toFixed(1)}s & +14% Ult.`,
    jaSummary: (p, r) => `周囲${r.toFixed(0)}mの敵を吹き飛ばし${p.toFixed(1)}秒スタン＋共鳴+14%。`,
    viDiagram: "Vòng sóng tỏa 360° đẩy lùi quái khỏi người chơi",
    enDiagram: "360° radial pulse pushes & stuns approaching stalkers",
    jaDiagram: "全方位の衝撃波で敵を押し返し怯ませる",
  },
  {
    kind: "frost_ring",
    cooldownSec: 12,
    basePower: 4.2,
    baseRadius: 12.0,
    baseDuration: 4.2,
    viNoun: "Vòng Hàn Băng",
    enNoun: "Frost Ring",
    jaNoun: "氷結輪",
    viSummary: (p, r) => `Đóng băng cứng mọi quái trong ${r.toFixed(0)}m suốt ${p.toFixed(1)}s và triệt tiêu tiếng bước chân.`,
    enSummary: (p, r) => `Freezes all enemies inside ${r.toFixed(0)}m for ${p.toFixed(1)}s & silences footsteps.`,
    jaSummary: (p, r) => `${r.toFixed(0)}m以内の敵を${p.toFixed(1)}秒凍結し足音を消去。`,
    viDiagram: "Kết giới băng tinh bao phủ làm đóng băng mọi truy đuổi",
    enDiagram: "Crystalline frost dome locks all pursuers in ice",
    jaDiagram: "氷の結界が展開し追跡者を完全に停止させる",
  },
  {
    kind: "solar_flare",
    cooldownSec: 11,
    basePower: 1.5,
    baseRadius: 16.0,
    baseDuration: 6.0,
    viNoun: "Nhật Quang Chiếu Rọi",
    enNoun: "Solar Flare",
    jaNoun: "太陽閃光",
    viSummary: (_p, _r, d) => `Xóa sạch lời nguyền tắt đèn, bật tia đèn x1.6 & tăng tầm nhìn trong ${d.toFixed(1)}s.`,
    enSummary: (_p, _r, d) => `Purges Witch blackout/curse & boosts lantern beam 1.6x for ${d.toFixed(1)}s.`,
    jaSummary: (_p, _r, d) => `闇の呪いを浄化し、${d.toFixed(1)}秒間ランタン光線を1.6倍強化。`,
    viDiagram: "Tia sáng thần rọi xa xuyên bóng tối và hóa giải nguyền",
    enDiagram: "Purifying beam pierces darkness & cleanses curses",
    jaDiagram: "浄化の光芒が闇を貫き呪いを一瞬で打ち消す",
  },
  {
    kind: "shadow_veil",
    cooldownSec: 13,
    basePower: 1.0,
    baseRadius: 0,
    baseDuration: 5.5,
    viNoun: "Ảnh Màn Ẩn Thân",
    enNoun: "Shadow Veil",
    jaNoun: "影隠れ",
    viSummary: (_p, _r, d) => `Ẩn thân tàng hình ${d.toFixed(1)}s, quái mất dấu truy đuổi + hồi phục Hơi Thở nhanh.`,
    enSummary: (_p, _r, d) => `Vanishes into stealth for ${d.toFixed(1)}s, dropping monster aggro & restoring breath.`,
    jaSummary: (_p, _r, d) => `${d.toFixed(1)}秒間姿を消し敵の追跡を振り切り呼吸を回復。`,
    viDiagram: "Màn sương che phủ giúp quái đi ngang không phát hiện",
    enDiagram: "Mist shroud conceals aura while stalkers pass by",
    jaDiagram: "霧のベールで気配を断ち敵の視線を逸らす",
  },
  {
    kind: "phase_dash",
    cooldownSec: 7.5,
    basePower: 4.5,
    baseRadius: 0,
    baseDuration: 0.75,
    viNoun: "Thuấn Bộ Xuyên Ảnh",
    enNoun: "Phase Dash",
    jaNoun: "瞬歩",
    viSummary: (p, _r, d) => `Lướt nhanh ${p.toFixed(1)}m theo hướng nhìn với ${d.toFixed(2)}s bất tử né đòn hiểm.`,
    enSummary: (p, _r, d) => `Blinks ${p.toFixed(1)}m forward with ${d.toFixed(2)}s invulnerability frames.`,
    jaSummary: (p, _r, d) => `前方へ${p.toFixed(1)}m高速移動し${d.toFixed(2)}秒の無敵を得る。`,
    viDiagram: "Đường tên xuyên gió né sát quái trong gang tấc",
    enDiagram: "High-velocity phantom dash dodges ambushes cleanly",
    jaDiagram: "残像を残す高速移動で包囲網を突破する",
  },
  {
    kind: "ward_shield",
    cooldownSec: 18,
    basePower: 1,
    baseRadius: 9,
    baseDuration: 3.5,
    viNoun: "Kim Cang Hộ Phù",
    enNoun: "Ward Aegis",
    jaNoun: "金剛護符",
    viSummary: (_p, _r, d) => `Triệu hồi +1 Bùa Hộ Mệnh đỡ đòn & tạo giáp bất tử tạm ${d.toFixed(1)}s.`,
    enSummary: (_p, _r, d) => `Conjures +1 Ward Talisman shield & ${d.toFixed(1)}s protective barrier.`,
    jaSummary: (_p, _r, d) => `護符シールド+1を獲得し${d.toFixed(1)}秒の守護結界を展開。`,
    viDiagram: "Vòng bùa xoay quanh bảo vệ người chơi khỏi bị tóm",
    enDiagram: "Orbiting talisman barrier intercepts fatal hits",
    jaDiagram: "回転する護符が致命的な一撃を自動で防ぐ",
  },
  {
    kind: "oil_surge",
    cooldownSec: 14,
    basePower: 38,
    baseRadius: 0,
    baseDuration: 4,
    viNoun: "Hồi Dầu Thánh Hỏa",
    enNoun: "Lantern Surge",
    jaNoun: "聖油湧出",
    viSummary: (p) => `Bơm ngay +${p.toFixed(0)}% Dầu Đèn, +35% Thể Lực & +25% Hơi Thở để chạy đường dài.`,
    enSummary: (p) => `Instantly restores +${p.toFixed(0)}% Oil, +35% Stamina & +25% Breath.`,
    jaSummary: (p) => `ランタン油+${p.toFixed(0)}%・スタミナ+35%・呼吸+25%を即回復。`,
    viDiagram: "Lửa đèn bùng sáng tiếp năng lượng toàn bộ thanh sinh tồn",
    enDiagram: "Sacred flame refills oil lamp, stamina & breath",
    jaDiagram: "神火が灯油・体力・呼吸の3ゲージを一挙に回復",
  },
  {
    kind: "seal_chant",
    cooldownSec: 12,
    basePower: 0.45,
    baseRadius: 10,
    baseDuration: 7.0,
    viNoun: "Phá Ấn Thần Chú",
    enNoun: "Seal Resonance",
    jaNoun: "破印神呪",
    viSummary: (_p, _r, d) => `Tăng tốc phá Phong Ấn Lam +55% trong ${d.toFixed(1)}s & nạp ngay +18% Song Long Nộ.`,
    enSummary: (_p, _r, d) => `Accelerates Seal channeling +55% for ${d.toFixed(1)}s & +18% Ult Gauge.`,
    jaSummary: (_p, _r, d) => `${d.toFixed(1)}秒間封印解除速度+55%＆奥義ゲージ+18%。`,
    viDiagram: "Ký tự chú lực kết nối với Trụ Ấn giúp mở cổng cực nhanh",
    enDiagram: "Arcane resonance accelerates Blue Seal shattering",
    jaDiagram: "呪文の共鳴が青い封印柱の解除を劇的に速める",
  },
  {
    kind: "spirit_radar",
    cooldownSec: 13,
    basePower: 12,
    baseRadius: 99,
    baseDuration: 10.0,
    viNoun: "Thiên Nhãn Tầm Long",
    enNoun: "Dragon Compass",
    jaNoun: "千里眼",
    viSummary: (_p, _r, d) => `Soi vị trí Trứng Rồng, Phong Ấn & toàn bộ quái trên bản đồ mini suốt ${d.toFixed(1)}s.`,
    enSummary: (_p, _r, d) => `Reveals Dragon Egg, Seals & all stalkers on radar for ${d.toFixed(1)}s.`,
    jaSummary: (_p, _r, d) => `${d.toFixed(1)}秒間ドラゴン卵・封印・全敵をミニマップに可視化。`,
    viDiagram: "Sóng radar quét toàn mê cung hiện rõ Trứng & Quái",
    enDiagram: "360° spirit scan pinpoints eggs, seals & monsters",
    jaDiagram: "霊波スキャンで迷宮内の卵と敵の位置を透視",
  },
  {
    kind: "astral_nova",
    cooldownSec: 16,
    basePower: 5.5,
    baseRadius: 16.0,
    baseDuration: 6.5,
    viNoun: "Tinh Hà Đại Bộc Phát",
    enNoun: "Astral Nova",
    jaNoun: "星河爆発",
    viSummary: (p, r, d) => `Siêu kỹ năng: Choáng ${p.toFixed(1)}s phạm vi ${r.toFixed(0)}m, +6s Thời Gian & +25% Nộ.`,
    enSummary: (p, r, d) => `Apex Nova: ${p.toFixed(1)}s stun in ${r.toFixed(0)}m, +${Math.round(d)}s timer & +25% Ult.`,
    jaSummary: (p, r, d) => `奥義級：半径${r.toFixed(0)}mを${p.toFixed(1)}秒スタン＋制限時間+${Math.round(d)}s。`,
    viDiagram: "Tinh cầu bùng nổ diện rộng vừa choáng quái vừa cộng giờ",
    enDiagram: "Massive astral blast stuns stalkers & bends stage time",
    jaDiagram: "星霊爆発が敵を足止めしつつステージ時間すら延長",
  },
];

export const COMBAT_SKILLS_100: LoadoutSkillSpec[] = Array.from({ length: 100 }, (_, i) => {
  const index = i + 1;
  const clan = CLANS[Math.floor(i / 10)];
  const clanIdx = i % 10;
  const meta = CLAN_META[clan];
  const arch = EFFECT_ARCHETYPES[clanIdx];

  const tierFactor = 1 + (Math.floor(i / 10) * 0.03) + (clanIdx * 0.015);
  const power = Number((arch.basePower * tierFactor).toFixed(2));
  const radius = Number((arch.baseRadius > 0 ? arch.baseRadius + (i % 5) * 0.6 : 0).toFixed(1));
  const duration = Number((arch.baseDuration * (1 + (i % 4) * 0.08)).toFixed(2));
  const cooldownSec = Number(Math.max(5.5, arch.cooldownSec - (i % 3) * 0.5).toFixed(1));

  const isStarter = index === 1 || index === 12 || index === 25 || index === 46;
  const unlockPointCost = isStarter ? 0 : 120 + Math.floor((i * 7.2));
  const upgradeEggCostBase = index > 70 ? 2 : 1;

  const id = `skill_${String(index).padStart(3, "0")}`;
  return {
    index,
    id,
    clan,
    effectKind: arch.kind,
    cooldownSec,
    basePower: power,
    baseRadius: radius,
    baseDuration: duration,
    unlockPointCost,
    upgradeEggCostBase,
    accentHex: meta.accentHex,
    secondaryHex: meta.secondaryHex,
    name: {
      vi: `${meta.viPrefix[clanIdx]} · ${arch.viNoun}`,
      en: `${meta.enPrefix[clanIdx]} ${arch.enNoun}`,
      ja: `${meta.jaPrefix[clanIdx]}・${arch.jaNoun}`,
    },
    summary: {
      vi: arch.viSummary(power, radius, duration),
      en: arch.enSummary(power, radius, duration),
      ja: arch.jaSummary(power, radius, duration),
    },
    mechanicNote: {
      vi: `Hệ ${clan} · Hồi chiêu ${cooldownSec}s · Nâng Lv.5 tăng +60% uy lực & -24% hồi chiêu`,
      en: `${clan} Clan · ${cooldownSec}s CD · Lv.5 gives +60% potency & -24% CD`,
      ja: `${clan}族 · CT ${cooldownSec}s · Lv.5で威力+60%＆CT-24%`,
    },
    diagramCaption: {
      vi: arch.viDiagram,
      en: arch.enDiagram,
      ja: arch.jaDiagram,
    },
  };
});

export const PLAYABLE_CHARACTERS: CharacterSpec[] = [
  {
    id: "warden_kaito",
    name: { vi: "Kaito · Người Giữ Đèn", en: "Kaito · Shrine Warden", ja: "カイト・灯守" },
    title: { vi: "Hộ Vệ Đền Cổ", en: "Lantern Sentinel", ja: "古社の灯守" },
    lore: {
      vi: "Chàng hộ vệ trẻ cầm chiếc đèn lồng cổ truyền qua nhiều thế hệ, dẫn lối rồng con tìm về ánh sáng.",
      en: "A young shrine guardian carrying an heirloom lantern, guiding spirit dragons out of cursed corridors.",
      ja: "古の提灯を受け継ぎ、幼龍を光へ導く若き神社の守護者。",
    },
    passiveSummary: {
      vi: "+5% Tốc chạy · +10% Điểm Linh Lực · Đèn lồng ấm áp cân bằng",
      en: "+5% Run Speed · +10% Spirit Points · Balanced heirloom flame",
      ja: "移動速度+5%・霊力pt+10%・安定したバランス型",
    },
    unlockPointCost: 0,
    upgradeEggCost: 1,
    cloakHex: "#2a3c54",
    lanternHex: "#f59e0b",
    hatHex: "#a16207",
    accentHex: "#fbbf24",
    speedBonus: 0.05,
    noiseMult: 0.96,
    cooldownMult: 1.0,
    bonusTalismans: 0,
    bonusBreaches: 0,
    bonusTimeSec: 0,
    scoreMult: 1.1,
    oilDrainMult: 0.96,
  },
  {
    id: "miko_hana",
    name: { vi: "Hana · Vu Nữ Sương Đền", en: "Hana · Mist Shrine Maiden", ja: "ハナ・霧の巫女" },
    title: { vi: "Vu Nữ Bích Ngọc", en: "Jade Mist Miko", ja: "翡翠の巫女" },
    lore: {
      vi: "Vu nữ của Bạch Trúc Tự có thể trò chuyện với linh hồn rồng trong sương sớm và xoa dịu lời nguyền bóng tối.",
      en: "A bamboo shrine maiden who whispers to mist dragons and shields her lantern from dark curses.",
      ja: "朝霧の中で龍と語らい、闇の呪いから灯火を守る翠の巫女。",
    },
    passiveSummary: {
      vi: "-22% Hao Dầu · +1 Bùa Hộ Mệnh đầu màn · +12s Thời gian màn",
      en: "-22% Oil Drain · +1 Starting Talisman · +12s Stage Time",
      ja: "油消費-22%・初期護符+1・制限時間+12秒",
    },
    unlockPointCost: 280,
    upgradeEggCost: 1,
    cloakHex: "#0f766e",
    lanternHex: "#5eead4",
    hatHex: "#f8fafc",
    accentHex: "#2dd4bf",
    speedBonus: 0.04,
    noiseMult: 0.9,
    cooldownMult: 0.95,
    bonusTalismans: 1,
    bonusBreaches: 0,
    bonusTimeSec: 12,
    scoreMult: 1.08,
    oilDrainMult: 0.78,
  },
  {
    id: "shinobi_ren",
    name: { vi: "Ren · Ảnh Nhẫn Giả", en: "Ren · Shadow Shinobi", ja: "レン・影忍" },
    title: { vi: "Bóng Ma Vô Thanh", en: "Silent Gale Runner", ja: "無音の疾風" },
    lore: {
      vi: "Nhẫn giả bước đi trên lá trúc không một tiếng động, lướt qua lưng Oni Mù chỉ trong một nhịp thở.",
      en: "A phantom scout whose footsteps make no sound across stone, slipping past Blind Oni effortlessly.",
      ja: "竹葉の上すら音を立てずに駆け抜け、盲鬼の背をすり抜ける影の斥候。",
    },
    passiveSummary: {
      vi: "+11% Tốc chạy · -30% Tiếng ồn · -12% Hồi chiêu 4 kỹ năng",
      en: "+11% Speed · -30% Noise Radius · -12% Loadout Cooldowns",
      ja: "移動+11%・騒音範囲-30%・全技CT-12%",
    },
    unlockPointCost: 420,
    upgradeEggCost: 1,
    cloakHex: "#1e1b4b",
    lanternHex: "#818cf8",
    hatHex: "#312e81",
    accentHex: "#818cf8",
    speedBonus: 0.11,
    noiseMult: 0.7,
    cooldownMult: 0.88,
    bonusTalismans: 0,
    bonusBreaches: 0,
    bonusTimeSec: 6,
    scoreMult: 1.1,
    oilDrainMult: 0.94,
  },
  {
    id: "pyro_akane",
    name: { vi: "Akane · Viêm Long Sư", en: "Akane · Ember Pyromancer", ja: "アカネ・炎術師" },
    title: { vi: "Hỏa Phượng Hoàng", en: "Crimson Phoenix", ja: "紅蓮の術師" },
    lore: {
      vi: "Nữ pháp sư mang ngọn lửa bất diệt đốt tan mọi bức tường phong ấn và mang lại chiến lợi phẩm dồi dào.",
      en: "A fiery mystic whose ember blasts shatter maze walls and multiply every Spirit Point earned.",
      ja: "迷宮の壁すら焼き払う紅蓮の術師。獲得霊力ポイントも大きく増加。",
    },
    passiveSummary: {
      vi: "+1 Phá Tường [B] · +22% Điểm Linh Lực (★) · +6% Tốc chạy",
      en: "+1 Wall Breach · +22% Spirit Points (★) · +6% Speed",
      ja: "壁破壊+1回・霊力pt獲得+22%・移動+6%",
    },
    unlockPointCost: 540,
    upgradeEggCost: 2,
    cloakHex: "#7f1d1d",
    lanternHex: "#fb923c",
    hatHex: "#450a0a",
    accentHex: "#fb7185",
    speedBonus: 0.06,
    noiseMult: 1.0,
    cooldownMult: 0.92,
    bonusTalismans: 0,
    bonusBreaches: 1,
    bonusTimeSec: 8,
    scoreMult: 1.22,
    oilDrainMult: 0.92,
  },
  {
    id: "scholar_sora",
    name: { vi: "Sora · Tinh Chiêm Sư", en: "Sora · Starlight Scholar", ja: "ソラ・星詠み" },
    title: { vi: "Học Giả Thiên Văn", en: "Celestial Cartographer", ja: "星図の賢者" },
    lore: {
      vi: "Sora giải mã những bản đồ cổ của đền thờ, rút ngắn hồi chiêu chiêu thức và kéo dài thời gian thoát hiểm.",
      en: "Decoder of ancient shrine star maps, accelerating skill recovery and extending every stage timer.",
      ja: "古社の星図を解読し、スキル回転と探索時間を大きく引き延ばす賢者。",
    },
    passiveSummary: {
      vi: "-18% Hồi chiêu toàn bộ kỹ năng · +22s Thời gian màn · +15% Điểm",
      en: "-18% All Skill Cooldowns · +22s Floor Timer · +15% Points",
      ja: "全スキルCT-18%・制限時間+22秒・獲得pt+15%",
    },
    unlockPointCost: 680,
    upgradeEggCost: 2,
    cloakHex: "#312e81",
    lanternHex: "#38bdf8",
    hatHex: "#0f172a",
    accentHex: "#38bdf8",
    speedBonus: 0.05,
    noiseMult: 0.88,
    cooldownMult: 0.82,
    bonusTalismans: 0,
    bonusBreaches: 0,
    bonusTimeSec: 22,
    scoreMult: 1.15,
    oilDrainMult: 0.88,
  },
  {
    id: "monk_daichi",
    name: { vi: "Daichi · Kim Cang Thiền Sư", en: "Daichi · Vajra Monk", ja: "ダイチ・金剛僧" },
    title: { vi: "Hộ Pháp Đền Rồng", en: "Guardian Ascetic", ja: "龍社護法僧" },
    lore: {
      vi: "Vị cao tăng với hàng bùa hộ mệnh quanh thân, đủ sức ngăn chặn cả đòn tóm bất ngờ từ Bóng Đêm.",
      en: "An iron-willed shrine monk surrounded by protective talismans and able to shatter walls with bare palms.",
      ja: "護符を纏い、鉄壁の守りと破邪の掌撃で迷宮を踏破する高僧。",
    },
    passiveSummary: {
      vi: "+2 Bùa Hộ Mệnh · +1 Phá Tường · -18% Tiếng ồn · +15% Điểm",
      en: "+2 Ward Talismans · +1 Wall Breach · -18% Noise · +15% Points",
      ja: "初期護符+2・壁破壊+1・騒音-18%・獲得pt+15%",
    },
    unlockPointCost: 820,
    upgradeEggCost: 2,
    cloakHex: "#78350f",
    lanternHex: "#fde047",
    hatHex: "#451a03",
    accentHex: "#facc15",
    speedBonus: 0.04,
    noiseMult: 0.82,
    cooldownMult: 0.9,
    bonusTalismans: 2,
    bonusBreaches: 1,
    bonusTimeSec: 12,
    scoreMult: 1.15,
    oilDrainMult: 0.9,
  },
];

export const SHRINE_ITEMS_CATALOG: InventoryItemSpec[] = [
  // 6 Consumables (Belt Slots [5], [6])
  {
    id: "item_jade_lantern_oil",
    kind: "consumable",
    accentHex: "#fbbf24",
    pointCost: 80,
    upgradeEggCost: 1,
    name: { vi: "Hồ Lô Thánh Dầu", en: "Jade Oil Flask", ja: "翡翠の聖油壺" },
    desc: {
      vi: "Vật phẩm tiêu hao: Hồi ngay +60% Dầu Đèn, +45% Thể Lực và xóa Tắt Đèn giữa màn.",
      en: "Consumable: Restores +60% Oil, +45% Stamina & clears Blackout.",
      ja: "消費アイテム：油+60%・スタミナ+45%回復＆暗闇解除。",
    },
    effectNote: {
      vi: "Phím [5]/[6] · Rất hữu ích khi đi màn dài",
      en: "Key [5]/[6] · Emergency lantern refill",
      ja: "キー[5]/[6] · 緊急灯油回復",
    },
  },
  {
    id: "item_thunder_talisman",
    kind: "consumable",
    accentHex: "#38bdf8",
    pointCost: 110,
    upgradeEggCost: 1,
    name: { vi: "Lôi Phù Hộ Mệnh", en: "Thunder Seal", ja: "雷電護符" },
    desc: {
      vi: "Vật phẩm tiêu hao: Tặng +1 Bùa Đỡ Đòn & làm choáng quái trong 14m suốt 4.5s.",
      en: "Consumable: Grants +1 Talisman Shield & stuns enemies within 14m for 4.5s.",
      ja: "消費アイテム：護符+1＆半径14mの敵を4.5秒スタン。",
    },
    effectNote: {
      vi: "Phím [5]/[6] · Cứu nguy khi bị vây",
      en: "Key [5]/[6] · Instant crowd stun + shield",
      ja: "キー[5]/[6] · 包囲突破に最適",
    },
  },
  {
    id: "item_sakura_incense",
    kind: "consumable",
    accentHex: "#f472b6",
    pointCost: 95,
    upgradeEggCost: 1,
    name: { vi: "Hương Trầm Anh Đào", en: "Sakura Incense", ja: "桜の霊香" },
    desc: {
      vi: "Vật phẩm tiêu hao: Tạo màn sương ẩn thân 6.5s & hồi đầy Hơi Thở để lén qua quái.",
      en: "Consumable: 6.5s stealth veil + full Breath restore to evade stalkers.",
      ja: "消費アイテム：6.5秒隠密ベール＆呼吸全回復。",
    },
    effectNote: {
      vi: "Phím [5]/[6] · Xóa truy đuổi ngay lập tức",
      en: "Key [5]/[6] · Drops monster pursuit",
      ja: "キー[5]/[6] · 追跡を即座に解除",
    },
  },
  {
    id: "item_hourglass_sand",
    kind: "consumable",
    accentHex: "#facc15",
    pointCost: 120,
    upgradeEggCost: 1,
    name: { vi: "Sa Đồng Hồ Huyền Cổ", en: "Chrono Hourglass", ja: "古の砂時計" },
    desc: {
      vi: "Vật phẩm tiêu hao: Cộng ngay +25s Thời Gian Màn & +10% Tốc chạy trong 10s.",
      en: "Consumable: Adds +25s Stage Timer & haste buff for 10s.",
      ja: "消費アイテム：制限時間+25秒＆10秒間加速。",
    },
    effectNote: {
      vi: "Phím [5]/[6] · Chống hết giờ Huyết Nguyệt",
      en: "Key [5]/[6] · Saves tight timed runs",
      ja: "キー[5]/[6] · タイムアップ対策",
    },
  },
  {
    id: "item_dragon_scroll",
    kind: "consumable",
    accentHex: "#c084fc",
    pointCost: 130,
    upgradeEggCost: 1,
    name: { vi: "Quyển Trục Long Hồn", en: "Wyrm Spirit Scroll", ja: "龍魂の巻物" },
    desc: {
      vi: "Vật phẩm tiêu hao: Nạp +65% Nộ Song Long [R] & mở Radar Trứng/Quái 12s.",
      en: "Consumable: +65% Resonance Gauge & reveals Eggs/Monsters for 12s.",
      ja: "消費アイテム：共鳴+65%＆12秒間全レーダー展開。",
    },
    effectNote: {
      vi: "Phím [5]/[6] · Kích hoạt Tuyệt Kỹ nhanh",
      en: "Key [5]/[6] · Rapid Ultimate charge",
      ja: "キー[5]/[6] · 奥義の高速発動",
    },
  },
  {
    id: "item_spirit_mirror",
    kind: "consumable",
    accentHex: "#34d399",
    pointCost: 105,
    upgradeEggCost: 1,
    name: { vi: "Minh Kính Giải Nguyền", en: "Purifying Mirror", ja: "浄化の神鏡" },
    desc: {
      vi: "Vật phẩm tiêu hao: Xóa Lời Nguyền Phù Thủy, +1 Phá Tường [B] & 3s bất tử.",
      en: "Consumable: Purges Witch Curse, +1 Wall Breach & 3s invulnerability.",
      ja: "消費アイテム：呪い解除・壁破壊+1・3秒無敵。",
    },
    effectNote: {
      vi: "Phím [5]/[6] · Phản công Phù Thủy",
      en: "Key [5]/[6] · Anti-Witch relic charm",
      ja: "キー[5]/[6] · 魔女対策",
    },
  },

  // 6 Equippable Relics (Passive Slots 1..2, Lv.1..5)
  {
    id: "relic_fox_mask",
    kind: "relic",
    accentHex: "#fb7185",
    pointCost: 260,
    upgradeEggCost: 1,
    name: { vi: "Cổ Vật: Mặt Nạ Hồ Ly", en: "Relic: Kitsune Mask", ja: "遺物：狐の面" },
    desc: {
      vi: "Giảm tiếng ồn bước chân & tăng tốc độ chạy xuyên hành lang mê cung.",
      en: "Mufflles footstep noise & raises movement speed inside corridors.",
      ja: "足音騒音を抑え、迷宮内での移動速度を高める。",
    },
    effectNote: {
      vi: "-16% Tiếng ồn & +4% Tốc độ/cấp (tối đa Lv.5)",
      en: "-16% Noise & +4% Speed/Lv (Max Lv.5)",
      ja: "騒音-16%・速度+4%/Lv（最大Lv.5）",
    },
  },
  {
    id: "relic_golden_abacus",
    kind: "relic",
    accentHex: "#eab308",
    pointCost: 300,
    upgradeEggCost: 1,
    name: { vi: "Cổ Vật: Kim Ngọc Tụ Bảo", en: "Relic: Golden Seal Box", ja: "遺物：招福の玉匣" },
    desc: {
      vi: "Gia tăng Điểm Linh Lực (★) kiếm được từ Phong Ấn, Trứng & Qua Màn.",
      en: "Multiplies Spirit Points (★) earned from Seals, Eggs & Floor Clears.",
      ja: "封印・卵・クリア時の獲得霊力ポイント(★)を大幅に増やす。",
    },
    effectNote: {
      vi: "+15% Điểm ★ cơ bản +5%/cấp (tối đa +35%)",
      en: "+15% Points ★ base +5%/Lv (up to +35%)",
      ja: "獲得pt+15%基礎＋5%/Lv（最大+35%）",
    },
  },
  {
    id: "relic_celestial_compass",
    kind: "relic",
    accentHex: "#38bdf8",
    pointCost: 320,
    upgradeEggCost: 1,
    name: { vi: "Cổ Vật: La Bàn Tinh Tú", en: "Relic: Astral Compass", ja: "遺物：星辰羅針盤" },
    desc: {
      vi: "Giảm hồi chiêu cho cả 4 Chiêu Thức mang theo & cộng thêm Thời Gian Màn.",
      en: "Reduces cooldowns across all 4 Loadout Skills & adds Floor Timer.",
      ja: "装備4スキルのCTを短縮し、ステージ制限時間も延長。",
    },
    effectNote: {
      vi: "-6% Hồi chiêu/cấp & +8s Thời gian/cấp",
      en: "-6% Cooldown/Lv & +8s Timer/Lv",
      ja: "CT-6%/Lv＆制限時間+8秒/Lv",
    },
  },
  {
    id: "relic_dragon_scale_armor",
    kind: "relic",
    accentHex: "#22c55e",
    pointCost: 360,
    upgradeEggCost: 2,
    name: { vi: "Cổ Vật: Giáp Vảy Long Thần", en: "Relic: Wyrmscale Mail", ja: "遺物：龍鱗の鎧" },
    desc: {
      vi: "Khởi đầu màn với thêm Bùa Hộ Mệnh & kéo dài bất tử sau khi Bùa vỡ.",
      en: "Start each floor with extra Ward Talismans & longer post-shield grace.",
      ja: "各階層開始時に護符を追加し、発動後の無敵時間も延長。",
    },
    effectNote: {
      vi: "+1 Bùa Hộ Mệnh (Lv.3+ được +2 Bùa)",
      en: "+1 Talisman (+2 at Lv.3+)",
      ja: "護符+1（Lv.3以上で+2）",
    },
  },
  {
    id: "relic_sunstone_charm",
    kind: "relic",
    accentHex: "#fb923c",
    pointCost: 290,
    upgradeEggCost: 1,
    name: { vi: "Cổ Vật: Ngọc Nhật Quang", en: "Relic: Sunstone Charm", ja: "遺物：日輪の勾玉" },
    desc: {
      vi: "Tiết kiệm Dầu Đèn Lồng & đẩy nhanh tốc độ giải Phong Ấn Lam.",
      en: "Conserves Lantern Oil & accelerates Blue Seal channeling speed.",
      ja: "ランタン油消費を抑え、青い封印の解除速度を上げる。",
    },
    effectNote: {
      vi: "-10% Hao Dầu & +8% Tốc Phá Ấn/cấp",
      en: "-10% Oil Drain & +8% Seal Speed/Lv",
      ja: "油消費-10%・封印速度+8%/Lv",
    },
  },
  {
    id: "relic_bloodmoon_fang",
    kind: "relic",
    accentHex: "#e11d48",
    pointCost: 380,
    upgradeEggCost: 2,
    name: { vi: "Cổ Vật: Nanh Huyết Nguyệt", en: "Relic: Bloodmoon Fang", ja: "遺物：血月の牙" },
    desc: {
      vi: "Tăng sát thương Rồng khi đấu Boss Torii & tặng thêm +1 lượt Phá Tường [B].",
      en: "Boosts Dragon ATK in Torii Boss Duels & grants +1 Wall Breach.",
      ja: "鳥居ボス決戦の龍攻撃力を強化し、壁破壊回数+1。",
    },
    effectNote: {
      vi: "+10% Công Boss/cấp & +1 Phá Tường",
      en: "+10% Boss ATK/Lv & +1 Wall Breach",
      ja: "ボス龍攻撃+10%/Lv＆壁破壊+1",
    },
  },
];

export function getCombatSkillSpec(id: string): LoadoutSkillSpec {
  return COMBAT_SKILLS_100.find((s) => s.id === id) ?? COMBAT_SKILLS_100[0];
}

export function getCharacterSpec(id: string | undefined): CharacterSpec {
  return PLAYABLE_CHARACTERS.find((c) => c.id === id) ?? PLAYABLE_CHARACTERS[0];
}

export function getInventoryItemSpec(id: string): InventoryItemSpec | undefined {
  return SHRINE_ITEMS_CATALOG.find((it) => it.id === id);
}

export function getCombatSkillLevel(
  skillId: string,
  sanctum: SanctumSaveData
): number {
  return Math.max(1, Math.min(5, sanctum.skillLevels?.[skillId] ?? 1));
}

export function getCombatSkillUpgradeEggCost(
  spec: LoadoutSkillSpec,
  currentLevel: number
): number {
  return Math.max(1, spec.upgradeEggCostBase * Math.max(1, currentLevel));
}

export function getSkillEffectiveStats(spec: LoadoutSkillSpec, level: number) {
  const lv = Math.max(1, Math.min(5, level));
  const powerMult = 1 + (lv - 1) * 0.15;
  const cdMult = 1 - (lv - 1) * 0.06;
  return {
    level: lv,
    power: Number((spec.basePower * powerMult).toFixed(2)),
    radius: Number((spec.baseRadius > 0 ? spec.baseRadius + (lv - 1) * 0.85 : 0).toFixed(1)),
    duration: Number((spec.baseDuration * powerMult).toFixed(2)),
    cooldownSec: Number(Math.max(3.5, spec.cooldownSec * cdMult).toFixed(1)),
  };
}

export function unlockCombatSkillWithPoints(
  skillId: string,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spec = getCombatSkillSpec(skillId);
  const unlocked = sanctum.unlockedSkillIds ?? [...DEFAULT_STARTER_SKILL_IDS];
  if (unlocked.includes(spec.id)) return null;
  if ((sanctum.spiritPoints ?? 0) < spec.unlockPointCost) return null;
  const currentEquipped = sanctum.equippedSkillIds ?? [...DEFAULT_STARTER_SKILL_IDS];
  const nextEquipped =
    currentEquipped.length < 4 ? [...currentEquipped, spec.id] : currentEquipped;
  return {
    ...sanctum,
    spiritPoints: (sanctum.spiritPoints ?? 0) - spec.unlockPointCost,
    unlockedSkillIds: [...unlocked, spec.id],
    skillLevels: {
      ...(sanctum.skillLevels ?? {}),
      [spec.id]: 1,
    },
    equippedSkillIds: nextEquipped,
  };
}

export function upgradeCombatSkillWithEggs(
  skillId: string,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spec = getCombatSkillSpec(skillId);
  const unlocked = sanctum.unlockedSkillIds ?? [...DEFAULT_STARTER_SKILL_IDS];
  if (!unlocked.includes(spec.id)) return null;
  const curLv = getCombatSkillLevel(spec.id, sanctum);
  if (curLv >= 5) return null;
  const eggCost = getCombatSkillUpgradeEggCost(spec, curLv);
  if ((sanctum.bankedEggs ?? 0) < eggCost) return null;
  return {
    ...sanctum,
    bankedEggs: sanctum.bankedEggs - eggCost,
    skillLevels: {
      ...(sanctum.skillLevels ?? {}),
      [spec.id]: curLv + 1,
    },
  };
}

export function toggleEquipCombatSkill(
  skillId: string,
  sanctum: SanctumSaveData
): SanctumSaveData {
  const unlocked = sanctum.unlockedSkillIds ?? [...DEFAULT_STARTER_SKILL_IDS];
  if (!unlocked.includes(skillId)) return sanctum;
  const equipped = [...(sanctum.equippedSkillIds ?? [...DEFAULT_STARTER_SKILL_IDS])];
  if (equipped.includes(skillId)) {
    if (equipped.length <= 1) return sanctum; // Always keep at least 1 skill ready
    return {
      ...sanctum,
      equippedSkillIds: equipped.filter((id) => id !== skillId),
    };
  }
  const next = equipped.length >= 4 ? [...equipped.slice(1), skillId] : [...equipped, skillId];
  return {
    ...sanctum,
    equippedSkillIds: next,
  };
}

export function unlockCharacterWithPoints(
  charId: CharacterId,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spec = getCharacterSpec(charId);
  const unlocked = sanctum.unlockedCharacterIds ?? ["warden_kaito"];
  if (unlocked.includes(spec.id)) return null;
  if ((sanctum.spiritPoints ?? 0) < spec.unlockPointCost) return null;
  return {
    ...sanctum,
    spiritPoints: (sanctum.spiritPoints ?? 0) - spec.unlockPointCost,
    unlockedCharacterIds: [...unlocked, spec.id],
    equippedCharacterId: spec.id,
    characterLevels: {
      ...(sanctum.characterLevels ?? {}),
      [spec.id]: 1,
    },
  };
}

export function upgradeCharacterWithEggs(
  charId: CharacterId,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const spec = getCharacterSpec(charId);
  const unlocked = sanctum.unlockedCharacterIds ?? ["warden_kaito"];
  if (!unlocked.includes(spec.id)) return null;
  const curLv = Math.max(1, Math.min(5, sanctum.characterLevels?.[spec.id] ?? 1));
  if (curLv >= 5) return null;
  const eggCost = spec.upgradeEggCost * curLv;
  if ((sanctum.bankedEggs ?? 0) < eggCost) return null;
  return {
    ...sanctum,
    bankedEggs: sanctum.bankedEggs - eggCost,
    characterLevels: {
      ...(sanctum.characterLevels ?? {}),
      [spec.id]: curLv + 1,
    },
  };
}

export function equipCharacter(
  charId: CharacterId,
  sanctum: SanctumSaveData
): SanctumSaveData {
  const unlocked = sanctum.unlockedCharacterIds ?? ["warden_kaito"];
  if (!unlocked.includes(charId)) return sanctum;
  return {
    ...sanctum,
    equippedCharacterId: charId,
  };
}

export function buyConsumableWithPoints(
  itemId: string,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const item = getInventoryItemSpec(itemId);
  if (!item || item.kind !== "consumable") return null;
  if ((sanctum.spiritPoints ?? 0) < item.pointCost) return null;
  const owned = { ...(sanctum.ownedConsumables ?? {}) };
  owned[item.id] = Math.min(99, (owned[item.id] ?? 0) + 1);
  const belt = [...(sanctum.equippedConsumableIds ?? DEFAULT_CONSUMABLE_IDS)];
  const nextBelt =
    !belt.includes(item.id) && belt.length < 2 ? [...belt, item.id] : belt;
  return {
    ...sanctum,
    spiritPoints: (sanctum.spiritPoints ?? 0) - item.pointCost,
    ownedConsumables: owned,
    equippedConsumableIds: nextBelt,
  };
}

export function toggleEquipConsumable(
  itemId: string,
  sanctum: SanctumSaveData
): SanctumSaveData {
  const item = getInventoryItemSpec(itemId);
  if (!item || item.kind !== "consumable") return sanctum;
  const belt = [...(sanctum.equippedConsumableIds ?? DEFAULT_CONSUMABLE_IDS)];
  if (belt.includes(itemId)) {
    return {
      ...sanctum,
      equippedConsumableIds: belt.filter((id) => id !== itemId),
    };
  }
  const next = belt.length >= 2 ? [...belt.slice(1), itemId] : [...belt, itemId];
  return {
    ...sanctum,
    equippedConsumableIds: next,
  };
}

export function unlockOrUpgradeRelic(
  itemId: string,
  sanctum: SanctumSaveData
): SanctumSaveData | null {
  const item = getInventoryItemSpec(itemId);
  if (!item || item.kind !== "relic") return null;
  const unlocked = sanctum.unlockedRelicIds ?? [];
  if (!unlocked.includes(item.id)) {
    if ((sanctum.spiritPoints ?? 0) < item.pointCost) return null;
    const equipped = [...(sanctum.equippedRelicIds ?? [])];
    const nextEquipped = equipped.length < 2 ? [...equipped, item.id] : equipped;
    return {
      ...sanctum,
      spiritPoints: (sanctum.spiritPoints ?? 0) - item.pointCost,
      unlockedRelicIds: [...unlocked, item.id],
      relicLevels: {
        ...(sanctum.relicLevels ?? {}),
        [item.id]: 1,
      },
      equippedRelicIds: nextEquipped,
    };
  }
  const curLv = Math.max(1, Math.min(5, sanctum.relicLevels?.[item.id] ?? 1));
  if (curLv >= 5) return null;
  const eggCost = item.upgradeEggCost * curLv;
  if ((sanctum.bankedEggs ?? 0) < eggCost) return null;
  return {
    ...sanctum,
    bankedEggs: sanctum.bankedEggs - eggCost,
    relicLevels: {
      ...(sanctum.relicLevels ?? {}),
      [item.id]: curLv + 1,
    },
  };
}

export function toggleEquipRelic(
  itemId: string,
  sanctum: SanctumSaveData
): SanctumSaveData {
  const unlocked = sanctum.unlockedRelicIds ?? [];
  if (!unlocked.includes(itemId)) return sanctum;
  const equipped = [...(sanctum.equippedRelicIds ?? [])];
  if (equipped.includes(itemId)) {
    return {
      ...sanctum,
      equippedRelicIds: equipped.filter((id) => id !== itemId),
    };
  }
  const next = equipped.length >= 2 ? [...equipped.slice(1), itemId] : [...equipped, itemId];
  return {
    ...sanctum,
    equippedRelicIds: next,
  };
}

export function getCharacterEffectiveBonuses(sanctum: SanctumSaveData) {
  const spec = getCharacterSpec(sanctum.equippedCharacterId);
  const level = Math.max(
    1,
    Math.min(5, sanctum.characterLevels?.[spec.id] ?? 1)
  );
  const lvScale = 1 + (level - 1) * 0.16;
  return {
    spec,
    level,
    speedBonus: spec.speedBonus * lvScale,
    noiseMult: Math.max(0.5, spec.noiseMult - (level - 1) * 0.02),
    cooldownMult: Math.max(0.68, spec.cooldownMult - (level - 1) * 0.025),
    bonusTalismans: spec.bonusTalismans + (level >= 4 ? 1 : 0),
    bonusBreaches: spec.bonusBreaches + (level >= 5 ? 1 : 0),
    bonusTimeSec: Math.round(spec.bonusTimeSec + (level - 1) * 4),
    scoreMult: spec.scoreMult + (level - 1) * 0.05,
    oilDrainMult: Math.max(0.6, spec.oilDrainMult - (level - 1) * 0.025),
  };
}

export function getRelicEffectiveBonuses(sanctum: SanctumSaveData) {
  const equipped = sanctum.equippedRelicIds ?? [];
  const levels = sanctum.relicLevels ?? {};
  let speedBonus = 0;
  let noiseMult = 1;
  let scoreMult = 1;
  let cooldownMult = 1;
  let bonusTimeSec = 0;
  let bonusTalismans = 0;
  let bonusInvulnSec = 0;
  let oilDrainMult = 1;
  let sealSpeedMult = 1;
  let bossAtkBonus = 0;
  let bonusBreaches = 0;

  for (const id of equipped) {
    const lv = Math.max(1, Math.min(5, levels[id] ?? 1));
    if (id === "relic_fox_mask") {
      speedBonus += 0.04 * lv;
      noiseMult *= Math.max(0.6, 1 - 0.14 - (lv - 1) * 0.03);
    } else if (id === "relic_golden_abacus") {
      scoreMult += 0.15 + (lv - 1) * 0.05;
    } else if (id === "relic_celestial_compass") {
      cooldownMult *= Math.max(0.68, 1 - 0.06 * lv);
      bonusTimeSec += 8 * lv;
    } else if (id === "relic_dragon_scale_armor") {
      bonusTalismans += lv >= 3 ? 2 : 1;
      bonusInvulnSec += 0.6 * lv;
    } else if (id === "relic_sunstone_charm") {
      oilDrainMult *= Math.max(0.65, 1 - 0.09 * lv);
      sealSpeedMult += 0.08 * lv;
    } else if (id === "relic_bloodmoon_fang") {
      bossAtkBonus += 0.1 * lv;
      bonusBreaches += 1;
    }
  }

  return {
    speedBonus,
    noiseMult,
    scoreMult,
    cooldownMult,
    bonusTimeSec,
    bonusTalismans,
    bonusInvulnSec,
    oilDrainMult,
    sealSpeedMult,
    bossAtkBonus,
    bonusBreaches,
  };
}

interface FloorStoryArc {
  titleVi: string;
  titleEn: string;
  titleJa: string;
  p1Vi: string;
  p2Vi: string;
  p3Vi: string;
  p4Vi: string;
  p5Vi: string;
  p6Vi: string;
  p7Vi: string;
  p8Vi: string;
  p1En: string;
  p2En: string;
  p3En: string;
  p4En: string;
  p5En: string;
  p6En: string;
  p7En: string;
  p8En: string;
}

const FLOOR_STORY_ARCS: FloorStoryArc[] = [
  {
    titleVi: "Cổng Trúc Mù Sương & Tiếng Chuông Gọi Hồn",
    titleEn: "Misty Bamboo Gate & The Spirit Bell",
    titleJa: "霧竹の門と魂呼びの鈴",
    p1Vi: "Trang 1 — Đêm đầu tiên bước qua cổng trúc, ánh đèn pin rọi lộ những dấu cào khổng lồ khắc trên cột đá rêu xanh.",
    p2Vi: "Trang 2 — Một lá bùa cũ rơi xuống vai: 'Kẻ chạy ồn ào sẽ gọi Oni Mù tỉnh giấc — hãy nín thở khi nghe bước chân nặng.'",
    p3Vi: "Trang 3 — Ấn Lam đầu tiên nứt vỡ! Luồng sáng từ rồng hộ mệnh quét sạch sương độc nhưng đánh động hành lang phía đông.",
    p4Vi: "Trang 4 — Oni Mù gầm khẽ sau ngã rẽ! Người gác đền ra hiệu: 'Lẻn qua hốc đá hoặc tung chiêu khống chế khi cần thiết!'",
    p5Vi: "Trang 5 — Giữa bệ thờ đổ nát, quả Trứng Long Thần đầu tiên phát sáng ấm áp, hòa nhịp cùng tiếng chuông cổ.",
    p6Vi: "Trang 6 — Dòng chữ khắc dưới đáy bệ hé lộ: mỗi quả trứng được bảo vệ sẽ ban sức mạnh nâng cấp toàn bộ chiêu thức.",
    p7Vi: "Trang 7 — Tất cả Phong Ấn Lam tan biến! Ánh trăng Huyết Nguyệt đỏ rực tràn vào — Cổng Torii Xanh mở lối phía cuối mê cung!",
    p8Vi: "Trang 8 — Bước qua ngưỡng cửa Torii, sương đêm tan dần nhường chỗ cho tia nắng sớm dẫn sang tầng tiếp theo.",
    p1En: "Page 1 — First night past the bamboo gate, your flashlight reveals ancient claw marks carved deep into mossy stone pillars.",
    p2En: "Page 2 — A weathered talisman drifts down: 'He who sprints carelessly wakes the Blind Oni—hold breath when heavy steps near.'",
    p3En: "Page 3 — The first Azure Seal cracks open! Your dragon's surge clears toxic haze yet echoes through the eastern gallery.",
    p4En: "Page 4 — A Blind Oni sniffs the corridor ahead! Hold silence in a shrine alcove or ready your combat skills [1–4].",
    p5En: "Page 5 — Atop a crumbling altar pulses a warm Dragon Egg, resonating gently with your companion's heartbeat.",
    p6En: "Page 6 — Carvings beneath the stone tell of lost eggs granting Score & Egg power to awaken ancient techniques.",
    p7En: "Page 7 — Every seal is shattered! Crimson Bloodmoon light bathes the shrine as the Emerald Torii opens!",
    p8En: "Page 8 — Crossing the Torii threshold, dawn light melts away the mist toward the next deeper labyrinth.",
  },
  {
    titleVi: "Mật Thư Sau Tấm Rèm Huyết Lụa",
    titleEn: "Secret Scroll Behind Crimson Silk",
    titleJa: "紅絹の奥の密書",
    p1Vi: "Trang 1 — Mùi trầm hương cũ nồng nặc sau lớp rèm đỏ rách nát; những ngọn đèn lồng đá tự động bừng sáng yếu ớt.",
    p2Vi: "Trang 2 — Mảnh mật thư ghi tên Bà Đồng Hắc Ám: 'Đừng bao giờ rọi thẳng ánh đèn vào đôi mắt tím của mụ quá lâu!'",
    p3Vi: "Trang 3 — Phong Ấn Lam vỡ đôi! Làn khói tím bỗng cuộn lên từ bức tường đối diện mang theo tiếng cười khàn đục.",
    p4Vi: "Trang 4 — Phù Thủy Đền Thiêng xuất hiện! Nếu đèn pin bị nguyền tắt phụt, hãy dùng Lửa Rồng [Z] hoặc chiêu giải nguyền!",
    p5Vi: "Trang 5 — Dưới gốc cột chạm khắc phượng hoàng là quả Trứng Thần bọc tơ lụa vàng, tỏa hơi ấm đẩy lùi tà khí.",
    p6Vi: "Trang 6 — Rồng hộ mệnh thì thầm: 'Thần thú từng canh giữ bức mật thư này vẫn đang ngủ say bên trong lớp vỏ trứng!'",
    p7Vi: "Trang 7 — Phong ấn cuối cùng sụp đổ! Tấm rèm đỏ hóa tro tàn giữa đêm Huyết Nguyệt khi Cổng Torii bừng sáng.",
    p8Vi: "Trang 8 — Thoát khỏi đại điện huyết lụa, một mảnh bản đồ dẫn tới dòng kênh ngầm cổ xưa vừa được tìm thấy.",
    p1En: "Page 1 — Old incense clings behind torn crimson curtains as stone lanterns flicker to life at your approach.",
    p2En: "Page 2 — A hidden scroll warns of the Shrine Witch: 'Never hold your beam straight on her violet gaze for too long!'",
    p3En: "Page 3 — The Azure Seal bursts apart! Violet mist coils from the opposite wall carrying an eerie cackle.",
    p4En: "Page 4 — The Shrine Witch emerges! Should your flashlight flicker dark, unleash Spirit Flare [Z] to purge the hex!",
    p5En: "Page 5 — Beneath a phoenix pillar rests a Dragon Egg wrapped in golden silk, radiating warmth against the chill.",
    p6En: "Page 6 — Your Wyrm whispers: 'The guardian spirit bound to this scroll still slumbers inside that gilded shell!'",
    p7En: "Page 7 — Final seal broken! Crimson curtains turn to ash beneath the Bloodmoon as the Emerald Torii beckons.",
    p8En: "Page 8 — Escaping the silken hall, you uncover a torn map leading down to the sunken mirror canals.",
  },
  {
    titleVi: "Kênh Nước Gương Soi Bóng Quá Khứ",
    titleEn: "Mirror Canal of Sunken Echoes",
    titleJa: "鏡水路の過去の影",
    p1Vi: "Trang 1 — Mặt nước tĩnh lặng dưới chân phản chiếu ánh đèn pin thành hai vầng sáng song song kỳ lạ.",
    p2Vi: "Trang 2 — Trong làn nước sâu hiện lên bóng dáng các Thủ Hộ tiền nhiệm từng đặt chân xuống hành lang ngập thủy triều.",
    p3Vi: "Trang 3 — Bọt khí linh lực sủi tăm khi Phong Ấn đầu tiên tan rã, làm mặt nước rung lên từng vòng gợn bạc.",
    p4Vi: "Trang 4 — Tiếng lội nước nặng trịch! Dùng Búa Phá Tường [B] hoặc cổng Dịch Chuyển để mở lối tắt xuyên qua hào nước!",
    p5Vi: "Trang 5 — Trên bệ sen đá giữa dòng kênh là quả Trứng Rồng lấp lánh ánh ngọc bích như giọt sương ngàn năm.",
    p6Vi: "Trang 6 — Bia đá chìm bên cạnh chép lại khúc hát cổ giúp người giữ đền bước nhẹ mà không đánh động lũ quái mù.",
    p7Vi: "Trang 7 — Nước kênh hóa đỏ rực dưới trăng Huyết Nguyệt! Hãy tăng tốc vượt cầu đá hướng về Cổng Torii Xanh!",
    p8Vi: "Trang 8 — Ánh trăng phản chiếu trên mặt nước bình yên trở lại khi hai người bạn đồng hành tiến vào tầng sâu hơn.",
    p1En: "Page 1 — Still black water beneath your boots mirrors your flashlight beam into twin silver halos.",
    p2En: "Page 2 — Ripples reveal spectral reflections of past Shrine Wardens who once braved these flooded corridors.",
    p3En: "Page 3 — Spirit bubbles burst skyward as the first Azure Seal shatters, sending silver rings across the canal.",
    p4En: "Page 4 — Heavy splashes close in! Smash shortcuts with Wall Breach [B] or slip through Warp Portals!",
    p5En: "Page 5 — Perched on a stone lotus in mid-channel gleams a jade-tinted Dragon Egg like ancient morning dew.",
    p6En: "Page 6 — A submerged stele teaches the quiet-water step, muffling footsteps around prowling Blind Oni.",
    p7En: "Page 7 — The canal turns crimson under the Bloodmoon! Sprint across the stone bridges toward the Emerald Torii!",
    p8En: "Page 8 — Peace returns to the mirror waters as hero and dragon descend into warmer depths ahead.",
  },
  {
    titleVi: "Lò Rèn Vảy Rồng & Dấu Chân Khổng Lồ",
    titleEn: "Dragonscale Forge & Giant Tracks",
    titleJa: "龍鱗の鍛冶場と巨人の足跡",
    p1Vi: "Trang 1 — Tàn tro đỏ cam bay lơ lửng giữa hành lang đá đen; không khí nóng hầm hập như vẫn còn ngọn lửa cổ chưa tắt.",
    p2Vi: "Trang 2 — Dọc vách đá là những dấu chân rồng khổng lồ hóa thạch — nơi từng rèn nên Bộ Giáp Vảy Rồng huyền thoại.",
    p3Vi: "Trang 3 — Phong Ấn nứt vỡ tỏa ra luồng nhiệt rực cháy! Rồng đồng hành khẽ vỗ cánh hấp thụ tia lửa luyện kim.",
    p4Vi: "Trang 4 — Bóng Ma Khóc Thầm trượt ra từ góc tối! Chiếu thẳng đèn pin vào hắn để đóng băng cái bóng trong nháy mắt!",
    p5Vi: "Trang 5 — Trong hốc lò rèn nguội nằm gọn quả Trứng Long Thần rực hồng như viên hồng ngọc sống.",
    p6Vi: "Trang 6 — Mỗi tia lửa vương trên vỏ trứng giúp rèn thêm khí thế cho trận quyết chiến Cổng Torii sắp tới.",
    p7Vi: "Trang 7 — Toàn bộ phong ấn sụp đổ! Dòng dung nham tắt lịm nhường chỗ cho cơn bão Huyết Nguyệt cuốn về cửa thoát.",
    p8Vi: "Trang 8 — Ngọn lửa lò rèn cổ khẽ reo mừng khi đôi bạn bước qua cổng Torii tiến tới tầng thử thách Thủ Lĩnh!",
    p1En: "Page 1 — Amber cinders drift through obsidian corridors as ancient forge heat still lingers in the stone.",
    p2En: "Page 2 — Petrified giant dragon tracks line the walls where the fabled Dragonscale Armor was once hammered.",
    p3En: "Page 3 — The Azure Seal erupts in sparks! Your Wyrm spreads its wings to drink in the forged starlight.",
    p4En: "Page 4 — A Weeping Shadow glides from the darkness! Aim your flashlight beam straight at it to freeze it cold!",
    p5En: "Page 5 — Nestled inside a cooled hearth rests a ruby-warm Dragon Egg pulsing like a living ember.",
    p6En: "Page 6 — Every spark drifting across its shell sharpens your bond for the Torii trials ahead.",
    p7En: "Page 7 — Seals broken! Forge embers swirl into a Crimson Bloodmoon gale roaring toward the Emerald Torii!",
    p8En: "Page 8 — Ancient bellows sigh farewell as hero and Wyrm cross the gate toward the Guardian Boss floor!",
  },
  {
    titleVi: "Đêm Sương Giá & Thử Thách Thủ Lĩnh",
    titleEn: "Frostbound Night & Boss Challenge",
    titleJa: "氷霧の夜と守護者の試練",
    p1Vi: "Trang 1 — Hơi thở hóa thành làn khói trắng; băng tuyết phủ dày lên mái ngói đền cổ báo hiệu Thủ Lĩnh đang chờ ở cuối đường.",
    p2Vi: "Trang 2 — Tiếng trống Taiko trầm hùng vang vọng từ bên kia cánh cổng: Thủ Lĩnh Tầng Chẵn Đã Thức Giấc!",
    p3Vi: "Trang 3 — Phá vỡ Ấn Lam đầu tiên! Những mảnh băng lơ lửng rung lên theo từng nhịp đập của thanh năng lượng Song Long.",
    p4Vi: "Trang 4 — Bầy yêu quái tuần tra dày đặc hơn! Kết hợp Hàn Băng [X] và Tốc Biến [C] để né gọn vòng vây!",
    p5Vi: "Trang 5 — Giữa khối pha lê tuyết là quả Trứng Long Thần lấp lánh — chìa khóa tiếp thêm máu & công lực cho trận Boss!",
    p6Vi: "Trang 6 — Lời dặn cổ tự vang lên: 'Nhớ giữ Khiên Đỡ [E] khi Boss tụ Vòng Vàng-Đỏ để phản đòn chí mạng!'",
    p7Vi: "Trang 7 — Phong ấn vỡ sạch! Trời Huyết Nguyệt rực cháy trên nền tuyết trắng — Cổng Torii Boss đã mở toang!",
    p8Vi: "Trang 8 — Đã đến lúc chiến đấu! Hero và Rồng cùng tung Song Long Tuyệt Kỹ [R] đoạt lấy Sao Tiến Hóa quý giá!",
    p1En: "Page 1 — Breath turns to frost in mid-air; ancient eaves glisten with ice where the Floor Guardian awaits.",
    p2En: "Page 2 — Deep Taiko drums thunder beyond the gate: the Guardian Boss has awakened for this milestone floor!",
    p3En: "Page 3 — First Azure Seal shattered! Hanging icicles hum in tune with your rising Twin Wyrm resonance.",
    p4En: "Page 4 — Patrols tighten across the frost! Chain Frost Nova [X] and Shadow Dash [C] to slip past unharmed!",
    p5En: "Page 5 — Encased in snow-crystal gleams a radiant Dragon Egg — vital power for the coming Boss Duel!",
    p6En: "Page 6 — Ancient script reminds you: 'Time your Parry Guard [E] against the Boss's red-gold charge ring!'",
    p7En: "Page 7 — All seals undone! Bloodmoon fire reflects across white frost as the Boss Torii Gate swings wide!",
    p8En: "Page 8 — The duel begins! Hero and Wyrm unite in a dazzling Twin Wyrm Ultimate to claim an Evolution Star!",
  },
  {
    titleVi: "Thư Viện Bùa Chú Bị Đánh Cắp",
    titleEn: "Archive of Stolen Talismans",
    titleJa: "奪われた護符の書庫",
    p1Vi: "Trang 1 — Hàng ngàn cuộn giấy trắng phủ đầy mực đen bay lả tả khi cửa thư viện cổ bật mở trong gió lạnh.",
    p2Vi: "Trang 2 — Trên bàn đá còn dấu mực ướt: ai đó vừa chép lại cấm thuật phá phong ấn chỉ vài phút trước khi bạn tới!",
    p3Vi: "Trang 3 — Ấn Lam đầu tiên vỡ tan giải phóng những chữ cổ phát sáng bay quanh đầu Rồng hộ mệnh.",
    p4Vi: "Trang 4 — Bóng Đen & Phù Thủy phục kích giữa kệ sách! Tận dụng Thẻ Mê Cung & Chiêu Thức [1–4] để làm chủ không gian.",
    p5Vi: "Trang 5 — Ẩn sau giá sách đổ là quả Trứng Long Thần mang hoa văn mực Tàu đen tuyền đầy bí ẩn.",
    p6Vi: "Trang 6 — Mảnh giấy kẹp bên trứng giải mã công thức Lai Tạo Trứng trong Thánh Địa để mở loài Rồng hiếm.",
    p7Vi: "Trang 7 — Cấm ấn gãy đôi! Cả thư viện cuộn xoáy trong ánh trăng Huyết Nguyệt — chạy ngay tới Cổng Torii Xanh!",
    p8Vi: "Trang 8 — Mang theo tri thức cổ thư, hai người bạn tiến sâu hơn vào trái tim của Đền Rồng.",
    p1En: "Page 1 — Ink-stained parchment scrolls flutter through cold drafts as the sunken archive doors creak open.",
    p2En: "Page 2 — Fresh ink glistens on a stone desk: someone copied the forbidden seal-breaking chant moments before you!",
    p3En: "Page 3 — The first Azure Seal bursts, releasing luminous kanji rings that orbit your guardian Dragon.",
    p4En: "Page 4 — Shadows & Witches ambush between towering shelves! Use your Maze Cards & Skills [1–4] to turn the tide.",
    p5En: "Page 5 — Tucked behind toppled bookcases lies a sumi-ink patterned Dragon Egg radiating quiet power.",
    p6En: "Page 6 — A folded note beside the egg reveals ancient Cross-Breed Fusion secrets for the Wyrm Sanctuary.",
    p7En: "Page 7 — Final seal torn apart! Paper storms swirl under crimson Bloodmoon light — race to the Emerald Torii!",
    p8En: "Page 8 — Armed with lost archive wisdom, you step deeper toward the Stone Bridges of the Seventh Clan.",
  },
];

export function getFloorComicEpisode(
  floor: number,
  biome: MazeBiomeSpec,
  character: CharacterSpec,
  dragonName: string,
  lang: AppLanguage
): ComicEpisodeSpec {
  const f = Math.max(1, floor);
  const charShort = character.name[lang].split("·")[0].trim();
  const isBossFloor = f % 5 === 0;
  const biomeName = biome.name[lang];

  // Pick curated arc (Cycle cleanly + inject floor-specific twists for floors > 6 so every single stage is distinct)
  const arcIdx = isBossFloor ? 4 : (f - 1) % FLOOR_STORY_ARCS.length;
  const arc = FLOOR_STORY_ARCS[arcIdx];
  const cycleNum = Math.floor((f - 1) / FLOOR_STORY_ARCS.length);
  const stageTagVi = cycleNum > 0 ? ` · Hồi ${cycleNum + 1}` : "";
  const stageTagEn = cycleNum > 0 ? ` · Part ${cycleNum + 1}` : "";

  const floorContextVi = `${charShort} & ${dragonName} tại ${biomeName} (Tầng ${f})`;
  const floorContextEn = `${charShort} & ${dragonName} in ${biomeName} (Floor ${f})`;

  return {
    floor: f,
    episodeTitle: {
      vi: `Màn ${f}: ${arc.titleVi}${stageTagVi}`,
      en: `Floor ${f}: ${arc.titleEn}${stageTagEn}`,
      ja: `第${f}階層：${arc.titleJa}（${biomeName}）`,
    },
    panels: [
      {
        panelNumber: 1,
        trigger: "floor_enter",
        artKey: "shrine_entry",
        accentHex: biome.accentHex,
        sfxBadge: { vi: "MỞ MÀN", en: "START!", ja: "開幕" },
        speaker: { vi: floorContextVi, en: floorContextEn, ja: `${charShort}＆${dragonName}` },
        caption: {
          vi: arc.p1Vi,
          en: arc.p1En,
          ja: `第1幕——${charShort}と${dragonName}が${biomeName}（第${f}階層）の闇へ踏み出す。`,
        },
      },
      {
        panelNumber: 2,
        trigger: "floor_enter",
        artKey: "witch_hex",
        accentHex: "#a855f7",
        sfxBadge: { vi: "MANH MỐI", en: "CLUE...", ja: "手がかり" },
        speaker: { vi: "Bí Ký Cổ Tự", en: "Ancient Clue", ja: "古文書" },
        caption: {
          vi: arc.p2Vi,
          en: arc.p2En,
          ja: `第2幕——${arc.titleJa}に隠された古い警告が懐中電灯の光で浮かび上がる。`,
        },
      },
      {
        panelNumber: 3,
        trigger: "seal_first",
        artKey: "seal_ritual",
        accentHex: "#38bdf8",
        sfxBadge: { vi: "PHÁ ẤN!!", en: "CRACK!!", ja: "封印解除！" },
        speaker: { vi: dragonName, en: dragonName, ja: dragonName },
        caption: {
          vi: arc.p3Vi,
          en: arc.p3En,
          ja: `第3幕——第一の青印が砕け散る！${dragonName}の波動が闇を切り裂く。`,
        },
      },
      {
        panelNumber: 4,
        trigger: "seal_first",
        artKey: "oni_shadow",
        accentHex: "#ef4444",
        sfxBadge: { vi: "CHẠM TRÁN!", en: "AMBUSH!", ja: "遭遇！" },
        speaker: { vi: charShort, en: charShort, ja: charShort },
        caption: {
          vi: arc.p4Vi,
          en: arc.p4En,
          ja: `第4幕——妖怪の気配！${charShort}は技[1-4]と隠密を駆使して切り抜ける！`,
        },
      },
      {
        panelNumber: 5,
        trigger: "egg_found",
        artKey: "dragon_bond",
        accentHex: "#fbbf24",
        sfxBadge: { vi: "TRỨNG THẦN", en: "EGG FOUND!", ja: "龍卵発見" },
        speaker: { vi: `${charShort} & ${dragonName}`, en: `${charShort} & ${dragonName}`, ja: `${charShort}＆${dragonName}` },
        caption: {
          vi: arc.p5Vi,
          en: arc.p5En,
          ja: `第5幕——祭壇に輝く龍の卵を発見！${dragonName}と温かな共鳴が広がる。`,
        },
      },
      {
        panelNumber: 6,
        trigger: "egg_found",
        artKey: "shrine_entry",
        accentHex: "#34d399",
        sfxBadge: { vi: "CHÂN TƯỚNG", en: "REVEAL!", ja: "真相解明" },
        speaker: { vi: dragonName, en: dragonName, ja: dragonName },
        caption: {
          vi: arc.p6Vi,
          en: arc.p6En,
          ja: `第6幕——碑文の秘録が解き明かされ、仲間の絆がさらに深まる！`,
        },
      },
      {
        panelNumber: 7,
        trigger: "bloodmoon",
        artKey: "crimson_escape",
        accentHex: "#f43f5e",
        sfxBadge: { vi: "HUYẾT NGUYỆT!", en: "BLOODMOON!", ja: "血月覚醒！" },
        speaker: { vi: "Biến Cố Tầng " + f, en: `Floor ${f} Climax`, ja: `第${f}階層の異変` },
        caption: {
          vi: arc.p7Vi,
          en: arc.p7En,
          ja: `第7幕——全封印解放！紅き月が${biomeName}を照らし、緑の鳥居が開かれた！`,
        },
      },
      {
        panelNumber: 8,
        trigger: "torii_escape",
        artKey: isBossFloor ? "oni_shadow" : "dawn_victory",
        accentHex: isBossFloor ? "#fb7185" : "#10b981",
        sfxBadge: {
          vi: isBossFloor ? "BOSS TẦNG " + f : "BÌNH MINH",
          en: isBossFloor ? `BOSS ${f}F` : "DAWN CLEAR",
          ja: isBossFloor ? "ボス決戦" : "夜明け",
        },
        speaker: { vi: `${charShort} & ${dragonName}`, en: `${charShort} & ${dragonName}`, ja: `${charShort}＆${dragonName}` },
        caption: {
          vi: arc.p8Vi,
          en: arc.p8En,
          ja: isBossFloor
            ? `第8幕——鳥居の先で第${f}階層の主との決戦が始まる！`
            : `第8幕——鳥居を抜けると朝日が差し込み、第${f + 1}階層へと物語は続く。`,
        },
      },
    ],
  };
}
