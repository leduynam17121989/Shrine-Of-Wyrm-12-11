// Pure Roguelite Boons, Elemental Synergies, Distinct Floor Modes & Character Combat Kits
// Zero Three.js or DOM imports so headless node:test runs cleanly.

import type {
  AppLanguage,
  BoonDraftOption,
  CharacterCombatArchetype,
  CharacterId,
  FloorMode,
  FloorModeSpec,
  RogueliteBoonSpec,
  RogueliteElement,
  RogueliteSynergySpec,
} from "./shrineTypes";

export const FLOOR_MODE_ORDER: FloorMode[] = [
  "gaze_hunt",
  "survival_arena",
  "collapse_chase",
  "greed_vault",
  "boss_arena",
];

export const FLOOR_MODE_SPECS: Record<FloorMode, FloorModeSpec> = {
  gaze_hunt: {
    id: "gaze_hunt",
    accentHex: "#38bdf8",
    durationSec: 120,
    name: {
      vi: "Tầng Quái Đứng Hình",
      en: "Gaze-Freeze Floor",
      ja: "視線静止の間",
    },
    subtitle: {
      vi: "Rọi đèn kìm chân Ám Ảnh · quay lưng nó sẽ lao tới",
      en: "Keep beam on Shadows to freeze them · turn away and they lunge",
      ja: "光を当てて止めよ・背を向ければ襲い来る",
    },
    mechanicNote: {
      vi: "Phá Phong Ấn chọn thẻ Combo, giữ tầm mắt kìm quái hoặc đánh gục trực diện!",
      en: "Break Seals for Combo Drafts, freeze Shadows in beam, or slay them head-on!",
      ja: "封印破壊でコンボ獲得・視線封じと直接撃破を使い分けよ！",
    },
  },
  survival_arena: {
    id: "survival_arena",
    accentHex: "#f97316",
    durationSec: 40,
    name: {
      vi: "Tầng Sinh Tồn 40s",
      en: "40s Survival Arena",
      ja: "40秒耐久闘技場",
    },
    subtitle: {
      vi: "Đấu trường kín — càn quét & né đàn quái trong 40 giây",
      en: "Enclosed arena — survive & slay swarming Yokai waves for 40 seconds",
      ja: "閉鎖空間で40秒間、妖魔の群れを撃破し生き延びよ",
    },
    mechanicNote: {
      vi: "Hạ quái hút ngọc nâng cấp combo · sống sót hết 40s mở Cổng Torii!",
      en: "Slay waves for magnetic orbs & boons · survive 40s to unlock the Torii Gate!",
      ja: "敵を倒して強化玉を回収・40秒生存で鳥居が開放！",
    },
  },
  collapse_chase: {
    id: "collapse_chase",
    accentHex: "#ef4444",
    durationSec: 35,
    name: {
      vi: "Tầng Rượt Đuổi 35s",
      en: "35s Collapse Chase",
      ja: "35秒崩壊チェイス",
    },
    subtitle: {
      vi: "Vực sập đang nuốt đường phía sau — lướt [C] về Cổng trong 35s!",
      en: "Collapsing void chases behind you — sprint, dash & shatter seals to escape in 35s!",
      ja: "背後から崩壊が迫る — 35秒以内に疾走し脱出せよ！",
    },
    mechanicNote: {
      vi: "Đừng ngoái đầu: vực đỏ sập tới từ phía Nam, chém vỡ chướng ngại để thoát thân!",
      en: "Never slow down: crimson collapse sweeps North — slash blockers & dash to exit!",
      ja: "立ち止まるな：紅の崩壊が南から迫る・障害を斬り抜けて脱出せよ！",
    },
  },
  greed_vault: {
    id: "greed_vault",
    accentHex: "#facc15",
    durationSec: 85,
    name: {
      vi: "Tầng Tham Lam",
      en: "Vault of Greed",
      ja: "強欲の宝物庫",
    },
    subtitle: {
      vi: "Cổng đã mở sẵn — càng mở nhiều Rương, quái càng điên cuồng!",
      en: "Exit Gate is open — each Treasure Chest boosts loot AND monster frenzy!",
      ja: "脱出門は開放済み — 宝箱を開けるほど報酬増加＆敵が狂暴化！",
    },
    mechanicNote: {
      vi: "Rút lui an toàn bất cứ lúc nào hay liều mạng vơ vét toàn bộ 6 Rương Báu?",
      en: "Extract safely anytime or push your luck for all 6 Cursed Chests & Boon Drafts?",
      ja: "安全に撤退するか、6つの呪われた宝箱に挑み続けるか？",
    },
  },
  boss_arena: {
    id: "boss_arena",
    accentHex: "#e11d48",
    durationSec: 150,
    name: {
      vi: "Đấu Trường Boss 3D",
      en: "Real-Time 3D Boss Arena",
      ja: "3Dリアルタイムボス戦",
    },
    subtitle: {
      vi: "Đánh Boss trực tiếp trên bản đồ — né vòng đỏ & Phá Giáp tung đòn!",
      en: "Fight the towering Boss directly in 3D — dodge red telegraphs & shatter Armor!",
      ja: "3Dマップでボスと直接対決 — 赤予兆を回避し装甲を砕け！",
    },
    mechanicNote: {
      vi: "Đọc vòng đỏ dưới chân, dùng đòn đánh & Chiêu thức phá thanh Giáp Trắng để gây 2× sát thương!",
      en: "Dodge crimson ground telegraphs and deplete the White Armor Bar to trigger Stagger!",
      ja: "足元の赤予兆を避け、白装甲ゲージを砕いて大ダメージを与えろ！",
    },
  },
};

export function getFloorModeForFloor(
  floor: number,
  preferred: "auto" | FloorMode = "auto"
): FloorMode {
  if (preferred !== "auto") return preferred;
  if (floor % 5 === 0) return "boss_arena";
  const cycleIndex = (Math.max(1, floor) - 1) % 4;
  return FLOOR_MODE_ORDER[cycleIndex];
}

export const ROGUELITE_BOONS: RogueliteBoonSpec[] = [
  {
    id: "dash_bomb",
    element: "fire",
    accentHex: "#f97316",
    maxStacks: 4,
    tagLabel: { vi: "Lửa · Lướt", en: "Fire · Dash", ja: "炎・疾走" },
    name: {
      vi: "Lướt Đặt Bom Hỏa Ngục",
      en: "Inferno Dash Bomb",
      ja: "紅蓮爆走",
    },
    summary: {
      vi: "Mỗi lần Lướt [C] để lại bom nổ lớn gây sát thương & hất văng quái.",
      en: "Dashing [C] drops an explosive ember charge that blasts nearby Yokai.",
      ja: "ダッシュ[C]毎に時限火炎爆弾を残留させ周囲を爆破。",
    },
  },
  {
    id: "tri_ricochet",
    element: "thunder",
    accentHex: "#38bdf8",
    maxStacks: 3,
    tagLabel: { vi: "Lôi · Đạn", en: "Thunder · Volley", ja: "雷・連射" },
    name: {
      vi: "Đòn Đánh Nảy 3 Tia",
      en: "Tri-Ricochet Volley",
      ja: "三連跳弾斬り",
    },
    summary: {
      vi: "Đòn đánh chính bắn thêm tia nảy tường +2 tia mỗi cấp, trúng nhiều quái liên hoàn.",
      en: "Primary attacks fire wall-ricocheting bolts (+2 extra rays per stack).",
      ja: "通常攻撃に壁反射する雷弾を追加（+2発/段階）。",
    },
  },
  {
    id: "ember_blade",
    element: "fire",
    accentHex: "#ef4444",
    maxStacks: 4,
    tagLabel: { vi: "Lửa · Công", en: "Fire · Blade", ja: "炎・斬撃" },
    name: {
      vi: "Hỏa Long Kiếm Khí",
      en: "Ember Dragon Blade",
      ja: "炎龍剣気",
    },
    summary: {
      vi: "+32% Sát thương đòn đánh & thiêu đốt quái 3.5s (kết hợp Băng tạo Bão Hơi!).",
      en: "+32% Attack Damage & ignites enemies for 3.5s (pairs with Frost!).",
      ja: "攻撃力+32%＆3.5秒炎上付与（氷と組合せで蒸気嵐へ！）。",
    },
  },
  {
    id: "frost_fang",
    element: "frost",
    accentHex: "#67e8f9",
    maxStacks: 4,
    tagLabel: { vi: "Băng · Khống", en: "Frost · Chill", ja: "氷・凍結" },
    name: {
      vi: "Hàn Băng Nanh Vuốt",
      en: "Glacier Fang",
      ja: "氷牙波動",
    },
    summary: {
      vi: "Đòn đánh phóng Sao Băng làm chậm 50% & đóng băng quái (kết hợp Lửa tạo Bão Hơi!).",
      en: "Attacks launch chilling frost shards that slow 50% & freeze (pairs with Fire!).",
      ja: "攻撃時に氷結手裏剣を放ち50%減速＆凍結（炎と融合可能）。",
    },
  },
  {
    id: "chain_thunder",
    element: "thunder",
    accentHex: "#60a5fa",
    maxStacks: 4,
    tagLabel: { vi: "Lôi · Lan", en: "Thunder · Chain", ja: "雷・連鎖" },
    name: {
      vi: "Thiên Lôi Truyền Điện",
      en: "Chain Lightning Arc",
      ja: "天雷連鎖",
    },
    summary: {
      vi: "Mỗi đòn trúng đích phóng sét nhảy sang 3 quái & giảm 10% hồi chiêu.",
      en: "Hits arc lightning across up to 3 nearby Yokai & trim cooldowns.",
      ja: "命中時に周囲3体へ電撃連鎖しクールダウン短縮。",
    },
  },
  {
    id: "spirit_orbit",
    element: "wyrm",
    accentHex: "#a855f7",
    maxStacks: 4,
    tagLabel: { vi: "Long · Hộ Thể", en: "Wyrm · Orbit", ja: "龍・守護剣" },
    name: {
      vi: "Vòng Kiếm Thần Long",
      en: "Orbiting Wyrm Blades",
      ja: "龍魂旋回剣",
    },
    summary: {
      vi: "Triệu hồi 2 thanh Linh Kiếm quay quanh người tự chém & phá giáp quái áp sát.",
      en: "Summons 2 orbiting spirit blades (+1/stack) that shred close Yokai & armor.",
      ja: "周囲を旋回する霊剣を召喚し近接の敵と装甲を自動斬撃。",
    },
  },
  {
    id: "dragon_overdrive",
    element: "wyrm",
    accentHex: "#10b981",
    maxStacks: 3,
    tagLabel: { vi: "Long · Triệu Hồi", en: "Wyrm · Turret", ja: "龍・共闘" },
    name: {
      vi: "Thần Long Pháo Tự Động",
      en: "Auto-Dragon Barrage",
      ja: "神龍自動連射",
    },
    summary: {
      vi: "Rồng đồng hành bắn đạn tầm nhiệt liên tục vào quái & Boss gần nhất.",
      en: "Your Spirit Dragon autonomously fires homing jade bolts at nearest foes.",
      ja: "お供の龍が最寄りの敵へ追尾霊弾を自動連射。",
    },
  },
  {
    id: "shadow_clone",
    element: "shadow",
    accentHex: "#c084fc",
    maxStacks: 3,
    tagLabel: { vi: "Ảnh · Phân Thân", en: "Shadow · Decoy", ja: "影・分身" },
    name: {
      vi: "Ảnh Phân Thân Bẫy Nổ",
      en: "Shadow Decoy Trap",
      ja: "影分身爆罠",
    },
    summary: {
      vi: "Lướt để lại Phân Thân hút quái lao vào rồi phát nổ Bóng Tối gây chí mạng.",
      en: "Dashing leaves a Shadow Clone that taunts Yokai before detonating.",
      ja: "ダッシュ後に敵を引き寄せて爆裂する影分身を配置。",
    },
  },
  {
    id: "titan_blast",
    element: "fire",
    accentHex: "#fb7185",
    maxStacks: 3,
    tagLabel: { vi: "Lửa · Kích Nổ", en: "Fire · Detonate", ja: "炎・爆散" },
    name: {
      vi: "Long Huyết Bạo Tạc",
      en: "Bloodfire Rupture",
      ja: "龍血爆散",
    },
    summary: {
      vi: "Quái gục ngã phát nổ sóng lửa lớn & rớt thêm Ngọc Hút Vàng.",
      en: "Slain Yokai erupt in fiery shockwaves & drop bonus Spirit Orbs.",
      ja: "撃破した敵が大爆発を起こし追加の霊玉をドロップ。",
    },
  },
  {
    id: "armor_breaker",
    element: "wyrm",
    accentHex: "#facc15",
    maxStacks: 4,
    tagLabel: { vi: "Long · Phá Giáp", en: "Wyrm · Break", ja: "龍・破甲" },
    name: {
      vi: "Bá Vương Phá Giáp Trảm",
      en: "Vajra Armor Shatter",
      ja: "金剛破甲斬",
    },
    summary: {
      vi: "+65% Sát thương Phá Giáp Boss & đẩy lùi mạnh khi vung đòn.",
      en: "+65% Boss Armor Shred per stack & heavy knockback shockwave.",
      ja: "ボスの装甲破壊量+65%＆強ノックバック付与。",
    },
  },
  {
    id: "vampiric_magnet",
    element: "shadow",
    accentHex: "#34d399",
    maxStacks: 3,
    tagLabel: { vi: "Ảnh · Hút Ngọc", en: "Shadow · Drain", ja: "影・吸収" },
    name: {
      vi: "Từ Trường Huyết Ngọc",
      en: "Blood-Orb Magnet",
      ja: "磁力霊玉吸収",
    },
    summary: {
      vi: "Tăng x2 tầm hút vàng/ngọc toàn phòng, mỗi 4 viên nhặt hồi Dầu & Tốc độ.",
      en: "Doubles Orb magnet radius; collecting Orbs restores Lantern Oil & Haste.",
      ja: "霊玉吸引範囲2倍・回収毎に灯油と移動速度が回復。",
    },
  },
  {
    id: "rapid_chi",
    element: "thunder",
    accentHex: "#22d3ee",
    maxStacks: 4,
    tagLabel: { vi: "Lôi · Tốc Độ", en: "Thunder · Haste", ja: "雷・神速" },
    name: {
      vi: "Lôi Quang Tật Bộ",
      en: "Thunderstep Cadence",
      ja: "雷光迅歩",
    },
    summary: {
      vi: "+22% Tốc đánh, +10% Tốc chạy & -18% Hồi chiêu Lướt [C].",
      en: "+22% Attack Speed, +10% Move Speed & -18% Dash [C] cooldown.",
      ja: "攻撃速度+22%・移動速度+10%・ダッシュCT-18%。",
    },
  },
  {
    id: "piercing_crescent",
    element: "frost",
    accentHex: "#818cf8",
    maxStacks: 3,
    tagLabel: { vi: "Băng · Xuyên", en: "Frost · Pierce", ja: "氷・貫通" },
    name: {
      vi: "Trăng Lưỡi Liềm Xuyên Thấu",
      en: "Piercing Crescent",
      ja: "貫通三日月斬",
    },
    summary: {
      vi: "Đòn đánh phóng Nguyệt Kiếm xuyên qua 4 mục tiêu liên tiếp & tăng tầm 40%.",
      en: "Attacks launch wide crescent arcs piercing 4 enemies with +40% range.",
      ja: "敵を4体貫通する三日月刃を放ち射程+40%。",
    },
  },
  {
    id: "crit_blossom",
    element: "shadow",
    accentHex: "#f472b6",
    maxStacks: 4,
    tagLabel: { vi: "Ảnh · Chí Mạng", en: "Shadow · Crit", ja: "影・会心" },
    name: {
      vi: "Bỉ Ngạn Chí Mạng Ấn",
      en: "Spider-Lily Crit Mark",
      ja: "彼岸花会心印",
    },
    summary: {
      vi: "+22% Tỉ lệ Chí Mạng (x2.2 sát thương) & +15% với kẻ địch đang suy yếu.",
      en: "+22% Critical Chance (2.2x damage) & bonus damage on debuffed foes.",
      ja: "会心率+22%（2.2倍ダメージ）・弱体状態の敵に追撃。",
    },
  },
  {
    id: "frost_nova_aura",
    element: "frost",
    accentHex: "#38bdf8",
    maxStacks: 3,
    tagLabel: { vi: "Băng · Trường Lực", en: "Frost · Aura", ja: "氷・領域" },
    name: {
      vi: "Băng Tâm Đóng Cứng",
      en: "Permafrost Pulse",
      ja: "絶対零度脈動",
    },
    summary: {
      vi: "Mỗi 3.5s tự tỏa vòng Hàn Băng quanh người đóng băng quái gần 1.4s.",
      en: "Every 3.5s emits a Frost Ring around you freezing nearby enemies 1.4s.",
      ja: "3.5秒毎に周囲へ氷結脈動を放ち敵を1.4秒凍結。",
    },
  },
];

export const ROGUELITE_SYNERGIES: RogueliteSynergySpec[] = [
  {
    id: "steamstorm",
    requiredElements: ["fire", "frost"],
    accentHex: "#f59e0b",
    name: {
      vi: "BÃO HƠI ĐỊA NGỤC (Lửa + Băng)",
      en: "STEAMSTORM CATACLYSM (Fire + Frost)",
      ja: "地獄蒸気嵐（炎＋氷）",
    },
    summary: {
      vi: "Đánh trúng quái đang Bỏng/Lạnh tạo Bão Hơi xoáy nổ liên tục AoE & rút 1.8x Giáp Boss!",
      en: "Hitting Burning or Chilled foes erupts a Steamstorm vortex dealing AoE & 1.8x Armor Break!",
      ja: "炎上/氷結状態の敵に命中すると蒸気渦が発生し連続範囲ダメージ＆装甲破壊1.8倍！",
    },
  },
  {
    id: "thunderfire",
    requiredElements: ["fire", "thunder"],
    accentHex: "#fb923c",
    name: {
      vi: "LÔI VIÊM OANH KÍCH (Lửa + Lôi)",
      en: "THUNDERFIRE BARRAGE (Fire + Thunder)",
      ja: "雷炎轟撃（炎＋雷）",
    },
    summary: {
      vi: "Mỗi vụ nổ Lửa gọi thêm 2 tia Sét Lôi giáng thẳng xuống quái & Boss.",
      en: "Every Fire blast calls down 2 scorching Lightning Bolts onto nearby targets.",
      ja: "炎爆発のたびに周囲の敵・ボスへ2本の落雷を召喚。",
    },
  },
  {
    id: "frostshadow",
    requiredElements: ["frost", "shadow"],
    accentHex: "#c084fc",
    name: {
      vi: "HÀN ẢNH ĐOẠT HỒN (Băng + Ảnh)",
      en: "FROSTSHADE EXECUTION (Frost + Shadow)",
      ja: "氷影処刑（氷＋影）",
    },
    summary: {
      vi: "Đòn Chí Mạng lên mục tiêu Băng gây +80% sát thương & tăng 1s Tàng Hình.",
      en: "Crits against Chilled foes deal +80% burst & refresh 1s Shadow Veil.",
      ja: "凍結・減速中の敵への会心が+80%増加＆1秒隠密。",
    },
  },
  {
    id: "wyrmblade",
    requiredElements: ["wyrm", "thunder"],
    accentHex: "#facc15",
    name: {
      vi: "THIÊN LONG KIẾM TRẬN (Long + Lôi)",
      en: "WYRMSTORM MATRIX (Wyrm + Thunder)",
      ja: "天龍剣陣（龍＋雷）",
    },
    summary: {
      vi: "Linh Kiếm & Rồng Tự Động bắn nhanh gấp đôi và tạo xung điện mỗi 3 đòn.",
      en: "Orbiting Blades & Auto-Dragon fire 2x faster and unleash shock pulses.",
      ja: "旋回剣と自動龍の攻撃速度2倍＆3撃ごとに衝撃波。",
    },
  },
];

export function getRogueliteBoonById(id: string): RogueliteBoonSpec | undefined {
  return ROGUELITE_BOONS.find((b) => b.id === id);
}

export function computeActiveSynergies(
  activeBoons: Record<string, number>
): RogueliteSynergySpec[] {
  const elements = new Set<RogueliteElement>();
  for (const [id, stacks] of Object.entries(activeBoons)) {
    if (stacks <= 0) continue;
    const spec = getRogueliteBoonById(id);
    if (spec) elements.add(spec.element);
  }
  return ROGUELITE_SYNERGIES.filter(
    (syn) =>
      elements.has(syn.requiredElements[0]) && elements.has(syn.requiredElements[1])
  );
}

export function rollRogueliteBoonChoices(
  activeBoons: Record<string, number>,
  rng: () => number = Math.random,
  count: number = 3
): BoonDraftOption[] {
  const pool = ROGUELITE_BOONS.filter(
    (b) => (activeBoons[b.id] ?? 0) < b.maxStacks
  );
  const candidates = pool.length >= count ? [...pool] : [...ROGUELITE_BOONS];

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }

  const currentSynergyIds = new Set(
    computeActiveSynergies(activeBoons).map((s) => s.id)
  );

  return candidates.slice(0, count).map((boon) => {
    const currentStacks = activeBoons[boon.id] ?? 0;
    const simulated = { ...activeBoons, [boon.id]: currentStacks + 1 };
    const afterSynergies = computeActiveSynergies(simulated);
    const unlocked =
      afterSynergies.find((s) => !currentSynergyIds.has(s.id)) ?? null;
    return {
      boon,
      currentStacks,
      nextStacks: Math.min(boon.maxStacks, currentStacks + 1),
      unlocksSynergy: unlocked,
    };
  });
}

export function getCharacterCombatArchetype(
  charId: CharacterId
): CharacterCombatArchetype {
  switch (charId) {
    case "warden_kaito":
      return "shadow_assassin";
    case "miko_hana":
      return "dragon_summoner";
    case "shinobi_ren":
      return "trap_master";
    case "pyro_akane":
      return "inferno_striker";
    case "scholar_sora":
      return "frost_weaver";
    case "monk_daichi":
      return "vajra_breaker";
    default:
      return "shadow_assassin";
  }
}

export function getCharacterPlaystyleLabel(
  charId: CharacterId,
  lang: AppLanguage
): string {
  const archetype = getCharacterCombatArchetype(charId);
  const labels: Record<CharacterCombatArchetype, Record<AppLanguage, string>> = {
    shadow_assassin: {
      vi: "Ám Sát Tàng Hình · Chém đôi + x2.8 Chí Mạng sau Lướt",
      en: "Shadow Assassin · Dual Slash + 2.8x Crit out of Stealth/Dash",
      ja: "隠密暗殺者 · 二連斬＆ダッシュ後2.8倍会心",
    },
    dragon_summoner: {
      vi: "Triệu Hồi Rồng · Rồng bay tự động bắn đạn tầm nhiệt + Quạt 3 Tia",
      en: "Dragon Summoner · Auto-turret Wyrm fires homing bolts + 3-Way Fan",
      ja: "龍召喚士 · お供龍が自動追尾連射＋三連霊弾",
    },
    trap_master: {
      vi: "Bậc Thầy Đặt Bẫy · Ném Kunai Nổ + Rải Mìn Lôi Cận Chiến",
      en: "Bomb & Trap Master · Explosive Kunai + Auto Proximity Mines",
      ja: "爆罠師 · 炸裂苦無＋自動地雷敷設",
    },
    inferno_striker: {
      vi: "Hỏa Kiếm Cuồng Phong · Sóng Lửa rộng + Thiêu đốt kích nổ",
      en: "Inferno Striker · Wide Flame Wave + Stacking Burn Explosions",
      ja: "紅蓮剣士 · 広範囲炎波＋炎上爆発連鎖",
    },
    frost_weaver: {
      vi: "Hàn Băng Pháp Sư · Sao Băng xuyên mục tiêu + Làm chậm 50%",
      en: "Frost Weaver · Piercing Ice Stars + 50% Chill & Cooldown Haste",
      ja: "氷結術師 · 貫通氷手裏剣＋50%減速＆CT短縮",
    },
    vajra_breaker: {
      vi: "Kim Cang Phá Giáp · Chấn Sóng Vàng đẩy lùi + +65% Phá Giáp Boss",
      en: "Vajra Breaker · Golden Shockwave Knockback + 65% Boss Armor Break",
      ja: "金剛破甲僧 · 衝撃波吹飛ばし＋ボス装甲破壊+65%",
    },
  };
  return labels[archetype][lang];
}
