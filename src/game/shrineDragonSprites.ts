import { getDragonSpeciesById } from "./shrineProgression";
import type { DragonClan } from "./shrineTypes";

const eggCache = new Map<string, string>();
const dragonCache = new Map<string, string>();

function buildSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getClanPatternSvg(clan: DragonClan, accent: string, index: number): string {
  const rot = (index * 19) % 30 - 15;
  switch (clan) {
    case "Flame":
    case "Desert":
      return `<path d="M64 34 C74 47 78 62 64 82 C50 62 54 47 64 34 Z" fill="${accent}" fill-opacity="0.45" stroke="#fde68a" stroke-opacity="0.6" stroke-width="1.2"/>
              <path d="M43 80 Q54 65 64 78 Q74 65 85 80" fill="none" stroke="${accent}" stroke-width="2" stroke-linecap="round" opacity="0.85"/>`;
    case "Mist":
    case "River":
      return `<path d="M35 58 Q50 47 64 58 T93 58" fill="none" stroke="${accent}" stroke-width="2.2" stroke-opacity="0.85"/>
              <path d="M37 74 Q51 64 64 74 T91 74" fill="none" stroke="#e0f2fe" stroke-width="1.6" stroke-opacity="0.65"/>`;
    case "Storm":
    case "Frost":
      return `<path d="M66 32 L51 58 H64 L57 87 L79 53 H66 Z" fill="${accent}" fill-opacity="0.82" stroke="#e0f2fe" stroke-width="1.2"/>`;
    case "Bloodmoon":
    case "Void":
      return `<circle cx="64" cy="59" r="15" fill="none" stroke="${accent}" stroke-width="2.4" opacity="0.9"/>
              <circle cx="69" cy="57" r="10.5" fill="#070911" stroke="#fda4af" stroke-opacity="0.45" stroke-width="1.1"/>`;
    case "Forest":
      return `<path d="M64 36 C51 52 51 71 64 84 C77 71 77 52 64 36 Z" fill="${accent}" fill-opacity="0.52" stroke="#bbf7d0" stroke-opacity="0.7" stroke-width="1.2" transform="rotate(${rot} 64 60)"/>
              <line x1="64" y1="36" x2="64" y2="85" stroke="#ecfdf5" stroke-opacity="0.55" stroke-width="1.3"/>`;
    case "Celestial":
    default:
      return `<path d="M64 33 L69 50 L85 55 L69 60 L64 77 L59 60 L43 55 L59 50 Z" fill="${accent}" fill-opacity="0.82" stroke="#fef08a" stroke-width="1.2"/>`;
  }
}

export function getEggSpriteUrl(speciesId: string): string {
  const key = `eadf_egg_v5_${speciesId}`;
  const cached = eggCache.get(key);
  if (cached) return cached;
  const sp = getDragonSpeciesById(speciesId);
  const primary = sp.hex;
  const accent = sp.secondaryHex;
  const motif = getClanPatternSvg(sp.clan, accent, sp.index);
  const rarityRing =
    sp.rarity === "Mythic"
      ? `<circle cx="64" cy="63" r="47" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.85"/>`
      : sp.rarity === "Epic"
        ? `<circle cx="64" cy="63" r="45" fill="none" stroke="${accent}" stroke-width="1.4" opacity="0.72"/>`
        : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <defs>
      <radialGradient id="egBg" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stop-color="${primary}" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="#0b101d" stop-opacity="0.96"/>
        <stop offset="100%" stop-color="#070911"/>
      </radialGradient>
      <radialGradient id="eggShell" cx="37%" cy="29%" r="72%">
        <stop offset="0%" stop-color="#fffef7" stop-opacity="0.95"/>
        <stop offset="28%" stop-color="${primary}" stop-opacity="0.98"/>
        <stop offset="76%" stop-color="#141827" stop-opacity="0.98"/>
        <stop offset="100%" stop-color="#05070c"/>
      </radialGradient>
      <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="50%" stop-color="#d97706"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="14" fill="#070911"/>
    <rect width="128" height="128" rx="14" fill="url(#egBg)"/>
    <path d="M0 100 Q34 86 64 98 T128 92 V128 H0 Z" fill="#04050a" fill-opacity="0.8"/>
    ${rarityRing}
    <ellipse cx="64" cy="107" rx="35" ry="9" fill="#0d1220" stroke="url(#goldRim)" stroke-width="1.8"/>
    <path d="M64 17 C42 17 27 52 29 79 C31 99 46 108 64 108 C82 108 97 99 99 79 C101 52 86 17 64 17 Z" fill="url(#eggShell)" stroke="#04060b" stroke-width="2.6"/>
    <path d="M64 17 C42 17 27 52 29 79 C31 99 46 108 64 108 C82 108 97 99 99 79 C101 52 86 17 64 17 Z" fill="none" stroke="url(#goldRim)" stroke-opacity="0.68" stroke-width="1.3"/>
    <path d="M33 67 Q64 81 95 67" fill="none" stroke="url(#goldRim)" stroke-opacity="0.72" stroke-width="2"/>
    <path d="M37 46 Q64 58 91 46" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.4"/>
    ${motif}
    <ellipse cx="49" cy="37" rx="6" ry="12" transform="rotate(-19 49 37)" fill="#ffffff" fill-opacity="0.34"/>
    <g fill="none" stroke="#d97706" stroke-opacity="0.62" stroke-width="1.3">
      <path d="M6 17 V6 H17"/><path d="M111 6 H122 V17"/>
      <path d="M6 111 V122 H17"/><path d="M111 122 H122 V111"/>
    </g>
    <rect x="2" y="2" width="124" height="124" rx="12" fill="none" stroke="#d97706" stroke-opacity="0.32" stroke-width="1.4"/>
  </svg>`;

  const url = buildSvgDataUrl(svg);
  eggCache.set(key, url);
  return url;
}

/**
 * East Asian Dark Fantasy Ink-and-Gold Serpentine Wyrm artwork for EVERY star (1★ through 10★).
 * Sinuous carved dragon silhouette, glowing clan aura, spirit pearl, golden antlers, & evolutionary aureoles.
 */
export function getDragonSpriteUrl(
  speciesId: string,
  star: number = 1
): string {
  const s = Math.max(1, Math.min(10, Math.round(star)));
  const key = `eadf_dragon_v5_${speciesId}-s${s}`;
  const cached = dragonCache.get(key);
  if (cached) return cached;

  const sp = getDragonSpeciesById(speciesId);
  const c = sp.hex;
  const wing = sp.secondaryHex;
  const gold = "#fde047";
  const ink = "#04060b";
  const auraOpacity = (0.36 + s * 0.055).toFixed(2);

  // ★10: Celestial Solar Burst & Double Halo
  const tier10ApexRays =
    s >= 10
      ? `<g opacity="0.92" stroke="${gold}" stroke-width="1.8" stroke-linecap="round">
           <circle cx="64" cy="62" r="53" fill="none" stroke="#fef08a" stroke-width="1.4" stroke-dasharray="6 4"/>
           <line x1="64" y1="6" x2="64" y2="16"/><line x1="64" y1="110" x2="64" y2="122"/>
           <line x1="6" y1="62" x2="16" y2="62"/><line x1="112" y1="62" x2="122" y2="62"/>
           <line x1="17" y1="17" x2="26" y2="26"/><line x1="111" y1="17" x2="102" y2="26"/>
           <line x1="17" y1="107" x2="26" y2="98"/><line x1="111" y1="107" x2="102" y2="98"/>
         </g>`
      : "";

  // ★9: Swirling Imperial Silk Ribbons
  const tier9Ribbons =
    s >= 9
      ? `<path d="M10 48 Q42 18 64 38 Q86 18 118 48" fill="none" stroke="${gold}" stroke-width="2.4" stroke-opacity="0.88" stroke-linecap="round"/>
         <path d="M12 94 Q40 116 64 98 Q88 116 116 94" fill="none" stroke="${wing}" stroke-width="2.2" stroke-opacity="0.85" stroke-linecap="round"/>`
      : "";

  // ★8: Dharma Aureole Rings
  const tier8Halos =
    s >= 8
      ? `<circle cx="64" cy="60" r="46" fill="none" stroke="${gold}" stroke-width="1.9" stroke-opacity="0.72"/>
         <circle cx="64" cy="60" r="39" fill="none" stroke="${wing}" stroke-width="1.3" stroke-dasharray="5 4" stroke-opacity="0.84"/>`
      : "";

  // ★2: Flowing Coiled Spirit Tail
  const tier2Tail =
    s >= 2
      ? `<path d="M84 96 C106 105 117 86 107 69 C100 84 90 89 78 88" fill="url(#bodyGrad)" stroke="${ink}" stroke-width="2"/>
         <path d="M108 70 Q117 62 111 54 Q104 61 107 69 Z" fill="${s >= 6 ? gold : wing}" stroke="${ink}" stroke-width="1.3"/>`
      : "";

  // ★3: Sweeping Dorsal Spine Fins & Cloud Wings
  const tier3Wings =
    s >= 3
      ? `<path d="M48 64 C24 44 13 54 14 70 C24 66 34 70 46 76 Z" fill="url(#wingGrad)" stroke="${ink}" stroke-width="1.8"/>
         <path d="M80 64 C104 44 115 54 114 70 C104 66 94 70 82 76 Z" fill="url(#wingGrad)" stroke="${ink}" stroke-width="1.8"/>`
      : "";

  // ★4: Orbiting Jade/Gold Spirit Pearls
  const tier4Orbs =
    s >= 4
      ? `<g>
           <circle cx="22" cy="30" r="3.6" fill="${gold}" stroke="${ink}" stroke-width="1.2"/>
           <circle cx="106" cy="30" r="3.6" fill="${gold}" stroke="${ink}" stroke-width="1.2"/>
           <circle cx="22" cy="94" r="3.6" fill="${wing}" stroke="${ink}" stroke-width="1.2"/>
           <circle cx="106" cy="94" r="3.6" fill="${wing}" stroke="${ink}" stroke-width="1.2"/>
         </g>`
      : "";

  // ★5: Luminous Dragon Pearl held over Heart
  const tier5Pearl =
    s >= 5
      ? `<circle cx="64" cy="79" r="7.5" fill="${gold}" stroke="${ink}" stroke-width="1.5"/>
         <circle cx="62" cy="77" r="2.6" fill="#ffffff" fill-opacity="0.85"/>`
      : "";

  // ★6: Engraved Bronze Dragon Pauldrons
  const tier6Armor =
    s >= 6
      ? `<path d="M40 61 L53 56 L51 71 L38 69 Z" fill="url(#goldMetal)" stroke="${ink}" stroke-width="1.5"/>
         <path d="M88 61 L75 56 L77 71 L90 69 Z" fill="url(#goldMetal)" stroke="${ink}" stroke-width="1.5"/>`
      : "";

  // ★7: Imperial Horned Crown
  const tier7Crown =
    s >= 7
      ? `<path d="M48 31 L55 15 L64 25 L73 15 L80 31 Z" fill="url(#goldMetal)" stroke="${ink}" stroke-width="1.6"/>`
      : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <defs>
      <radialGradient id="aura" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="${s >= 7 ? gold : c}" stop-opacity="${auraOpacity}"/>
        <stop offset="65%" stop-color="${c}" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#070911" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bodyGrad" x1="20%" y1="15%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="${wing}"/>
        <stop offset="45%" stop-color="${c}"/>
        <stop offset="100%" stop-color="#0a0e1a"/>
      </linearGradient>
      <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${wing}" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="#0d1322" stop-opacity="0.95"/>
      </linearGradient>
      <linearGradient id="goldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="55%" stop-color="#d97706"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="14" fill="#070911"/>
    <circle cx="64" cy="64" r="56" fill="url(#aura)"/>
    <path d="M4 102 Q36 90 64 100 T124 94 V124 H4 Z" fill="#04050a" fill-opacity="0.78"/>
    ${tier10ApexRays}
    ${tier8Halos}
    ${tier9Ribbons}
    ${tier2Tail}
    ${tier3Wings}
    <!-- Sweeping East Asian Cloud Pinions -->
    <path d="M51 62 C25 32 8 34 11 54 C21 50 31 60 41 72 Z" fill="url(#wingGrad)" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M77 62 C103 32 120 34 117 54 C107 50 97 60 87 72 Z" fill="url(#wingGrad)" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
    <!-- Serpentine Torso & Scaled Belly -->
    <path d="M46 98 C39 76 46 58 64 56 C82 58 89 76 82 98 C74 108 54 108 46 98 Z" fill="url(#bodyGrad)" stroke="${ink}" stroke-width="2.4"/>
    <path d="M53 96 C49 80 53 66 64 65 C75 66 79 80 75 96 Z" fill="#fef3c7" fill-opacity="0.75" stroke="${ink}" stroke-width="1.2"/>
    <path d="M54 75 Q64 79 74 75 M53 84 Q64 88 75 84 M54 93 Q64 97 74 93" fill="none" stroke="#92400e" stroke-opacity="0.65" stroke-width="1.2"/>
    ${tier6Armor}
    ${tier5Pearl}
    <!-- Sculpted Dragon Head, Antlers & Flowing Whiskers -->
    <path d="M48 36 C44 22 36 16 33 13 C39 17 44 21 51 28" fill="none" stroke="${s >= 5 ? gold : "#fde68a"}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M80 36 C84 22 92 16 95 13 C89 17 84 21 77 28" fill="none" stroke="${s >= 5 ? gold : "#fde68a"}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M45 48 C44 34 52 27 64 27 C76 27 84 34 83 48 C81 58 72 62 64 62 C56 62 47 58 45 48 Z" fill="url(#bodyGrad)" stroke="${ink}" stroke-width="2.4"/>
    <path d="M51 37 L57 42 M77 37 L71 42" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M46 50 Q33 48 28 57 M82 50 Q95 48 100 57" fill="none" stroke="${wing}" stroke-width="1.8" stroke-linecap="round"/>
    ${tier7Crown}
    <ellipse cx="56" cy="45" rx="3.4" ry="2.6" fill="#fef08a" stroke="${ink}" stroke-width="1"/>
    <ellipse cx="72" cy="45" rx="3.4" ry="2.6" fill="#fef08a" stroke="${ink}" stroke-width="1"/>
    <circle cx="56" cy="45" r="1.2" fill="${ink}"/>
    <circle cx="72" cy="45" r="1.2" fill="${ink}"/>
    ${tier4Orbs}
    <g fill="none" stroke="#d97706" stroke-opacity="0.62" stroke-width="1.3">
      <path d="M6 17 V6 H17"/><path d="M111 6 H122 V17"/>
      <path d="M6 111 V122 H17"/><path d="M111 122 H122 V111"/>
    </g>
    <rect x="2" y="2" width="124" height="124" rx="12" fill="none" stroke="#d97706" stroke-opacity="0.34" stroke-width="1.4"/>
  </svg>`;

  const url = buildSvgDataUrl(svg);
  dragonCache.set(key, url);
  return url;
}
