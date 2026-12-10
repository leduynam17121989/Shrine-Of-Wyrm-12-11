import * as THREE from "three";
import type { StalkerRole } from "./shrineMazeEngine";
import { getMazeBiomeForFloor } from "./shrineProgression";
import type { BiomePropStyle, BossArchetype, MazeBiomeSpec } from "./shrineTypes";

export function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
    return /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);
  } catch {
    return false;
  }
}

let cachedSigilTexture: THREE.CanvasTexture | null = null;
function getArcaneSigilTexture(): THREE.CanvasTexture {
  if (cachedSigilTexture) return cachedSigilTexture;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.translate(128, 128);

  // Outer ritual rings
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();

  // Octagonal Bagua / Eight-Trigram sacred polygon
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * 104;
    const y = Math.sin(a) * 104;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Trigram ticks & cardinal seal strokes
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(82, -2, 10, 4);
    if (i % 2 === 0) {
      ctx.fillRect(62, -1.5, 14, 3);
    }
    ctx.restore();
  }

  // Inner star seal
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 56;
    const y = Math.sin(a) * 56;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedSigilTexture = tex;
  return tex;
}

export function createBiomeTextures(biome: MazeBiomeSpec): {
  floorMap: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  wallMap: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
} {
  const SZ = 1024;
  // 1. Carved Temple Flagstones Floor (1024x1024 high-detail relief, moss joints & temple seal inlays)
  const floorCanvas = document.createElement("canvas");
  floorCanvas.width = SZ;
  floorCanvas.height = SZ;
  const fctx = floorCanvas.getContext("2d")!;
  fctx.fillStyle = "#05070e";
  fctx.fillRect(0, 0, SZ, SZ);

  const floorBumpCanvas = document.createElement("canvas");
  floorBumpCanvas.width = SZ;
  floorBumpCanvas.height = SZ;
  const fbctx = floorBumpCanvas.getContext("2d")!;
  fbctx.fillStyle = "#242424";
  fbctx.fillRect(0, 0, SZ, SZ);

  const tile = SZ / 4; // 256px
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x0 = col * tile;
      const y0 = row * tile;
      const alt = (row + col) % 2 === 0;
      const grad = fctx.createRadialGradient(
        x0 + tile * 0.44,
        y0 + tile * 0.44,
        14,
        x0 + tile * 0.5,
        y0 + tile * 0.5,
        tile * 0.74
      );
      grad.addColorStop(0, alt ? biome.floorHexA : biome.floorHexB);
      grad.addColorStop(0.76, biome.floorHexB);
      grad.addColorStop(1, "#060912");
      fctx.fillStyle = grad;
      fctx.fillRect(x0 + 6, y0 + 6, tile - 12, tile - 12);

      // Creeping moss rim around recessed stone mortar joints
      fctx.strokeStyle = "rgba(16, 185, 129, 0.14)";
      fctx.lineWidth = 4;
      fctx.strokeRect(x0 + 7, y0 + 7, tile - 14, tile - 14);

      // Chiseled inner bevel & antique gold hairline frame
      fctx.strokeStyle = "rgba(251, 191, 36, 0.16)";
      fctx.lineWidth = 2;
      fctx.strokeRect(x0 + 16, y0 + 16, tile - 32, tile - 32);

      // East Asian Sayagata corner fretwork + subtle octagonal Kamon crest on alternate slabs
      if (alt) {
        fctx.strokeStyle = "rgba(217, 155, 67, 0.24)";
        fctx.lineWidth = 2.2;
        fctx.beginPath();
        fctx.moveTo(x0 + 24, y0 + 48);
        fctx.lineTo(x0 + 24, y0 + 24);
        fctx.lineTo(x0 + 48, y0 + 24);
        fctx.moveTo(x0 + tile - 24, y0 + tile - 48);
        fctx.lineTo(x0 + tile - 24, y0 + tile - 24);
        fctx.lineTo(x0 + tile - 48, y0 + tile - 24);
        fctx.stroke();

        fctx.strokeStyle = "rgba(251, 191, 36, 0.11)";
        fctx.lineWidth = 2;
        fctx.beginPath();
        fctx.arc(x0 + tile * 0.5, y0 + tile * 0.5, 42, 0, Math.PI * 2);
        fctx.stroke();
      }

      // Bump slab elevation & natural slate chisel fractures
      const bVal = 155 + ((row * 17 + col * 23) % 48);
      fbctx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      fbctx.fillRect(x0 + 7, y0 + 7, tile - 14, tile - 14);
      fbctx.strokeStyle = "#484848";
      fbctx.lineWidth = 3;
      fbctx.beginPath();
      fbctx.moveTo(x0 + 34 + ((row * 41) % 68), y0 + 16);
      fbctx.lineTo(x0 + 114, y0 + 126);
      fbctx.lineTo(x0 + 84 + ((col * 37) % 86), y0 + tile - 22);
      fbctx.stroke();
    }
  }

  // Primary & hybrid biome overlays scaled to 1024x1024
  if (biome.propStyle === "desert" || biome.hybridStyle === "desert") {
    fctx.strokeStyle = "rgba(245, 158, 11, 0.2)";
    fctx.lineWidth = 6;
    for (let y = 42; y < SZ; y += 96) {
      fctx.beginPath();
      fctx.moveTo(0, y);
      fctx.bezierCurveTo(340, y - 32, 680, y + 32, SZ, y);
      fctx.stroke();
    }
  }
  if (biome.propStyle === "river" || biome.hybridStyle === "river") {
    fctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
    fctx.lineWidth = 3.5;
    for (let i = 0; i < 12; i++) {
      const rx = 90 + ((i * 211) % 840);
      const ry = 90 + ((i * 157) % 840);
      fctx.beginPath();
      fctx.arc(rx, ry, 44, 0, Math.PI * 2);
      fctx.stroke();
    }
  }
  if (biome.mossAmount > 0.18) {
    fctx.fillStyle = biome.trimHex;
    fctx.globalAlpha = Math.min(0.3, biome.mossAmount * 0.3);
    for (let i = 0; i < 110; i++) {
      const x = (i * 131) % (SZ - 32);
      const y = (i * 223) % (SZ - 32);
      fctx.beginPath();
      fctx.arc(x, y, 8 + (i % 14), 0, Math.PI * 2);
      fctx.fill();
    }
    fctx.globalAlpha = 1;
  }
  if (biome.propStyle === "magma" || biome.hybridStyle === "magma") {
    fctx.strokeStyle = "rgba(239, 68, 68, 0.48)";
    fctx.lineWidth = 5;
    fctx.beginPath();
    fctx.moveTo(64, 24);
    fctx.lineTo(440, 500);
    fctx.lineTo(310, 980);
    fctx.moveTo(440, 500);
    fctx.lineTo(900, 680);
    fctx.stroke();
  }
  if (biome.propStyle === "sakura" || biome.hybridStyle === "sakura") {
    fctx.fillStyle = "rgba(251, 207, 232, 0.42)";
    for (let i = 0; i < 64; i++) {
      fctx.beginPath();
      fctx.ellipse(
        28 + ((i * 173) % (SZ - 56)),
        28 + ((i * 251) % (SZ - 56)),
        10,
        5,
        (i * 0.7) % Math.PI,
        0,
        Math.PI * 2
      );
      fctx.fill();
    }
  }

  // Granite pitting grain
  for (let i = 0; i < 1200; i++) {
    const x = 10 + ((i * 157) % (SZ - 20));
    const y = 10 + ((i * 263) % (SZ - 20));
    fctx.fillStyle = i % 2 === 0 ? "rgba(255,248,220,0.055)" : "rgba(0,0,0,0.24)";
    fctx.fillRect(x, y, 4, 4);
  }

  const floorMap = new THREE.CanvasTexture(floorCanvas);
  floorMap.colorSpace = THREE.SRGBColorSpace;
  floorMap.wrapS = THREE.RepeatWrapping;
  floorMap.wrapT = THREE.RepeatWrapping;

  const floorBump = new THREE.CanvasTexture(floorBumpCanvas);
  floorBump.wrapS = THREE.RepeatWrapping;
  floorBump.wrapT = THREE.RepeatWrapping;

  // 2. High-Detail Japanese Castle & Temple Wall (1024x1024):
  // Ishigaki Masonry + Gold/Crimson Sayagata Belt + Yakisugi Timber Pillars + Namako-kabe & Shoji Screens
  const wallCanvas = document.createElement("canvas");
  wallCanvas.width = SZ;
  wallCanvas.height = SZ;
  const wctx = wallCanvas.getContext("2d")!;
  const wallGrad = wctx.createLinearGradient(0, 0, 0, SZ);
  wallGrad.addColorStop(0, "#05070d");
  wallGrad.addColorStop(0.52, biome.wallHex);
  wallGrad.addColorStop(1, "#080b13");
  wctx.fillStyle = wallGrad;
  wctx.fillRect(0, 0, SZ, SZ);

  const wallBumpCanvas = document.createElement("canvas");
  wallBumpCanvas.width = SZ;
  wallBumpCanvas.height = SZ;
  const wbctx = wallBumpCanvas.getContext("2d")!;
  wbctx.fillStyle = "#505050";
  wbctx.fillRect(0, 0, SZ, SZ);

  // Lower Ishigaki polygonal fitted castle masonry plinth (y: 672..1024)
  wctx.fillStyle = biome.floorHexB;
  wctx.fillRect(0, 672, SZ, 352);
  const rowHeights = [112, 116, 120];
  let curY = 676;
  for (let row = 0; row < 3; row++) {
    const rh = rowHeights[row];
    const offset = row === 1 ? 104 : row === 2 ? 48 : 0;
    for (let bx = -1; bx < 6; bx++) {
      const bw = 192 + ((bx * 53 + row * 37) % 56);
      const sx = bx * 208 + offset;
      wctx.fillStyle =
        (bx + row) % 3 === 0
          ? "rgba(30, 41, 59, 0.62)"
          : (bx + row) % 2 === 0
            ? "rgba(15, 23, 42, 0.52)"
            : "rgba(6, 9, 18, 0.48)";
      wctx.fillRect(sx + 6, curY + 5, bw - 12, rh - 10);
      wctx.fillStyle = "rgba(16, 185, 129, 0.16)";
      wctx.fillRect(sx + 10, curY + 5, bw - 20, 9);
      wctx.strokeStyle = "rgba(255,255,255,0.06)";
      wctx.lineWidth = 2;
      wctx.strokeRect(sx + 14, curY + 14, bw - 28, rh - 28);
      wctx.strokeStyle = "rgba(0,0,0,0.82)";
      wctx.lineWidth = 6;
      wctx.strokeRect(sx + 4, curY + 4, bw - 8, rh - 8);
      wbctx.fillStyle = "#e6e6e6";
      wbctx.fillRect(sx + 10, curY + 9, bw - 20, rh - 18);
    }
    curY += rh;
  }

  // Carved Crimson Lacquer & Antique Gold Cornice Waist Band with Sayagata Fretwork
  wctx.fillStyle = "#450a0a";
  wctx.fillRect(0, 616, SZ, 60);
  wctx.fillStyle = biome.trimHex;
  wctx.fillRect(0, 634, SZ, 14);
  wctx.strokeStyle = "rgba(251, 191, 36, 0.85)";
  wctx.lineWidth = 3.5;
  for (let fx = 0; fx < SZ; fx += 64) {
    wctx.strokeRect(fx + 10, 624, 44, 44);
    wctx.fillStyle = "rgba(251, 191, 36, 0.9)";
    wctx.beginPath();
    wctx.arc(fx + 32, 646, 5, 0, Math.PI * 2);
    wctx.fill();
  }
  wbctx.fillStyle = "#f4f4f4";
  wbctx.fillRect(0, 616, SZ, 60);

  // Upper 4 Architectural Bays: Yakisugi Pillars + Backlit Shoji Screens + Namako-kabe Diamond Wall
  for (let sx = 0; sx < 4; sx++) {
    const px = sx * 256;
    // Heavy dark lacquered hinoki pillar + bronze studs
    wctx.fillStyle = "#080b13";
    wctx.fillRect(px, 0, 44, 616);
    wctx.fillStyle = "rgba(217, 155, 67, 0.45)";
    wctx.fillRect(px + 36, 0, 6, 616);
    for (let ry = 96; ry <= 528; ry += 144) {
      wctx.fillStyle = "#d97706";
      wctx.beginPath();
      wctx.arc(px + 22, ry, 6.5, 0, Math.PI * 2);
      wctx.fill();
    }
    wbctx.fillStyle = "#ededed";
    wbctx.fillRect(px + 4, 0, 36, 616);

    if (sx % 2 === 0) {
      // Warm backlit Shoji paper lattice screen
      const shojiGlow = wctx.createRadialGradient(px + 150, 320, 16, px + 150, 320, 128);
      shojiGlow.addColorStop(0, "rgba(253, 224, 138, 0.28)");
      shojiGlow.addColorStop(0.55, "rgba(245, 158, 11, 0.08)");
      shojiGlow.addColorStop(1, "rgba(15, 23, 42, 0.0)");
      wctx.fillStyle = shojiGlow;
      wctx.fillRect(px + 44, 52, 212, 562);
    } else {
      // Namako-kabe white mortar diamond tile lattice on lower half of bay
      wctx.strokeStyle = "rgba(226, 232, 240, 0.16)";
      wctx.lineWidth = 3;
      for (let d = 0; d < 4; d++) {
        const cx = px + 96 + (d % 2) * 104;
        const cy = 440 + Math.floor(d / 2) * 90;
        wctx.beginPath();
        wctx.moveTo(cx, cy - 36);
        wctx.lineTo(cx + 42, cy);
        wctx.lineTo(cx, cy + 36);
        wctx.lineTo(cx - 42, cy);
        wctx.closePath();
        wctx.stroke();
      }
    }

    // Fine Kumiko wooden lattice grid
    wctx.strokeStyle = "rgba(217, 155, 67, 0.34)";
    wctx.lineWidth = 3.5;
    for (let gy = 72; gy < 604; gy += 92) {
      wctx.beginPath();
      wctx.moveTo(px + 44, gy);
      wctx.lineTo(px + 256, gy);
      wctx.stroke();
      wbctx.fillStyle = "#a2a2a2";
      wbctx.fillRect(px + 44, gy - 3, 212, 6);
    }
    for (let gx = 96; gx < 240; gx += 54) {
      wctx.beginPath();
      wctx.moveTo(px + gx, 40);
      wctx.lineTo(px + gx, 612);
      wctx.stroke();
    }

    // Hanging Shrine Ofuda Plaque on odd bays
    if (sx % 2 === 1) {
      wctx.fillStyle = "#450a0a";
      wctx.fillRect(px + 116, 176, 68, 224);
      wctx.strokeStyle = "#f59e0b";
      wctx.lineWidth = 4;
      wctx.strokeRect(px + 116, 176, 68, 224);
      wctx.fillStyle = biome.accentHex;
      wctx.fillRect(px + 142, 208, 16, 160);
      wbctx.fillStyle = "#fafafa";
      wbctx.fillRect(px + 116, 176, 68, 224);
    }
  }

  // Top Masugumi eave rafters & golden ridge border
  wctx.fillStyle = "#090e1a";
  wctx.fillRect(0, 0, SZ, 52);
  for (let rx = 16; rx < SZ; rx += 48) {
    wctx.fillStyle = "rgba(251, 191, 36, 0.48)";
    wctx.fillRect(rx, 8, 18, 32);
  }
  wctx.fillStyle = "rgba(251, 191, 36, 0.65)";
  wctx.fillRect(0, 48, SZ, 7);

  const wallMap = new THREE.CanvasTexture(wallCanvas);
  wallMap.colorSpace = THREE.SRGBColorSpace;
  wallMap.wrapS = THREE.RepeatWrapping;
  wallMap.wrapT = THREE.RepeatWrapping;

  const wallBump = new THREE.CanvasTexture(wallBumpCanvas);
  wallBump.wrapS = THREE.RepeatWrapping;
  wallBump.wrapT = THREE.RepeatWrapping;

  return { floorMap, floorBump, wallMap, wallBump };
}

export function createStoneTextures() {
  return createBiomeTextures(getMazeBiomeForFloor(1));
}

/**
 * 3D Biome Landmark / Decor Prop tucked neatly near maze wall edges.
 */
export function buildBiomeDecorProp(
  style: BiomePropStyle,
  accentHex: string
): THREE.Group {
  const group = new THREE.Group();
  const accentColor = new THREE.Color(accentHex);
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.34,
    metalness: 0.65,
  });

  if (style === "forest") {
    // Detailed Japanese Matsu Pine / Sakura Courtyard Grove + Bamboo & Moss Stone
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x291d18, roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.22,
      roughness: 0.56,
    });
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.8 });
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.16, 10), mossMat);
    mound.position.y = 0.08;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.35, 8), barkMat);
    trunk.position.set(0, 0.72, 0);
    trunk.rotation.z = 0.12;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.72, 6), barkMat);
    branch.position.set(-0.24, 1.18, 0.08);
    branch.rotation.z = 0.85;
    group.add(mound, trunk, branch);

    const tiers: [number, number, number, number][] = [
      [0.06, 1.48, 0, 0.55],
      [-0.38, 1.36, 0.12, 0.42],
      [0.24, 1.72, -0.06, 0.38],
      [0.04, 1.98, 0.04, 0.3],
    ];
    for (const [cx, cy, cz, r] of tiers) {
      const pad = new THREE.Mesh(new THREE.ConeGeometry(r, r * 0.68, 9), leafMat);
      pad.position.set(cx, cy, cz);
      group.add(pad);
    }
    const bamboo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 2.1, 7),
      mossMat
    );
    bamboo.position.set(0.32, 1.05, -0.18);
    group.add(bamboo);
    return group;
  }

  if (style === "desert") {
    const sandMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72, metalness: 0.12 });
    const capMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.4,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.32, 0.66), sandMat);
    base.position.y = 0.16;
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.6, 4), sandMat);
    obelisk.position.y = 1.1;
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), capMat);
    tip.position.y = 2.08;
    group.add(base, obelisk, tip);
    return group;
  }

  if (style === "river") {
    // Japanese Zen Lotus Basin & Shishi-Odoshi Bamboo Spout
    const stoneRimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e7490,
      emissive: 0x083344,
      emissiveIntensity: 0.45,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.84,
    });
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.12, 8, 18), stoneRimMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 0.1;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.72, 18), waterMat);
    pool.rotation.x = -Math.PI * 0.5;
    pool.position.y = 0.06;
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.035, 12),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55 })
    );
    pad.position.set(0.14, 0.08, 0.1);
    const lotus = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 1.45,
      })
    );
    lotus.position.set(0.14, 0.2, 0.1);
    const spoutPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.05, 0.62, 6),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 })
    );
    spoutPost.position.set(-0.62, 0.31, -0.2);
    const spoutPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.48, 6),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 })
    );
    spoutPipe.position.set(-0.44, 0.48, -0.14);
    spoutPipe.rotation.z = -1.25;
    group.add(rim, pool, pad, lotus, spoutPost, spoutPipe);
    return group;
  }

  if (style === "frost" || style === "magma" || style === "storm" || style === "void") {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78, metalness: 0.18 });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 1.2,
      roughness: 0.15,
      metalness: 0.35,
      clearcoat: 0.9,
    });
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.3, 8), stoneMat);
    plinth.position.y = 0.15;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.032, 6, 14), bronzeMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.3;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.44, 6), crystalMat);
    spire.position.y = 0.98;
    const sideSpire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.88, 5), crystalMat);
    sideSpire.position.set(0.22, 0.64, 0.12);
    sideSpire.rotation.z = -0.28;
    group.add(plinth, collar, spire, sideSpire);
    return group;
  }

  // Ornate Carved Japanese Yukimi-doro Granite & Bronze Stone Lantern
  const postMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.15 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: accentColor,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.22, 6), postMat);
  foot.position.y = 0.11;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.18, 8), postMat);
  post.position.y = 0.78;
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.13, 6), bronzeMat);
  platform.position.y = 1.4;
  const chamber = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 6), glowMat);
  chamber.position.y = 1.59;
  const roofLower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.48, 0.14, 6), postMat);
  roofLower.position.y = 1.79;
  const roofCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 6), postMat);
  roofCap.position.y = 1.94;
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), bronzeMat);
  finial.position.y = 2.1;
  group.add(foot, post, platform, chamber, roofLower, roofCap, finial);
  return group;
}

function makeContactShadow(radius: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 20);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x040508,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(geo, mat);
  shadow.rotation.x = -Math.PI * 0.5;
  shadow.position.y = 0.02;
  return shadow;
}

/**
 * Detailed East Asian Dark Fantasy Samurai Warden rig (bottom-center pivot y=0).
 * Sculpted with Suji-bachi Kabuto, sweeping golden Kuwagata horns, Shikoro neck plates,
 * Menpo war mask, O-Sode shoulder pauldrons, Do cuirass, Kusazuri tassets, Jinbaori cape,
 * dual Katana & Wakizashi swords, and glowing Chochin shrine lantern.
 */
export function buildLanternPlayerModel(palette?: {
  cloakHex?: string;
  lanternHex?: string;
  hatHex?: string;
  accentHex?: string;
}): {
  group: THREE.Group;
  lanternCore: THREE.Mesh;
  hat: THREE.Group;
  robe: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.add(makeContactShadow(0.74));

  const robeColor = palette?.cloakHex ? new THREE.Color(palette.cloakHex).getHex() : 0x161f30;
  const accentColor = palette?.accentHex ? new THREE.Color(palette.accentHex).getHex() : 0x9f1239;
  const hatColor = palette?.hatHex ? new THREE.Color(palette.hatHex).getHex() : 0x181c28;
  const lanternColor = palette?.lanternHex ? new THREE.Color(palette.lanternHex).getHex() : 0xf59e0b;

  const clothMat = new THREE.MeshStandardMaterial({
    color: robeColor,
    roughness: 0.7,
    metalness: 0.1,
  });
  const sashMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.48,
    metalness: 0.16,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x131722,
    roughness: 0.28,
    metalness: 0.72,
  });
  const kabutoMat = new THREE.MeshStandardMaterial({
    color: hatColor,
    roughness: 0.26,
    metalness: 0.74,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x78350f,
    emissiveIntensity: 0.32,
    roughness: 0.22,
    metalness: 0.88,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.22,
    metalness: 0.88,
  });
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.52,
    metalness: 0.15,
  });
  const lanternCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: lanternColor,
    emissiveIntensity: 2.45,
    roughness: 0.14,
  });

  // 1. Samurai Stance: Armored Suneate Shin Greaves & Tabi Boots
  for (const side of [-1, 1]) {
    const legUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.38, 8), clothMat);
    legUpper.position.set(side * 0.15, 0.42, 0);
    legUpper.castShadow = true;
    const shinGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.068, 0.34, 8), armorMat);
    shinGuard.position.set(side * 0.15, 0.2, -0.01);
    const shinTrim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 12), goldMat);
    shinTrim.rotation.x = Math.PI * 0.5;
    shinTrim.position.set(side * 0.15, 0.34, -0.01);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.21), armorMat);
    boot.position.set(side * 0.15, 0.045, -0.04);
    group.add(legUpper, shinGuard, shinTrim, boot);
  }

  // 2. Pleated Hakama Under-Skirt & Armored Kusazuri Tasset Plates (4-sided skirt armor)
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.58, 12), clothMat);
  robe.position.y = 0.72;
  robe.castShadow = true;
  group.add(robe);

  const tassetDirs = [
    { x: 0, z: -0.3, rx: -0.22, rz: 0, ry: 0 },
    { x: 0, z: 0.3, rx: 0.24, rz: 0, ry: Math.PI },
    { x: -0.29, z: 0, rx: 0, rz: -0.24, ry: Math.PI * 0.5 },
    { x: 0.29, z: 0, rx: 0, rz: 0.24, ry: -Math.PI * 0.5 },
  ];
  for (const td of tassetDirs) {
    for (let tier = 0; tier < 3; tier++) {
      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(0.28 + tier * 0.035, 0.11, 0.032),
        tier === 2 ? goldMat : armorMat
      );
      const dropY = 0.68 - tier * 0.105;
      const pushOut = 1 + tier * 0.12;
      plate.position.set(td.x * pushOut, dropY, td.z * pushOut);
      plate.rotation.set(td.rx, td.ry, td.rz);
      plate.castShadow = true;
      group.add(plate);

      if (tier < 2) {
        const cord = new THREE.Mesh(
          new THREE.BoxGeometry(0.24 + tier * 0.03, 0.025, 0.038),
          cordMat
        );
        cord.position.set(td.x * pushOut, dropY - 0.04, td.z * pushOut);
        cord.rotation.set(td.rx, td.ry, td.rz);
        group.add(cord);
      }
    }
  }

  // 3. Do Cuirass (Segmented Samurai Chestplate) + Crimson Obi + Gold Clan Crest
  const torsoDo = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.44, 12), armorMat);
  torsoDo.position.y = 0.98;
  torsoDo.castShadow = true;
  group.add(torsoDo);

  for (let r = 0; r < 3; r++) {
    const chestBand = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.015, 6, 16), goldMat);
    chestBand.rotation.x = Math.PI * 0.5;
    chestBand.position.y = 0.88 + r * 0.095;
    group.add(chestBand);
  }

  const chestCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), goldMat);
  chestCrest.scale.set(1.1, 1.1, 0.45);
  chestCrest.position.set(0, 1.03, -0.25);
  group.add(chestCrest);

  const obi = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.048, 8, 18), sashMat);
  obi.rotation.x = Math.PI * 0.5;
  obi.position.y = 0.77;
  const obiKnot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.09), sashMat);
  obiKnot.position.set(0, 0.77, 0.25);
  group.add(obi, obiKnot);

  // Flowing Jinbaori Battle Cape down the back (strong silhouette from overhead camera)
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.035), sashMat);
  cape.position.set(0, 0.76, 0.26);
  cape.rotation.x = 0.22;
  cape.castShadow = true;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.042), goldMat);
  capeTrim.position.set(0, 0.42, 0.34);
  capeTrim.rotation.x = 0.22;
  group.add(cape, capeTrim);

  // 4. Layered O-Sode Rectangular Samurai Shoulder Pauldrons (3-tier plated)
  for (const side of [-1, 1]) {
    const sodeGroup = new THREE.Group();
    sodeGroup.position.set(side * 0.31, 1.13, 0);
    sodeGroup.rotation.z = -side * 0.34;
    for (let t = 0; t < 3; t++) {
      const sodePlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.11, 0.27 - t * 0.015),
        t === 0 ? goldMat : armorMat
      );
      sodePlate.position.set(side * (0.04 + t * 0.018), -t * 0.085, 0);
      sodePlate.castShadow = true;
      sodeGroup.add(sodePlate);

      const sodeLace = new THREE.Mesh(
        new THREE.BoxGeometry(0.062, 0.024, 0.22),
        cordMat
      );
      sodeLace.position.set(side * (0.042 + t * 0.018), -t * 0.085 - 0.032, 0);
      sodeGroup.add(sodeLace);
    }
    group.add(sodeGroup);
  }

  // 5. Dual Samurai Swords at Left Hip: Katana & Wakizashi
  const makeSword = (length: number, offsetY: number, offsetZ: number, tiltX: number) => {
    const saya = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, length, 8), armorMat);
    saya.position.set(-0.31, offsetY, offsetZ);
    saya.rotation.set(tiltX, 0.14, 0.24);
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 10), goldMat);
    const hiltDist = length * 0.42;
    tsuba.position.set(
      -0.31 + Math.sin(0.24) * 0.08,
      offsetY + Math.cos(tiltX) * hiltDist,
      offsetZ - Math.sin(tiltX) * hiltDist
    );
    tsuba.rotation.set(tiltX, 0.14, 0.24);
    const tsuka = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.26, 8), sashMat);
    const tsukaDist = length * 0.56;
    tsuka.position.set(
      -0.31 + Math.sin(0.24) * 0.1,
      offsetY + Math.cos(tiltX) * tsukaDist,
      offsetZ - Math.sin(tiltX) * tsukaDist
    );
    tsuka.rotation.set(tiltX, 0.14, 0.24);
    const kashira = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), goldMat);
    kashira.position.copy(tsuka.position);
    kashira.position.y += 0.1;
    kashira.position.z -= 0.09;
    return [saya, tsuba, tsuka, kashira];
  };
  group.add(...makeSword(1.08, 0.64, 0.12, 1.05));
  group.add(...makeSword(0.68, 0.72, -0.02, 1.24));

  // Left Armored Kote Arm resting near sword hilt
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.42, 8), armorMat);
  leftArm.position.set(-0.3, 0.92, -0.14);
  leftArm.rotation.set(0.65, 0, -0.2);
  group.add(leftArm);

  // 6. Head, Fierce Menpo Face Mask & Iconic Kabuto Helmet Group (with Sweeping Kuwagata Horns)
  const hat = new THREE.Group();
  hat.position.set(0, 1.25, 0);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xd6bfa6, roughness: 0.62 })
  );
  hat.add(head);

  // Dark Iron Menpo Samurai War Mask + Glowing Eye Slits
  const menpo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.13, 0.14, 10, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    armorMat
  );
  menpo.position.set(0, -0.04, -0.03);
  menpo.rotation.y = Math.PI;
  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  for (const es of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.03), eyeGlowMat);
    eye.position.set(es * 0.062, 0.035, -0.155);
    eye.rotation.z = -es * 0.18;
    hat.add(eye);
  }
  hat.add(menpo);

  // Suji-bachi Kabuto Dome Bowl + Brass Crown Finial + Brow Visor (Mabizashi)
  const kabutoDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    kabutoMat
  );
  kabutoDome.position.y = 0.06;
  kabutoDome.castShadow = true;
  hat.add(kabutoDome);

  for (let ribIdx = 0; ribIdx < 8; ribIdx++) {
    const a = (ribIdx / 8) * Math.PI * 2;
    const suji = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.035, 0.22), goldMat);
    suji.position.set(Math.sin(a) * 0.11, 0.22, Math.cos(a) * 0.11);
    suji.rotation.y = a;
    suji.rotation.x = 0.55;
    hat.add(suji);
  }

  const tehenCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.07, 0.05, 10), goldMat);
  tehenCrown.position.y = 0.29;
  const mabizashi = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.03, 12, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
    kabutoMat
  );
  mabizashi.position.set(0, 0.065, -0.04);
  mabizashi.rotation.y = Math.PI;
  mabizashi.rotation.x = 0.22;
  hat.add(tehenCrown, mabizashi);

  // 3-Tier Flared Shikoro Samurai Neck Guard Plates (back & sides)
  for (let st = 0; st < 3; st++) {
    const shikoro = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.24 + st * 0.045,
        0.28 + st * 0.05,
        0.065,
        14,
        1,
        true,
        Math.PI * 0.32,
        Math.PI * 1.36
      ),
      st === 2 ? goldMat : kabutoMat
    );
    shikoro.material = (st === 2 ? goldMat : kabutoMat).clone();
    shikoro.material.side = THREE.DoubleSide;
    shikoro.position.set(0, 0.04 - st * 0.055, 0.02);
    shikoro.rotation.y = Math.PI;
    shikoro.castShadow = true;
    hat.add(shikoro);
  }

  // Sweeping Golden Kuwagata Crescent Horns + Dragon Maedate Crest on Brow
  const maedate = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldMat);
  maedate.scale.set(0.9, 1.3, 0.45);
  maedate.position.set(0, 0.16, -0.235);
  hat.add(maedate);

  for (const hSide of [-1, 1]) {
    const hornBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.022), goldMat);
    hornBase.position.set(hSide * 0.11, 0.23, -0.21);
    hornBase.rotation.z = -hSide * 0.56;
    hornBase.rotation.x = -0.18;

    const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.24, 6), goldMat);
    hornTip.position.set(hSide * 0.23, 0.38, -0.19);
    hornTip.rotation.z = hSide * 0.18;
    hornTip.rotation.x = -0.1;
    hat.add(hornBase, hornTip);
  }

  group.add(hat);

  // 7. Right Armored Kote Arm + Wrought-Iron & Bronze Chochin Shrine Lantern
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.45, 8), armorMat);
  rightArm.rotation.x = Math.PI * 0.42;
  rightArm.position.set(0.32, 0.96, -0.22);
  const lanternPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.42, 8), goldMat);
  lanternPole.rotation.x = Math.PI * 0.48;
  lanternPole.position.set(0.33, 0.97, -0.44);
  group.add(rightArm, lanternPole);

  const lanternCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.25, 8),
    lanternCoreMat
  );
  lanternCore.position.set(0.33, 0.81, -0.61);
  group.add(lanternCore);

  for (let r = 0; r < 6; r++) {
    const ra = (r / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.27, 5), armorMat);
    rib.position.set(0.33 + Math.cos(ra) * 0.125, 0.81, -0.61 + Math.sin(ra) * 0.125);
    group.add(rib);
  }

  const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.09, 6), goldMat);
  lanternRoof.position.set(0.33, 0.97, -0.61);
  const lanternBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.095, 0.045, 6), goldMat);
  lanternBottom.position.set(0.33, 0.67, -0.61);
  const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.15, 6), sashMat);
  tassel.position.set(0.33, 0.57, -0.61);
  group.add(lanternRoof, lanternBottom, tassel);

  return { group, lanternCore, hat, robe };
}

/**
 * Orbiting 3D Ward Talismans ring around the player
 */
export function buildOrbitingTalismansGroup(count: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xd97706,
    emissiveIntensity: 1.65,
    roughness: 0.22,
    metalness: 0.25,
  });
  const sealMat = new THREE.MeshStandardMaterial({
    color: 0xbe123c,
    emissive: 0x9f1239,
    emissiveIntensity: 1.1,
  });
  const maxShow = Math.min(8, Math.max(0, count));
  for (let i = 0; i < maxShow; i++) {
    const a = (i / maxShow) * Math.PI * 2;
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.03), mat);
    card.position.set(Math.cos(a) * 0.88, 0.88, Math.sin(a) * 0.88);
    card.rotation.y = -a + Math.PI * 0.5;
    const stamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), sealMat);
    stamp.position.set(Math.cos(a) * 0.88, 0.78, Math.sin(a) * 0.88);
    stamp.rotation.y = card.rotation.y;
    group.add(card, stamp);
  }
  return group;
}

/**
 * Composite 8-12 part Dark Fantasy Yokai Stalker meshes (Blind Oni, Shrine Witch, Weeping Shadow).
 */
export function buildStalkerModel(role: StalkerRole): THREE.Group {
  const group = new THREE.Group();
  group.add(makeContactShadow(role === "blind_oni" ? 0.84 : 0.68));
  const sigilTex = getArcaneSigilTexture();

  if (role === "blind_oni") {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.58, metalness: 0.14 });
    const armorMat = new THREE.MeshPhysicalMaterial({
      color: 0x11131a,
      roughness: 0.26,
      metalness: 0.75,
      clearcoat: 0.65,
    });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
    const maskMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.28, metalness: 0.35 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.25, metalness: 0.12 });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xef4444,
      emissiveIntensity: 2.8,
      roughness: 0.12,
    });

    // Engraved glowing crimson Yokai Rune Circle
    const auraRing = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({
        map: sigilTex,
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    auraRing.rotation.x = -Math.PI * 0.5;
    auraRing.position.y = 0.035;
    group.add(auraRing);

    const visionSector = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 3.1, 20, 1, -Math.PI * 0.72, Math.PI * 0.44),
      new THREE.MeshBasicMaterial({
        color: 0xdc2626,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    visionSector.rotation.x = -Math.PI * 0.5;
    visionSector.position.y = 0.025;
    group.add(visionSector);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 1.32, 12), skinMat);
    torso.position.y = 0.88;
    torso.castShadow = true;
    group.add(torso);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.075, 8, 16), brassMat);
    belt.rotation.x = Math.PI * 0.5;
    belt.position.y = 0.58;
    group.add(belt);

    // Oni Kusazuri armored waist tassets
    for (let k = 0; k < 4; k++) {
      const ka = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.06), armorMat);
      tasset.position.set(Math.cos(ka) * 0.44, 0.42, Math.sin(ka) * 0.44);
      tasset.rotation.y = -ka + Math.PI * 0.5;
      group.add(tasset);
    }

    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.38), armorMat);
      pauldron.position.set(side * 0.5, 1.36, 0);
      pauldron.rotation.z = -side * 0.25;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 12), brassMat);
      trim.position.set(side * 0.5, 1.48, 0);
      trim.rotation.x = Math.PI * 0.5;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.3, 6), hornMat);
      spike.position.set(side * 0.58, 1.58, 0);
      spike.rotation.z = -side * 0.32;
      group.add(pauldron, trim, spike);
    }

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.46), maskMat);
    head.position.y = 1.72;
    head.castShadow = true;
    group.add(head);

    for (const side of [-1, 1]) {
      const hornBase = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 8), hornMat);
      hornBase.position.set(side * 0.18, 2.04, -0.05);
      hornBase.rotation.z = -side * 0.28;
      const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 8), brassMat);
      hornTip.position.set(side * 0.26, 2.26, -0.09);
      hornTip.rotation.z = side * 0.18;
      hornTip.rotation.x = -0.25;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
      eye.position.set(side * 0.11, 1.76, -0.23);
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.13, 6), hornMat);
      fang.position.set(side * 0.11, 1.56, -0.24);
      group.add(hornBase, hornTip, eye, fang);
    }

    const clubShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.72, 8), brassMat);
    clubShaft.rotation.x = Math.PI * 0.32;
    clubShaft.position.set(0.5, 0.8, -0.18);
    const clubHead = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.08, 0.94, 8), armorMat);
    clubHead.rotation.x = Math.PI * 0.32;
    clubHead.position.set(0.5, 1.15, -0.58);
    const stud = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), eyeMat);
    stud.position.set(0.5, 1.22, -0.68);
    for (let sp = 0; sp < 4; sp++) {
      const a = (sp / 4) * Math.PI * 2;
      const ironSpike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 5), brassMat);
      ironSpike.position.set(0.5 + Math.cos(a) * 0.14, 1.12, -0.52 + Math.sin(a) * 0.14);
      ironSpike.rotation.z = -Math.cos(a) * 1.1;
      group.add(ironSpike);
    }
    group.add(clubShaft, clubHead, stud);
    return group;
  }

  if (role === "shrine_witch") {
    const robeMat = new THREE.MeshStandardMaterial({ color: 0x2e064f, roughness: 0.58, metalness: 0.2 });
    const kimonoMat = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.45, metalness: 0.3 });
    const maskMat = new THREE.MeshPhysicalMaterial({
      color: 0xfafaf9,
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.85,
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xa855f7,
      emissiveIntensity: 2.5,
      roughness: 0.18,
    });

    const aura = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({
        map: sigilTex,
        color: 0xc084fc,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    aura.rotation.x = -Math.PI * 0.5;
    aura.position.y = 0.035;
    group.add(aura);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.58, 1.42, 14), robeMat);
    skirt.position.y = 0.72;
    skirt.castShadow = true;
    group.add(skirt);

    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 8, 16), kimonoMat);
    sash.rotation.x = Math.PI * 0.5;
    sash.position.y = 1.05;
    group.add(sash);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.065, 8, 16), glowMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 1.38;
    group.add(collar);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), maskMat);
    head.position.y = 1.65;
    group.add(head);

    for (const side of [-1, 1]) {
      const foxEar = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), maskMat);
      foxEar.position.set(side * 0.14, 1.88, -0.05);
      foxEar.rotation.z = -side * 0.22;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), glowMat);
      eye.position.set(side * 0.09, 1.66, -0.21);
      group.add(foxEar, eye);
    }

    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.42, 8), robeMat);
    crown.position.y = 1.98;
    group.add(crown);

    const ofudaRing = new THREE.Group();
    ofudaRing.name = "witch_ofuda";
    ofudaRing.position.y = 1.32;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.03), glowMat);
      tag.position.set(Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68);
      tag.rotation.y = -a + Math.PI * 0.5;
      ofudaRing.add(tag);
    }
    group.add(ofudaRing);

    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.68, 8), kimonoMat);
    staff.position.set(-0.46, 0.95, -0.22);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), glowMat);
    orb.position.set(-0.46, 1.84, -0.22);
    group.add(staff, orb);
    return group;
  }

  // Weeping Shadow: Porcelain Crying Mask + Spectral Cape + Cyan Sigil
  const shroudMat = new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.78, metalness: 0.18 });
  const maskPorcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.85,
  });
  const eyeGlow = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 2.4,
  });

  const shadowAura = new THREE.Mesh(
    new THREE.PlaneGeometry(1.68, 1.68),
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  shadowAura.rotation.x = -Math.PI * 0.5;
  shadowAura.position.y = 0.035;
  group.add(shadowAura);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.54, 1.68, 12), shroudMat);
  body.position.y = 0.86;
  body.castShadow = true;
  group.add(body);

  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), maskPorcelainMat);
  mask.scale.set(0.92, 1.15, 0.75);
  mask.position.set(0, 1.64, -0.06);
  group.add(mask);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.58, 12), shroudMat);
  hood.position.set(0, 1.92, 0.02);
  group.add(hood);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeGlow);
    eye.position.set(side * 0.08, 1.67, -0.21);
    const tearStreak = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.03), eyeGlow);
    tearStreak.position.set(side * 0.08, 1.54, -0.21);
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 6), shroudMat);
    claw.position.set(side * 0.38, 1.18, -0.28);
    claw.rotation.x = -1.25;
    group.add(eye, tearStreak, claw);
  }
  return group;
}

export function buildToriiGateModel(isTrueGate: boolean): {
  group: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
  portalRingMat: THREE.MeshBasicMaterial;
} {
  const group = new THREE.Group();
  const sigilTex = getArcaneSigilTexture();
  const woodMat = new THREE.MeshPhysicalMaterial({
    color: isTrueGate ? 0x881337 : 0x451218,
    roughness: 0.35,
    metalness: 0.14,
    clearcoat: 0.7,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.82,
    metalness: 0.12,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0x78350f,
    emissiveIntensity: 0.3,
    roughness: 0.26,
    metalness: 0.85,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: isTrueGate ? 0x34d399 : 0xef4444,
    emissive: isTrueGate ? 0x10b981 : 0x991b1b,
    emissiveIntensity: isTrueGate ? 0.95 : 1.15,
    roughness: 0.22,
  });

  for (const sx of [-1.08, 1.08]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.34, 0.44, 10), stoneMat);
    base.position.set(sx, 0.22, 0);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.03, 6, 14), brassMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(sx, 0.44, 0);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.15, 12), woodMat);
    pillar.position.set(sx, 1.78, 0);
    pillar.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 10), brassMat);
    cap.position.set(sx, 3.06, 0);
    group.add(base, collar, pillar, cap);
  }

  const nuki = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.2, 0.24), woodMat);
  nuki.position.y = 2.68;
  group.add(nuki);

  // Curved upward-sweeping Kasagi eaves
  const kasagiCenter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.26, 0.38), stoneMat);
  kasagiCenter.position.y = 3.28;
  group.add(kasagiCenter);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.22, 0.38), brassMat);
    wing.position.set(side * 1.62, 3.36, 0);
    wing.rotation.z = side * 0.22;
    group.add(wing);
  }

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.26), beaconMat);
  plaque.position.y = 2.95;
  const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.7, 0.2), brassMat);
  plaqueFrame.position.y = 2.95;
  group.add(plaqueFrame, plaque);

  const portalRingMat = new THREE.MeshBasicMaterial({
    map: sigilTex,
    color: isTrueGate ? 0x10b981 : 0xbe123c,
    transparent: true,
    opacity: isTrueGate ? 0.34 : 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const portalRing = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), portalRingMat);
  portalRing.rotation.x = -Math.PI * 0.5;
  portalRing.position.y = 0.04;
  group.add(portalRing);

  // Shimenawa sacred rope + 3 zigzag shide paper streamers
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.82 });
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.2, 8), ropeMat);
  rope.rotation.z = Math.PI * 0.5;
  rope.position.y = 2.54;
  group.add(rope);
  for (const sx of [-0.64, 0, 0.64]) {
    const shide = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.03), ropeMat);
    shide.position.set(sx, 2.36, 0.12);
    shide.rotation.z = sx * 0.15;
    group.add(shide);
  }

  // Twin Carved Stone & Bronze Toro Lanterns flanking Torii Gate
  for (const lx of [-1.66, 1.66]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.88, 6), stoneMat);
    ped.position.set(lx, 0.44, 0.3);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.1, 6), brassMat);
    collar.position.set(lx, 0.88, 0.3);
    const fire = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 6), beaconMat);
    fire.position.set(lx, 1.04, 0.3);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 6), stoneMat);
    roof.position.set(lx, 1.28, 0.3);
    group.add(ped, collar, fire, roof);
  }

  return { group, beaconMat, portalRingMat };
}

export function buildSealModel(): { group: THREE.Group; crystal: THREE.Mesh } {
  const group = new THREE.Group();
  const sigilTex = getArcaneSigilTexture();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82, metalness: 0.15 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.82 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.48, 8), stoneMat);
  base.position.y = 0.24;
  group.add(base);

  const sigilMat = new THREE.MeshBasicMaterial({
    map: sigilTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const sigil = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), sigilMat);
  sigil.rotation.x = -Math.PI * 0.5;
  sigil.position.y = 0.04;
  group.add(sigil);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 1.75,
    roughness: 0.22,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.04, 8, 20), brassMat);
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.5;
  group.add(ring);

  const outerRuneRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 6, 18), ringMat);
  outerRuneRing.name = "seal_outer_ring";
  outerRuneRing.rotation.x = Math.PI * 0.5;
  outerRuneRing.position.y = 0.14;
  group.add(outerRuneRing);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.38, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 2.35,
      roughness: 0.1,
      metalness: 0.28,
      clearcoat: 1.0,
    })
  );
  crystal.position.y = 1.15;
  group.add(crystal);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.28, 5.2, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beam.position.y = 2.6;
  group.add(beam);

  return { group, crystal };
}

export function buildDragonEggModel(): { group: THREE.Group; egg: THREE.Mesh } {
  const group = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 });
  const nest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.68, 0.36, 8),
    new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85, metalness: 0.15 })
  );
  nest.position.y = 0.18;
  group.add(nest);

  const egg = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 18, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 1.45,
      roughness: 0.16,
      metalness: 0.45,
      clearcoat: 0.9,
    })
  );
  egg.scale.set(0.86, 1.28, 0.86);
  egg.position.y = 0.74;
  group.add(egg);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.042, 8, 22), brassMat);
  halo.rotation.x = Math.PI * 0.5;
  halo.position.y = 0.42;
  group.add(halo);

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.34, 6.5, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  pillar.position.y = 3.25;
  group.add(pillar);

  return { group, egg };
}

export function buildPickupPropModel(
  kind: "oil" | "talisman" | "altar" | "decoy" | "lore"
): THREE.Group {
  const group = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.82 });
  if (kind === "oil") {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.28, 0.52, 8),
      new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.24, metalness: 0.4, clearcoat: 0.75 })
    );
    body.position.y = 0.26;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 6, 12), brassMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.52;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.28, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf97316,
        emissiveIntensity: 2.5,
      })
    );
    flame.position.y = 0.68;
    group.add(body, collar, flame);
    return group;
  }

  if (kind === "talisman") {
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.64, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xd97706,
        emissiveIntensity: 1.55,
        roughness: 0.28,
      })
    );
    paper.position.y = 0.85;
    const seal = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.075),
      new THREE.MeshStandardMaterial({ color: 0xbe123c, emissive: 0x9f1239, emissiveIntensity: 1.2 })
    );
    seal.position.y = 0.72;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 16), brassMat);
    ring.position.y = 0.85;
    group.add(paper, seal, ring);
    return group;
  }

  if (kind === "decoy") {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 1.7,
      roughness: 0.2,
      metalness: 0.68,
    });
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), goldMat);
    bell.position.y = 0.82;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.38, 8),
      new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.4 })
    );
    handle.position.y = 0.5;
    const wave = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 18), goldMat);
    wave.rotation.x = Math.PI * 0.5;
    wave.position.y = 0.82;
    group.add(bell, handle, wave);
    return group;
  }

  if (kind === "lore") {
    const stone = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const cyanRune = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.1,
      roughness: 0.2,
    });
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.38, 0.24), stone);
    tablet.position.y = 0.69;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 0.32), brassMat);
    cap.position.y = 1.4;
    const glyph = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.27), cyanRune);
    glyph.position.y = 0.78;
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), cyanRune);
    crest.position.y = 1.64;
    group.add(tablet, cap, glyph, crest);
    return group;
  }

  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(0.98, 0.86, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82, metalness: 0.15 })
  );
  pedestal.position.y = 0.43;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.8), brassMat);
  trim.position.y = 0.86;
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.16, 0.24, 10),
    new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 1.85,
    })
  );
  bowl.position.y = 1.02;
  group.add(pedestal, trim, bowl);
  return group;
}

/**
 * 3D Sacred Japanese Hokora Alcove Booth: Stone Kidan Plinth + Double Irimoya Pagoda Roof + Shoji Screens
 */
export function buildShrineAlcoveModel(): THREE.Group {
  const group = new THREE.Group();
  const sigilTex = getArcaneSigilTexture();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.84, metalness: 0.12 });
  const woodMat = new THREE.MeshPhysicalMaterial({ color: 0x45140a, roughness: 0.42, clearcoat: 0.55 });
  const roofMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1324,
    roughness: 0.42,
    metalness: 0.38,
    clearcoat: 0.45,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.85 });
  const sanctuaryGlow = new THREE.MeshStandardMaterial({
    color: 0x6ee7b7,
    emissive: 0x10b981,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });

  const floorPad = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 2.45),
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      color: 0x34d399,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  floorPad.rotation.x = -Math.PI * 0.5;
  floorPad.position.y = 0.035;
  group.add(floorPad);

  // Carved Stone Kidan Perimeter Curb
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 2.2), stoneMat);
  plinth.position.y = 0.07;
  group.add(plinth);

  for (const [px, pz] of [
    [-0.92, -0.92],
    [0.92, -0.92],
    [-0.92, 0.92],
    [0.92, 0.92],
  ]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 2.38, 10), woodMat);
    post.position.set(px, 1.24, pz);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.12, 0.14, 10), brassMat);
    band.position.set(px, 0.18, pz);
    const eaveBracket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.22), brassMat);
    eaveBracket.position.set(px, 2.36, pz);
    group.add(post, band, eaveBracket);
  }

  // Back Kumiko lattice wall + front Nuki beam
  const backScreen = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.92, 0.08), woodMat);
  backScreen.position.set(0, 1.1, -0.92);
  const backInsetGlow = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.22, 0.11), sanctuaryGlow);
  backInsetGlow.position.set(0, 1.15, -0.92);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.14, 0.14), woodMat);
  topBeam.position.set(0, 2.22, 0.92);
  group.add(backScreen, backInsetGlow, topBeam);

  // Double-tier Flared Pagoda Roof + Golden Chigi Ridge Finial
  const roofLower = new THREE.Mesh(new THREE.ConeGeometry(2.05, 0.44, 4), roofMat);
  roofLower.position.y = 2.52;
  roofLower.rotation.y = Math.PI * 0.25;
  const roofTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.08, 4), brassMat);
  roofTrim.position.y = 2.34;
  roofTrim.rotation.y = Math.PI * 0.25;
  const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(1.28, 0.48, 4), roofMat);
  roofUpper.position.y = 2.86;
  roofUpper.rotation.y = Math.PI * 0.25;
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.12), brassMat);
  ridgeBeam.position.y = 3.06;
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), brassMat);
  finial.position.y = 3.2;
  group.add(roofLower, roofTrim, roofUpper, ridgeBeam, finial);

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 6), sanctuaryGlow);
  lantern.position.set(0, 2.04, 0.88);
  group.add(lantern);

  return group;
}

export function buildDecoyBellGroup(): { group: THREE.Group; ring: THREE.Mesh } {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.2,
  });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), mat);
  bell.position.y = 0.42;
  group.add(bell);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.15, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  ring.rotation.x = -Math.PI * 0.5;
  ring.position.y = 0.08;
  group.add(ring);

  return { group, ring };
}

export function buildWarpPortalModel(pairId: number): THREE.Group {
  const group = new THREE.Group();
  const sigilTex = getArcaneSigilTexture();
  const isSecond = pairId > 0;
  const primaryHex = isSecond ? 0x22d3ee : 0xc084fc;
  const emissiveHex = isSecond ? 0x0891b2 : 0x9333ea;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.68,
    metalness: 0.28,
  });
  const runeMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    emissive: emissiveHex,
    emissiveIntensity: 2.3,
    roughness: 0.18,
  });

  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 2.38, 8), stoneMat);
    pillar.position.set(side * 0.72, 1.19, 0);
    group.add(pillar);
  }

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.2, 0.28), stoneMat);
  lintel.position.set(0, 2.38, 0);
  group.add(lintel);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 10, 24), runeMat);
  ring.name = "warp_ring";
  ring.position.set(0, 1.24, 0);
  group.add(ring);

  const floorHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      color: primaryHex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  floorHalo.rotation.x = -Math.PI * 0.5;
  floorHalo.position.y = 0.04;
  group.add(floorHalo);

  return group;
}

export function buildBoneTrapModel(): THREE.Group {
  const group = new THREE.Group();
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.65 });
  const center = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.45, 0.06, 10),
    new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.88 })
  );
  center.position.y = 0.03;
  group.add(center);

  for (let i = 0; i < 4; i++) {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 6), boneMat);
    const angle = (i * Math.PI) / 2 + 0.4;
    shard.position.set(Math.cos(angle) * 0.24, 0.12, Math.sin(angle) * 0.24);
    shard.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.3;
    group.add(shard);
  }
  return group;
}

function createSculptedWingGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.45, 0.28, 1.15, 0.22);
  shape.quadraticCurveTo(0.9, -0.08, 0.72, -0.34);
  shape.quadraticCurveTo(0.46, -0.18, 0.28, -0.4);
  shape.quadraticCurveTo(0.14, -0.18, 0, -0.22);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI * 0.5);
  return geo;
}

/**
 * Procedural 3D East Asian Imperial Dragon (Tōyō-ryū) evolving at EVERY star level (1★ through 10★)!
 * Sinuous S-curved serpentine spine, ivory belly plates, branched stag antlers, flowing whiskers,
 * Spirit Pearl before snout, multi-ribbed sculpted wings, dorsal flame spines & sacred Dharma halos.
 */
export function buildEvolvingDragonModel(
  star: number,
  primaryHex: string = "#10b981",
  secondaryHex: string = "#fef3c7",
  evoPath: "guardian" | "destroyer" = "guardian"
): THREE.Group {
  const s = Math.max(1, Math.min(10, Math.round(star)));
  const group = new THREE.Group();
  const primaryColor = new THREE.Color(primaryHex);
  const secondaryColor = new THREE.Color(secondaryHex);

  const scaleMat = new THREE.MeshPhysicalMaterial({
    color: primaryColor,
    emissive: primaryColor,
    emissiveIntensity: 0.36 + s * 0.08,
    roughness: 0.18,
    metalness: 0.48 + s * 0.03,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: secondaryColor,
    emissive: secondaryColor,
    emissiveIntensity: 0.24 + s * 0.04,
    roughness: 0.32,
    metalness: 0.24,
  });
  const maneMat = new THREE.MeshStandardMaterial({
    color: 0x9f1239,
    emissive: 0xbe123c,
    emissiveIntensity: 0.55,
    roughness: 0.38,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.0 + s * 0.15,
    roughness: 0.14,
    metalness: 0.65,
  });

  // 5-segment sinuous S-curved East Asian serpentine torso & neck
  const spineNodes: [number, number, number, number, number][] = [
    [0, 0.72, 0.52, 0.28, -0.35],
    [0.06, 1.04, 0.24, 0.34, 0.25],
    [-0.05, 1.38, -0.02, 0.31, 0.45],
    [0.04, 1.72, -0.22, 0.24, 0.55],
    [0, 2.02, -0.36, 0.19, 0.38],
  ];
  for (let i = 0; i < spineNodes.length; i++) {
    const [nx, ny, nz, rad, rotX] = spineNodes[i];
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.88, rad * 1.05, 0.56, 14),
      scaleMat
    );
    seg.position.set(nx, ny, nz);
    seg.rotation.x = rotX;
    const bellyPlate = new THREE.Mesh(
      new THREE.TorusGeometry(rad * 0.9, 0.036, 8, 16, Math.PI),
      bellyMat
    );
    bellyPlate.position.set(nx, ny, nz - rad * 0.16);
    bellyPlate.rotation.set(Math.PI * 0.5 + rotX, 0, Math.PI * 0.5);
    const dorsalFin = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 5), gemMat);
    dorsalFin.position.set(nx, ny + 0.05, nz + rad * 1.02);
    dorsalFin.rotation.x = 0.85;
    group.add(seg, bellyPlate, dorsalFin);
  }

  // Flowing crimson-gold dragon neck mane collar
  const maneCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 16), maneMat);
  maneCollar.position.set(0, 1.98, -0.34);
  maneCollar.rotation.x = 0.45;
  group.add(maneCollar);

  // Sculpted East Asian Dragon Head + Upper Snout + Articulated Lower Jaw
  const cranium = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.58, 8), scaleMat);
  cranium.rotation.x = -Math.PI * 0.5;
  cranium.scale.set(1.15, 1, 0.82);
  cranium.position.set(0, 2.24, -0.52);

  const upperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.48), scaleMat);
  upperSnout.position.set(0, 2.18, -0.82);

  const snoutTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), gemMat);
  snoutTip.scale.set(1.1, 0.72, 1.0);
  snoutTip.position.set(0, 2.21, -1.04);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.38), bellyMat);
  lowerJaw.position.set(0, 2.06, -0.78);
  lowerJaw.rotation.x = 0.18;
  group.add(cranium, upperSnout, snoutTip, lowerJaw);

  // Branched Stag Antlers, Fierce Brow Ridges, Eyes, & Long Flowing Whiskers
  for (const side of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.24), gemMat);
    brow.position.set(side * 0.14, 2.33, -0.64);
    brow.rotation.z = -side * 0.25;

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), gemMat);
    eye.position.set(side * 0.15, 2.25, -0.68);

    // Main curved stag antler + secondary tine fork
    const antlerMain = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.052, 0.62, 8), gemMat);
    antlerMain.position.set(side * 0.19, 2.58, -0.28);
    antlerMain.rotation.set(-0.48, 0, -side * 0.28);
    const antlerFork = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.28, 6), gemMat);
    antlerFork.position.set(side * 0.27, 2.66, -0.36);
    antlerFork.rotation.set(0.25, 0, -side * 0.62);

    // Sweeping dragon whiskers curving outward & back
    const whisker1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.56, 6), gemMat);
    whisker1.position.set(side * 0.28, 2.15, -0.82);
    whisker1.rotation.set(0.42, 0, -side * 1.18);
    const whisker2 = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.36, 6), bellyMat);
    whisker2.position.set(side * 0.44, 2.2, -0.64);
    whisker2.rotation.set(0.85, 0, -side * 0.95);

    group.add(brow, eye, antlerMain, antlerFork, whisker1, whisker2);
  }

  // Flaming Spirit Pearl floating gracefully before the dragon's snout
  const spiritPearl = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 1), gemMat);
  spiritPearl.name = "dragon_pearl";
  spiritPearl.position.set(0, 2.24, -1.36);
  group.add(spiritPearl);

  // 4 Compact Clawed Legs tucked in serene flight
  const legPos: [number, number, number][] = [
    [-0.32, 1.62, -0.18],
    [0.32, 1.62, -0.18],
    [-0.34, 0.88, 0.28],
    [0.34, 0.88, 0.28],
  ];
  for (let i = 0; i < legPos.length; i++) {
    const [lx, ly, lz] = legPos[i];
    const side = lx < 0 ? -1 : 1;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.34, 7), scaleMat);
    limb.position.set(lx, ly, lz);
    limb.rotation.z = side * 0.52;
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.14, 5), gemMat);
    claw.position.set(lx + side * 0.09, ly - 0.16, lz - 0.08);
    claw.rotation.x = -0.8;
    group.add(limb, claw);
  }

  // Sculpted Multi-Ribbed Wing Pair (preserves "wing_L" / "wing_R" animation hooks)
  for (const side of [-1, 1]) {
    const wingPivot = new THREE.Group();
    wingPivot.name = side < 0 ? "wing_L" : "wing_R";
    wingPivot.position.set(side * 0.28, 1.56, 0.08);
    const wing = new THREE.Mesh(createSculptedWingGeometry(), scaleMat);
    wing.scale.set(side * 1.12, 1, 1.08);
    wing.rotation.z = side * 0.18;
    const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 1.24, 8), gemMat);
    spar.rotation.z = Math.PI * 0.5 - side * 0.18;
    spar.position.set(side * 0.58, 0.04, 0.05);
    const subSpar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.72, 6), gemMat);
    subSpar.rotation.set(0.32, 0, Math.PI * 0.5 - side * 0.45);
    subSpar.position.set(side * 0.38, -0.05, 0.22);
    wingPivot.add(wing, spar, subSpar);
    group.add(wingPivot);
  }

  // Flowing Sinuous Multi-Joint Tail (preserves "tail_root" animation hook) + Flame Plume
  const tailPivot = new THREE.Group();
  tailPivot.name = "tail_root";
  tailPivot.position.set(0, 0.58, 0.6);
  const tailSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.84, 10), scaleMat);
  tailSeg1.position.set(0, -0.08, 0.36);
  tailSeg1.rotation.x = -1.18;
  const tailPlume = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 7), maneMat);
  tailPlume.position.set(0, -0.22, 0.85);
  tailPlume.rotation.x = -1.3;
  tailPivot.add(tailSeg1, tailPlume);
  group.add(tailPivot);

  if (s >= 2) {
    const tailSeg2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.96, 10), bellyMat);
    tailSeg2.position.set(0, -0.2, 1.02);
    tailSeg2.rotation.x = -1.25;
    const tailBulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), gemMat);
    tailBulb.position.set(0, -0.28, 1.48);
    tailPivot.add(tailSeg2, tailBulb);
  }

  if (s >= 3) {
    for (const side of [-1, 1]) {
      const wing2 = new THREE.Mesh(createSculptedWingGeometry(), bellyMat);
      wing2.scale.set(side * 0.82, 0.85, 0.82);
      wing2.position.set(side * 0.28, 1.18, 0.22);
      wing2.rotation.z = -side * 0.16;
      group.add(wing2);
    }
  }

  if (s >= 4) {
    const orbRing = new THREE.Group();
    orbRing.name = "halo_spin";
    orbRing.position.set(0, 1.52, 0);
    const count = s >= 8 ? 6 : 4;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.PI * 0.25;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), gemMat);
      orb.position.set(Math.cos(a) * 1.24, 0, Math.sin(a) * 1.24);
      orbRing.add(orb);
    }
    group.add(orbRing);
  }

  if (s >= 5) {
    const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), gemMat);
    chestGem.position.set(0, 1.38, -0.34);
    group.add(chestGem);
  }

  if (s >= 6) {
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.36), gemMat);
      pauldron.position.set(side * 0.42, 1.72, -0.08);
      pauldron.rotation.z = -side * 0.24;
      group.add(pauldron);
    }
  }

  if (s >= 7) {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.052, 8, 16), gemMat);
    crown.rotation.x = Math.PI * 0.5;
    crown.position.set(0, 2.52, -0.45);
    group.add(crown);
  }

  if (s >= 8) {
    const haloInner = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.05, 8, 24), bellyMat);
    haloInner.position.set(0, 1.75, 0.32);
    group.add(haloInner);
  }

  if (s >= 9) {
    // Flowing Celestial Tennyo Silk Scarf arcing around dragon
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.048, 8, 28), gemMat);
    ribbon.rotation.x = 0.62;
    ribbon.position.set(0, 1.56, 0.08);
    group.add(ribbon);
  }

  if (s >= 10) {
    const apexHalo = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.068, 8, 30), gemMat);
    apexHalo.position.set(0, 1.82, 0.38);
    group.add(apexHalo);
  }

  if (s >= 5) {
    if (evoPath === "destroyer") {
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 1.9,
      });
      for (const side of [-1, 1]) {
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.72, 4), bladeMat);
        blade.position.set(side * 0.85, 1.72, 0.2);
        blade.rotation.z = -side * 0.55;
        group.add(blade);
      }
    } else {
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.5,
      });
      const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 18), shieldMat);
      shieldRing.position.set(0, 1.44, -0.54);
      group.add(shieldRing);
    }
  }

  return group;
}

export function buildArenaBossModel(archetype: BossArchetype): THREE.Group {
  const palette: Record<BossArchetype, { primary: number; accent: number }> = {
    oni: { primary: 0x991b1b, accent: 0xfef08a },
    kitsune: { primary: 0xf97316, accent: 0xfef3c7 },
    tengu: { primary: 0x334155, accent: 0xef4444 },
    shogun: { primary: 0x1e293b, accent: 0xeab308 },
    arachne: { primary: 0x4c1d95, accent: 0xf472b6 },
    shinigami: { primary: 0x0f172a, accent: 0x38bdf8 },
    hydra: { primary: 0x115e59, accent: 0x4ade80 },
    eclipse: { primary: 0x312e81, accent: 0xfb7185 },
  };
  const colors = palette[archetype];
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colors.primary,
    roughness: 0.35,
    metalness: 0.45,
    clearcoat: 0.65,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: colors.accent,
    emissive: colors.accent,
    emissiveIntensity: 1.45,
    roughness: 0.18,
  });

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.75, 12), bodyMat);
  core.position.y = 0.92;
  group.add(core);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), bodyMat);
  head.position.y = 2.05;
  group.add(head);

  if (archetype === "kitsune") {
    for (let i = -2; i <= 2; i++) {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.1, 8), accentMat);
      tail.position.set(i * 0.28, 1.35, 0.55);
      tail.rotation.z = -i * 0.25;
      tail.rotation.x = 0.35;
      group.add(tail);
    }
  } else if (archetype === "hydra") {
    for (const sx of [-0.52, 0, 0.52]) {
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.9, 8), bodyMat);
      neck.position.set(sx, 2.25, -0.15);
      const maw = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
      maw.position.set(sx, 2.72, -0.25);
      group.add(neck, maw);
    }
  } else if (archetype === "arachne") {
    for (let i = 0; i < 6; i++) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.12), bodyMat);
      const side = i < 3 ? -1 : 1;
      leg.position.set(side * 0.8, 0.85, ((i % 3) - 1) * 0.42);
      leg.rotation.z = -side * 0.5;
      group.add(leg);
    }
  } else if (archetype === "eclipse") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 28), accentMat);
    ring.position.set(0, 1.95, 0.35);
    group.add(ring);
  } else {
    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 8), accentMat);
      fin.position.set(side * 0.42, 2.42, 0);
      fin.rotation.z = -side * 0.35;
      group.add(fin);
    }
  }

  return group;
}

export function createMistSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, "rgba(226, 232, 240, 0.55)");
  grad.addColorStop(0.45, "rgba(186, 230, 253, 0.24)");
  grad.addColorStop(0.8, "rgba(148, 163, 184, 0.06)");
  grad.addColorStop(1, "rgba(15, 23, 42, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlowParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.35, "rgba(254, 240, 138, 0.75)");
  grad.addColorStop(1, "rgba(254, 240, 138, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 3D Japanese Sacred Reflecting Pond with Centerpiece Hòn Non Bộ (Tsukiyama Rockery Island):
 * Cascading waterfall, miniature pagoda shrine, bonsai Matsu pine & Sakura branch,
 * Tobi-ishi stepping stones, swimming Koi carp, lotus blooms, floating Tōrō-nagashi lanterns,
 * arched crimson Taiko-bashi footbridge, and lakeside Yukimi-dōrō stone lantern.
 */
export function buildSacredPondModel(biome: MazeBiomeSpec): THREE.Group {
  const group = new THREE.Group();
  const accent = new THREE.Color(biome.accentHex);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.1 });
  const darkRockMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.12 });
  const mossStoneMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.82, metalness: 0.06 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x291d18, roughness: 0.86 });
  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x065f46,
    emissive: 0x064e3b,
    emissiveIntensity: 0.22,
    roughness: 0.62,
  });
  const sakuraMat = new THREE.MeshStandardMaterial({
    color: 0xf9a8d4,
    emissive: 0xf472b6,
    emissiveIntensity: 0.35,
    roughness: 0.45,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x08384c,
    emissive: 0x042433,
    emissiveIntensity: 0.58,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    transparent: true,
    opacity: 0.88,
  });
  const waterfallMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.35,
    roughness: 0.16,
    transparent: true,
    opacity: 0.82,
  });
  const rippleMat = new THREE.MeshBasicMaterial({
    color: accent,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const bridgeMat = new THREE.MeshPhysicalMaterial({
    color: 0x881337,
    roughness: 0.34,
    clearcoat: 0.72,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.85 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.5 });
  const lotusMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: accent,
    emissiveIntensity: 0.95,
    roughness: 0.28,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });

  // Reflective clearcoat water basin
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.65, 32), waterMat);
  water.rotation.x = -Math.PI * 0.5;
  water.scale.set(1.24, 0.94, 1);
  water.position.y = 0.04;
  group.add(water);

  // Expanding shimmer ripple ring around rockery waterfall splash
  const ripple = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.35, 28), rippleMat);
  ripple.name = "pond_ripple";
  ripple.rotation.x = -Math.PI * 0.5;
  ripple.position.set(0.32, 0.056, -0.45);
  group.add(ripple);

  // Sculpted river boulders around shoreline
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rx = Math.cos(a) * 4.42;
    const rz = Math.sin(a) * 3.38;
    const bSize = 0.44 + ((i * 19) % 5) * 0.13;
    const boulder = new THREE.Mesh(
      new THREE.DodecahedronGeometry(bSize, 0),
      i % 3 === 0 ? mossStoneMat : stoneMat
    );
    boulder.scale.set(1.25, 0.68, 1.08);
    boulder.position.set(rx, bSize * 0.28, rz);
    boulder.rotation.set((i % 3) * 0.4, a, 0.2);
    group.add(boulder);
  }

  // CENTERPIECE HÒN NON BỘ (Tsukiyama Miniature Rockery Island rising out of water)
  const rockery = new THREE.Group();
  rockery.position.set(0.35, 0, -0.5);

  const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 0.26, 12), mossStoneMat);
  islandBase.position.y = 0.13;
  rockery.add(islandBase);

  // 5 stacked jagged basalt/slate crags forming miniature scholar mountains
  const peaks: [number, number, number, number, number, number][] = [
    [0.05, 1.32, -0.1, 0.72, 2.55, 7],
    [-0.55, 0.85, 0.18, 0.58, 1.58, 6],
    [0.62, 0.76, 0.22, 0.54, 1.38, 6],
    [-0.22, 0.56, -0.52, 0.48, 0.98, 5],
    [0.42, 0.48, -0.44, 0.42, 0.84, 5],
  ];
  for (let i = 0; i < peaks.length; i++) {
    const [px, py, pz, pr, ph, segs] = peaks[i];
    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(pr, ph, segs),
      i % 2 === 0 ? darkRockMat : stoneMat
    );
    peak.position.set(px, py, pz);
    peak.rotation.y = i * 0.85;
    rockery.add(peak);
  }

  // Mossy rock ledges around island shoreline
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const ledge = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), mossStoneMat);
    ledge.scale.set(1.3, 0.55, 1.0);
    ledge.position.set(Math.cos(a) * 1.25, 0.18, Math.sin(a) * 1.1);
    rockery.add(ledge);
  }

  // Cascading waterfall pouring down rockery face into glowing foam ring
  const cascade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.55, 0.08), waterfallMat);
  cascade.position.set(0.05, 0.86, 0.44);
  cascade.rotation.x = -0.32;
  const splash = new THREE.Mesh(new THREE.CircleGeometry(0.58, 14), waterfallMat);
  splash.rotation.x = -Math.PI * 0.5;
  splash.position.set(0.05, 0.07, 0.92);
  rockery.add(cascade, splash);

  // Miniature vermilion Hokora pagoda shrine perched on right shoulder crag
  const miniBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.38), stoneMat);
  miniBase.position.set(0.64, 1.38, 0.2);
  const miniBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), warmGlowMat);
  miniBody.position.set(0.64, 1.58, 0.2);
  const miniRoof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.22, 4), bridgeMat);
  miniRoof.position.set(0.64, 1.78, 0.2);
  miniRoof.rotation.y = Math.PI * 0.25;
  const miniSpire = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), brassMat);
  miniSpire.position.set(0.64, 1.94, 0.2);
  rockery.add(miniBase, miniBody, miniRoof, miniSpire);

  // Crooked Bonsai Matsu Pine & Blooming Sakura branches arching over the pond
  const bonsaiTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.95, 7), barkMat);
  bonsaiTrunk.position.set(-0.62, 1.58, 0.16);
  bonsaiTrunk.rotation.z = 0.55;
  const bonsaiLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.72, 6), barkMat);
  bonsaiLimb.position.set(-1.02, 1.88, 0.24);
  bonsaiLimb.rotation.z = 1.05;
  const bPad1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.24, 8), pineMat);
  bPad1.position.set(-0.72, 1.96, 0.12);
  const bPad2 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.2, 8), sakuraMat);
  bPad2.position.set(-1.26, 2.02, 0.28);
  const bPad3 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 8), pineMat);
  bPad3.position.set(-0.46, 2.18, 0.08);
  rockery.add(bonsaiTrunk, bonsaiLimb, bPad1, bPad2, bPad3);

  group.add(rockery);

  // Tobi-ishi mossy stepping stones leading across water toward the rockery island
  const steppingCoords: [number, number][] = [
    [-2.5, 0.45],
    [-1.95, 0.22],
    [-1.4, -0.04],
    [-0.95, -0.28],
  ];
  for (const [sx, sz] of steppingCoords) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.09, 8), stoneMat);
    step.scale.set(1.25, 1, 0.92);
    step.position.set(sx, 0.05, sz);
    group.add(step);
  }

  // Swimming Koi Carp School beneath clearcoat water (animated via "koi_school")
  const koiSchool = new THREE.Group();
  koiSchool.name = "koi_school";
  const koiMatOrange = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.7,
    roughness: 0.25,
  });
  const koiMatGold = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 0.6,
    roughness: 0.25,
  });
  const koiAngles = [0.2, 2.3, 4.4];
  for (let i = 0; i < koiAngles.length; i++) {
    const a = koiAngles[i];
    const r = 1.95 + (i % 2) * 0.42;
    const fish = new THREE.Group();
    const fBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6),
      i === 1 ? koiMatGold : koiMatOrange
    );
    fBody.scale.set(0.75, 0.55, 2.1);
    const fTail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), i === 1 ? koiMatGold : koiMatOrange);
    fTail.rotation.x = Math.PI * 0.5;
    fTail.position.z = 0.22;
    fish.add(fBody, fTail);
    fish.position.set(Math.cos(a) * r, 0.028, Math.sin(a) * r * 0.82);
    fish.rotation.y = -a;
    koiSchool.add(fish);
  }
  group.add(koiSchool);

  // Lily pads & multi-petal glowing lotus blooms
  const lotusSpots: [number, number][] = [
    [-1.75, -0.95],
    [2.05, 0.85],
    [1.45, -1.65],
    [-2.25, 1.05],
    [2.55, -0.35],
  ];
  for (let i = 0; i < lotusSpots.length; i++) {
    const [lx, lz] = lotusSpots[i];
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 14), padMat);
    pad.position.set(lx, 0.06, lz);
    group.add(pad);
    if (i < 4) {
      const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), lotusMat);
      flower.position.set(lx, 0.18, lz);
      const outerPetals = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, 0.08, 6), lotusMat);
      outerPetals.position.set(lx, 0.11, lz);
      group.add(flower, outerPetals);
    }
  }

  // 2 Floating Tōrō-nagashi paper water lanterns
  for (const [fx, fz] of [
    [-0.95, 1.05],
    [2.15, -1.15],
  ] as [number, number][]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.32), barkMat);
    tray.position.set(fx, 0.065, fz);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.2), warmGlowMat);
    paper.position.set(fx, 0.2, fz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.24), barkMat);
    cap.position.set(fx, 0.33, fz);
    group.add(tray, paper, cap);
  }

  // Curved vermilion Taiko-bashi drum bridge spanning foreground inlet
  const deckSegments = 9;
  for (let i = 0; i < deckSegments; i++) {
    const t = (i / (deckSegments - 1)) * 2 - 1;
    const bx = t * 2.45;
    const by = 0.2 + (1 - t * t) * 0.74;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 1.24), bridgeMat);
    plank.position.set(bx, by, 1.95);
    plank.rotation.z = -t * 0.48;
    group.add(plank);
    if (i === 0 || i === 2 || i === 4 || i === 6 || i === deckSegments - 1) {
      for (const rz of [-0.56, 0.56]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.54, 8), bridgeMat);
        post.position.set(bx, by + 0.27, 1.95 + rz);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), brassMat);
        cap.position.set(bx, by + 0.56, 1.95 + rz);
        group.add(post, cap);
      }
    }
  }

  // Lakeside Stone Yukimi Lantern
  const lantern = buildBiomeDecorProp("amber", biome.accentHex);
  lantern.position.set(-3.45, 0, 1.95);
  lantern.scale.setScalar(0.95);
  group.add(lantern);

  return group;
}

/**
 * Tall 3D Blooming Sakura & Matsu Pine Sanctuary Trees framing the Japanese Courtyard Lakes & Mountains.
 */
export function buildSakuraGroveTree(
  biome: MazeBiomeSpec,
  variant: number = 0
): THREE.Group {
  const group = new THREE.Group();
  const isSakura = variant % 2 === 0 || biome.propStyle === "sakura" || biome.hybridStyle === "sakura";
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x261a14, roughness: 0.88 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.82 });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: isSakura ? 0xf9a8d4 : 0x065f46,
    emissive: isSakura ? 0xbe185d : new THREE.Color(biome.accentHex),
    emissiveIntensity: isSakura ? 0.34 : 0.18,
    roughness: 0.55,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.85,
  });

  const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 0.24, 10), mossMat);
  mound.position.y = 0.12;
  const trunkLower = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.95, 9), barkMat);
  trunkLower.position.set(0, 1.08, 0);
  trunkLower.rotation.z = 0.09;
  const trunkUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.55, 8), barkMat);
  trunkUpper.position.set(-0.14, 2.48, 0.04);
  trunkUpper.rotation.z = 0.22;
  group.add(mound, trunkLower, trunkUpper);

  const limbSpecs: [number, number, number, number, number][] = [
    [0.58, 2.35, 0.12, -0.78, 0.2],
    [-0.65, 2.65, -0.18, 0.85, -0.18],
    [0.14, 2.95, 0.45, -0.25, 0.65],
  ];
  for (const [lx, ly, lz, rz, rx] of limbSpecs) {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.1, 1.35, 7), barkMat);
    limb.position.set(lx, ly, lz);
    limb.rotation.set(rx, 0, rz);
    group.add(limb);
  }

  const canopyClusters: [number, number, number, number][] = [
    [-0.25, 3.65, 0.05, 1.15],
    [0.92, 3.05, 0.24, 0.92],
    [-1.08, 3.22, -0.22, 0.88],
    [0.24, 3.45, 0.72, 0.78],
    [0.05, 4.12, -0.12, 0.72],
  ];
  for (const [cx, cy, cz, cr] of canopyClusters) {
    const pad = new THREE.Mesh(
      isSakura ? new THREE.DodecahedronGeometry(cr, 1) : new THREE.ConeGeometry(cr * 1.15, cr * 0.72, 9),
      canopyMat
    );
    if (isSakura) pad.scale.set(1.22, 0.64, 1.12);
    pad.position.set(cx, cy, cz);
    group.add(pad);
  }

  // Hanging paper lantern under main bough
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 5), barkMat);
  cord.position.set(0.88, 2.52, 0.2);
  const paperLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 6), lanternGlowMat);
  paperLantern.position.set(0.88, 2.22, 0.2);
  group.add(cord, paperLantern);

  return group;
}

/**
 * 3D Sculpted Japanese Tsukiyama Mountain Crag (Núi Non Nhỏ) with terraced basalt peaks,
 * glowing spirit waterfall streak, crooked cliff Matsu pine, & miniature summit shrine.
 */
export function buildMiniatureMountainModel(
  biome: MazeBiomeSpec,
  variant: number = 0
): THREE.Group {
  const group = new THREE.Group();
  const accent = new THREE.Color(biome.accentHex);

  const cliffMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.88,
    metalness: 0.12,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.82,
    metalness: 0.16,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x064e3b,
    roughness: 0.78,
  });
  const waterfallMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x0891b2,
    emissiveIntensity: 1.15,
    roughness: 0.18,
    transparent: true,
    opacity: 0.78,
  });
  const pineLeafMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.2,
    roughness: 0.55,
  });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x291d18, roughness: 0.85 });

  const mainHeight = 4.6 + (variant % 3) * 1.15;
  const mainPeak = new THREE.Mesh(
    new THREE.ConeGeometry(2.35, mainHeight, 7),
    cliffMat
  );
  mainPeak.position.set(0, mainHeight * 0.5, 0);
  mainPeak.rotation.y = variant * 0.65;
  group.add(mainPeak);

  // Secondary shoulder crags
  const shoulderSpecs: [number, number, number, number, number][] = [
    [-1.45, 0.35, 1.55, 2.85, 6],
    [1.55, -0.55, 1.35, 2.45, 6],
    [0.25, 1.48, 1.15, 1.85, 5],
  ];
  for (let i = 0; i < shoulderSpecs.length; i++) {
    const [sx, sz, sr, sh, segs] = shoulderSpecs[i];
    const crag = new THREE.Mesh(
      new THREE.ConeGeometry(sr, sh, segs),
      i % 2 === 0 ? slateMat : mossMat
    );
    crag.position.set(sx, sh * 0.5, sz);
    crag.rotation.y = (variant + i) * 0.9;
    group.add(crag);
  }

  // Mossy base terrace boulders
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + variant * 0.4;
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), mossMat);
    stone.scale.set(1.25, 0.58, 1.05);
    stone.position.set(Math.cos(a) * 2.15, 0.22, Math.sin(a) * 2.15);
    group.add(stone);
  }

  // Glowing cascading spirit waterfall ribbon + mist splash pool
  const cascade = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, mainHeight * 0.62, 0.12),
    waterfallMat
  );
  cascade.position.set(0.32, mainHeight * 0.3, 1.28);
  cascade.rotation.x = -0.34;
  const splashPool = new THREE.Mesh(new THREE.CircleGeometry(1.05, 16), waterfallMat);
  splashPool.rotation.x = -Math.PI * 0.5;
  splashPool.position.set(0.32, 0.05, 1.85);
  group.add(cascade, splashPool);

  // Cliffside gnarled Matsu pine jutting out
  const cliffTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.95, 6), barkMat);
  cliffTrunk.position.set(-1.15, 2.15, 0.55);
  cliffTrunk.rotation.z = 0.65;
  const pinePad1 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.32, 8), pineLeafMat);
  pinePad1.position.set(-1.45, 2.52, 0.58);
  const pinePad2 = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.26, 8), pineLeafMat);
  pinePad2.position.set(-1.18, 2.75, 0.48);
  group.add(cliffTrunk, pinePad1, pinePad2);

  // Miniature ridge Torii / Hokora shrine perched on shoulder peak on alternate mountains
  if (variant % 2 === 0) {
    const miniVermilion = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      roughness: 0.4,
    });
    const miniLantern = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: accent,
      emissiveIntensity: 1.8,
    });
    for (const px of [-0.24, 0.24]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.68, 6), miniVermilion);
      pillar.position.set(1.55 + px, 2.58, -0.55);
      group.add(pillar);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.1), miniVermilion);
    lintel.position.set(1.55, 2.94, -0.55);
    const spiritDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), miniLantern);
    spiritDot.position.set(1.55, 2.54, -0.55);
    group.add(lintel, spiritDot);
  }

  return group;
}

/**
 * Towering East Asian Dark Fantasy 3D Boss model with glowing armor halo, oni/wyrm horns,
 * armored shoulder pauldrons, and pulsing crimson core for Real-Time 3D Arena combat.
 */
export function buildRealtimeBossModel(archetype: string): THREE.Group {
  const group = new THREE.Group();
  const isCrimson = archetype === "oni" || archetype === "shogun" || archetype === "eclipse";
  const armorHex = isCrimson ? 0x7f1d1d : archetype === "kitsune" ? 0x581c87 : 0x1e293b;
  const glowHex = isCrimson ? 0xef4444 : archetype === "kitsune" ? 0xe879f9 : 0x38bdf8;

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x0b0f19,
    roughness: 0.42,
    metalness: 0.58,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: armorHex,
    roughness: 0.32,
    metalness: 0.72,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: glowHex,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.75,
    metalness: 0.85,
    roughness: 0.22,
  });

  // Lower hakama & armored torso (scaled 2.1x player height)
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.96, 1.35, 8), obsidianMat);
  lower.position.y = 0.72;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.15, 0.78), plateMat);
  torso.position.y = 1.85;
  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowMat);
  chestCore.position.set(0, 1.88, -0.4);
  group.add(lower, torso, chestCore);

  // Towering Samurai-Oni shoulder pauldrons
  for (const side of [-1, 1]) {
    const sode = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.65), plateMat);
    sode.position.set(side * 0.82, 2.18, 0);
    sode.rotation.z = side * -0.22;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 6), goldMat);
    spike.position.set(side * 0.92, 2.68, 0);
    spike.rotation.z = side * -0.45;
    group.add(sode, spike);
  }

  // Head + fierce glowing Kabuto horns + glowing eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), obsidianMat);
  head.position.y = 2.74;
  group.add(head);
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72, 6), goldMat);
    horn.position.set(side * 0.28, 3.18, -0.08);
    horn.rotation.z = side * -0.35;
    horn.rotation.x = -0.25;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), glowMat);
    eye.position.set(side * 0.13, 2.78, -0.32);
    group.add(horn, eye);
  }

  // Floating Divine Halo wheel behind boss
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.06, 8, 24), glowMat);
  halo.position.set(0, 2.25, 0.45);
  halo.name = "bossHalo";
  group.add(halo);

  // Giant Kanabo / Odachi Greatblade in right hand
  const weapon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.24), goldMat);
  weapon.position.set(0.95, 1.85, -0.48);
  weapon.rotation.x = -0.55;
  group.add(weapon);

  // Armor shield ring at base (hidden/shrunk when staggered)
  const armorRing = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.72, 32), goldMat);
  armorRing.rotation.x = -Math.PI * 0.5;
  armorRing.position.y = 0.06;
  armorRing.name = "armorRing";
  group.add(armorRing);

  return group;
}

/**
 * Ornate Lacquered Treasure Chest for Greed Vault & Shrine bonus drops.
 */
export function buildTreasureChestModel(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.6,
    metalness: 0.25,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.95,
    metalness: 0.88,
    roughness: 0.2,
  });
  const jadeMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 1.5,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.52, 0.68), woodMat);
  base.position.y = 0.28;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.98, 10, 1, false, 0, Math.PI), goldMat);
  lid.rotation.z = Math.PI * 0.5;
  lid.position.y = 0.54;
  lid.name = "chestLid";
  const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), jadeMat);
  clasp.position.set(0, 0.48, -0.36);
  const aura = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.82, 20), goldMat);
  aura.rotation.x = -Math.PI * 0.5;
  aura.position.y = 0.03;
  group.add(base, lid, clasp, aura);
  return group;
}

export function disposeThreeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}
