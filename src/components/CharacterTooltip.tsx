import { useState, type KeyboardEvent, type ReactNode } from "react";
import type { Character } from "../types";

interface CharacterTooltipProps {
  character: Character;
  leader?: boolean;
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}

const alignmentLabels: Record<Character["alignment"], string> = {
  light: "LIGHT SIDE",
  dark: "DARK SIDE",
  neutral: "NEUTRAL",
  unknown: "UNKNOWN ALIGNMENT",
};

export default function CharacterTooltip({ character, leader = false, children, interactive = true, className = "" }: CharacterTooltipProps) {
  const [pinned, setPinned] = useState(false);
  const image = character.image;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setPinned(value => !value);
    }
    if (event.key === "Escape") setPinned(false);
  }

  return (
    <div
      className={`portrait-wrap character-tooltip-anchor ${leader ? "leader-wrap" : ""} ${pinned ? "tooltip-pinned" : ""} ${className}`}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : 0}
      aria-label={`${character.name}, ${character.role ?? "Unclassified"}`}
      aria-expanded={interactive ? pinned : undefined}
      onClick={interactive ? () => setPinned(value => !value) : undefined}
      onKeyDown={interactive ? handleKeyDown : undefined}
      onBlur={interactive ? () => setPinned(false) : undefined}
    >
      {children}
      <div className="character-tooltip" role="tooltip">
        <div className="tooltip-main">
          <div className={`tooltip-portrait ${character.galacticLegend ? "legend" : character.alignment}`}>
            {image ? <img src={image} alt="" loading="lazy" onError={event => { event.currentTarget.remove(); }} /> : <span>{character.short}</span>}
          </div>
          <div className="tooltip-unit-info">
            <span className="tooltip-kicker">{leader ? "SQUAD LEADER" : "CHARACTER INTEL"}</span>
            <strong className="tooltip-name">{character.name}</strong>
            <span className="tooltip-role">{character.role ?? "Unclassified"}</span>
            <div className="tooltip-meta">
              <span className={`tooltip-alignment ${character.alignment}`}>{alignmentLabels[character.alignment]}</span>
              {character.galacticLegend && <span className="tooltip-legend">GALACTIC LEGEND</span>}
            </div>
          </div>
        </div>
        {!!character.factions?.length && (
          <div className="tooltip-factions">
            {character.factions.map(faction => <span key={faction}>{faction}</span>)}
          </div>
        )}
      </div>
    </div>
  );
}
