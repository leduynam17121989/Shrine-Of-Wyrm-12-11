import React from "react";
import { getPaintedDragonArtUrl, getPaintedEggArtUrl } from "../game/shrineDragonArt";
import { DragonEggSpecies } from "../game/shrineTypes";

interface EggArtProps {
  species: DragonEggSpecies;
  locked?: boolean;
  size?: number;
  className?: string;
}

export const DragonEggArtwork: React.FC<EggArtProps> = ({
  species,
  locked = false,
  size = 64,
  className = "",
}) => {
  const artUrl = getPaintedEggArtUrl(species.id);
  const borderColor =
    species.rarity === "Mythic"
      ? "border-amber-400/80"
      : species.rarity === "Epic"
        ? "border-purple-400/70"
        : "border-amber-500/45";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#06080f] ${borderColor} ${className}`}
      style={{
        width: size,
        height: size,
        opacity: locked ? 0.48 : 1,
        boxShadow: locked ? undefined : `0 0 14px ${species.hex}40`,
      }}
    >
      <img
        src={artUrl}
        alt={species.name.vi}
        className="h-full w-full object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${species.hex}36 0%, transparent 65%), linear-gradient(180deg, transparent 55%, rgba(5,7,12,0.82) 100%)`,
        }}
      />
    </div>
  );
};

interface CompanionArtProps {
  species: DragonEggSpecies;
  star?: number;
  size?: number;
  className?: string;
}

export const DragonCompanionArtwork: React.FC<CompanionArtProps> = ({
  species,
  star = 1,
  size = 64,
  className = "",
}) => {
  const artUrl = getPaintedDragonArtUrl(species.id, star);
  const auraGlow =
    star >= 9
      ? "ring-2 ring-amber-400/90 border-amber-300/85"
      : star >= 5
        ? "ring-1 ring-amber-400/60 border-amber-500/65"
        : "border-amber-500/45";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-[#06080f] ${auraGlow} ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow: `0 0 ${star >= 8 ? 20 : 12}px ${species.hex}55`,
      }}
    >
      <img
        src={artUrl}
        alt={species.companionName.vi}
        className="h-full w-full object-cover object-center"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 40%, ${species.hex}24 0%, transparent 64%), linear-gradient(180deg, transparent 58%, rgba(5,7,12,0.84) 100%)`,
        }}
      />
      {star > 0 && (
        <span
          className="absolute left-1 top-1 rounded border border-amber-400/70 bg-[#070911]/92 px-1 py-0.5 font-mono text-[9px] font-black leading-none tabular-nums text-amber-300 shadow"
          title={`${star}★`}
        >
          {star}★
        </span>
      )}
    </div>
  );
};
